// The drum machine. Its swooping kick and toms are part of the charm; for a real kit see kit.js.
// GM drum map, keys 35-59. Each drum is a few ringing modes plus a "bed" of noise.
// The bed is a table of seven frequency bands, [level dB, seconds to fall 30 dB], because in real drums
// every band dies at its own speed. That one idea does most of the work here, cymbals included.
// No two hits are alike: `r` is new for each variant and nudges level, length and strike position. What belongs to the
// instrument itself (a cymbal's set of tones) comes from `r.fixed`, which is the same every time.
import { SR, TAU, dB, buf, rng, ring, together, biquad, noise, mix, lerp, clamp } from './dsp.js';

const EDGE = [40, 120, 300, 800, 2000, 5000, 9000, 16000], MID = EDGE.slice(1).map((b, i) => Math.sqrt(b * EDGE[i]));
export function bed(o, r, table, gain = 1, opt = {}) {
  table.forEach((t, i) => {
    if (!t) return; const lev = t[0] + (r() - .5) * 3 * r.loose, t30 = t[1] * (1 + (r() - .5) * .22 * r.loose), slow = opt.bloom ? opt.bloom[i] : 0, x = noise(r, o.length / SR, t30 * 2, slow ? { ...opt, rise: slow } : opt); for (let k = 0; k < 2; k++) { biquad(x, 'hp', EDGE[i], .6); biquad(x, 'lp', EDGE[i + 1], .6); }
    const a = Math.round(((opt.at || 0) + slow) * SR), n = Math.min(x.length, a + 1300); let e = 0; for (let j = a; j < n; j++) e += x[j] * x[j];
    mix(o, x, gain * dB(lev) * .7 / Math.sqrt(e / (n - a) + 1e-12));
  });
}
export const curve = (table, f, col) => { const T = table.map((t, i) => t && [Math.log(MID[i]), t[col]]).filter(Boolean), x = Math.log(f); if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x < T[i][0]) return lerp(T[i - 1][1], T[i][1], (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T.at(-1)[1]; };
/** Hundreds of unrelated tones following the same table: the metallic part of a cymbal. */
export function plate(o, r, table, lo, count, amp, bloom) { together([o], () => { for (let i = 0; i < count; i++) { const f = lo * (15000 / lo) ** r.fixed(), a = .2 + 1.6 * r.fixed() ** 2, t = .6 + .9 * r.fixed(); ring(o, f, amp * dB(curve(table, f, 0)) * a * dB((r() - .5) * 9 * r.loose) / Math.sqrt(count) * 3, curve(table, f, 1) * 2 * t, { phase: r() * TAU, rise: bloom ? Math.max(.001, curve(bloom.map(b => [b]), f, 0) * .5) : .001 }); } }); }
/** A sine that starts sharp and settles: a drumhead tightening back up. */
function thump(o, f0, f1, drop, t60, amp) { let p = 0, a = amp; const g = 10 ** (-3 / (t60 * SR)); for (let i = 0; i < o.length; i++) { p += TAU * (f1 + (f0 - f1) * Math.exp(-i / SR / drop)) / SR; o[i] += Math.sin(p) * a * Math.min(1, i / 40); a *= g; } }
const click = (o, r, v, g, f = 3000) => mix(o, biquad(noise(r, .012, .004), 'hp', f, .7), g * (.3 + v));

function kick(o, r, v, f) { thump(o, f * 2.6, f, .022, .36, 1); ring(o, f * 1.85, .5, .16); bed(o, r, [0, [-13, .07], [-19, .1], [-22, .1], [-16 + 6 * (v - .8), .06], [-25, .06], [-38, .05]]); click(o, r, v, .12, 1800); }
function snare(o, r, v, k) {
  const bend = 1 + (r() - .5) * .012 * r.loose;
  for (const [f, a, t] of [[178, .95, .3], [205, .5, .24], [331, .3, .2], [452, .2, .16], [610, .1, .1]]) ring(o, f * k * bend, a * dB((r() - .5) * 5 * r.loose), t, { rise: .0006 });
  bed(o, r, [0, [-9, .1], [-9, .14], [-11, .17], [-10, .18], [-13, .19], [-20, .17]]); click(o, r, v, .35);
}
function tom(o, r, f, v) {
  f *= 1 + (r() - .5) * .012 * r.loose; const hit = () => dB((r() - .5) * 6 * r.loose);
  thump(o, f * 1.28, f, .05, clamp(210 / f, 1.1, 2.6), 1); ring(o, f * 1.09, .4 * hit(), .9); ring(o, f * 1.62, .22 * hit(), .4); ring(o, f * 2.2, .2 * hit(), .32); ring(o, f * 2.9, .1 * hit(), .2);
  bed(o, r, [0, [-14, .2], [-9, .15], [-11, .13], [-13, .11], [-17, .08], [-27, .05]]); click(o, r, v, .1, 1500);
}
const HAT = [0, [-27, .12], [-19, .13], [-14, .13], [-5, .13], [-2, .12], [0, .1]], OPEN = [0, [-25, .5], [-14, .8], [-10, 1.1], [-3, 1.25], [-1, 1.15], [0, 1]];
const CRASH = [0, [-21, .95], [-4, .85], [-4, 1.4], [0, 1.55], [-1, 1.4], [-5, 1.1]], RIDE = [0, [-26, 1.3], [-18, 1.6], [-16, 1.7], [-5, 1.25], [-5, .75], [0, .4]];
const BELL = [0, [-26, .9], [-18, 1], [-14, 1.4], [-6, 1.1], [-3, .55], [-3, .3]], CHINA = [0, [-22, .65], [-13, 1], [-7, 1.05], [0, .92], [-4, .75], [-10, .75]], SPLASH = [0, [-35, .7], [-13, .52], [-5, .65], [-2, .78], [0, .8], [-3, .68]], TAMB = [0, 0, [-44, .2], [-30, .2], [-10, .24], [-2, .25], [0, .24]];
const short = (t, k) => t.map(b => b && [b[0], b[1] * k]);
function cymbal(o, r, t, count, lo = 300, wash = .55) { bed(o, r, t, wash, { rise: .002 }); plate(o, r, t, lo, count, .8); }
const modes = (o, r, list, t) => { for (const [f, a, k = 1] of list) ring(o, f, a * dB((r() - .5) * 5 * r.loose), t * k, { phase: f % 6 }); };

const KIT = {
  35: [.6, (o, r, v) => kick(o, r, v, 47)], 36: [.55, (o, r, v) => kick(o, r, v, 52)],
  37: [.3, (o, r, v) => { modes(o, r, [[342, .4], [1215, .8], [1760, .7], [3080, .55], [4200, .4]], .12); bed(o, r, [0, [-14, .06], [-8, .08], [-1, .1], [-2, .1], [-5, .1], [-13, .1]], .7); click(o, r, v, .6); }],
  38: [.7, (o, r, v) => snare(o, r, v, 1)], 40: [.6, (o, r, v) => snare(o, r, v, 1.18)],
  39: [.7, (o, r) => { const t = [0, [-24, .12], [-9, .15], [0, .17], [-3, .17], [-8, .14], [-11, .11]]; for (const at of [0, .011, .021]) bed(o, r, short(t, .07), .8, { at }); bed(o, r, t, .8, { at: .031 }); }],
  41: [2, (o, r, v) => tom(o, r, 60, v)], 43: [1.8, (o, r, v) => tom(o, r, 84, v)], 45: [1.7, (o, r, v) => tom(o, r, 102, v)], 47: [1.6, (o, r, v) => tom(o, r, 124, v)], 48: [1.5, (o, r, v) => tom(o, r, 146, v)], 50: [1.4, (o, r, v) => tom(o, r, 175, v)],
  42: [.4, (o, r, v) => { cymbal(o, r, HAT, 120, 1500, .8); click(o, r, v, .3); }], 44: [.35, (o, r) => cymbal(o, r, short(HAT, .75), 110, 1200, .8)], 46: [2.2, (o, r, v) => { cymbal(o, r, OPEN, 220, 500, .6); click(o, r, v, .3); }],
  49: [3, (o, r, v) => { cymbal(o, r, CRASH, 320, 380); click(o, r, v, .3); }], 57: [3, (o, r, v) => { cymbal(o, r, short(CRASH, 1.1), 320, 460); click(o, r, v, .3); }],
  55: [1.8, (o, r, v) => { cymbal(o, r, SPLASH, 240, 600); click(o, r, v, .3); }], 52: [2.4, (o, r) => { cymbal(o, r, CHINA, 260, 420, .7); let p = 0; for (const x of o) p = Math.max(p, Math.abs(x)); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] / p * 2); }],
  51: [2.8, (o, r, v) => { cymbal(o, r, RIDE, 240, 330, .4); modes(o, r, [[371, .1], [1030, .07], [2710, .12], [3512, .3], [6330, .12]], 2.4); click(o, r, v, .5, 5000); }], 59: [2.8, (o, r, v) => { cymbal(o, r, RIDE, 240, 400, .5); modes(o, r, [[440, .1], [928, .1], [3020, .16], [4034, .22]], 2.4); click(o, r, v, .4, 5000); }],
  53: [2.8, (o, r, v) => { cymbal(o, r, BELL, 160, 500, .25); modes(o, r, [[620, .1], [1752, .3], [2012, .35], [2790, 1], [3530, .6], [4290, .45, .7], [5210, .2, .5]], 2.3); click(o, r, v, .4, 5000); }],
  54: [.8, (o, r) => { for (const [at, g] of [[0, 1], [.022, .5], [.05, .35]]) bed(o, r, TAMB, .4 * g, { at }); plate(o, r, TAMB, 4500, 40, 1); }],
  56: [.6, (o, r, v) => { modes(o, r, [[486, 1], [512, .6], [806, .35, .8], [1985, .12, .6], [2490, .25, .7], [3664, .2, .6], [4650, .22, .5]], .24); bed(o, r, [0, [-24, .08], [-14, .06], [-14, .06], [-12, .05], [-14, .05], [-16, .03]]); click(o, r, v, .2); }],
};
const LEVEL = { 35: 0, 36: 0, 37: -8, 38: -2, 39: -6, 40: -2, 41: -3, 42: -13, 43: -3, 44: -16, 45: -3, 46: -11, 47: -3, 48: -3, 49: -7, 50: -3, 51: -12, 52: -9, 53: -11, 54: -13, 55: -9, 56: -9, 57: -7, 59: -12 };
const PAN = { 41: .62, 43: .57, 45: .5, 47: .46, 48: .42, 50: .36, 42: .38, 44: .38, 46: .38, 49: .3, 57: .7, 51: .66, 59: .7, 53: .66, 55: .4 };
export const DRUM_KEYS = Object.keys(KIT).map(Number);

/** variant 0 is the plain hit; 1, 2, 3... are other strokes on the same drum. */
export function drum(key, vel, variant = 0) {
  const [secs, make] = KIT[key], o = buf(secs), r = rng(9000 + key + variant * 131), v = vel / 127; r.fixed = rng(7000 + key); r.loose = variant ? 1 : 0; make(o, r, v);
  if (v < .8) biquad(o, 'lp', 5000 + 14000 * v, .6);
  let pk = 0; for (const x of o) pk = Math.max(pk, Math.abs(x)); const g = dB(LEVEL[key]) / pk, fade = Math.round(Math.min(.25, secs * .15) * SR);
  for (let i = 0; i < fade; i++) o[o.length - 1 - i] *= i / fade;
  const p = PAN[key] ?? .5, gl = g * Math.sqrt(1 - p) * 1.18, gr = g * Math.sqrt(p) * 1.18;   // 1.18: the hardest pan (.7) stays under full scale
  return { l: o.map(x => x * gl), r: o.map(x => x * gr), release: 3, oneShot: true, choke: [42, 44, 46].includes(key) ? 1 : 0 };
}
