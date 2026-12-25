// A rack of drum machines. Every piece is a small formula with settings, `machine()` deals them for a whole song, and from then on the kit is the same at every hit, as machines are.
// A kit: { 36: kick, 37: rim, 38: snare, 39: clap, 42: closed hat, 46: open hat, tom }. The break, the crashes and the rides stay with dance.js and drums.js.
import { SR, TAU, dB, buf, rng, ring, noise, biquad, mix, clamp, loudness } from './dsp.js';
import { bed, plate } from './drums.js';
import { cycle, read } from './club.js';

const peak = o => { let p = 0; for (const x of o) p = Math.max(p, Math.abs(x)); return p || 1; }, press = (o, by) => { const p = peak(o); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] / p * by); };
/** A sine that falls to f: from `up` Hz above it in about `fast` seconds, and from `snap` Hz above that in no time. */
function fall(o, f, up, fast, snap, t60, amp = 1) { let p = 0, a = amp; const g = 10 ** (-3 / (t60 * SR)); for (let i = 0; i < o.length; i++) { const t = i / SR; p += TAU * (f + up * Math.exp(-t / fast) + snap * Math.exp(-t / .003)) / SR; o[i] += Math.sin(p) * a; a *= g; } }
const hiss = (o, r, t60, g, filters, at = 0) => { const x = noise(r, o.length / SR, t60, { at }); for (const f of filters) biquad(x, ...f); mix(o, x, g); };
/** Kept open for `hold` seconds, then shut: what a gate does to a room. */
const gate = (o, hold) => { const a = Math.round(hold * SR), n = Math.round(.03 * SR); for (let i = a; i < o.length; i++) o[i] *= clamp(1 - (i - a) / n, 0, 1); };
const SIX = [205.3, 304.4, 369.6, 522.7, 540, 800], BED = [0, 0, [-38, .05], [-26, .06], [-12, .07], [-3, .07], [0, .06]];

const MAKE = {
  // f Hz, up, fast, snap: how it falls there; t: seconds to die away; click: the beater, at `hz`; hot: how overdriven; room: a gated room of so many seconds
  kick(o, r, { f, up, fast, snap, t, click, hz, hot, room }) { fall(o, f, up, fast, snap, t); if (room) { const x = noise(r, o.length / SR, .5); biquad(x, 'bp', 420, .5); mix(o, x, .22); gate(o, room); } press(o, hot); hiss(o, r, .012, click, [['bp', hz, .6]]); biquad(o, 'peak', 280, .9, -3); },
  // f: the two notes of the shell; t: how long they last; shell: how loud; wires: seconds of rattle, between `low` and `high` Hz; room: gated, in seconds
  snare(o, r, { f, t, shell, wires, low, high, hot, room }) { fall(o, f[0], f[0] * .35, .012, 160, t, shell); ring(o, f[1], shell * .5, t * .7); hiss(o, r, wires, 1, [['hp', low, .7], ['lp', high, .7], ['peak', Math.sqrt(low * high) * 1.3, .7, 4]]); hiss(o, r, .012, .5, [['hp', 2500, .7]]); if (room) { hiss(o, r, 1.6, .55, [['hp', 260, .6], ['lp', 6500, .6]], .004); gate(o, room); } press(o, hot); },
  // n hands, `apart` seconds from each other, around f Hz, and a tail
  clap(o, r, { n, apart, f, q, t, tail, high }) { const F = [['hp', f * .55, .7], ['peak', f, q, 9], ['lp', high, .7]]; for (let i = 0; i < n; i++) hiss(o, r, .02, .8, F, i * apart); hiss(o, r, t, tail, F, n * apart); press(o, 1.3); },
  rim(o, r, { f, t }) { ring(o, f[0], 1, t); ring(o, f[1], .7, t * .8); hiss(o, r, .012, .4, [['hp', 2000, .7]]); press(o, 1.4); },
  // squares: six cheap oscillators, as old machines have it, a: how much of them against real metal; t: seconds, low: Hz where it begins, base: how high they are tuned
  hat(o, r, { squares, base, low, high, t }) { if (squares) { const x = buf(o.length / SR), g = 10 ** (-3 / (t * SR)); for (const f of SIX) { const w = f * base, c = cycle(w, true), p = r(); let a = squares; for (let i = 0; i < x.length; i++) { x[i] += read(c, p + w * i / SR) * a; a *= g; } } biquad(x, 'hp', low, .9); biquad(x, 'hp', low, .7); mix(o, x, 1.6); }
    if (squares < 1) { const T = BED.map(b => b && [b[0], b[1] * t / .13]), x = buf(o.length / SR); bed(x, r, T, .7); plate(x, r, T, 2600 * base, 110, .8); biquad(x, 'hp', low * .6, .7); mix(o, x, 1 - squares); } biquad(o, 'lp', high, .7); },
  // f: the lowest; the others keep the distances of dance.js
  tom(o, r, { f, up, t, skin, hot, room }, key) { const k = { 41: 1, 43: 1.22, 45: 1.5, 47: 1.86, 48: 2.28, 50: 2.78 }[key]; fall(o, f * k, f * k * up, .06, 90, t / k ** .3); hiss(o, r, .12, skin, [['bp', 1300, .6]]); if (room) { hiss(o, r, 1, .3, [['bp', 700, .4]]); gate(o, room); } press(o, hot); },
};
const PIECE = { 36: ['kick', 1.6], 37: ['rim', .14], 38: ['snare', .7], 39: ['clap', .7], 42: ['hat', .3], 46: ['hat', 1.1], ...Object.fromEntries([41, 43, 45, 47, 48, 50].map(k => [k, ['tom', 1.2]])) };
/** Kicks and toms are set by their peak, everything else by how loud it is to the ear, so that one machine can take the place of another. */
const LEVEL = { 36: -1.5, 37: -30, 38: -18, 39: -22.5, 42: -33.5, 46: -26.5 }, PAN = { 41: .7, 43: .62, 45: .55, 47: .45, 48: .38, 50: .3, 42: .56, 46: .56 };
export const RACK_KEYS = Object.keys(PIECE).map(Number);
const span = (r, [a, b]) => +(a * (b / a) ** r()).toPrecision(3), deal = (r, P) => Object.fromEntries(Object.entries(P).map(([k, v]) => [k, Array.isArray(v) ? Array.isArray(v[0]) ? v.map(x => span(r, x)) : span(r, v) : v]));
/** The families. [a, b]: anything in between, by the song's dice. */
export const MACHINES = {
  // the deep one: long sines, tiny snare, tin hats
  eight: { 36: { f: [44, 56], up: [30, 60], fast: [.012, .03], snap: [150, 500], t: [.5, 1.25], click: [.03, .12], hz: [1500, 3500], hot: [1.05, 1.9], level: -1 }, 38: { f: [[165, 195], [310, 350]], t: [.1, .2], shell: [.7, 1.1], wires: [.12, .24], low: [900, 1800], high: [8000, 12000], hot: [1.05, 1.5] }, 39: { n: 3, apart: [.0095, .0115], f: [950, 1250], q: [1, 1.6], t: [.18, .36], tail: [.45, .7], high: [6500, 10000] }, 37: { f: [[1650, 1800], [450, 520]], t: [.03, .05] }, hat: { squares: 1, base: [.94, 1.12], low: [6200, 8200], high: [12000, 17000] }, 42: { t: [.05, .1] }, 46: { t: [.3, .75] }, tom: { f: [68, 92], up: [.35, .6], t: [.35, .7], skin: [.05, .15], hot: [1.1, 1.5] } },
  // the hard one, for the club
  nine: { 36: { f: [46, 57], up: [110, 200], fast: [.018, .034], snap: [900, 1900], t: [.28, .55], click: [.12, .35], hz: [2200, 4500], hot: [1.5, 2.8] }, 38: { f: [[185, 225], [300, 350]], t: [.1, .17], shell: [.7, 1.1], wires: [.18, .34], low: [900, 1700], high: [9000, 14000], hot: [1.4, 2.2] }, 39: { n: 3, apart: [.0095, .012], f: [1050, 1500], q: [.9, 1.4], t: [.2, .4], tail: [.45, .65], high: [8000, 12000] }, 37: { f: [[1700, 1900], [500, 820]], t: [.03, .05] }, hat: { squares: 0, base: [.9, 1.3], low: [4000, 7500], high: [14000, 18000] }, 42: { t: [.07, .13] }, 46: { t: [.4, .8] }, tom: { f: [70, 96], up: [.7, 1.1], t: [.4, .65], skin: [.2, .35], hot: [1.3, 1.9] } },
  // the one that has real drums in it, as eight-bit memory kept them: dry, short, a little dull
  linn: { 36: { f: [58, 74], up: [70, 130], fast: [.012, .024], snap: [300, 800], t: [.16, .28], click: [.25, .5], hz: [1800, 3200], hot: [1.3, 2] }, 38: { f: [[175, 215], [270, 330]], t: [.12, .22], shell: [.9, 1.3], wires: [.2, .34], low: [500, 1000], high: [6000, 9000], hot: [1.3, 2] }, 39: { n: 4, apart: [.008, .012], f: [1000, 1400], q: [.8, 1.2], t: [.14, .24], tail: [.6, .9], high: [6000, 9000] }, 37: { f: [[1500, 1900], [760, 980]], t: [.04, .07] }, hat: { squares: 0, base: [1, 1.4], low: [4500, 7000], high: [9500, 13000] }, 42: { t: [.06, .11] }, 46: { t: [.35, .6] }, tom: { f: [74, 100], up: [.4, .7], t: [.5, .8], skin: [.25, .45], hot: [1.2, 1.6] } },
  // the polite one, thin and quick
  seven: { 36: { f: [54, 66], up: [80, 150], fast: [.01, .02], snap: [500, 1100], t: [.14, .26], click: [.2, .45], hz: [2500, 5000], hot: [1.4, 2.2] }, 38: { f: [[190, 240], [330, 400]], t: [.08, .14], shell: [.6, .9], wires: [.13, .22], low: [1300, 2200], high: [8000, 12000], hot: [1.2, 1.7] }, 39: { n: 3, apart: [.009, .012], f: [1200, 1700], q: [1, 1.6], t: [.12, .22], tail: [.5, .7], high: [8000, 11000] }, 37: { f: [[1800, 2200], [900, 1100]], t: [.03, .05] }, hat: { squares: [.35, .6], base: [1, 1.4], low: [6000, 8500], high: [12000, 16000] }, 42: { t: [.04, .08] }, 46: { t: [.25, .5] }, tom: { f: [80, 105], up: [.4, .7], t: [.35, .55], skin: [.15, .3], hot: [1.2, 1.6] } },
  // the rhythm box of a lounge organ: soft taps
  box: { 36: { f: [52, 66], up: [10, 30], fast: [.01, .02], snap: [60, 250], t: [.14, .3], click: [.02, .08], hz: [1000, 2200], hot: [1.02, 1.3] }, 38: { f: [[180, 230], [330, 420]], t: [.05, .1], shell: [.5, .8], wires: [.07, .14], low: [1800, 3000], high: [7000, 10000], hot: [1.02, 1.3] }, 39: { n: 2, apart: [.009, .012], f: [1200, 1600], q: [.8, 1.2], t: [.1, .16], tail: [.5, .7], high: [6000, 9000] }, 37: { f: [[1700, 2300], [900, 1200]], t: [.03, .06] }, hat: { squares: [.6, 1], base: [1.1, 1.6], low: [6500, 9000], high: [10000, 14000] }, 42: { t: [.03, .07] }, 46: { t: [.2, .4] }, tom: { f: [90, 125], up: [.1, .25], t: [.18, .35], skin: [.02, .08], hot: [1.02, 1.2] } },
  // big hair: drums in a gated room
  gated: { 36: { f: [52, 64], up: [90, 160], fast: [.014, .026], snap: [500, 1200], t: [.3, .45], click: [.25, .5], hz: [2200, 3800], hot: [1.4, 2.2], room: [.16, .26] }, 38: { f: [[165, 200], [270, 320]], t: [.16, .26], shell: [.9, 1.2], wires: [.3, .5], low: [500, 1000], high: [7500, 11000], hot: [1.4, 2.2], room: [.2, .36] }, 39: { n: 4, apart: [.009, .013], f: [1000, 1400], q: [.8, 1.2], t: [.3, .5], tail: [.6, .85], high: [7000, 10000] }, 37: { f: [[1600, 1900], [780, 980]], t: [.05, .08] }, hat: { squares: 0, base: [.95, 1.3], low: [4500, 7000], high: [12000, 16000] }, 42: { t: [.06, .11] }, 46: { t: [.4, .7] }, tom: { f: [66, 88], up: [.5, .9], t: [.7, 1], skin: [.3, .5], hot: [1.4, 2], room: [.35, .6] } },
};
/** One machine of a family, set by the dice r (a function that gives 0 to 1). */
export function machine(name, r) { const M = MACHINES[name], hat = deal(r, M.hat); return { 36: deal(r, M[36]), 37: deal(r, M[37]), 38: deal(r, M[38]), 39: deal(r, M[39]), 42: { ...hat, ...deal(r, M[42]) }, 46: { ...hat, ...deal(r, M[46]) }, tom: deal(r, M.tom) }; }
let plain;
export function rack(key, vel, variant = 0, how) {
  how ??= plain ??= machine('nine', rng(1)); const [kind, secs] = PIECE[key], P = how[key] ?? how[kind], o = buf(secs), r = rng(61000 + key), v = vel / 127; r.fixed = rng(62000 + key); r.loose = 0; MAKE[kind](o, r, P, key); if (v < .75) biquad(o, 'lp', 4000 + 17000 * v, .6); biquad(o, 'hp', 22, .7);
  let n = o.length; const p = peak(o); while (n > 2000 && Math.abs(o[n - 1]) < p * 4e-4) n--; const x = o.subarray(0, n), g = Math.min(.97 / p, kind === 'kick' ? dB(LEVEL[36] + (P.level ?? 0)) / p : kind === 'tom' ? dB(-3) / p : dB(LEVEL[key]) / loudness(o, o)), fade = Math.round(Math.min(.1, n / SR * .15) * SR); for (let i = 0; i < n; i++) x[i] *= g * clamp((n - 1 - i) / fade, 0, 1);
  const a = PAN[key] ?? .5, l = x.map(y => y * Math.sqrt(1 - a) * 1.18), R = x.map(y => y * Math.sqrt(a) * 1.18); let q = Math.max(peak(l), peak(R)); if (q > .98) for (const b of [l, R]) for (let i = 0; i < n; i++) b[i] *= .98 / q;
  return { l, r: R, release: 3, oneShot: true, choke: kind === 'hat' ? 2 : 0 };
}
