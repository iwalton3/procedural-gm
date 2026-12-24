// Shared building blocks. Everything works on plain Float32Arrays, so it runs in a browser, a worker or Node.
export const SR = 44100, TAU = Math.PI * 2;
export const hz = key => 440 * 2 ** ((key - 69) / 12);
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const dB = x => 10 ** (x / 20);
export const buf = s => new Float32Array(Math.ceil(s * SR));

/** Seeded random numbers in 0..1, so every render of a note is identical. */
export function rng(seed) {
  let t = Math.imul(seed + 1, 2654435761) >>> 0 || 1;
  return () => { t ^= t << 13; t >>>= 0; t ^= t >>> 17; t ^= t << 5; t >>>= 0; return t / 4294967296; };
}
export const gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(TAU * r());

/** Add one decaying sine. t60 = seconds to fall 60 dB; rise = seconds of soft start. Stops once inaudible. */
export function ring(out, f, amp, t60, { phase = 0, at = 0, rise = 0 } = {}) {
  if (f <= 0 || f > SR * .45 || Math.abs(amp) < 1e-6) return;
  const w = TAU * f / SR, g = 10 ** (-3 / (t60 * SR)), c = Math.cos(w) * g, s = Math.sin(w) * g, i0 = Math.round(at * SR);
  const n = Math.min(out.length, i0 + Math.ceil(t60 * SR * Math.max(.05, Math.log10(Math.abs(amp) / 3e-6) / 3)));
  let x = Math.cos(phase) * amp, y = Math.sin(phase) * amp, k = rise ? 0 : 1; const dk = rise ? 1 - Math.exp(-1 / (rise * SR)) : 0;
  for (let i = i0; i < n; i++) { out[i] += y * k; const nx = x * c - y * s; y = x * s + y * c; x = nx; k += (1 - k) * dk; }
}

/** RBJ biquad, in place. type: lp hp bp peak */
export function biquad(x, type, f, q = .707, gain = 0) {
  const w = TAU * Math.min(f, SR * .48) / SR, cs = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (gain / 40);
  let b0, b1, b2, a0 = 1 + al, a1 = -2 * cs, a2 = 1 - al;
  if (type === 'lp') { b1 = 1 - cs; b0 = b2 = b1 / 2; }
  else if (type === 'hp') { b1 = -1 - cs; b0 = b2 = -b1 / 2; }
  else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; }
  else { b0 = 1 + al * A; b1 = a1; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  let p = 0, r = 0;
  for (let i = 0; i < x.length; i++) { const v = x[i], y = b0 * v + p; p = b1 * v - a1 * y + r; r = b2 * v - a2 * y; x[i] = y; }
  return x;
}

/** White noise burst with an exponential decay. */
export function noise(r, secs, t60, { at = 0, rise = 0 } = {}) {
  const o = buf(secs), g = 10 ** (-3 / (t60 * SR)), i0 = Math.round(at * SR); let a = 1;
  for (let i = i0; i < o.length; i++) { o[i] = (r() * 2 - 1) * a * (rise ? Math.min(1, (i - i0) / (rise * SR)) : 1); a *= g; }
  return o;
}
export function mix(out, x, g = 1) { const n = Math.min(out.length, x.length); for (let i = 0; i < n; i++) out[i] += x[i] * g; return out; }

/** One cycle built from harmonic amplitudes; the extra sample saves a wrap when interpolating. */
export function wavetable(amps, r, size = 2048) {
  const t = new Float32Array(size + 1);
  for (let h = 1; h < amps.length; h++) {
    if (!amps[h]) continue; const p = r() * TAU, w = TAU * h / size;
    const c = 2 * Math.cos(w); let y1 = Math.sin(p - w), y2 = Math.sin(p - 2 * w);
    for (let i = 0; i < size; i++) { const y = c * y1 - y2; t[i] += amps[h] * y; y2 = y1; y1 = y; }
  }
  t[size] = t[0]; return t;
}

/** Peak of a rough loudness curve: RMS of the loudest quarter second after a gentle bass cut. */
export function loudness(l, r) {
  let best = 0; const n = Math.round(.25 * SR), a = biquad(biquad(l.slice(), 'hp', 150, .6), 'peak', 3000, .7, 4), b = biquad(biquad(r.slice(), 'hp', 150, .6), 'peak', 3000, .7, 4);
  for (let s = 0; s === 0 || s + n <= l.length; s += n >> 1) { let e = 0; for (let i = s; i < Math.min(s + n, l.length); i++) e += a[i] * a[i] + b[i] * b[i]; best = Math.max(best, e / n / 2); }
  return Math.sqrt(best);
}

/** In-place complex FFT, size a power of two. inverse() is unscaled. */
export class FFT {
  constructor(n) { this.n = n; this.c = new Float64Array(n / 2); this.s = new Float64Array(n / 2); for (let i = 0; i < n / 2; i++) { this.c[i] = Math.cos(TAU * i / n); this.s[i] = Math.sin(TAU * i / n); } this.rev = new Uint16Array(n); for (let i = 1; i < n; i++) this.rev[i] = this.rev[i >> 1] >> 1 | (i & 1 ? n >> 1 : 0); }
  forward(re, im, sign = -1) {
    const { n, c, s, rev } = this; for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let h = 1, st = n >> 1; h < n; h <<= 1, st >>= 1) for (let k = 0; k < h; k++) { const wr = c[k * st], wi = sign * s[k * st]; for (let i = k; i < n; i += h << 1) { const j = i + h, a = re[j] * wr - im[j] * wi, b = re[j] * wi + im[j] * wr; re[j] = re[i] - a; im[j] = im[i] - b; re[i] += a; im[i] += b; } }
  }
  inverse(re, im) { this.forward(re, im, 1); }
}
