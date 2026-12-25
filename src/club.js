// Synths for dance tracks: a hard lead of detuned saws, a trance pluck, an electric guitar to be distorted by fx.js, noise for risers, and two synths that play one
// note at a time and slide (acid, wire). Like the older synths these are machines on purpose: the same note is the same sound every time. Only the guitar varies.
import { SR, TAU, hz, clamp, lerp, buf, rng, gauss, ring, together, noise, biquad, mix } from './dsp.js';

const M = 2048, tables = new Map();
/** One cycle of a saw or square wave with no harmonics above 17 kHz for notes up to f Hz. A few sizes serve all notes, so a slide only ever changes the top of the treble. */
export function cycle(f, odd = false) {
  const i = Math.ceil(Math.log2(f / 20) * 3), id = i * 2 + odd; let t = tables.get(id); if (t) return t; t = new Float32Array(M + 1); const top = 17000 / (20 * 2 ** (i / 3));
  for (let h = 1; h <= Math.max(1, top) && h < M / 2; h += odd ? 2 : 1) for (let k = 0; k <= M; k++) t[k] += Math.sin(TAU * ((h * k) % M) / M) / h; tables.set(id, t); return t;
}
export const read = (t, p) => { p = (p - Math.floor(p)) * M; const i = p | 0; return t[i] + (t[i + 1] - t[i]) * (p - i); };
/** A 24 dB lowpass whose cutoff moves: hzAt(seconds). res: 0 to 1, 1 is just short of whistling by itself. */
export function closing(x, hzAt, res = 0) {
  const k = [1.85, 2 - 1.9 * res]; for (const kk of k) { let u = 0, v = 0; for (let a = 0; a < x.length; a += 16) { const g = Math.tan(Math.PI * clamp(hzAt(a / SR), 20, 18000) / SR), h = 1 / (1 + g * (g + kk)), z = Math.min(x.length, a + 16); for (let i = a; i < z; i++) { const hi = (x[i] - (g + kk) * u - v) * h, b = g * hi, bp = b + u, l = g * bp, lo = l + v; u = bp + b; v = lo + l; x[i] = lo; } } } return x;
}

/** How far the seven saws lie apart: uneven, so that their beats never line up. */
const APART = [-.11, -.0629, -.0195, 0, .0199, .0622, .1075], SEAT = [.1, .82, .3, .5, .7, .18, .9];
export function hyper(key, vel) {
  const f = hz(key), v = vel / 127, r = rng(41000 + key), secs = 4, L = secs * SR, A = SR >> 1, n = A + L, l = new Float32Array(n), R = new Float32Array(n), wide = .2 * 2 ** (-(key - 60) / 60);
  const add = (freq, amp, seat) => { const c = Math.round(freq * secs), t = cycle(freq), p = r(), gl = amp * Math.sqrt(1 - seat), gr = amp * Math.sqrt(seat); for (let i = 0; i < n; i++) { const y = read(t, p + c * i / L); l[i] += y * gl; R[i] += y * gr; } };
  APART.forEach((d, i) => { add(f * (1 + d * wide), i === 3 ? 1.05 : .5, SEAT[i]); if (i % 2 && f < 2000) add(2 * f * (1 - d * wide * .8), .2, 1 - SEAT[i]); });
  // softer strokes are darker. The first moment is louder and brighter than the rest, which is what makes it hit
  const cut = lerp(3800, 15000, v ** 1.5); for (const b of [l, R]) { const dark = b.slice(); biquad(dark, 'lp', Math.max(cut * .5, f * 2), .6); biquad(b, 'lp', cut, .6); for (let i = 0; i < n; i++) { const s = i < A ? Math.exp(-i / SR / .075) : 0, m = .62 + .38 * s; b[i] = (b[i] * m + dark[i] * (1 - m)) * (1 + .45 * s) * Math.min(1, i / 60); } }
  return seam(l, R, A, .11);
}
/** Filters leave the two ends of a loop a hair apart: fade the last bit of the loop into what came just before it. */
export function seam(l, r, A, release) { const W = 2048; for (const b of [l, r]) { const n = b.length; for (let i = 0; i < W; i++) { const u = (i + 1) / W; b[n - W + i] = b[n - W + i] * (1 - u) + b[A - W + i] * u; } } return { l, r, loop: [A, l.length], release }; }

export function pluck(key, vel) {
  const f = hz(key), v = vel / 127, r = rng(42000 + key), l = buf(1.5), R = buf(1.5), t = cycle(f), up = cycle(f * 2);
  for (const [c, g, seat] of [[-12, .5, .2], [-5, .5, .75], [0, 1.3, .5], [5, .5, .25], [12, .5, .8]]) { const w = f * 2 ** (c / 1200) / SR, p = r(), q = r(); for (let i = 0; i < l.length; i++) { const y = (read(t, p + w * i) + .35 * read(up, q + 2 * w * i)) * g; l[i] += y * Math.sqrt(1 - seat); R[i] += y * Math.sqrt(seat); } }
  const top = lerp(2200, 11000, v), low = clamp(f * 1.6, 350, 2400); for (const b of [l, R]) { closing(b, s => low + (top - low) * Math.exp(-s / .085), .42); for (let i = 0; i < b.length; i++) b[i] *= Math.exp(-i / SR / .24) * Math.min(1, i / 50); }
  return { l, r: R, release: .16 };
}

/** The strings of an electric guitar as its pickup hears them, thin and clean: fx.js makes the noise. Below strength 75 the palm rests on the strings. */
export function crunch(key, vel, take = 0) {
  const f = hz(key), v = vel / 127, r = rng(43000 + key + take * 977), mute = vel < 75, secs = mute ? .7 : clamp(7 * 2 ** (-(key - 40) / 30), 2.5, 7), l = buf(secs), T = mute ? .42 : secs * 1.3, hit = .13 + .035 * (r() - .5), B = 4e-5;
  together([l], () => { for (let h = 1; h * f < 7500; h++) { const fr = f * h * Math.sqrt(1 + B * h * h), a = Math.abs(Math.sin(Math.PI * h * hit)) * Math.abs(Math.sin(Math.PI * h * .19) + .15) / h ** .75 * 10 ** (gauss(r) * 1.6 / 20) / (1 + (fr / lerp(1800, 4200, v)) ** 2); ring(l, fr, a, T / (1 + (fr / (mute ? 420 : 1500)) ** 1.15), { rise: .0006, phase: h % 2 ? 0 : 1 }); ring(l, fr * 1.0006, a * .4, T * .8 / (1 + (fr / (mute ? 420 : 1500)) ** 1.15), { rise: .0006 }); } });
  const pick = noise(r, .03, .012); biquad(pick, 'bp', 2600, .6); mix(l, pick, .5); return { l, r: l.slice(), release: .06 };
}

/** Steady noise without end. fx.js moves a filter over it and the song a swell: risers, falls, breath between two parts. */
export function gust(key) { const r = rng(44000 + key), A = 4096, l = new Float32Array(A + 5 * SR).map(() => gauss(r) * .3), R = l.map(() => gauss(r) * .3); for (const b of [l, R]) biquad(b, 'hp', 140, .7); return { ...seam(l, R, A, .06) }; }

/** The chorus of a Juno, by its measured numbers: a copy of the middle, late by 1.66 to 5.35 ms, swings `turns` times a second, the two sides in opposite directions. */
export function juno(l, r, turns = .513, much = .75) { const n = l.length, m = l.map((x, i) => (x + r[i]) * .5), w = turns / SR; [l, r].forEach((b, c) => { for (let i = 0; i < n; i++) { const u = (w * i + c * .5) % 1, at = i - (.00166 + .00369 * (u < .5 ? 2 * u : 2 - 2 * u)) * SR, k = Math.floor(at), z = at - k; b[i] = .75 * b[i] + (k >= 0 ? much * (m[k] + (m[k + 1] - m[k]) * z) : 0); } }); }

// One note at a time. saws and squares: [cents, strength]. open: cutoff at rest in Hz at middle C, and how many octaves the envelope lifts it, softly and hard played.
// env: seconds it takes to close, hold: how much of it stays. glide: seconds, only between joined notes. vib: Hz, cents, seconds before it starts. dirt: into a tanh.
const MONO = {
  acid: { saws: [[0, 1]], squares: [], open: [260, 2.2, 4.1], env: [.24, .1], hold: 0, res: .86, follow: .35, glide: .035, dirt: 1.6, level: [.25, .9], release: .03 },
  wire: { saws: [[-8, .7], [0, 1], [9, .7]], squares: [[-1200, .35]], open: [1900, 1.2, 2.3], env: [.5, .5], hold: .45, res: .3, follow: .6, glide: .045, vib: [5.9, 26, .3], dirt: .9, level: [2.5, .8], release: .06 },
  comet: { saws: [[-5, .9], [5, .9]], squares: [], open: [950, .7, 1.9], env: [.6, .5], hold: .45, res: .45, follow: .7, glide: .075, vib: [5.2, 16, .35], dirt: .9, level: [3, .9], release: .16, juno: .513 },
};
export const MONOS = Object.keys(MONO);
/** notes [{ t, d, key, vel }] in seconds. A note that begins where the last one ends is slid to and does not start again. */
/** how, for comet: { cut, env, glide }, times what it has. */
export function slide(name, notes, how = {}) {
  const B = MONO[name], P = how.cut ? { ...B, open: [B.open[0] * how.cut, B.open[1] * how.env, B.open[2] * how.env], glide: B.glide * (how.glide ?? 1) } : B, last = notes.at(-1), n = Math.ceil((last.t + last.d + P.release * 3) * SR), x = new Float32Array(n), cut = new Float32Array((n >> 4) + 2), osc = [...P.saws.map(o => [...o, false]), ...P.squares.map(o => [...o, true])].map(([c, g, odd], i) => ({ w: 2 ** (c / 1200), g, odd, p: i * .37 % 1 }));
  let j = -1, pitch = notes[0].key, lift = 0, start = 0, amp = 0, long = 0, seen = null, T = []; const slur = 1 - Math.exp(-1 / (P.glide * SR / 3));
  for (let i = 0; i < n; i++) { const t = i / SR; while (j < notes.length - 1 && t >= notes[j + 1].t) { j++; const prev = notes[j - 1], joined = prev && notes[j].t - prev.t - prev.d < .006; long = t; if (!joined) { start = t; pitch = notes[j].key; lift = lerp(P.open[1], P.open[2], notes[j].vel / 127); } } if (j < 0) continue;
    const q = notes[j]; pitch += (q.key - pitch) * slur; const s = t - start, on = t < q.t + q.d; let bend = pitch; if (P.vib) bend += P.vib[1] / 100 * clamp((t - long - P.vib[2]) / .3, 0, 1) * Math.sin(TAU * P.vib[0] * (t - long)); const f = hz(bend); if (seen === null || Math.abs(bend - seen) > .9) { T = osc.map(o => cycle(f * o.w * 1.06, o.odd)); seen = bend; }
    if (!(i & 15)) cut[i >> 4] = P.open[0] * 2 ** ((pitch - 60) / 12 * P.follow + lift * (P.hold + (1 - P.hold) * Math.exp(-s / lerp(P.env[0], P.env[1], q.vel / 127))));
    const want = on ? P.level[1] + (1 - P.level[1]) * Math.exp(-s / P.level[0]) : 0; amp += (want - amp) * (on ? .012 : 1 - Math.exp(-1 / (P.release * SR / 4))); let y = 0; for (let k = 0; k < osc.length; k++) { const o = osc[k]; o.p += f * o.w / SR; if (o.p >= 1) o.p -= 1; y += read(T[k], o.p) * o.g; } x[i] = y * amp * .4; }
  closing(x, s => cut[Math.round(s * SR / 16)], P.res); for (let i = 0; i < n; i++) x[i] = Math.tanh(x[i] * P.dirt * 1.4) * .7; biquad(x, 'hp', P.vib ? 130 : 40, .7); for (let i = 0; i < 400; i++) x[n - 1 - i] *= i / 400; const r = x.slice(); if (P.juno) juno(x, r, P.juno); return { l: x, r };
}
const alone = name => (key, vel) => ({ ...slide(name, [{ t: 0, d: 2.4, key, vel }]), release: .05 });
export const acid = alone('acid'), wire = alone('wire'), comet = alone('comet');
