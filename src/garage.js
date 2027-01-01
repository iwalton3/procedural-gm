// Sounds for loud songs and for dark ones: an electric bass and a clean guitar with real strings, a break cut into slices that can be played at any speed, a cowbell that knows tunes,
// a sliding sub bass, a beep from far away, and a singer slowed down like a record. The strings vary from stroke to stroke, the machines never do.
import { SR, TAU, hz, clamp, lerp, buf, rng, gauss, ring, together, noise, biquad, mix, astray } from './dsp.js';
import { cycle, read } from './club.js';
import { elsewhere, glide, lefthand } from './frets.js';
import { dance } from './dance.js';
import { piece } from './breaks.js';
import { sing } from './singer.js';


/** Partials of a steel string: a(h, Hz) is how strong each one is, T seconds the lowest rings, `dull` Hz above which they ring much shorter. */
const steel = (o, r, f, B, top, T, dull, a, rise) => together([o], () => { for (let h = 1; h * f < top; h++) { const fr = f * h * Math.sqrt(1 + B * h * h), g = a(h, fr) * 10 ** (gauss(r) * 1.4 / 20), t = T / (1 + (fr / dull) ** 1.1); ring(o, fr, g, t, { rise, phase: h % 2 ? 0 : 1 }); ring(o, fr * 1.0005, g * .35, t * .7, { rise }); } });
/** An electric bass through two pickups: fingers when it is played softly, a pick when hard. */
/** how for both: { spot: where the string is struck, times; pickup: where it is heard, times; old: 1 as they are, less for strings that have been on for years; hot: how hard the amplifier is driven, times; worn: cents by which some notes are off } */
export function ebass(key, vel, take = 0, held, { spot = 1, pickup = 1, old = 1, hot = 1, worn = 0, whose = 0 } = {}) {
  const f = hz(key) * astray(key, worn, whose), v = vel / 127, r = rng(48000 + key + take * 977), secs = clamp(6 * 2 ** (-(key - 32) / 32), 2.2, 6), l = buf(secs), hit = (lerp(.27, .13, v) + .02 * (r() - .5)) * spot, top = lerp(700, 2700, v ** 1.4) * old;
  steel(l, r, f, 7e-5, 6000, secs * 1.2, lerp(520, 1000, v) * old, (h, fr) => Math.abs(Math.sin(Math.PI * h * hit)) * Math.abs(Math.sin(Math.PI * h * .21 * pickup) + .55 * Math.sin(Math.PI * h * .1 * pickup)) / h ** .85 / (1 + (fr / top) ** 2), lerp(.004, .0008, v));
  const knock = noise(r, .05, .02); biquad(knock, 'bp', lerp(420, 2300, v), .8); mix(l, knock, lerp(.12, .4, v)); biquad(l, 'peak', 110, .8, 2); for (let i = 0; i < l.length; i++) l[i] = Math.tanh(l[i] * 1.3 * hot); return { l, r: l, release: .07 };
}
/** An electric guitar that nobody has distorted yet, through a warm amplifier. how: { string, fret, slack, touch: hammer, pull, slide or dead, from: half steps that a slide comes from, over: seconds }, see frets.js */
export function clean(key, vel, take = 0, held, how) {
  const e = elsewhere(key, how), near = e ? e.near : 1, wire = e && e.wound !== e.was ? fr => ((1 + (fr / (e.was ? 2600 : 5200)) ** 1.3) / (1 + (fr / (e.wound ? 2600 : 5200)) ** 1.3)) : () => 1, touch = how?.touch, soft = lefthand[touch] ?? (() => 1), dead = touch === 'dead';
  const { spot = 1, pickup = 1, old = 1, hot = 1, worn = 0, whose = 0 } = how ?? {}, f = hz(key) * astray(key, worn, whose), v = vel / 127, r = rng(49000 + key + take * 977), secs = clamp(6.5 * 2 ** (-(key - 44) / 30), 2, 6), l = buf(secs), hit = (.17 + .05 * (r() - .5)) * spot, top = lerp(1500, 4600, v) * old;
  steel(l, r, f, 5e-5 * (e ? e.stiff : 1), 8000, dead ? .09 : secs * 1.25, lerp(1100, 1900, v) * old, (h, fr) => soft(h, fr) * Math.abs(Math.sin(Math.PI * h * hit * near)) * (Math.abs(Math.sin(Math.PI * h * .24 * pickup * near)) + .12) / h ** .8 / (1 + (fr / top) ** 2) * wire(fr), lefthand[touch] ? .005 : .0012);
  const pick = noise(r, .02, .008); biquad(pick, 'bp', 3000, .7); if (!lefthand[touch]) mix(l, pick, (dead ? .5 : .22) * v); biquad(l, 'peak', 2900, 1, 3.5); biquad(l, 'hp', 90, .6); for (let i = 0; i < l.length; i++) l[i] = Math.tanh(l[i] * 1.5 * hot) + .06 * l[i] * l[i]; biquad(l, 'lp', 5200, .7); biquad(l, 'hp', 40, .7); const o = touch === 'slide' ? glide(l, how.from, how.over) : l; return { l: o, r: o, release: .09 };
}

/** Two squares that do not agree, a drum machine's cowbell, tuned by the lower one. */
export function cowbell(key, vel) {
  const f = hz(key), v = vel / 127, o = buf(1.1), a = cycle(f, true), b = cycle(f * 1.48, true); for (let i = 0; i < o.length; i++) { const t = i / SR; o[i] = (read(a, .1 + f * i / SR) + .62 * read(b, .4 + f * 1.48 * i / SR)) * (.55 * Math.exp(-t / .028) + .45 * Math.exp(-t / .17)) * Math.min(1, i / 25); }
  const thin = o.slice(); biquad(thin, 'bp', clamp(f * 3.4, 900, 3600), .8); for (let i = 0; i < o.length; i++) o[i] = Math.tanh((o[i] * .5 + thin[i] * 1.5) * lerp(1, 1.9, v)); biquad(o, 'lp', 9000, .7); return { l: o, r: o.slice(), release: .05 };
}

/** A sine with a knock in front, warm from being too loud, that slides between notes that touch. notes [{ t, d, key, vel }] in seconds. how: { knock, slide, dirt, ring }, each times what it has. */
export function sub808(notes, { knock = 1, slide = 1, dirt = 1, ring: long = 1 } = {}) {
  const last = notes.at(-1), off = .07, n = Math.ceil((last.t + last.d + off * 3) * SR), x = new Float32Array(n), slur = 1 - Math.exp(-1 / (.034 * slide * SR)); let j = -1, pitch = 0, start = 0, amp = 0, p = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; while (j < notes.length - 1 && t >= notes[j + 1].t) { j++; const was = notes[j - 1]; if (!was || notes[j].t - was.t - was.d > .006) { start = t; pitch = notes[j].key; p = 0; } } if (j < 0) continue;
    const q = notes[j], s = t - start; pitch += (q.key - pitch) * slur; p += hz(pitch + 19 * knock * Math.exp(-s / .0075)) / SR; const want = t < q.t + q.d ? Math.exp(-s / (1.5 * long)) * q.vel / 127 : 0; amp += (want - amp) * (want ? .02 : 1 - Math.exp(-1 / (off * SR / 5))); const y = Math.sin(TAU * p) * amp; x[i] = Math.tanh(2.1 * dirt * y + .22) - .2165; }
  biquad(x, 'hp', 24, .7); biquad(x, 'lp', 2600, .6); for (let i = 0; i < 300; i++) x[n - 1 - i] *= i / 300; return { l: x, r: x.slice() };
}

/** A beep, as satellites and old radios have it: a sine that is not quite pure. */
export function signal(key) { const f = hz(key), o = buf(3); for (let i = 0; i < o.length; i++) { const w = TAU * f * i / SR; o[i] = (Math.sin(w) + .09 * Math.sin(2 * w + 1) + .05 * Math.sin(3 * w)) * Math.min(1, i / 180) * .5; } return { l: o, r: o.slice(), release: .014 }; }

/** Rows of 24 keys, one for each piece of the break: kick, snare, hat, ride, and the snare backwards. The twelfth key of a row is the speed it was played at. */
export const CHOP = { kick: 12, snare: 36, hat: 60, ride: 84, back: 108 }, CHOP_KEYS = Array.from({ length: 120 }, (_, i) => i);
const FROM = [35, 40, 44, 53, 40], MOST = [.5, .5, .3, .9, .3], whole = new Map();
/** The hit at its own speed. One of them is played at many. */
function hit(key, vel, variant, how) { const id = `${key}.${vel}.${variant}.${JSON.stringify(how)}`; let s = whole.get(id); if (!s) { if (whole.size > 60) whole.delete(whole.keys().next().value); whole.set(id, s = dance(key, vel, variant, how)); } return s; }
/** With how.records the pieces come from a whole break on a record (breaks.js), and the key only says what is drawn. */
export function chops(key, vel, variant = 0, how) {
  if (how?.records) return piece(how);
  const row = Math.floor(key / 24), by = 2 ** ((key % 24 - 12) / 12), s = hit(FROM[row], vel, variant, how), n = Math.min(Math.floor((s.l.length - 2) / by), Math.round(MOST[row] * SR)), fade = 500;
  const [l, r] = [s.l, s.r].map(x => { const o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * by, k = p | 0, y = x[k] + (x[k + 1] - x[k]) * (p - k); o[row === 4 ? n - 1 - i : i] = y * Math.min(1, (n - 1 - i) / fade); } if (row === 4) for (let i = 0; i < 60; i++) o[n - 1 - i] *= i / 60; return o; });
  return { l, r, release: 3, oneShot: true, choke: 10 + row };
}

/** What the slowed singer sings: a word that means nothing, begun again with every phrase. */
const WORD = ['M a', 'N o', 'a', 'W a', 'N e', 'M o', 'a', 'DX a', 'N a', 'o'], DOWN = 6;
/** A phrase sung half an octave higher and faster, then played too slowly, so that throat, breath and vibrato sink together. */
export function shade(notes, seed, voice) {
  // a note too short for a consonant only bends the vowel before it
  const by = 2 ** (-DOWN / 12), say = i => { const w = WORD[i % WORD.length]; return i && notes[i].d * by < .12 ? WORD[(i - 1) % WORD.length].at(-1) : w; }, { x } = sing(notes.map((n, i) => ({ ph: say(i), vel: clamp(.45 + .3 * n.vel / 127, .3, .8), t: (n.t + .3) * by, d: n.d * by * (notes[i + 1] && notes[i + 1].t - n.t - n.d < .05 ? 1 : .92), key: n.key + DOWN })), { ...voice, seed: 21 + seed % 97 }), skip = Math.round(.3 * SR), n = Math.floor(x.length / by) - 2 - skip, o = new Float32Array(n);
  for (let i = 0; i < n; i++) { const p = (i + skip) * by, k = p | 0; o[i] = (x[k] || 0) + ((x[k + 1] || 0) - (x[k] || 0)) * (p - k); } biquad(o, 'lp', 6500, .7); for (let i = 0; i < 400; i++) { o[i] *= i / 400; o[n - 1 - i] *= i / 400; } return { l: o, r: o.slice() };
}
