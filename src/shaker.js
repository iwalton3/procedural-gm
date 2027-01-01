// A shaker as beads in a box: every bead that lands is one click, and the box rings a little. The hand goes forth and back. The beads slide along (a hush that grows), pile up against the wall (that is the beat), and settle, the last of them one by one.
// Cook's particle models are the idea (docs/research/instruments.md), 16 free recordings gave the times. station.js has the older one, two strokes of noise that take turns.
import { SR, TAU, clamp, lerp, dB, rng, gauss, biquad, mix } from './dsp.js';

/** How long before the beat a stroke has to begin, seconds. pace: seconds between two strokes, back: the way home, which is rounder. */
export const leadOf = (pace = .12, back) => +(clamp(pace * (back ? .5 : .42), .03, .075)).toFixed(4);
/** One stroke. how: { size: 0 a small egg, bright and tight, 1 a long tube, dark and wide, beads: how many, times, heavy: how much the box rings, back: 1 for the way home, pace: seconds between two strokes, take: another one, inside: 1, the beads are really there, see tumble() */
export function shaker(vel, { size = .45, beads = 1, heavy = 1, back = 0, pace = .12, take = 0, whose = 0, seat = .32, inside = 0 } = {}) {
  if (inside) return rattle(vel, { size, beads, heavy, back, pace, take, whose, seat }); const v = clamp(vel / 127, .1, 1), r = rng(72000 + take * 389 + (back ? 97 : 0) + whose * 5003), own = rng(72900 + whose), lead = leadOf(pace, back), wide = lerp(.8, 1.35, size), secs = lead + .22 * wide + .03, n = Math.round(secs * SR), at = (lead - .006) * SR, o = [new Float32Array(n), new Float32Array(n)];
  // three crowds of clicks: the slide, the landing, what settles. Softly played the beads roll more and land less
  const hush = lerp(.5, .24, v) * (back ? 1.5 : 1), many = Math.round(lerp(2800, 1500, size) * beads * (.7 + .6 * v)), sharp = lerp(.0075, .0026, v) * (back ? 2.1 : 1) * (1 + .2 * gauss(r)), fall = .0125 * wide * lerp(1.15, .95, v) * (1 + .12 * gauss(r)), late = .035 * wide, clicks = (count, g, when) => { for (let i = 0; i < count; i++) { const t = when(i / count), k = Math.round(at + t * SR); if (k < 0 || k >= n) continue; const a = g(t) * Math.exp(.5 * gauss(r)) * (r() < .5 ? -1 : 1), p = clamp(seat + .14 * gauss(r), .06, .94); o[0][k] += a * Math.sqrt(1 - p); o[1][k] += a * Math.sqrt(p); } };
  clicks(many * .8, t => hush * (1 + t / lead) ** .8, () => -(lead - .006) * (1 - Math.sqrt(r())));                                  // more and more of them, faster and faster
  clicks(many, () => 1, () => sharp * gauss(r) * .8 + -Math.log(1 - r() * .995) * fall);
  clicks(many * .16, t => .5 * Math.exp(-t / late), () => -Math.log(1 - r() * .99) * late * 1.6);
  // the box: two places where it rings, never quite the same on the way home
  const f0 = lerp(8200, 3700, size) * (1 + .06 * gauss(own)) * (back ? 1.12 : 1), f1 = f0 * lerp(1.55, 1.9, own()), low = lerp(2400, 1100, size), top = clamp(lerp(5200, 15500, v ** .8) * lerp(1.15, .8, size), 4000, 17000);
  for (const x of o) { for (const q of [.54, 1.3]) biquad(x, 'hp', low, q); biquad(x, 'peak', f0, 1.1, 7 * heavy); biquad(x, 'peak', f1, 1.6, 4 * heavy); biquad(x, 'lp', top, .55); biquad(x, 'lp', top * 1.35, .6); let k = Math.round(.03 * SR); for (let i = 0; i < k; i++) x[n - 1 - i] *= i / k; }
  let e = 0; for (const x of o) for (const y of x) e += y * y; const g = Math.sqrt(LOUD / e) * dB(.7 * clamp(gauss(r), -1.5, 1.5) - (back ? 1.2 : 0)); for (const x of o) for (let i = 0; i < n; i++) x[i] *= g; return { l: o[0], r: o[1] };
}
/** The energy of one stroke, that of the older shaker. */
const LOUD = 8.6;

/** What happens to beads in a box while a hand moves it: a tube seen from the side, `count` beads that fall, hit its walls and each other, lose some speed every time, and roll. The hand comes from the stroke before, moves the box once and stops, a little springy.
 *  Gives every knock against the box: [seconds, m/s, 0 for an end and 1 for a side]. m/s below .03 is lying still. Beads that knock against each other move, but hardly sound: only the box is large enough to be heard. */
function tumble({ size, count, v, back, pace, r }) {
  const L = lerp(.036, .1, size), H = lerp(.026, .04, size), R = .0017, dt = 1 / 3600, T = clamp(pace, .085, .17) * (back ? 1.06 : 1), S = T * .64 * lerp(.55, 1.7, v) * (back ? .85 : 1), rebound = .02 + .05 * r(), hz2 = 3.5 + 2.5 * r(), out = [], x = new Float64Array(count), y = new Float64Array(count), u = new Float64Array(count), w = new Float64Array(count), order = Array.from({ length: count }, (_, i) => i);
  // where the hand is: home stroke, stroke, then still. Its speed is what the beads feel
  const speed = t => t < T ? S * Math.PI / 2 / T * Math.sin(Math.PI * t / T) : -S * rebound * TAU * hz2 * Math.exp(-(t - T) * 16) * Math.sin(TAU * hz2 * (t - T)) * .5;
  for (let i = 0; i < count; i++) { x[i] = L - R - r() * L * .45; y[i] = R + r() * r() * (H - 2 * R); u[i] = .1 * gauss(r); }
  const steps = Math.round((T * 2 + .3) / dt), hit = (t, s, side) => { if (s > .03 && t > T * .12) out.push([t + r() * dt, s, side]); };
  for (let k = 0; k < steps; k++) { const V = speed(k * dt - T), t = k * dt - T;
    for (let i = 0; i < count; i++) { w[i] -= 9.8 * dt; x[i] += (u[i] - V) * dt; y[i] += w[i] * dt; const rel = u[i] - V;
      if (x[i] < R) { x[i] = R; if (rel < 0) { hit(t, -rel, 0); u[i] = V - rel * (.03 + .18 * r()); w[i] += rel * .5 * (r() - .5); } } else if (x[i] > L - R) { x[i] = L - R; if (rel > 0) { hit(t, rel, 0); u[i] = V - rel * (.03 + .18 * r()); w[i] += rel * .5 * (r() - .5); } }
      if (y[i] < R) { y[i] = R; if (w[i] < 0) { hit(t, -w[i], 1); w[i] *= -(.2 + .4 * r()); } const s = Math.abs(u[i] - V); if (r() < s * dt / .002) { hit(t, s * (.12 + .3 * r()), 1); w[i] += s * .12 * r(); } u[i] += (V - u[i]) * dt * 14; } else if (y[i] > H - R) { y[i] = H - R; if (w[i] > 0) { hit(t, w[i], 1); w[i] *= -.4; } } }
    for (let i = 1; i < count; i++) { const o = order[i], q = x[o]; let j = i - 1; while (j >= 0 && x[order[j]] > q) { order[j + 1] = order[j]; j--; } order[j + 1] = o; }
    for (let i = 0; i < count; i++) { const a = order[i]; for (let j = i + 1; j < count; j++) { const b = order[j], dx = x[b] - x[a]; if (dx >= 2 * R) break; const dy = y[b] - y[a], d2 = dx * dx + dy * dy; if (d2 >= 4 * R * R || d2 < 1e-12) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, gap = (2 * R - d) / 2, c = (u[b] - u[a]) * nx + (w[b] - w[a]) * ny; x[a] -= nx * gap; y[a] -= ny * gap; x[b] += nx * gap; y[b] += ny * gap; if (c < 0) { hit(t, -c * MUTE, 2); const p = -c * .5 * 1.55; u[a] -= p * nx; w[a] -= p * ny; u[b] += p * nx; w[b] += p * ny; } } } }
  return [out, T];
}
/** How much of a knock between two beads gets out of the box. */
const MUTE = .3;
/** Every bead stands for nine that travel together, a few of them late. In seconds. */
const BLUR = .005;
function rattle(vel, { size, beads, heavy, back, pace, take, whose, seat }) {
  const v = clamp(vel / 127, .1, 1), r = rng(74000 + take * 389 + (back ? 97 : 0) + whose * 5003), own = rng(72900 + whose), lead = leadOf(pace, back), [K, T] = tumble({ size, count: Math.round(lerp(38, 64, size) * beads), v, back, pace, r }), n = Math.round((lead + clamp(pace * 2.6, .2, .32)) * SR), at = (lead - .002) * SR;
  // the beat is where most of it lands
  const E = new Float64Array(700); for (const [t, s] of K) { if (t < T * .4 || t > T * 1.5) continue; const j = Math.round((t + .1) * 1000); for (let q = -8; q <= 8; q++) if (j + q >= 0 && j + q < 700) E[j + q] += s * s * (1 + Math.cos(Math.PI * q / 9)); } const top0 = E.indexOf(Math.max(...E)) / 1000 - .1, o = [0, 1, 2, 3].map(() => new Float32Array(n));
  for (const [t, s, side] of K) { for (let q = 0; q < (side === 2 ? 3 : 9); q++) { const k = Math.round(at + (t - top0 + (q ? BLUR * gauss(r) - (q % 3 === 2 ? Math.log(1 - r()) * .012 : 0) : 0)) * SR); if (k < 0 || k >= n) continue; const a = s ** 1.15 * Math.exp(.1 * gauss(r)) * (r() < .5 ? -1 : 1) * Math.min(1, k / 600), p = clamp(seat + .16 * gauss(r), .06, .94); const c = side ? 2 : 0; o[c][k] += a * Math.sqrt(1 - p); o[c + 1][k] += a * Math.sqrt(p); } }
  const f0 = lerp(8200, 3700, size) * (1 + .06 * gauss(own)), f1 = f0 * lerp(1.55, 1.9, own()), low = lerp(2400, 1100, size), top = clamp(lerp(5200, 15500, v ** .8) * lerp(1.15, .8, size), 4000, 17000), modes = Array.from({ length: 7 }, (_, i) => [f0 * .62 * 1.26 ** i * (1 + .05 * gauss(own)), 14 + 16 * own(), .5 + own()]);
  const [l, R, l2, R2] = o; for (const [x, z, end] of [[l, l2, 0], [R, R2, 1]]) { const dry = x.slice(); for (let i = 0; i < n; i++) dry[i] += z[i] * .8; const wet = new Float32Array(n);
    for (const [i, [f, q, g]] of modes.entries()) if (f < 16000) { const y = i & 1 ? z.slice() : x.slice(); if (i & 1) for (let j = 0; j < n; j++) y[j] = y[j] + .5 * x[j]; else for (let j = 0; j < n; j++) y[j] = y[j] + .5 * z[j]; biquad(y, 'bp', f * (back && !(i & 1) ? 1.05 : 1), q); mix(wet, y, g * Math.sqrt(q)); }
    for (let i = 0; i < n; i++) x[i] = dry[i] + wet[i] * .6 * heavy; for (const q of [.54, 1.3]) biquad(x, 'hp', low, q); biquad(x, 'peak', f0, 1.1, 6 * heavy); biquad(x, 'peak', f1, 1.6, 3 * heavy); biquad(x, 'lp', top, .55); biquad(x, 'lp', top * 1.35, .6); const k = Math.round(.14 * SR); for (let i = 0; i < k; i++) x[n - 1 - i] *= i / k; }
  let e = 0; for (const x of [l, R]) for (const y of x) e += y * y; const g = Math.sqrt(LOUD / e) * dB(.7 * clamp(gauss(r), -1.5, 1.5) - (back ? 1.2 : 0)); for (const x of [l, R]) for (let i = 0; i < n; i++) x[i] *= g; return { l, r: R };
}
