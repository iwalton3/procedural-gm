// What happens to the sound between the engine and the loudspeaker: a limiter that is almost never needed, and another sample rate where the browser insists on one.
import { clamp } from './theory.js';
/** Keeps peaks under `top` by turning down a few milliseconds before they come. Without peaks it only delays. */
export class Limiter {
  constructor(top = .89, ahead = 256) { this.top = top; this.n = ahead; this.l = new Float32Array(ahead); this.r = new Float32Array(ahead); this.gain = 1; this.need = 1; this.hold = 0; this.used = 0; }
  run(L, R) {
    const { n, top } = this, m = L.length, l = new Float32Array(n + m), r = new Float32Array(n + m); l.set(this.l); l.set(L, n); r.set(this.r); r.set(R, n); const a = new Float32Array(m), b = new Float32Array(m), down = 1 / (n * .3); let { gain, need, hold } = this;
    for (let i = 0; i < m; i++) { const x = Math.max(Math.abs(l[i + n]), Math.abs(r[i + n])); if (x * need > top) { need = top / x; hold = n * 2; } else if (hold) hold--; else if (need < 1) need = Math.min(1, need + 4e-6 * (1 + 40 * (1 - need)));
      gain += (need - gain) * (need < gain ? down * 5 : .002); if (1 - gain < 1e-6) gain = 1; const g = gain; a[i] = clamp(l[i] * g, -.99, .99); b[i] = clamp(r[i] * g, -.99, .99); if (g < this.used || !this.used) this.used = g; }
    this.l = l.slice(m); this.r = r.slice(m); this.gain = gain; this.need = need; this.hold = hold; return [a, b];
  }
}
/** 44.1 kHz to another rate in one go, for browsers that will not open a context at 44.1: a windowed sinc, so no grain. */
export class Rate {
  constructor(from, to) { this.step = from / to; this.pos = 0; this.half = 24; this.l = new Float32Array(this.half * 2); this.r = new Float32Array(this.half * 2); const P = this.phases = 256, W = this.half * 2, cut = Math.min(1, to / from) * .94; this.table = new Float32Array((P + 1) * W);
    for (let p = 0; p <= P; p++) for (let i = 0; i < W; i++) { const x = i - this.half + 1 - p / P, u = x / this.half; this.table[p * W + i] = Math.abs(u) >= 1 ? 0 : (x ? Math.sin(Math.PI * x * cut) / (Math.PI * x) : cut) * (.42 + .5 * Math.cos(Math.PI * u) + .08 * Math.cos(2 * Math.PI * u)); } }
  run(L, R) {
    const W = this.half * 2, l = new Float32Array(this.l.length + L.length), r = new Float32Array(l.length); l.set(this.l); l.set(L, this.l.length); r.set(this.r); r.set(R, this.r.length); const n = Math.max(0, Math.floor((l.length - W - this.pos) / this.step)), a = new Float32Array(n), b = new Float32Array(n), T = this.table, P = this.phases;
    for (let i = 0; i < n; i++) { const p = this.pos + i * this.step, k = Math.floor(p), f = (p - k) * P, q = f | 0, u = f - q, t = q * W; let x = 0, y = 0; for (let j = 0; j < W; j++) { const c = T[t + j] + (T[t + W + j] - T[t + j]) * u; x += l[k + j] * c; y += r[k + j] * c; } a[i] = x; b[i] = y; }
    const p = this.pos + n * this.step, k = Math.floor(p); this.pos = p - k; this.l = l.slice(k); this.r = r.slice(k); return [a, b];
  }
}
