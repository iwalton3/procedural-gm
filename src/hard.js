// Sounds for hardstyle and hardcore. The kick is a drum with a note in it: a click, a body that falls to its note, and a tail that holds the note, distorted twice with filters in between. How long
// the tail lasts is how long the note is held, so whoever plays it can cut it short. And a synth that screams, through two bands of a throat. Machines: the same key is always the same sound.
import { SR, TAU, hz, clamp, lerp, rng, biquad } from './dsp.js';
import { cycle, read, closing } from './club.js';

const X = 4;   // everything loud is computed four times as fine, or the harmonics fold back and whistle
/** A filter at the finer rate that keeps nothing between calls. */
function eq(x, type, f, q = .7, gain = 0) { const w = TAU * f / SR / X, cs = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (gain / 40), a0 = type === 'peak' ? 1 + al / A : 1 + al, a1 = -2 * cs / a0, a2 = (type === 'peak' ? 1 - al / A : 1 - al) / a0, [b0, b1, b2] = (type === 'lp' ? [(1 - cs) / 2, 1 - cs, (1 - cs) / 2] : type === 'hp' ? [(1 + cs) / 2, -1 - cs, (1 + cs) / 2] : [1 + al * A, -2 * cs, 1 - al * A]).map(b => b / a0); let p = 0, r = 0; for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + p; p = b1 * v - a1 * y + r; r = b2 * v - a2 * y; x[i] = y; } return x; }
/** A band whose middle moves from one place to another, added to the sound: what makes a tail speak. */
function talks(x, [from, to, secs, much]) { let u = 0, v = 0; const k = .32; for (let a = 0; a < x.length; a += 64) { const g = Math.tan(Math.PI * (to + (from - to) * Math.exp(-a / SR / X / secs)) / SR / X), h = 1 / (1 + g * (g + k)); for (let i = a; i < Math.min(x.length, a + 64); i++) { const hi = (x[i] - (g + k) * u - v) * h, b = g * hi, bp = b + u, l = g * bp, lo = l + v; u = bp + b; v = lo + l; x[i] += bp * k * much; } } return x; }
/** Every fourth sample, after a filter that lets nothing through that could fold back. */
function fewer(x, n) { for (const q of [.54, 1.3]) eq(x, 'lp', 15000, q); const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = x[i * X] ?? 0; return o; }

/** The families of the kick. up, fast: Hz it begins above its note and the seconds it falls in; snap: the same for the first moment; punch: how much stronger the first tenth of a second is; first, second: how hard it is driven, dB; mid, more: the Hz that are raised in between, and by how many dB;
 *  talk: [Hz, Hz, seconds, strength]; low: how much of the clean note stays under it, warm: and of its octave, which is what headphones call bass; grit: how much of the dirt is on top of them; click, at: the beater, and its Hz; top: treble limit; sink: half steps the tail sinks by, for a kick that is more hammer than bass; long: seconds the tail holds, ebb: seconds in which its dirt goes, so that the note is what stays */
export const STOMPS = {
  dry: { up: [150, 210], fast: [.016, .024], snap: [700, 1300], punch: [1.2, 1.8], first: [13, 17], second: [9, 13], mid: [650, 1000], more: [7, 10], low: [.4, .56], click: [.6, .85], at: [1300, 2000], top: [4600, 6000], long: [1.2, 1.8], ebb: [.3, .5], warm: [.45, .65], grit: [.74, .84] },
  proud: { up: [170, 240], fast: [.022, .034], snap: [600, 1200], punch: [1, 1.6], first: [17, 21], second: [12, 16], mid: [700, 1050], more: [11, 14], talk: [[1300, 1800], [560, 800], [.09, .16], [1, 1.8]], low: [.75, 1], click: [.7, 1], at: [1700, 2600], top: [4800, 6400], long: [1.4, 2.2], ebb: [.45, .8], warm: [.65, .95], grit: [.54, .66] },
  raw: { up: [190, 280], fast: [.026, .04], snap: [600, 1100], punch: [.5, .8], first: [19, 24], second: [13, 18], mid: [900, 1500], more: [10, 14], talk: [[1500, 2200], [420, 700], [.07, .16], [2.4, 4]], low: [.68, .92], click: [.55, .8], at: [1800, 2600], top: [4600, 5800], long: [1.4, 2.4], ebb: [.35, .6], warm: [.6, .9], grit: [.58, .72] },
  club: { up: [150, 210], fast: [.018, .028], snap: [800, 1500], punch: [1.4, 2], first: [13, 17], second: [8, 12], mid: [800, 1200], more: [6, 9], low: [.48, .66], click: [.55, .8], at: [2000, 3000], top: [5200, 7000], long: [.5, .8], ebb: [.3, .5], warm: [.45, .7], grit: [.72, .84] },
  // no drum, only what lies between the drums (offbass). Its mouth hardly opens: from 380 to 1150 Hz it said "wa" on every note
  between: { up: 0, fast: .02, snap: 0, punch: 0, first: [17, 22], second: [13, 18], mid: [640, 820], more: [8, 10], low: [.34, .44], click: 0, at: 2000, top: [3600, 5200], long: [2.4, 3.4], ebb: [3, 4], talk: [[500, 620], [700, 820], [.16, .24], [.5, .9]], warm: [.6, .85], grit: [.9, 1.1] },
  hammer: { up: [230, 330], fast: [.045, .075], snap: [500, 1000], punch: [.8, 1.3], first: [22, 28], second: [13, 17], mid: [520, 900], more: [9, 12], low: [.6, .85], click: [.7, 1], at: [1500, 2400], top: [4400, 5600], sink: [2, 5], long: [.35, .6], ebb: [.25, .4], warm: [.4, .7], grit: [.55, .7] },
};
const deal = (r, P) => Object.fromEntries(Object.entries(P).map(([k, v]) => [k, !Array.isArray(v) ? v : Array.isArray(v[0]) ? v.map(x => +lerp(...x, r()).toPrecision(3)) : +lerp(...v, r()).toPrecision(3)]));
/** One kick of a family, set by the dice r (a function that gives 0 to 1). It belongs into song.how.stomp. */
export const kickOf = (name, r) => deal(r, STOMPS[name]);
let plain, lying;
/** how: what kickOf() deals, and for single notes bare: 1, only the tail, without a beater, that swells instead: the bass between the kicks. */
export function stomp(key, vel, take = 0, held = 1.5, how = {}) {
  plain ??= deal(() => .5, STOMPS.proud); const { up, fast, snap, punch, first, second, mid, more, talk, low, warm = 0, grit = .8, click, at, top, sink = 0, long, ebb, bare } = { ...plain, ...how }, v = vel / 127, f = hz(key), secs = clamp(held + .3, .6, 2), n = Math.ceil(secs * SR), m = n * X, x = new Float32Array(m), under = new Float32Array(m), g1 = 10 ** ((first - 5 * (1 - v)) / 20), g2 = 10 ** ((second - 4 * (1 - v)) / 20), rough = grit * 2 ** ((33 - key) / 15); let p = 0;   // of a deep note a small loudspeaker plays only the dirt
  for (let i = 0; i < m; i++) { const t = i / SR / X, down = sink ? 2 ** (-sink / 12 * (1 - Math.exp(-t / .22))) : 1; p += (f * down + (bare ? 0 : up * Math.exp(-t / fast) + snap * Math.exp(-t / .0028))) / SR / X; const a = (bare ? 1 - Math.exp(-t / .035) : 1 + punch * Math.exp(-t / .05)) * Math.exp(-t / long), y = Math.sin(TAU * p); under[i] = (y + warm * Math.sin(2 * TAU * p)) * Math.min(1.25, a); x[i] = Math.tanh(g1 * y * a + .3) - .291; }
  eq(x, 'hp', 90, .6); eq(x, 'peak', 300, .8, -5); eq(x, 'peak', mid, .75, more); if (talk) talks(x, talk);
  for (let i = 0; i < m; i++) x[i] = Math.tanh(g2 * x[i]); eq(x, 'hp', 80, .6); eq(x, 'peak', 3300, .8, -5); for (const q of [.54, 1.3]) eq(x, 'lp', top, q);
  for (let i = 0; i < m; i++) x[i] = Math.tanh(rough * x[i] * Math.exp(-i / SR / X / ebb) + low * under[i]);
  // the beater comes after everything that squashes, and for a moment the rest makes room for it, or nobody would hear a drum
  if (!bare) { const r = rng(52000), c = new Float32Array(Math.round(.03 * SR * X)); let q = 0; for (let i = 0; i < c.length; i++) { const t = i / SR / X; q += at * (1 + 1.6 * Math.exp(-t / .0012)) / SR / X; c[i] = (Math.sin(TAU * q) + .5 * (r() * 2 - 1)) * Math.exp(-t / .0045); } eq(c, 'lp', 5200, .6); eq(c, 'hp', 600, .6); for (let i = 0; i < c.length; i++) x[i] = x[i] * (1 - .5 * Math.exp(-i / SR / X / .007)) + c[i] * click * 1.5 * v; }
  const l = fewer(x, n); for (let i = 0; i < 12; i++) l[i] *= i / 12; return { l, r: l, release: .012 };
}
/** The bass between the kicks: the same tail without a drum in front of it, and it swells. An instrument of its own, so that it can be set and mixed apart. */
export const offbass = (key, vel, take, held, how) => stomp(key, vel, take, held, { ...(lying ??= deal(() => .5, STOMPS.between)), ...how, bare: 1 });

/** What a scream says: where the two bands of its throat go, in Hz, how many seconds that takes, and by how many half steps the note is missed at first. */
const WORD = { wow: [[320, 900], [700, 1500], .07, -5], yeah: [[340, 820], [2150, 1250], .09, -2], how: [[880, 380], [1500, 720], .11, 0], oi: [[460, 330], [780, 2050], .12, 3], ay: [[760, 420], [1300, 2100], .1, -12], no: [[420, 640], [900, 1000], .2, 0] };
export const WORDS = Object.keys(WORD);
/** Two saws and a square an octave below, far too loud into a throat of two bands, and that far too loud again. how: { say: a word of WORDS, dirt: times what it has, open: times the Hz of its throat, wide: cents between the saws, quiver: how much a long note shakes }. */
export function scream(key, vel, take = 0, held = 1, { say = 'wow', dirt = 1, open = 1, wide = 11, quiver = 1 } = {}) {
  const [one, two, secs, miss] = WORD[say], v = vel / 127, f = hz(key), n = Math.ceil(clamp(held + .3, .6, 4) * SR), x = new Float32Array(n), T = cycle(f * 1.3), S = cycle(f * .7, true), wa = 2 ** (-wide / 1200), wb = 2 ** (wide / 1200); let p = .1, q = .43, r = .7;
  for (let i = 0; i < n; i++) { const t = i / SR, w = f * 2 ** ((miss * Math.exp(-t / .022) + .35 * quiver * clamp((t - .28) / .3, 0, 1) * Math.sin(TAU * 6.4 * t)) / 12) / SR; p += w * wa; q += w * wb; r += w * .5; x[i] = Math.tanh((read(T, p) + read(T, q) + .7 * read(S, r)) * 1.5); }
  const o = new Float32Array(n); for (const [[a, b], g] of [[one, 1], [two, .8]]) { let u = 0, z = 0; const k = .22; for (let c = 0; c < n; c += 16) { const at = (b + (a - b) * Math.exp(-c / SR / secs)) * open, h = Math.tan(Math.PI * clamp(at, 100, 3000) / SR), m = 1 / (1 + h * (h + k)); for (let i = c; i < Math.min(n, c + 16); i++) { const hi = (x[i] - (h + k) * u - z) * m, y = h * hi, bp = y + u, l = h * bp; u = bp + y; z = l + l + z; o[i] += bp * k * g * 2.4; } } }
  for (let i = 0; i < n; i++) o[i] = Math.tanh((o[i] + .1 * x[i]) * 3.2 * dirt * lerp(.7, 1.1, v)) * Math.min(1, i / 70) * (.72 + .28 * Math.exp(-i / SR / .12)); biquad(o, 'hp', 170, .7); biquad(o, 'peak', 3500, .7, -4); closing(o, () => 6400); return { l: o, r: o, release: .035 };
}
