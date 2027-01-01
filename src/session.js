// What session players brought to a studio around 1980, for city pop: a bass that is slapped, a thin guitar for sixteenths, and a lead that breathes. Why they are made like this, with sources: docs/research/v2-citypop.md
import { SR, TAU, hz, clamp, lerp, rng, gauss, noise, biquad, mix, astray } from './dsp.js';
import { glide } from './frets.js';
import { cycle, read, juno } from './club.js';
import { clean } from './garage.js';

// ---------------------------------------------------------------- the bass
// The thumb hits a string near the end of the neck, a finger hooks under another and lets it snap back, and in between the left hand kills the note and only the knock is left.
// One string as a waveguide of displacement in millimetres, with the frets under it as a limit on how far it may swing (Rank and Kubin 1997), stiff steel, two pickups, a small preamplifier.
/** For each string: how stiff it is, and how many seconds its lowest partial and those at 3 kHz ring when it is open. */
const OPEN = [28, 33, 38, 43], STEEL = [[1.2e-4, 7.5, .75], [7e-5, 7, .7], [4.5e-5, 6, .62], [2.6e-5, 5, .55]], SCALE = 864, LAST = 21;
/** How long an allpass of the first order holds back a wave of w radians a sample. */
const wait = (c, w) => 1 - 2 / w * Math.atan(c * Math.sin(w) / (1 + c * Math.cos(w)));
/** The string for a key when nobody says: the thumb likes the thick ones, a finger that pulls has the thin ones. */
export const stringFor = (key, pull) => { const can = [0, 1, 2, 3].filter(s => key >= OPEN[s] - .5); return !can.length ? 0 : pull ? can.at(-1) : can.find(s => key - OPEN[s] <= 9) ?? can.at(-1); };
/** how: { touch: thumb, pop, ghost (the left hand lies on the string), hammer (only the left hand), finger (plucked and never touching a fret), string, from and over: a slide, see frets.js,
 *  action: how high the strings are, times; old: 1 for new strings, less for worn ones; blend: 0 the pickup at the bridge, 1 the one at the neck; scoop: dB taken out of the middle; hot: how hard the amplifier is driven, times } */
export function slap(key, vel, take = 0, held = 2.4, { touch = 'thumb', string, from, over, action = 1, old = 1, blend = .5, scoop = 6, hot = 1, worn = 0, whose = 0 } = {}) {
  const v = vel / 127, r = rng(64000 + Math.round(key) * 7 + take * 977), pull = touch === 'pop', dead = touch === 'ghost', s = string ?? stringFor(key, pull), fret = Math.max(0, key - OPEN[s]), f = hz(key) * astray(key, worn, whose), [stiff, deep, high] = STEEL[s], near = 2 ** (-fret / 12), L = SCALE * near, wob = (x, by) => x * (1 + by * clamp(gauss(r), -2, 2));
  const B = stiff / near ** 2, w0 = TAU * f / SR, part = h => h * f * Math.sqrt((1 + B * h * h) / (1 + B)), M = 6;
  // what is lost on the way to and fro: a gain and one pole, from two decay times
  const T1 = deep * near ** .5, T2 = (dead ? .12 : high * near ** .3) * old, keep = 10 ** (-6 / (T2 * f)), c3 = Math.cos(TAU * 3000 / SR), q = (1 - keep * c3) / (1 - keep), a = q - Math.sqrt(q * q - 1), g = 10 ** (-3 / (T1 * f)), low = Math.atan(a * Math.sin(w0) / (1 - a * Math.cos(w0))) / w0;
  // stiffness: a chain that holds the low partials back until one near 1300 Hz is as sharp as on steel
  const K = Math.max(3, Math.round(1300 / f)), wK = TAU * part(K) / SR, late = SR / f - SR * K / part(K); let c0 = -.97, c1 = 0; for (let i = 0; i < 24; i++) { const m = (c0 + c1) / 2; if (M * (wait(m, w0) - wait(m, wK)) > late) c0 = m; else c1 = m; } const c = c1;
  const rest = SR / f - low - M * wait(c, w0), P = Math.floor(rest - .5), odd = rest - P, e = Math.sin((1 - odd) * w0 / 2) / Math.sin((1 + odd) * w0 / 2), at = mm => clamp(Math.round(mm / L * P / 2), 1, (P >> 1) - 1), u = new Float64Array(P);
  // ---- the stroke, as a shape on the string
  const spot = clamp(touch === 'hammer' ? L * .06 : (pull ? SCALE - 170 : touch === 'finger' ? SCALE - 120 : SCALE - 215) - (SCALE - L) + 12 * clamp(gauss(r), -2, 2), L * .05, L * .93), i0 = spot / L * P / 2, amp = { thumb: lerp(1.6, 5.2, v), pop: lerp(2.4, 9, v), ghost: lerp(1.2, 3.6, v), hammer: lerp(.8, 1.8, v), finger: lerp(.7, 2, v) }[touch] * wob(1, .06);
  if (pull || touch === 'finger') { const wide = (pull ? 5 : 9) * P / 2 / L, shape = i => { let y = 0; for (let k = -2; k <= 2; k++) { const x = clamp(i + k * wide * .5, 0, P / 2); y += x < i0 ? x / i0 : (P / 2 - x) / (P / 2 - i0); } return y / 5 * amp; }; for (let i = 0; i <= P >> 1; i++) { const y = shape(i) / 2; u[i] += y; if (i && i < P - i) u[P - i] -= y; } }
  else { const wide = (touch === 'hammer' ? 26 : lerp(34, 17, v)) * wob(1, .12) * P / 2 / L; for (let i = 0; i <= P >> 1; i++) { const x = clamp((i - i0) / wide, -1, 1), y = amp * .5 * (.5 + .5 * Math.sin(Math.PI / 2 * x)); u[i] = y; if (i && i < P - i) u[P - i] = y; } }
  // ---- what is under the string, and what lies on it
  const F = [], slope = 2.35 / 432 * action * wob(1, .05); if (touch !== 'finger') for (let j = Math.floor(fret) + 1; j <= LAST; j++) { const x = L - SCALE * 2 ** (-j / 12); if (x > L * .015) F.push([at(x), -(.16 * action + slope * x * wob(1, .035))]); }
  const n = Math.ceil(Math.min(dead ? .32 : 6, held + .35) * SR), o = new Float32Array(n), frets = F.length, fr = Int32Array.from(F, x => x[0]), lim = Float64Array.from(F, x => x[1]), hand = dead ? [55, 82, 118, 163].map(mm => at(Math.min(L * .6, mm * wob(1, .1)))) : [], press = dead ? lerp(.14, .28, r()) : 0, tip = !pull && touch !== 'finger' && touch !== 'hammer' ? at(spot) : 0, off = Math.round(.007 * wob(1, .2) * SR), bounce = .62;
  const p1 = at(L - 152), p2 = at(L - 58), w1 = .35 + .65 * blend, w2 = 1 - .65 * blend, ax = new Float64Array(M), ay = new Float64Array(M); let lp = 0, fx = 0, fy = 0, m1 = 0, m2 = 0, busy = true, seen = 0;
  const pole = y => { const x = 1 + y / 9; return x > .3 ? -4.5 / (x * x) : -50; }; m1 = pole(u[p1] - u[P - p1]); m2 = pole(u[p2] - u[P - p2]);
  for (let t = 0, h = 0; t < n; t++, h = h ? h - 1 : P - 1) {                              // cell (i + h) mod P is place i of the unrolled string
    if (busy) { let low = 0; for (let j = 0; j < frets; j++) { let A = fr[j] + h, Z = P - fr[j] + h; if (A >= P) A -= P; if (Z >= P) Z -= P; const y = u[A] - u[Z], d = lim[j] - y; if (d > 0) { const k = d * (1 + bounce) / 2; u[A] += k; u[Z] -= k; low = 1; } } if (low) seen = t; else if (t - seen > 4 * P) busy = false; }
    if (tip && t < off) { let A = tip + h, Z = P - tip + h; if (A >= P) A -= P; if (Z >= P) Z -= P; const d = .3 - (u[A] - u[Z]); if (d < 0) { u[A] += d / 2; u[Z] -= d / 2; } }
    for (const i of hand) { let A = i + h, Z = P - i + h; if (A >= P) A -= P; if (Z >= P) Z -= P; const y = (u[A] - u[Z]) * press / 2; u[A] -= y; u[Z] += y; }
    let A = p1 + h, Z = P - p1 + h; if (A >= P) A -= P; if (Z >= P) Z -= P; const y1 = pole(u[A] - u[Z]); A = p2 + h; Z = P - p2 + h; if (A >= P) A -= P; if (Z >= P) Z -= P; const y2 = pole(u[A] - u[Z]); o[t] = (y1 - m1) * w1 + (y2 - m2) * w2; m1 = y1; m2 = y2;
    const E = h ? h - 1 : P - 1; let x = u[E]; lp = x * g * (1 - a) + lp * a; x = lp; for (let k = 0; k < M; k++) { const y = c * (x - ay[k]) + ax[k]; ax[k] = x; ay[k] = y; x = y; } const y = e * (x - fy) + fx; fx = x; fy = y; u[E] = y;
  }
  return finish(o, { r, v, touch, f, scoop, hot, from, over, dead });
}
/** The hand on the body, the pickup's own resonance, a preamplifier that takes the middle out, and one that is loud enough to hold the first knock down to about twice the note. */
function finish(o, { r, v, touch, f, scoop, hot, from, over, dead }) {
  if (touch !== 'finger' && touch !== 'hammer') { let pk = 0; for (let i = 0; i < 4000; i++) pk = Math.max(pk, Math.abs(o[i])); const knock = noise(r, .03, .011); biquad(knock, 'bp', 190, .9); mix(o, knock, pk * .5 * v); }
  biquad(o, 'lp', 3700, .8); biquad(o, 'peak', 90, .5, 9); biquad(o, 'peak', 2300, .7, -3); biquad(o, 'peak', 560, .7, -scoop); biquad(o, 'hp', 32, .7);
  const a = Math.round((dead ? .004 : .025) * SR), z = Math.round((dead ? .03 : .12) * SR); let e = 0; for (let i = a; i < z; i++) e += o[i] * o[i]; const k = (dead ? .5 : .42) * hot / Math.sqrt(e / (z - a) + 1e-12); for (let i = 0; i < o.length; i++) o[i] = Math.tanh(o[i] * k);
  const l = from ? glide(o, from, over) : o; return { l, r: l, release: dead ? .03 : .055 };
}

// ---------------------------------------------------------------- the guitar
/** The strings of `clean` straight into the desk instead of through a warm amplifier: two thin pickups, a hard pick near the bridge, no bottom. A hand that never rests on a chord: the note is over as soon as the finger lifts. how: as for clean() */
export function cutting(key, vel, take = 0, held, how) {
  const s = clean(key, vel, take, held, { spot: .62, pickup: .5, hot: .55, ...how }), o = s.l; biquad(o, 'hp', 210, .7); biquad(o, 'peak', 480, .8, -4); biquad(o, 'peak', 3600, .8, 5); let e = 0; const up = 1 - Math.exp(-1 / (.003 * SR)), down = 1 - Math.exp(-1 / (.09 * SR));
  let pk = 0; for (const x of o) pk = Math.max(pk, Math.abs(x)); for (let i = 0; i < o.length; i++) { const x = o[i] / pk, a = Math.abs(x); e += (a - e) * (a > e ? up : down); o[i] = x * (e > .15 ? (.15 / e) ** .5 : 1); } return { ...s, release: .028 };
}

// ---------------------------------------------------------------- the lead
// In the place that the wind synthesizers of the eighties had: one oscillator, and one breath that opens its filter and its volume together. It has no key stroke, so a long note grows, and a new note in the same breath only turns the pitch.
// A machine all the same: nothing here is left to chance.
/** notes [{ t, d, key, vel }] in seconds, one phrase; notes that touch are one breath. how: { cut, reed: 0 a saw, 1 a thin pulse, swell: how much long notes grow, vib: how deep, glide: times, air } */
export function breath(notes, { cut = 1, reed = .45, swell = 1, vib = 1, glide = 1, air = 1 } = {}) {
  const last = notes.at(-1), off = .09, n = Math.ceil((last.t + last.d + off * 3.5) * SR), x = new Float32Array(n), hiss = noise(rng(65001), Math.min(n / SR, 3), 1e6), slur = 1 - Math.exp(-1 / (.012 * glide * SR)); biquad(hiss, 'bp', 2600, .5);
  let j = -1, pitch = notes[0].key, start = 0, since = 0, push = 0, blow = 0, p = 0, T = null, seen = null, u = 0, v = 0, u2 = 0, v2 = 0, g = 0, K = 0; const up = 1 - Math.exp(-1 / (.016 * SR)), down = 1 - Math.exp(-1 / (off * SR / 4));
  for (let i = 0; i < n; i++) { const t = i / SR; while (j < notes.length - 1 && t >= notes[j + 1].t) { j++; const was = notes[j - 1]; since = t; if (!was || notes[j].t - was.t - was.d > .012) { start = t; pitch = notes[j].key - .7; } } if (j < 0) continue;
    const q = notes[j], age = t - since, on = t < q.t + q.d, u0 = clamp(age / Math.max(.3, q.d), 0, 1), long = clamp((q.d - .35) / .8, 0, 1) * swell; pitch += (q.key - pitch) * slur * (t - start < .08 && since === start ? .35 : 1);
    if (!(i & 15) || !T) { push = on ? (.4 + .6 * q.vel / 127) * (1 - .36 * long * (1 - Math.sin(Math.PI * Math.min(1, .18 + .74 * u0)))) * (since === start ? 1 : 1 - .22 * Math.exp(-age / .02)) : 0; const bend = pitch + .19 * vib * clamp((age - .32) / .5, 0, 1) * Math.sin(TAU * 5.3 * age), f = hz(bend); g = f / SR; if (seen === null || Math.abs(bend - seen) > .9) { T = cycle(f * 1.06); seen = bend; } }
    blow += (push - blow) * (on ? up : down); p += g; if (p >= 1) p -= 1; const s = read(T, p) * (1 - .55 * reed) - read(T, p + .22) * reed * .9 + hiss[i % hiss.length] * .1 * air * (.4 + 1.6 * Math.exp(-(t - start) / .05));
    if (!(i & 15)) { const hzz = clamp(620 * cut * 2 ** ((pitch - 60) / 12 * .6 + 3.1 * blow), 60, 14000), k = Math.tan(Math.PI * hzz / SR); K = k; } const k = K, h1 = 1 / (1 + k * (k + 1.5)), hi = (s - (k + 1.5) * u - v) * h1, b = k * hi, bp = b + u, l = k * bp, lo = l + v; u = bp + b; v = lo + l; const h2 = 1 / (1 + k * (k + 1.2)), hi2 = (lo - (k + 1.2) * u2 - v2) * h2, b2 = k * hi2, bp2 = b2 + u2, l2 = k * bp2, lo2 = l2 + v2; u2 = bp2 + b2; v2 = lo2 + l2;
    x[i] = Math.tanh(lo2 * 1.2) * blow ** 1.3; }
  biquad(x, 'hp', 140, .7); biquad(x, 'peak', 1500, .8, 2.5); for (let i = 0; i < 300; i++) x[n - 1 - i] *= i / 300; const r = x.slice(); juno(x, r, .4, .35); return { l: x, r };
}
