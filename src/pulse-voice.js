// Singer 2: the pop voice. It works the way Vocaloid-style singers do, on the spectrum instead of with filters: every cycle of the
// voice is one pulse stamped out with an exact spectral shape, and the breath in the voice is noise with that same shape.
// Vocaloid takes its shapes from recordings of a singer. These are drawn from formulas.
import { fast } from './fast.js';
import { SR, TAU, lerp, clamp, rng, FFT, body, resound } from './dsp.js';
import { TUNE_POP, smooth } from './plan.js';
import { paintHiss, consonants, air, inhale } from './hiss.js';
const N = 1024, HALF = N / 2, F = Array.from({ length: HALF + 1 }, (_, k) => Math.max(20, k * SR / N));
// A pulse starts a little before its own zero, so the last PRE samples of the transform belong in front of it. Cutting them off leaves a click on
// every cycle: hiss all the way up that no filter setting removes.
const PRE = 64, EDGE = Float32Array.from({ length: N }, (_, j) => Math.min(1, j / (PRE / 2), (N - j) / 128));
const res = (f, c, b) => { const x = f / c; return 1 / Math.sqrt((1 - x * x) ** 2 + (x * b / c) ** 2); };
/** A resonance over all bins. The mouth moves in small steps, so the same few hundred come back all the time. */
const curves = new Map(), curve = (c, b) => { const id = c * 4096 + b; let o = curves.get(id); if (!o) { if (curves.size > 1500) curves.clear(); curves.set(id, o = Float64Array.from(F, f => res(f, c, b))); } return o; };

/** What scatters the treble of a voice, see body() in dsp.js. Without it the voice pulses above 3 kHz twice as deeply as real singers do (tools/buzz.py), which is what
 *  makes a computed voice buzz. Longer than about 60 ms and it starts to sound like a room. */
export const CHEST = [[2500, .06, .35], [6000, .05, .8], [16000, .04, 1.1]];

/** A throat is never still: its walls, the tongue and the folds move a little all the time, and every region of the sound drifts by itself, in strength and in timing.
 *  A voice whose harmonics keep exact step with each other is a vocoder. Amounts from nine singers holding straight notes (tools/locked.py):
 *  [Hz, then dB of level and radians of phase, each for movements at 1.5-5, 5-12 and 12-30 per second]. */
const STIR = [[250, .36, .24, .08, .019, .014, .006], [600, .6, .42, .14, .063, .05, .019], [1400, 1.08, .6, .24, .139, .108, .037], [2900, 1.92, 1.2, .6, .284, .245, .081], [6000, 3.12, 2.28, 1.32, .554, .446, .167], [14000, 3.6, 2.76, 1.68, .756, .648, .248]], PACE = [[1.5, 5], [5, 12], [12, 30]], APART = 420, RATE = 125;
function stirred(seed, secs, amount) {
  const r = rng(seed), nodes = Math.ceil(SR / 2 / APART) + 2, m = Math.ceil(secs * RATE) + 3, make = col => Array.from({ length: nodes }, (_, q) => { const f = Math.max(250, q * APART), o = new Float32Array(m); let i = 1; while (i < STIR.length - 1 && STIR[i][0] < f) i++; const a = STIR[i - 1], b = STIR[i], u = clamp(Math.log(f / a[0]) / Math.log(b[0] / a[0]), 0, 1);
    PACE.forEach(([lo, hi], p) => { const g = lerp(a[col + p], b[col + p], u) * amount * Math.SQRT2 / 2; for (let k = 0; k < 4; k++) { const w = TAU * lerp(lo, hi, (k + r()) / 4) / RATE, z = r() * TAU, y = g * (.7 + .6 * r()); for (let j = 0; j < m; j++) o[j] += y * Math.sin(w * j + z); } }); return o; });
  const lev = make(1), pha = make(4), re = new Float32Array(HALF + 1), im = new Float32Array(HALF + 1);
  /** The drift at time t (seconds) as a complex factor for every bin. */
  return t => { const p = Math.min(m - 2, t * RATE), j = p | 0, u = p - j;
    if (fast.fits(HALF * 8 + nodes * 32 + 256)) { const x = fast.enter(), a = fast.f64(2 * nodes), b = fast.f64(2 * nodes), R = fast.f32(HALF + 2), I = fast.f32(HALF + 2); for (const [o, z] of [[lev, a], [pha, b]]) for (let q = 0; q < nodes; q++) { z[2 * q] = o[q][j] + (o[q][j + 1] - o[q][j]) * u; if (q) z[2 * q - 1] = z[2 * q] - z[2 * q - 2]; } fast.run.stir(R.byteOffset, I.byteOffset, HALF + 1, SR / N / APART, a.byteOffset, b.byteOffset); fast.leave(x); return [R, I]; }   // read before the space is used again
    for (let q = 0, k = 0; q < nodes - 1 && k <= HALF; q++) { const at = (x, q) => x[q][j] + (x[q][j + 1] - x[q][j]) * u, a = at(lev, q), da = at(lev, q + 1) - a, b = at(pha, q), db = at(pha, q + 1) - b; for (; k <= HALF && k * SR / N < (q + 1) * APART; k++) { const v = k * SR / N / APART - q, g = Math.exp((a + da * v) * .11513), z = b + db * v; re[k] = g * Math.cos(z); im[k] = g * Math.sin(z); } } return [re, im]; };
}

/** size: how small the throat is. light: dB lost per octave above the note, 0 = full voice, 6 = very light. crisp: treble. husky: breath. life: waver.
 *  sheen: 0 to 1, how far the voice above 5.5 kHz is lifted to where real singers have it. The breath is not lifted, or the top octave turns grainy.
 *  push: how much brighter it gets when it gets louder, 0 = not at all, .8 = like real singers. gasp: loudness of the breath before a phrase, 0 to 1. lips: how far the mouth takes the shape of the coming vowel while breathing in, as singers do.
 *  stir: how freely the parts of the sound drift against each other, 1 = like real singers.
 *  hollow: dB swallowed near 5 kHz by the two small pockets beside the voice box (piriform sinuses), which a plain tube does not have.
 *  hum: true leaves M and N as soft as they are. The older voices even them out, and the vowel after them starts with a pop of up to 9 dB.
 *  open: 0 to 1, noise from an open throat: its resonances are wide and faint, because the folds stand apart, and hisses fill the whole range. hush: loudness of S, SH and the like.
 *  swing: 0 to 1, folds that open slowly and snap shut, so the low harmonics swell before each snap. Without it every cycle is one spike, and low notes creak (vocal fry).
 *  spread: the same widening for the hisses alone. By ear the vowels are better without `open`, although it measures closer to a real singer. */
export function pulseVoice(P, { size = 1.2, breath = .4, bright = 1, seed = 3, tune = TUNE_POP, husky = 1, veiled = .006, ring = 0, life = 0, crisp = 0, full = false, light = 0, sheen = 0, push = 0, gasp = 0, stir = 0, hollow = 0, hum = false, open = 0, hush = 1, spread = open, swing = 0, lips = 0, chest = CHEST } = {}) {
  const { n, at, segs } = P, r = rng(seed), out = new Float32Array(n), phase = new Float32Array(n), fft = new FFT(N), space = fast.fits(N * 16 + 64) && fast.enter(), re = space ? fast.f64(N) : new Float64Array(N), im = space ? fast.f64(N) : new Float64Array(N);
  const upper = [[3300, 190], [3850, 260], [4900, 480], [5900, 640], [7000, 850], [8300, 1050], [9900, 1300]].map(([c, b]) => [c * size, b / tune.upper]); if (full) for (let c = upper.at(-1)[0] + 1150 * size; c < 90000; c += 1150 * size) upper.push([c, c * .13]);
  // How the folds sound before the mouth shapes them, and the part of the mouth that never moves.
  // A throat has endlessly many resonances and each one props up the treble below it. Leave out those above the audible range and
  // everything over 6 kHz collapses, by 100 dB at the top. `full` puts them back. crisp: extra dB per octave above 4 kHz.
  const source = F.map(f => 1 / Math.sqrt(1 + (f / 270) ** 2) / Math.sqrt(1 + (f / (9000 * tune.tilt)) ** 2) * Math.max(1, f / 1000) ** -.3 * (1 + bright * 5.5 * (f / 7200) ** 4 / (1 + (f / 7200) ** 4)) * 10 ** (crisp / 20 * clamp(Math.log2(f / 4000), 0, 1.6))), mouth = F.map(f => upper.reduce((m, [c, b]) => m * res(f, c, b), 1) / Math.sqrt(1 + (f / 15000) ** 10) * (f < 90 ? .1 : 1) * (hollow ? 10 ** (-hollow / 20 * Math.exp(-((Math.log2(f / (4000 * size)) / .28) ** 2))) : 1));
  const husk = F.map(f => clamp((Math.log2(f) - Math.log2(1800)) / 2.6, 0, 1) ** 1.3 * lerp(.35, .95, breath) * husky), tidy = husk.map(a => Math.sqrt(1 - a * a));   // share of the voice that is breath, rising with frequency
  // real singers lose only about 1.4 dB per kHz up there; this throat, measured on a neutral vowel, loses 10
  const plain = F.map((f, k) => Math.log(source[k] * mouth[k] * res(f, 500 * size, 100) * res(f, 1500 * size, 120) * res(f, 2500 * size, 180) + 1e-12)), even = k => { let s = 0, m = 0; for (let j = Math.floor(k / 1.2); j <= Math.min(HALF - 8, k * 1.2); j++) { s += plain[j]; m++; } return s / m; }, K0 = Math.round(5500 * N / SR), base = even(K0);
  const lift = F.map((f, k) => k <= K0 || !sheen ? 1 : Math.exp(sheen * Math.max(0, base - .161 * (f - 5500) / 1000 - even(Math.min(k, HALF - 60)))));
  // the chest adds sound as well as scattering it: take that much off beforehand, so the voice keeps its colour
  const spots = [[1200, 0], ...(chest || []).map(([to, , m], i) => [Math.sqrt((i ? chest[i - 1][0] : 1200) * Math.min(to, SR / 2)), m])], thin = F.map(f => { let i = 1; while (i < spots.length - 1 && spots[i][0] < f) i++; if (!spots[i]) return 1; const [a, x] = spots[i - 1], [b, y] = spots[i]; return 1 / Math.hypot(1, lerp(x, y, clamp(Math.log(f / a) / Math.log(b / a), 0, 1))); });
  const smear = []; { let p = 0; F.forEach((f, k) => { const d = .0004 * clamp((f - 1200) / 5000, 0, 1); p -= TAU * d * SR / N; smear[k] = p; }); }                       // treble a touch later than bass, so the pulse is less of a click. Keep it smooth: ripples here sound like a phaser

  // Resonances and level follow the note, not the vibrato. Harmonics then slide across the resonances and shimmer, as they do in a real voice.
  const calm = smooth(P.pitch, 420); let level = 0;

  /** The mouth at sample i: magnitude, and the matching phase of a real resonating tube (via the cepstrum). Steady vowels hit the cache. */
  const cache = new Map(), lights = new Map(), sung = ring && Float64Array.from(F, f => ring * Math.exp(-(((f - 2800 * size) / (520 * size)) ** 2))); function shape(i) {
    const f0 = 440 * 2 ** ((at(P.pitch, i) - 69) / 12), fn = 440 * 2 ** ((at(calm, i) - 69) / 12), nn = Math.round(at(P.nasal, i) * 16) / 16, q = (x, s) => Math.round(x / s) * s, f1 = q(Math.max(at(P.F[0], i) * size, fn * 1.03), 10), f2 = q(at(P.F[1], i) * size, 15), f3 = q(at(P.F[2], i) * size * .985, 25), zf = q(lerp(270, at(P.zero, i), nn) * size, 20), fl = light ? 2 ** (Math.round(Math.log2(fn) * 24) / 24) : 0, id = f1 + '|' + f2 + '|' + f3 + '|' + nn + '|' + zf + '|' + fl;
    let s = cache.get(id); if (!s) {
      const mag = new Float64Array(HALF + 1), tube = new Float64Array(HALF + 1), oral = hum && nn ? new Float64Array(HALF + 1) : mag; const [r1, r2, r3, rn, rz, o1, o2, o3] = [curve(f1, lerp(85, 150, nn)), curve(f2, lerp(115, 190, nn)), curve(f3, lerp(160, 230, nn)), curve(270 * size, 110), curve(zf, lerp(110, 280, nn)), curve(f1, 85), curve(f2, 115), curve(f3, 160)];
      for (let k = 0; k <= HALF; k++) { tube[k] = r1[k] * r2[k] * r3[k] * mouth[k] * rn[k] / rz[k]; mag[k] = tube[k] * source[k] * lift[k]; if (oral !== mag) oral[k] = o1[k] * o2[k] * o3[k] * mouth[k] * source[k] * lift[k]; }
      if (light) { let g = lights.get(fl); if (!g) lights.set(fl, g = Float64Array.from(F, f => 10 ** (-light * clamp(Math.log2(f / fl), 0, 2.3) / 20))); for (let k = 0; k <= HALF; k++) { mag[k] *= g[k]; if (oral !== mag) oral[k] *= g[k]; } }   // light folds: the 2nd, 3rd and 4th harmonics fall away from the fundamental
      if (ring) { let top = 0; for (const x of mag) top = Math.max(top, x); for (let k = 0; k <= HALF; k++) { const x = top * sung[k]; mag[k] = Math.sqrt(mag[k] * mag[k] + x * x); } }   // the ring near 3 kHz that trained voices keep on every vowel
      re.fill(0); im.fill(0); for (let k = 0; k <= HALF; k++) re[k] = re[(N - k) % N] = Math.log(mag[k] + 1e-9); fft.inverse(re, im); for (let k = 0; k < N; k++) { re[k] *= (k === 0 || k === HALF ? 1 : k < HALF ? 2 : 0) / N; im[k] = 0; } fft.forward(re, im);
      const a = new Float64Array(HALF + 1), b = new Float64Array(HALF + 1); const fg = fn * 1.25, bg = fn * 1.1;   // the opening phase is a resonance that runs backwards in time
      for (let k = 1; k < HALF; k++) { const p = im[k] + smear[k] + (swing ? swing * 2 * Math.atan2(F[k] * bg, fg * fg - F[k] * F[k]) * (F[k] > 0 ? 1 : 0) : 0); a[k] = mag[k] * tidy[k] * thin[k] * Math.cos(p); b[k] = mag[k] * tidy[k] * thin[k] * Math.sin(p); } let e = 0; for (const x of tube) e += x * x;
      const wide = x => { if (!open) return x; const o = new Float64Array(HALF + 1), R = 7; let sum = 0; for (let k = -R; k <= HALF; k++) { if (k + R <= HALF) sum += x[k + R] ** 2; if (k - R - 1 >= 0) sum -= x[k - R - 1] ** 2; if (k >= 0) o[k] = lerp(x[k], Math.sqrt(Math.max(0, sum) / (Math.min(HALF, k + R) - Math.max(0, k - R) + 1)), open); } return o; };
      s = { mag, oral, tube, airy: wide(mag), breathy: wide(tube), a, b, hush: 1 / Math.sqrt(e / HALF), lev: new Map() }; if (cache.size > 600) cache.clear(); cache.set(id, s);
    }
    const fq = Math.round(fn / 6) * 6; let lev = s.lev.get(fq); if (!lev) { let e = 0; for (let h = 1; h * fq < 6000; h++) { const x = h * fq * N / SR, k = x | 0; e += lerp(s.oral[k], s.oral[k + 1], x - k) ** 2 / 2; } lev = .16 * e ** -.5 * (e / .5) ** .15; s.lev.set(fq, lev); }
    level += (lev - level) * (level ? .08 : 1); return { s, lev: level, f0 };
  }

  // Living voices never hold still. Three slow random walks: overall effort, how bright it is, and where the resonances sit.
  const walk = (s, fast) => { const q = rng(seed + s), m = Math.ceil(n / SR * 1000) + 2, o = new Float32Array(m); let a = 0, b = 0; for (let i = 0; i < m; i++) { a += (q() - .5) * .22 - a * .012; b += (q() - .5) * .5 - b * .06; o[i] = a * .9 + b * fast; } return smooth(o, 24); };
  const effort = life && walk(31, .5), glow = life && walk(37, .8), STEPS = 48, TILTS = life ? Array.from({ length: 2 * STEPS + 1 }, (_, j) => Float64Array.from(F, f => 10 ** ((j - STEPS) / STEPS * 12 * clamp(Math.log2(f / 500) / 3, -.15, 1.3) / 20))) : null;

  const drift = stir && stirred(seed + 61, n / SR, stir);
  let t = 1; while (t < n - 1) {                                                         // one turn per vocal pulse
    const i = t | 0, { s, lev, f0 } = shape(i), per = SR / f0 * (1 + (r() - .5) * .002), a = at(P.voiced, i) * at(P.gain, i) * lev * (1 + (r() - .5) * .03) * per / 2 / N * (life ? 10 ** (1.5 * life * at(effort, i) / 20) : 1), T = life && TILTS[clamp(Math.round(STEPS + (at(effort, i) * .35 + at(glow, i) * .75) * life * STEPS / 3.2 + (push ? push * STEPS / 12 * (at(P.eased, i) + 20 * Math.log10(at(P.gain, i) * at(P.voiced, i) / .85 + .1)) : 0)), 0, 2 * STEPS)];
    for (let j = i; j < Math.min(n, t + per); j++) phase[j] = (j - t) / per;
    if (a * N > 1e-6) {
      const fr = t - i, c1 = Math.cos(TAU * fr / N), s1 = -Math.sin(TAU * fr / N); let c = 1, d = 0; re[0] = im[0] = re[HALF] = im[HALF] = 0; const D = drift && drift(t / SR);                 // the pulse starts between samples: turn that fraction into phase
      for (let k = 1; k < HALF; k++) { const x = c * c1 - d * s1; d = c * s1 + d * c1; c = x; const w = T ? T[k] : 1, u0 = (s.a[k] * c - s.b[k] * d) * w, v0 = (s.a[k] * d + s.b[k] * c) * w, u = D ? u0 * D[0][k] - v0 * D[1][k] : u0, v = D ? u0 * D[1][k] + v0 * D[0][k] : v0; re[k] = re[N - k] = u; im[k] = v; im[N - k] = -v; }
      fft.inverse(re, im); for (let j = Math.max(-PRE, -i); j < N - PRE && i + j < n; j++) out[i + j] += re[j & N - 1] * a * EDGE[j + PRE];
    }
    t += per;
  }
  if (chest) resound(body(217, chest, 1200, 1), [out]);                                  // only the voice goes through it: the consonants stay crisp
  const veil = (_, i, A) => {                                                            // breath inside the vowels, and H and the puff after P, T, K: the same mouth, driven by noise
    const v = at(P.voiced, i), h = at(P.puff, i); if (v < 1e-3 && h < 1e-3) return false; const { s, lev, f0 } = shape(Math.min(n - 1, i)), vg = v * lev * Math.sqrt(SR / (4 * f0)), hg = h * .045 * s.hush;
    for (let k = 0; k <= N / 4; k++) { const x = s.airy[2 * k] / lift[2 * k] * husk[2 * k] * vg, y = s.breathy[2 * k] * hg; A[k] = Math.sqrt(A[k] * A[k] + x * x + y * y); }; return true;
  };
  const z = paintHiss(P, seed + 7, [consonants(size, .072 * hush, spread), veil, air(size, veiled)]); for (let i = 0; i < n; i++) out[i] += z[i] * at(P.gain, i) * (1 + (.45 + .2 * open) * at(P.voiced, i) * Math.cos(TAU * phase[i]));   // breath pulses with the folds
  if (gasp) { const g = paintHiss(P, seed + 19, [inhale(size, .03 * gasp, seed + 23, open, lips)]); for (let i = 0; i < n; i++) out[i] += g[i]; }
  if (space) fast.leave(space);
  let pk = 0; for (const x of out) pk = Math.max(pk, Math.abs(x)); if (pk > .95) for (let i = 0; i < n; i++) out[i] *= .95 / pk;
  return { x: out, segs };
}
