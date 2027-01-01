// Old records and what is on them. Drums the way beatmakers of slow hip-hop have them: the drummer of kit.js, recorded, played back at the wrong speed, squashed, cut short, and kept in a sampler that
// knows few numbers. And the surface itself: crackle that comes round with the record, tape hiss, rain on a window.
import { SR, TAU, dB, buf, rng, ring, biquad, noise, mix, clamp, lerp } from './dsp.js';
import { acoustic } from './kit.js';
import { drum } from './drums.js';
import { seam } from './club.js';
import { click } from './places.js';

/** Both microphones as one, played `fast` times as fast. */
const slowed = ({ l, r }, fast, secs) => { const o = buf(secs); for (let i = 0; i < o.length; i++) { const p = i * fast, k = p | 0, f = p - k, a = (l[k] || 0) + (r[k] || 0), b = (l[k + 1] || 0) + (r[k + 1] || 0); o[i] = (a + (b - a) * f) / 2; } return o; };
const top = o => { let p = 0; for (const x of o) p = Math.max(p, Math.abs(x)); return p || 1; };
/** Loud and quiet moments come closer together, so the room behind a stroke is heard. */
const squash = (o, even, by) => { const p = top(o); let e = 0; for (let i = 0; i < o.length; i++) { const x = o[i] / p; e = Math.max(Math.abs(x), e * .9994); o[i] = Math.tanh(x / Math.max(.12, e) ** even * by); } };
const cut = (o, full, t60) => { const g = 10 ** (-3 / (t60 * SR)); let a = 1; for (let i = Math.round(full * SR); i < o.length; i++) o[i] *= a *= g; };
const hiss = (o, r, t60, g, filters, opt) => { const x = noise(r, o.length / SR, t60, opt); for (const f of filters) biquad(x, ...f); mix(o, x, g); };
/** Fewer samples a second and fewer steps between silence and full, as in samplers of the eighties: a little dirt that follows the sound. */
const coarse = (o, old) => { const step = lerp(1, 1.9, old), p = top(o), q = lerp(4000, 500, old); let next = 0, x = 0; for (let i = 0; i < o.length; i++) { if (i >= next) { x = Math.round(o[i] / p * q) / q; next += step; } o[i] = x; } };

/** What lies over the snare. */
const OVER = {
  rim: (o, r) => mix(o, slowed(drum(37, 100, 0), .82, .2), .9),
  snap: (o, r) => { for (const [at, g] of [[0, .5], [.009, .8], [.017, 1]]) hiss(o, r, .03, g, [['bp', 1850, 1.4], ['peak', 2600, 1, 5]], { at }); hiss(o, r, .16, .22, [['bp', 1700, .8]], { at: .02 }); },
  brush: (o, r) => { hiss(o, r, .2, .9, [['hp', 900, .7], ['lp', 5200, .6]], { rise: .014 }); },
  clap: (o, r) => { for (const [at, g] of [[0, .7], [.012, .8], [.023, .9]]) hiss(o, r, .035, g, [['bp', 1150, 1]], { at }); hiss(o, r, .22, .4, [['bp', 1200, .7]], { at: .03 }); },
};
const KIT = {
  36: [.5, (o, r, v, take, h) => { const f = 50 * h.kick; mix(o, slowed(acoustic(36, 40 + 60 * v, take, .5), .9 * h.kick, .5), .8); let p = 0; const s = buf(.5); for (let i = 0; i < s.length; i++) { const t = i / SR; p += TAU * (f + 62 * Math.exp(-t / .018)) / SR; s[i] = Math.sin(p) * Math.exp(-6.9 * t / .3) * Math.min(1, i / 60); } squash(o, .35, 1.3); mix(o, s, h.thump); cut(o, .09, .26); squash(o, .1, 1.35); biquad(o, 'hp', 32, .7); for (const q of [.55, 1]) biquad(o, 'lp', 2100 * h.dull, q); }],
  38: [.45, (o, r, v, take, h) => { const skin = slowed(acoustic(38, 34 + 66 * v, take, .9), h.snare, .45), over = buf(.45); squash(skin, .5, 1.5); mix(o, skin, .5); OVER[h.over](over, r); mix(o, over, .5 / top(over)); cut(o, .05, h.tail); squash(o, .15, 1.2); biquad(o, 'hp', 130, .7); biquad(o, 'peak', 2100, .7, -4); for (const q of [.55, 1]) biquad(o, 'lp', 5200 * h.dull, q); }],
  37: [.2, (o, r, v, take, h) => { mix(o, slowed(drum(37, 100, take), .78, .2), 1); hiss(o, r, .06, .12, [['bp', 700, .7]]); biquad(o, 'lp', 4200 * h.dull, .7); }],
  42: [.22, (o, r, v, take, h) => { mix(o, slowed(acoustic(42, 30 + 70 * v, take, .5), h.hat, .22), 1); squash(o, .2, 1.1); cut(o, .012, .1 + .06 * v); biquad(o, 'hp', 1700, .7); for (const q of [.55, 1]) biquad(o, 'lp', 7000 * h.dull, q); }],
  46: [.6, (o, r, v, take, h) => { mix(o, slowed(acoustic(46, 45, take, .5), h.hat, .6), 1); cut(o, .1, .5); biquad(o, 'hp', 1300, .7); for (const q of [.55, 1]) biquad(o, 'lp', 6200 * h.dull, q); }],
  51: [1.2, (o, r, v, take, h) => { mix(o, slowed(acoustic(51, 40 + 40 * v, take, .7), h.hat * .92, 1.2), 1); cut(o, .1, 1.1); biquad(o, 'hp', 700, .7); biquad(o, 'lp', 6200 * h.dull, .6); }],
  // a brush drawn round the skin
  52: [.55, (o, r) => { const x = noise(r, .55, 1e6); for (let i = 0; i < o.length; i++) { const u = i / o.length; o[i] = x[i] * Math.sin(Math.PI * u ** .8) ** 1.6; } biquad(o, 'hp', 700, .6); biquad(o, 'lp', 3600, .6); biquad(o, 'peak', 1500, .8, 3); }],
  70: [.14, (o, r, v, take, h) => { hiss(o, r, .055, 1, [['hp', 3300, .8], ['peak', 5200, 1.2, 4]], { rise: .016 }); biquad(o, 'lp', 7600 * h.dull, .7); }],
  // the felt of a hammer and the wood under a key: heard only when somebody plays very close by
  44: [.12, (o, r) => { ring(o, 96, .8, .09, { rise: .003 }); ring(o, 171, .4, .06, { rise: .003 }); hiss(o, r, .035, .5, [['bp', 520, .6]], { rise: .004 }); biquad(o, 'lp', 1500, .7); }],
};
export const DUSTY_KEYS = Object.keys(KIT).map(Number);
const LEVEL = { 36: -1, 37: -9, 38: -5, 42: -13.5, 44: -16, 46: -14, 51: -15, 52: -18, 70: -16 }, PAN = { 36: .5, 37: .47, 38: .51, 42: .57, 44: .46, 46: .57, 51: .4, 52: .46, 70: .42 };
/** how: { kick, snare, hat: speed of each, thump: a sine under the kick, over: rim, snap, brush or clap on the snare, tail: seconds the snare lasts, dull: how much treble is left, 1 = as built, old: 0 to 1, how coarse the sampler is } */
export function dusty(key, vel, variant = 0, how = {}) {
  const h = { kick: 1, snare: .92, hat: 1, thump: .8, over: 'rim', tail: .2, dull: 1, old: .5, ...how }, [secs, make] = KIT[key], o = buf(secs), r = rng(51000 + key + variant * 131); make(o, r, vel / 127, variant, h); if (key !== 44) coarse(o, h.old); biquad(o, 'lp', 9500, .7);
  const g = dB(LEVEL[key]) * .84 / top(o), fade = Math.round(.03 * SR), n = o.length, p = PAN[key], l = o.map((x, i) => x * g * Math.sqrt(2 - 2 * p) * clamp((n - 1 - i) / fade, 0, 1)), R = o.map((x, i) => x * g * Math.sqrt(2 * p) * clamp((n - 1 - i) / fade, 0, 1)); return { l, r: R, release: 3, oneShot: true, choke: [42, 46].includes(key) ? 21 : 0 };
}

/** One turn of a long-playing record, in seconds. */
const TURN = 1.8;
/** Sounds that lie under everything, each a loop. 60: a worn record: clicks that nobody expects, and one scratch that comes back with every turn. 62: tape. 64: rain, on the window and behind it. how: { up: octaves by which its drops are higher. Below about 1500 Hz many of them together sound like a vowel, calm: 0 to 1, how far the hardest drops are held back, soft: Hz above which tape falls away }
 *  61 and 63 are the record and the tape again, after recordings (docs/research/noises.md). 60 and 62 stay for the songs that have them. */
export function surface(key, vel, take, held, how = {}) {
  if (key === 61) return worn(how); if (key === 63) return tape(how); const { up = 0, calm = 0, soft = 7800 } = how, high = 2 ** up, some = 2 ** (up * .35), wild = 1 - .6 * calm;
  const r = rng(52000 + key), A = 4096, secs = key === 60 ? 5 * TURN : 8.3, n = A + Math.round(secs * SR), l = new Float32Array(n), R = new Float32Array(n), side = (o, f, a, t60, at, p) => { const w = TAU * f / SR, g = 10 ** (-3 / (t60 * SR)), c = 2 * g * Math.cos(w), e = -g * g, i0 = Math.round(at * SR), z = Math.min(n, i0 + Math.round(t60 * SR)); let y1 = 0, y2 = 0; for (let i = i0; i < z; i++) { const y = c * y1 + e * y2 + (i === i0 ? Math.sin(w) : 0); y2 = y1; y1 = y; l[i] += y * a * Math.sqrt(1 - p); R[i] += y * a * Math.sqrt(p); } };
  const bed = (g, filters) => { for (const o of [l, R]) { const x = noise(r, n / SR, 1e6); for (const f of filters) biquad(x, ...f); mix(o, x, g); } }, last = n / SR - .06;
  if (key === 60) {
    for (let t = 0; t < last; t += -Math.log(1 - r() * .999) / 17) side(l, lerp(1100, 4800, r()), .05 * 10 ** (1.25 * r() ** 3), lerp(.0012, .004, r()), t, lerp(.2, .8, r()));
    for (const [at, a] of [[.41, .5], [.447, .3], [1.32, .22]]) for (let k = 0; k * TURN + at < last; k++) side(l, 2300 + 900 * at, a * lerp(.6, 1, r()), .003, k * TURN + at + .002 * r(), .4 + .15 * at);
    bed(.006, [['hp', 500, .6], ['lp', 5200, .6]]); bed(.02, [['lp', 70, .7], ['hp', 22, .7]]);
    for (const o of [l, R]) { let e = 0; for (const x of o) e += x * x; const p = 11 * Math.sqrt(e / n); for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] / p); }   // no click so loud that it startles
  } else if (key === 62) bed(.3, [['hp', 900, .5], ['lp', soft, .5], ['peak', 4200, .6, 3]]);
  else { bed(.05, [['hp', 380, .5], ['lp', 3600, .5]]); bed(.022, [['hp', 2500, .6], ['lp', 9000, .6]]);
    for (const o of [l, R]) { let e = 1, to = 1; for (let i = 0; i < n; i++) { if (i % 9000 === 0) to = lerp(.72, 1.25, r()); e += (to - e) * 6e-5; o[i] *= e; } }
    for (let t = 0; t < last; t += -Math.log(1 - r() * .999) / 46) side(l, lerp(1500, 6200, r()) * some, .035 * 10 ** (.8 * wild * r() ** 2), lerp(.003, .011, r()), t, r()); for (let t = 0; t < last; t += -Math.log(1 - r() * .999) / 5) side(l, lerp(420, 1500, r()) * high, .05 * 10 ** (.7 * wild * r() ** 2), lerp(.012, .035, r()), t, r()); }
  return seam(l, R, A, .4);
}

/** What a needle hears between the notes. Most clicks are too small and too many to be heard one by one, few are strong, and the strong ones are lower. A click belongs to one wall of the groove, that is to one side, or to both.
 *  how: { dust: how thick the carpet of small ones is, pops: how many strong ones, tone: 1 = as recorded, higher is thinner, seed } */
function worn({ dust = 1, pops = 1, tone = 1, seed = 0 } = {}) {
  const r = rng(52600 + seed), A = 4096, n = A + Math.round(5 * TURN * SR), l = new Float32Array(n), R = new Float32Array(n), last = n - 400, luck = rate => -Math.log(1 - r() * .999) / rate * SR, put = (at, f, a, wall = r()) => { at = Math.round(at); if (wall < .4) click(l, at, f, a, r); else if (wall < .8) click(R, at, f, a, r); else { click(l, at, f, a * .8, r); mix(R.subarray(at, at + 200), l.subarray(at, at + 200), 1); } };
  // the bed, a little louder once in every turn
  for (const o of [l, R]) { const x = noise(r, n / SR, 1e6), y = noise(r, n / SR, 1e6), p = r() * TAU; biquad(x, 'hp', 260, .6); biquad(x, 'lp', 3400 * tone, .5); biquad(x, 'lp', 7000 * tone, .6); biquad(y, 'lp', 75, .7); biquad(y, 'hp', 24, .7); for (let i = 0; i < n; i++) o[i] += x[i] * .0062 * (1 + .22 * Math.sin(TAU * i / SR / TURN + p)) + y[i] * .01; }
  // the carpet: dust lies in patches
  let patch = 1, until = 0; for (let t = 0; t < last; t += luck(330 * dust * patch)) { if (t > until) { patch = .55 + 1.1 * r() ** 1.5; until = t + (.1 + .5 * r()) * SR; } const a = .0082 * (1 - .998 * r()) ** -.34; put(t, 1750 * tone * 2 ** (1.5 * (r() - .5)) / (1 + a * 5), a); }
  // pops, now and then two or three together
  for (let t = luck(2.4 * pops); t < last; t += luck(2.4 * pops)) { const a = .12 + .5 * r() ** 1.8, more = r() < .3 ? 1 + (r() * 3 | 0) : 0; for (let k = 0; k <= more; k++) put(Math.min(last, t + k * (.004 + .02 * r()) * SR), 1250 * tone * 2 ** (1.2 * (r() - .5)) * (1 - .45 * a), a * (k ? .3 + .5 * r() : 1)); }
  // a scratch across the grooves meets the needle once in every turn, a little later each time and never as strong as the last time
  const at = .3 + 1.2 * r(), wall = r() * .8, slant = .004 * (r() - .5); for (let k = 0; k <= 5; k++) for (const [d, g] of [[0, 1], [.0065, .45]]) { const i = (k % 5 * TURN + at + d + slant * (k % 5)) * SR + (k === 5 ? 5 * TURN * SR : 0); if (i < last) put(i, 1150 * tone, .2 * g * (.55 + .45 * r()), wall); }
  for (const o of [l, R]) { let e = 0; for (const x of o) e += x * x; const p = 17 * Math.sqrt(e / n); for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] / p); } return seam(l, R, A, .4);
}
/** Tape with nothing on it, heard from the next room rather than from the machine: how: { warm: Hz above which it falls away } */
function tape({ warm = 2600, seed = 0 } = {}) {
  const r = rng(52800 + seed), A = 4096, n = A + Math.round(8.3 * SR), sides = [0, 1].map(() => { const x = noise(r, n / SR, 1e6); biquad(x, 'hp', 240, .5); biquad(x, 'peak', 900, .6, 3); biquad(x, 'lp', warm, .55); biquad(x, 'lp', warm * 1.9, .55); let e = 1, to = 1; for (let i = 0; i < n; i++) { if (i % 7000 === 0) to = lerp(.86, 1.12, r()); e += (to - e) * 9e-5; x[i] *= e; } return x; }); return seam(...sides, A, .4);
}
