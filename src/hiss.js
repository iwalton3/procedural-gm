// Breath and consonant noise, painted as smooth spectra that fade from one shape into the next.
// Filtering white noise through sharp resonances, the obvious way, whistles and sounds harsh.
import { SR, rng, FFT } from './dsp.js';
const N = 512, HOP = 128, BINS = N / 2 + 1, freq = Array.from({ length: BINS }, (_, k) => Math.max(20, k * SR / N));

/** Centre in Hz and width in octaves of the six bands that consonants in plan.js are mixed from. */
const BANDS = [[900, .75], [1500, .42], [2400, .34], [3500, .36], [5000, .36], [7000, .42]];
const level = a => { let e = 0; for (const x of a) e += x * x; const g = 1 / Math.sqrt(e / BINS); return a.map(x => x * g); };   // so a layer's gain is its RMS

/** Layers are functions (sample index, spectrum to add to) used by paintHiss. */
export function consonants(size, gain = .072) {
  const shapes = BANDS.map(([c, w]) => level(freq.map(f => Math.exp(-.5 * (Math.log2(f / (c * Math.sqrt(size))) / w) ** 2))));
  return (P, i, A) => { let any = false; P.hiss.forEach((tr, b) => { const a = P.at(tr, i) * gain; if (a < 1e-5) return; any = true; const s = shapes[b]; for (let k = 0; k < BINS; k++) A[k] = Math.hypot(A[k], s[k] * a); }); return any; };
}
/** A veil of breath over the vowels. Without it every S stands out against a voice that has no treble of its own. */
export function air(size, gain) {
  const s = level(freq.map(f => 1 / (1 + (3800 * size / f) ** 4) / (1 + (f / 11500) ** 4)));
  return (P, i, A) => { const a = P.at(P.voiced, i) * gain; if (a < 1e-5) return false; for (let k = 0; k < BINS; k++) A[k] = Math.hypot(A[k], s[k] * a); return true; };
}
export function paintHiss(P, seed, layers) {
  const r = rng(seed), out = new Float32Array(P.n), fft = new FFT(N), re = new Float64Array(N), im = new Float64Array(N), A = new Float64Array(BINS), win = Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)), g = 1 / Math.sqrt(N * 1.5);
  for (let c = 0; c < P.n; c += HOP) {
    A.fill(0); let any = false; for (const l of layers) any = l(P, c, A) || any; if (!any) continue; re.fill(0); im.fill(0);
    for (let k = 1; k < N / 2; k++) { const m = A[k] * Math.sqrt(-Math.log(r() + 1e-12)), p = 2 * Math.PI * r(); re[k] = re[N - k] = m * Math.cos(p); im[k] = m * Math.sin(p); im[N - k] = -im[k]; }
    fft.inverse(re, im); const o = c - N / 2; for (let i = Math.max(0, -o); i < N && o + i < P.n; i++) out[o + i] += re[i] * win[i] * g;
  }
  return out;
}
