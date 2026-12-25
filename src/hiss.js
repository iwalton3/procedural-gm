// Breath and consonant noise, painted as smooth spectra that fade from one shape into the next.
// Filtering white noise through sharp resonances, the obvious way, whistles and sounds harsh.
import { fast } from './fast.js';
import { SR, rng, FFT } from './dsp.js';
/** Math.hypot is several times slower than this, and these loops run for every bin of every step. */
const both = (a, b) => Math.sqrt(a * a + b * b);
const N = 512, HOP = 128, BINS = N / 2 + 1, freq = Array.from({ length: BINS }, (_, k) => Math.max(20, k * SR / N));

/** Centre in Hz and width in octaves of the six bands that consonants in plan.js are mixed from. */
const BANDS = [[900, .75], [1500, .42], [2400, .34], [3500, .36], [5000, .36], [7000, .42]];
const level = a => { let e = 0; for (const x of a) e += x * x; const g = 1 / Math.sqrt(e / BINS); return a.map(x => x * g); };   // so a layer's gain is its RMS

/** Layers are functions (sample index, spectrum to add to) used by paintHiss.
 *  open: 0 to 1, how far the noise spreads beyond its own band. Real hisses reach from 400 Hz to 16 kHz (tools/noise.py), and without that they sound like air from a thin tube. */
export function consonants(size, gain = .072, open = 0) {
  const shapes = BANDS.map(([c, w], b) => level(freq.map(f => { const x = Math.log2(f / (c * Math.sqrt(size))), g = Math.exp(-.5 * (x / (x > 0 && b > 3 ? w * (1 + 1.5 * open) : w * (1 + .35 * open))) ** 2); return open ? Math.hypot(g, open * .11 / (1 + (250 / f) ** 2) / (1 + (f / 15000) ** 6)) : g; })));
  return (P, i, A) => { let any = false; P.hiss.forEach((tr, b) => { const a = P.at(tr, i) * gain; if (a < 1e-5) return; any = true; const s = shapes[b]; for (let k = 0; k < BINS; k++) A[k] = both(A[k], s[k] * a); }); return any; };
}
/** A veil of breath over the vowels. Without it every S stands out against a voice that has no treble of its own. */
export function air(size, gain) {
  const s = level(freq.map(f => 1 / (1 + (3800 * size / f) ** 4) / (1 + (f / 11500) ** 4)));
  return (P, i, A) => { const a = P.at(P.voiced, i) * gain; if (a < 1e-5) return false; for (let k = 0; k < BINS; k++) A[k] = both(A[k], s[k] * a); return true; };
}
/** The breath a singer takes before a phrase, wherever there is room for one. Level, length and colour measured on nine singers (tools/phrases.py). */
export function inhale(size, gain, seed, open = 0, lips = 0) {
  const s = level(freq.map(f => { const x = f / size; return (.35 + .3 * open + [[1350, 260], [2300, 330], [3300, 480]].reduce((a, [c, w]) => a + Math.exp(-(((x - c) / w / (1 + .8 * open)) ** 2)), 0) + .8 * open * Math.exp(-(((x - 480) / 170) ** 2))) / (1 + ((open ? 260 : 650) / x) ** 2) / (1 + (x / 4300) ** 3.4); })), r = rng(seed); let list = null;
  /** A half-open mouth on its way to the vowel. Air rushing in is loudest low in the throat, and faint above 5 kHz. */
  const shaped = V => { const at = [[480, 620], [1450, V[1]], [2500, V[2]]].map(([a, b], j) => (a + (b - a) * lips * (j ? .6 : .4)) * size), w = [230, 420, 560]; return level(freq.map(f => { const g = [.8, 1, .75].reduce((s, a, j) => s + a * Math.exp(-(((f - at[j]) / w[j] / size) ** 2)), .3); return g / (1 + (260 / f) ** 2) / (1 + (f / (4100 * size)) ** 3); })); };
  return (P, i, A) => { list ||= P.notes.flatMap((n, k) => { if (!n.first) return []; const room = k ? n.on0 - P.notes[k - 1].end : Math.min(n.rest ?? .6, n.on0), a = .8 + .4 * r(), end = Math.min(.07, room * .15), d = Math.min(room - end * 2, .24 + .2 * r()); return room < .15 ? [] : [[n.on0 - end - d, d, a, lips ? shaped(n.vow[0]) : s]]; });   // in a hurry it is a short gasp
    const t = i / SR; for (const [t0, d, a, c] of list) if (t > t0 && t < t0 + d) { const u = (t - t0) / d, e = gain * a * Math.sin(Math.PI * u ** .8) ** 1.4; for (let k = 0; k < BINS; k++) A[k] = both(A[k], c[k] * e); return true; } return false; };
}
export function paintHiss(P, seed, layers) {
  const at = fast.fits(N * 48) && fast.enter(), F = at && [N, N, BINS + 1, N].map(n => fast.f64(n)), r = rng(seed), out = new Float32Array(P.n), fft = new FFT(N), re = F ? F[0] : new Float64Array(N), im = F ? F[1] : new Float64Array(N), A = F ? F[2] : new Float64Array(BINS), win = Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)), g = 1 / Math.sqrt(N * 1.5);
  for (let c = 0; c < P.n; c += HOP) {
    A.fill(0); let any = false; for (const l of layers) any = l(P, c, A) || any; if (!any) continue;
    if (F) { const u = F[3]; for (let k = 2; k < N; k++) u[k] = r(); u[0] = u[1] = .5; fast.run.cloud(re.byteOffset, im.byteOffset, A.byteOffset, u.byteOffset, N, fast.cs.byteOffset, fast.sn.byteOffset); } else { re.fill(0); im.fill(0);
    for (let k = 1; k < N / 2; k++) { const m = A[k] * Math.sqrt(-Math.log(r() + 1e-12)), p = 2 * Math.PI * r(); re[k] = re[N - k] = m * Math.cos(p); im[k] = m * Math.sin(p); im[N - k] = -im[k]; }
    fft.inverse(re, im); } const o = c - N / 2; for (let i = Math.max(0, -o); i < N && o + i < P.n; i++) out[o + i] += re[i] * win[i] * g;
  }
  if (F) fast.leave(at); return out;
}
