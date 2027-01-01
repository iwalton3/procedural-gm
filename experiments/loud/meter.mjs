// Loudness as broadcasters measure it (ITU-R BS.1770, EBU Tech 3341 and 3342), for the scripts beside this one. Everything works on the energy of pieces of 0.1 s, weighted as the ear does.
import { SR } from '../../src/dsp.js';
export const STEP = SR / 10, db = x => 10 * Math.log10(x + 1e-12);
const shelf = (() => { const K = Math.tan(Math.PI * 1681.974450955533 / SR), V = 10 ** (3.999843853973347 / 20), Q = .7071752369554196, B = V ** .4996667741545416, a = 1 + K / Q + K * K; return [(V + B * K / Q + K * K) / a, 2 * (K * K - V) / a, (V - B * K / Q + K * K) / a, 2 * (K * K - 1) / a, (1 - K / Q + K * K) / a]; })();
const high = (() => { const K = Math.tan(Math.PI * 38.13547087602444 / SR), Q = .5003270373238773, a = 1 + K / Q + K * K; return [1, -2, 1, 2 * (K * K - 1) / a, (1 - K / Q + K * K) / a]; })();
/** Feed it left and right; `e` has one number for every 0.1 s, the sum over both ears. */
export class Meter {
  constructor() { this.s = new Float64Array(8); this.e = []; this.sum = 0; this.n = 0; this.peak = 0; }
  add(l, r) { const { s } = this, [b0, b1, b2, a1, a2] = shelf, [c0, c1, c2, d1, d2] = high; for (let i = 0; i < l.length; i++) { for (let c = 0; c < 2; c++) { const x = c ? r[i] : l[i], q = c * 4, a = Math.abs(x); if (a > this.peak) this.peak = a; const y = b0 * x + s[q]; s[q] = b1 * x - a1 * y + s[q + 1]; s[q + 1] = b2 * x - a2 * y; const z = c0 * y + s[q + 2]; s[q + 2] = c1 * y - d1 * z + s[q + 3]; s[q + 3] = c2 * y - d2 * z; this.sum += z * z; } if (++this.n === STEP) { this.e.push(this.sum / STEP); this.sum = 0; this.n = 0; } } }
}
export const LU = e => -.691 + db(e);
const mean = a => a.reduce((x, y) => x + y, 0) / a.length, q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.max(0, Math.min(s.length - 1, Math.round((s.length - 1) * p)))]; };
export const quantile = q, average = mean;
/** Moving averages of the energy over `n` pieces. */
export const windows = (e, n) => { const o = []; let s = 0; for (let i = 0; i < e.length; i++) { s += e[i]; if (i >= n) s -= e[i - n]; if (i >= n - 1) o.push(Math.max(0, s) / n); } return o; };
/** Integrated loudness with both gates, LUFS. */
export const integrated = e => { const w = windows(e, 4).filter(x => LU(x) > -70); if (!w.length) return -99; const g = LU(mean(w)) - 10; return LU(mean(w.filter(x => LU(x) > g))); };
/** Loudness range, LU: what lies between the 10th and the 95th percentile of windows of three seconds. */
export const range = e => { const w = windows(e, 30).filter(x => LU(x) > -70); if (!w.length) return 0; const g = LU(mean(w)) - 20, L = w.map(LU).filter(x => x > g); return q(L, .95) - q(L, .1); };
/** Level between two times in seconds, LUFS, without the quiet gaps. */
export const between = (e, a, z) => { const x = e.slice(Math.max(0, Math.round(a * 10)), Math.max(1, Math.round(z * 10))); if (!x.length) return -99; const m = mean(x); return LU(m); };
