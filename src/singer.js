// Singer 1: buzzing vocal folds feeding a chain of moving resonances, the vocal tract.
// Same family as the Klatt synthesizer behind DECtalk.
import { SR, TAU, lerp, rng, biquad, body, resound } from './dsp.js';
import { plan, TUNE } from './plan.js';
import { paintHiss, consonants, air } from './hiss.js';
import { pulseVoice, CHEST } from './pulse-voice.js';

/** See plan() for notes. voice: an entry of VOICES. Returns mono samples from time 0 and the timeline. */
export function sing(notes, voice = {}) { return (voice.engine === 'pulse' ? pulseVoice : tractVoice)(plan(notes, voice), voice); }

function finish(out, segs) { let pk = 0; for (const x of out) pk = Math.max(pk, Math.abs(x)); if (pk > .95) for (let i = 0; i < out.length; i++) out[i] *= .95 / pk; return { x: out, segs }; }

/** size scales the throat (1 = low voice, about 1.17 = high voice), breath 0..1. */
function tractVoice(P, { size = 1, breath = .3, seed = 3, tune = TUNE } = {}) {
  const { segs, n, at } = P, r = rng(seed), out = new Float32Array(n), mod = new Float32Array(n), buzz = new Float32Array(n);
  const upper = [3300, 3850, 4900, 5900, 7000, 8200].map(f => f * size), bw = [150, 190, 380, 500, 650, 800].map(x => x / tune.upper), R = Array.from({ length: 10 }, () => ({ a: 0, b: 0, c: 0, y1: 0, y2: 0 })), Z = { a: 1, b: 0, c: 0, x1: 0, x2: 0 };
  const set = (o, f, b) => { const e = Math.exp(-Math.PI * b / SR); o.c = -e * e; o.b = 2 * e * Math.cos(TAU * f / SR); o.a = 1 - o.b - o.c; };
  upper.forEach((f, i) => set(R[4 + i], f, bw[i])); const mag = (f, c, b) => { const x = f / c; return 1 / Math.sqrt((1 - x * x) ** 2 + (x * b / c) ** 2); };
  let p = 0, jit = 1, shim = 1, tl = 0, lev = 1, levT = 1, w0 = 0; const Oq = lerp(.56, .7, breath), tc = 1 - Math.exp(-TAU * tune.tilt * lerp(5600, 3400, breath) / SR), nz = rng(seed + 50), BL = .009 + .035 * breath;
  let AV = 0, AS = 0, G = 0, f0 = 100;
  for (let i = 0; i < n; i++) {
    if (!(i & 63)) {
      const f = [at(P.F[0], i) * size, at(P.F[1], i) * size, at(P.F[2], i) * size], nn = at(P.nasal, i); f0 = 440 * 2 ** ((at(P.pitch, i) - 69) / 12); f[0] = Math.max(f[0], f0 * 1.02);        // singers open the jaw rather than let the note outrun the first resonance
      set(R[0], f[0], lerp(75, 130, nn) + (at(P.puff, i) > .1 ? 120 : 0)); const loose = Math.min(1, at(P.puff, i) * 1.5); set(R[1], f[1], lerp(95, 170, nn) + 140 * loose); set(R[2], f[2], lerp(125, 200, nn) + 180 * loose); set(R[3], 270 * size, 100);
      const zf_ = lerp(270 * size, at(P.zero, i) * size, nn), e = Math.exp(-Math.PI * lerp(100, 260, nn) / SR), zc = -e * e, zb = 2 * e * Math.cos(TAU * zf_ / SR), za = 1 - zb - zc; Z.a = 1 / za; Z.b = -zb / za; Z.c = -zc / za;
      AV = at(P.voiced, i); AS = at(P.puff, i); G = at(P.gain, i);
      if (!(i & 511)) { let E = 0; for (let h = 1; h * f0 < 5000; h++) { const x = h * f0; E += (mag(x, f[0], 75) * mag(x, f[1], 95) * mag(x, f[2], 125) * mag(x, upper[0], 150) * mag(x, upper[1], 190) / h) ** 2; } levT = E ** (-.36 * tune.even); } lev += (levT - lev) * .02;   // evens out loud and quiet vowels, but not completely
    }
    const dt = f0 * jit / SR; p += dt; if (p >= 1) { p -= 1; jit = 1 + (r() - .5) * .006; shim = 1 + (r() - .5) * .05; }
    const u = p / Oq; let g = p < Oq ? 2 * u - 3 * u * u : 0; const x = p - Oq; if (x >= 0 && x < dt) { const k = x / dt; g += (k + k - k * k - 1) / 2; } else if (x < 0 && x > -dt) { const k = x / dt; g += (k * k + k + k + 1) / 2; }   // band-limits the snap as the folds close
    tl += (g * shim - tl) * tc; const white = nz() * 2 - 1; let s = tl * AV + white * (AS * .16 + BL * AV * (p < Oq ? 1 : .35));
    { const y = Z.a * s + Z.b * Z.x1 + Z.c * Z.x2; Z.x2 = Z.x1; Z.x1 = s; s = y; const o = R[3], v = o.a * s + o.b * o.y1 + o.c * o.y2; o.y2 = o.y1; o.y1 = v; s = v; }
    for (let k = 0; k < 10; k++) { if (k === 3) continue; const o = R[k], y = o.a * s + o.b * o.y1 + o.c * o.y2; o.y2 = o.y1; o.y1 = y; s = y; }
    out[i] = s * lev * G; buzz[i] = tl * AV * G; w0 += (AV - w0) * .01; mod[i] = G * (w0 > .15 ? .55 + .45 * Math.cos(TAU * p) : 1);
  }
  // consonant noise runs beside the throat, not through it: it is made at the teeth and lips
  let e = 0, m = 0; for (const s of segs) if (s.vow) for (let i = s.t0 * SR | 0; i < s.t1 * SR; i += 3) { e += out[i] ** 2; m++; } const norm = .16 / Math.sqrt(e / m);
  // Ten resonances leave no voice above 5 kHz, where a real throat has dozens more to hold it up. Add it back from the folds, 38 dB down as in real singers.
  biquad(biquad(buzz, 'hp', 5000, .54), 'hp', 5000, 1.3); let z2 = 0; for (const s of segs) if (s.vow) for (let i = s.t0 * SR | 0; i < s.t1 * SR; i += 3) z2 += buzz[i] ** 2; const top = .16 * .0126 / Math.sqrt(z2 / m); for (let i = 0; i < n; i++) out[i] = out[i] * norm + buzz[i] * top;
  resound(body(219, CHEST, 1200, 1), [out]);
  const z = paintHiss(P, seed + 90, [consonants(size), air(size, .0012 + .002 * breath)]); for (let i = 0; i < n; i++) out[i] += z[i] * mod[i];
  return finish(out, segs);
}
