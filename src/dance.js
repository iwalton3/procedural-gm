// A kit for dance tracks. Two drummers in one: a tight machine that is the same every time, and a "break" (kick 35, snare 40, hat 44, ride 53), which is the acoustic kit
// treated the way samplers treated old records: faster, squashed, gritty. For the friendlier drum machine see drums.js.
import { SR, TAU, dB, buf, rng, ring, biquad, noise, mix, clamp } from './dsp.js';
import { bed, plate } from './drums.js';
import { acoustic } from './kit.js';

/** A sine whose pitch falls in two stages, a snap and a swoop. */
function drop(o, f, [snap, ts], [swoop, tw], t60, amp = 1) { let p = 0, a = amp; const g = 10 ** (-3 / (t60 * SR)); for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * (f + snap * Math.exp(-t / ts) + swoop * Math.exp(-t / tw)) / SR; o[i] += Math.sin(p) * a; a *= g; } }
const press = (o, by) => { let pk = 0; for (const x of o) pk = Math.max(pk, Math.abs(x)); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] / pk * by); }, burst = (o, r, t60, g, filters, opt) => { const x = noise(r, o.length / SR, t60, opt); for (const [t, f, q, a] of filters) biquad(x, t, f, q, a); mix(o, x, g); };
const HAT = [0, 0, [-40, .05], [-28, .06], [-14, .07], [-3, .07], [0, .06]], AIR = [0, 0, [-34, .2], [-22, .3], [-9, .42], [-2, .42], [0, .36]], CRASH = [0, [-30, .5], [-15, .9], [-8, 1.7], [-1, 2.1], [0, 2], [-3, 1.6]], RIDE = [0, 0, [-30, .5], [-20, .9], [-7, .9], [-2, .7], [0, .5]];
const metal = (o, r, t, lo, count, wash) => { bed(o, r, t, wash); plate(o, r, t, lo, count, .8); };
function tom(o, r, f) { drop(o, f, [f * 2.2, .006], [f * .9, .07], .62); burst(o, r, .12, .28, [['bp', 1400, .6]]); press(o, 1.5); }

const KIT = {
  36: [.5, (o, r, v) => { drop(o, 49, [1500, .0032], [150, .024], .46); burst(o, r, .012, .22 * v, [['hp', 2500, .7]]); press(o, 2.1); biquad(o, 'peak', 3200, .8, 3); biquad(o, 'peak', 260, .9, -4); }],
  38: [.5, (o, r, v) => { drop(o, 196, [500, .004], [70, .02], .16, .8); ring(o, 331, .35, .1); burst(o, r, .26, .8 * (.6 + .4 * v), [['hp', 1100, .7], ['peak', 4600, .6, 5]]); clap(o, r, .6); press(o, 1.8); }],
  39: [.6, (o, r) => { clap(o, r, 1); press(o, 1.3); }],
  37: [.15, (o, r) => { ring(o, 1720, 1, .05); ring(o, 820, .7, .04); burst(o, r, .02, .5, [['hp', 2000, .7]]); }],
  42: [.16, (o, r) => metal(o, r, HAT, 3200, 120, .7)], 46: [.7, (o, r) => metal(o, r, AIR, 2600, 160, .7)], 54: [.2, (o, r) => { burst(o, r, .09, 1, [['hp', 5200, .8], ['peak', 8000, 1, 4]], { rise: .012 }); }],
  49: [3.6, (o, r) => metal(o, r, CRASH, 420, 340, .75)], 51: [1.6, (o, r) => { metal(o, r, RIDE, 1200, 200, .4); for (const [f, a] of [[3120, .1], [4480, .08], [5790, .06]]) ring(o, f, a, .5); }],
  56: [.3, (o, r) => { for (const f of [562, 845]) for (let h = 1; h < 12; h += 2) ring(o, f * h, 1 / h, .22 / h ** .4); biquad(o, 'bp', 1100, .5); }],
  // the end of a build: a sub falling away under a wave of noise that closes
  57: [3.9, (o, r) => { drop(o, 29, [240, .012], [62, .45], 2.6, 1); const x = noise(r, 3.9, 3); let y = 0, z = 0; for (let i = 0; i < x.length; i++) { const c = 1 - Math.exp(-TAU * (180 + 9000 * Math.exp(-i / SR / .28)) / SR); y += (x[i] - y) * c; z += (y - z) * c; o[i] += z * .9; } const c = buf(3.9); metal(c, r, CRASH, 420, 260, .6); mix(o, c, .35); press(o, 1.4); }],
  // a crash played backwards, 1.8 s long: start it that much before the beat it should land on
  55: [1.85, (o, r) => { const c = buf(1.8); metal(c, r, CRASH.map(b => b && [b[0], b[1] * .8]), 420, 300, .75); for (let i = 0; i < c.length; i++) o[i] = c[c.length - 1 - i] * Math.min(1, i / 9000); }],
  52: [.5, (o, r) => { drop(o, 180, [5200, .035], [0, 1], .3, .8); burst(o, r, .2, .3, [['hp', 3000, .7]]); press(o, 1.4); }],   // a zap
  59: [1.2, (o, r) => { metal(o, r, RIDE, 1700, 160, .5); }],
  41: [.8, (o, r) => tom(o, r, 72)], 43: [.8, (o, r) => tom(o, r, 88)], 45: [.75, (o, r) => tom(o, r, 108)], 47: [.7, (o, r) => tom(o, r, 134)], 48: [.65, (o, r) => tom(o, r, 164)], 50: [.6, (o, r) => tom(o, r, 200)],
};
function clap(o, r, g) { const f = [['hp', 700, .7], ['peak', 1250, 1.1, 9], ['lp', 9000, .7]]; for (const at of [0, .0105, .0205]) burst(o, r, .02, g * .8, f, { at }); burst(o, r, .26, g * .55, f, { at: .03 }); }
/** [which acoustic piece, how much faster, how squashed, treble limit, seconds, how even in level] */
const BREAK = { 35: [36, 1.12, 2.2, 7000, .32], 40: [38, 1.17, 3, 11000, .42], 44: [42, 1.1, 1.6, 12000, .3, .2], 53: [51, 1.1, 1.6, 11000, 1.6, .25] };
const LEVEL = { 35: -1, 36: 0, 37: -9, 38: -2, 39: -6, 40: -2, 41: -3, 42: -14, 43: -3, 44: -14, 45: -3, 46: -11, 47: -3, 48: -3, 49: -7, 50: -3, 51: -13, 52: -9, 53: -13, 54: -15, 55: -9, 56: -11, 57: -1, 59: -14 };
const PAN = { 41: .7, 43: .62, 45: .55, 47: .45, 48: .38, 50: .3, 42: .56, 46: .56, 54: .3, 49: .36, 51: .64, 59: .36, 55: .4, 52: .5 };

/** Key 55 with how.turned: { secs, low }: another cymbal played backwards, longer or shorter, and nothing below low Hz. */
const turned = ({ secs, low = 420 }) => (o, r) => { const c = buf(secs); metal(c, r, CRASH.map(b => b && [b[0], b[1] * .8 * secs / 1.8]), low, 300, .75); for (let i = 0; i < c.length; i++) o[i] = c[c.length - 1 - i] * Math.min(1, i / (secs * 5000)); };
/** What is left of a hit once the squash has lifted the room behind it: whole for so many seconds, then 60 dB down in so many. */
const TIGHT = { 35: [.08, .22], 40: [.045, .16], 44: [.025, .09], 53: [.2, .7] };
/** how, for the break only: { fast, by, top }, its speed, squash and treble limit, each times this. room: how much of the drummer's room, 1 is all of it. tight: 1 cuts the tails, .5 leaves them twice as long. */
export function dance(key, vel, variant = 0, how = {}) {
  const v = vel / 127, br = BREAK[key]; let l, r;
  if (br) {
    const [from, speed, squash, treble, secs, even = .55] = br, fast = speed * (how.fast ?? 1), by = squash * (how.by ?? 1), top = treble * (how.top ?? 1), a = acoustic(from, vel, variant, how.room), n = Math.round(secs * SR); [l, r] = [a.l, a.r].map(x => { const o = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * fast, k = p | 0; o[i] = (x[k] || 0) + ((x[k + 1] || 0) - (x[k] || 0)) * (p - k); } return o; });
    let pk = 0; for (const o of [l, r]) for (const x of o) pk = Math.max(pk, Math.abs(x)); for (const o of [l, r]) { let e = 0; for (let i = 0; i < n; i++) { const x = o[i] / pk; e = Math.max(Math.abs(x), e * .9994); o[i] = Math.tanh(x / Math.max(.16, e) ** even * by); } biquad(o, 'lp', top, .8); biquad(o, 'hp', 60, .7); for (let i = 0; i < n; i++) o[i] = Math.round(o[i] * 700) / 700 * (1 - (i / n) ** 3); if (how.tight) { const [full, t60] = TIGHT[key], a = full / how.tight * SR, g = -6.91 / (t60 / how.tight * SR); for (let i = Math.ceil(a); i < n; i++) o[i] *= Math.exp(g * (i - a)); } }
  } else { const [secs, make] = key === 55 && how.turned ? [how.turned.secs + .05, turned(how.turned)] : KIT[key], o = buf(secs), rr = rng(46000 + key); rr.fixed = rng(47000 + key); rr.loose = 0; make(o, rr, v); if (v < .75) biquad(o, 'lp', 4000 + 17000 * v, .6); const p = PAN[key] ?? .5; l = o.map(x => x * Math.sqrt(1 - p) * 1.18); r = o.map(x => x * Math.sqrt(p) * 1.18); }
  let pk = 0; for (const o of [l, r]) for (const x of o) pk = Math.max(pk, Math.abs(x)); const g = dB(LEVEL[key]) * .84 / pk, n = l.length, fade = Math.round(Math.min(.2, n / SR * .15) * SR); for (const o of [l, r]) for (let i = 0; i < n; i++) o[i] *= g * clamp((n - 1 - i) / fade, 0, 1);
  return { l, r, release: 3, oneShot: true, choke: [42, 44, 46].includes(key) ? 2 : 0 };
}
