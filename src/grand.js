// A grand piano worked out from its parts instead of drawn: a felt hammer hits a stiff string, two or three strings share a bridge, and all
// of it is heard through one soundboard. Brightness that follows strength, the two-stage decay, beating and the knock come out of that.
// Hammer and string sizes: Chaigne & Askenfelt 1994 (C2, C4, C7), joined by smooth curves. Checked with tools/realpiano.py.
import { SR, TAU, hz, clamp, lerp, dB, buf, rng, gauss, ring, together, biquad, noise, mix, FFT, astray } from './dsp.js';

const curve = (key, c2, c4, c7) => { const x = (key - 60) / (key < 60 ? 24 : 36); return c4 * (key < 60 ? (c2 / c4) ** -x : (c7 / c4) ** x); };
const N = 65536, TAIL = 16384;                                                        // FFT size, soundboard length in samples
/** The boards that were needed last. Each takes a moment to build and a megabyte to keep. */
const boards = new Map();
/** The soundboard: one mode every 16 Hz or so, each dying in its own time. Same board for every note. Left ear in re, right ear in im. */
function soundboard(wood = 0) {
  const had = boards.get(wood); if (had) return had; const r = rng(11001 + wood), l = new Float32Array(TAIL), R = new Float32Array(TAIL);
  // tone: how well the board speaks at f. Two layers with the same tone: the wood, which damps quickly, and the room behind it.
  const tone = f => (1 + .9 * Math.exp(-((Math.log2(f / 235) / .7) ** 2))) / (1 + (150 / f) ** 3) / (1 + (f / 3500) ** 1.2);
  for (const [level, time] of [[1, f => Math.min(.45, 88 / f) + .012], [.2, f => .95 / (1 + (f / 2500) ** .9)]]) for (let f = 52, gap; f < 12000; f += gap * (.6 + .8 * r())) {
    gap = 15 * (1 + Math.max(0, f - 2500) / 1800); const t = time(f), g = level * tone(f) * Math.sqrt(gap / t) * (.8 + .4 * r()) * (r() < .5 ? -1 : 1);
    const wide = clamp((f - 120) / 900, 0, 1) * .8, p = r() * TAU, s = 1 + (r() * 2 - 1) * wide, d = (r() - .5) * 2.4 * wide; ring(l, f, g * s, t, { phase: p }); ring(R, f, g * (2 - s), t, { phase: p + d });
  }
  let e = 0; for (let i = 0; i < TAIL; i++) { const w = i > TAIL * .8 ? .5 + .5 * Math.cos(Math.PI * (i / TAIL - .8) / .2) : 1; l[i] *= w; R[i] *= w; e += l[i] ** 2 + R[i] ** 2; }
  const fft = new FFT(N), re = new Float64Array(N), im = new Float64Array(N), k = Math.sqrt(2 / e); for (let i = 0; i < TAIL; i++) { re[i] = l[i] * k; im[i] = R[i] * k; } fft.forward(re, im);
  /** How strongly the board takes energy at f, 1 on average: partials that sound louder also die sooner. */
  const near = f => { const b = Math.round(f * N / SR), at = i => (re[i] ** 2 + im[i] ** 2 + re[N - i] ** 2 + im[N - i] ** 2) / 2; let s = 0; const w = Math.max(20, b >> 2); for (let i = -w; i <= w; i += 4) s += at(clamp(b + i, 1, N / 2)); return at(clamp(b, 1, N / 2)) / (s / (2 * Math.floor(w / 4) + 1)); };
  // a voiced piano is more even from note to note than a random board, so halve its peaks and dips, then trim it back to length
  const level = new Float64Array(N); for (let i = 1; i < N / 2; i++) level[i] = level[N - i] = near(i * SR / N) ** -.25; for (let i = 0; i < N; i++) { re[i] *= level[i] / N; im[i] *= level[i] / N; }
  fft.inverse(re, im); for (let i = 0; i < N; i++) { const w = i < TAIL ? Math.min(1, (TAIL - i) / (TAIL * .2)) : 0; re[i] *= w; im[i] *= w; } fft.forward(re, im);
  const board = { fft, re, im, near }; if (boards.size > 2) boards.delete([...boards.keys()].find(k => k)); boards.set(wood, board); return board;
}
/** Everything the bridge does, as heard through the board. */
function through(x, wood) {
  const { fft, re: hr, im: hi } = soundboard(wood), step = N - TAIL, l = new Float32Array(x.length), R = new Float32Array(x.length), re = new Float64Array(N), im = new Float64Array(N);
  for (let s = 0; s < x.length; s += step) {
    re.fill(0); im.fill(0); for (let i = 0; i < step && s + i < x.length; i++) re[i] = x[s + i]; fft.forward(re, im);
    for (let i = 0; i < N; i++) { const a = re[i], b = im[i]; re[i] = a * hr[i] - b * hi[i]; im[i] = a * hi[i] + b * hr[i]; } fft.inverse(re, im);
    for (let i = 0; i < N && s + i < x.length; i++) { l[s + i] += re[i] / N; R[s + i] += im[i] / N; }
  }
  return { l, r: R };
}

/** take: 0 is the note as designed. Others are the same string struck again, never quite the same way. */
//  how: { felt: how hard the hammers are, times; apart: how far the strings of one note have drifted from each other, times; worn, whose: keys that are out of tune, see astray(); board: another piano, a number }. strings: see memory.js
export function grand(key, vel, take = 0, held = Infinity, { felt: hard = 1, apart = 1, worn = 0, whose = 0, board: wood = 0 } = {}) {
  const r = rng(11000 + key), again = rng(11500 + key * 8 + take), stray = a => take ? 1 + gauss(again) * a : 1, v = clamp(vel / 127, .05, 1), f0 = hz(key) * 2 ** (((key - 60) * .13 + ((key - 62) / 24) ** 3 * .9) / 1200) * astray(key, worn, whose);
  const B = 3.1e-4 * 2 ** ((key - 60) * .15) + 7e-5 * 2 ** (-(key - 33) / 9), strings = key < 31 ? 1 : key < 45 ? 2 : 3;
  const len = Math.min(2.1, curve(key, 1.9, .62, .09)), mass = curve(key, .035, .0039, .00047), head = curve(key, .0049, .003, .0022), felt = hard * stray(.1) * Math.max(7, curve(key, 6.1, 14, 64)) * (1 - .6 * Math.exp(-(((key - 78) / 12) ** 2))), p = lerp(2.6, 3.2, clamp((key - 36) / 60, 0, 1)), hit = stray(.012) * (key < 60 ? .12 : lerp(.12, .0625, clamp((key - 60) / 36, 0, 1)));
  const w = [], shape = [], pull = [], f = []; for (let n = 1; n < 120; n++) { const fr = f0 * n * Math.sqrt((1 + B * n * n) / (1 + B)); if (fr > 13500) break; const u = Math.PI * n * .011 / len / 2; f.push(fr); w.push(TAU * fr); shape.push(Math.sin(Math.PI * n * hit) * (Math.sin(u) / u || 1)); pull.push(n); }
  const M = f.length, over = 4, dt = 1 / SR / over, secs = Math.min(clamp(11 * 2 ** (-(key - 48) / 26), 1.3, 11), Math.max(1.3, held + 1.2)), x = new Float32Array(Math.ceil(secs * SR));
  // 1. The hammer. Felt gets stiffer as it is squeezed, so a hard blow is shorter and brighter. Runs until it lets go of the string.
  const q = new Float64Array(M), d = new Float64Array(M), cs = w.map(o => Math.cos(o * dt)), sn = w.map(o => Math.sin(o * dt)); let z = 0, speed = 6 * v * v * stray(.05), i = 0, away = 0;
  for (; i < .016 * SR * over && away < 40; i++) {
    let y = 0; for (let n = 0; n < M; n++) y += q[n] * shape[n]; const gap = z - y, F = gap > 0 ? felt * (gap / 4e-4) ** p : 0; if (i > 20 && !F) away++; else away = 0;
    speed -= F / head * dt; z += speed * dt; let out = 0;
    for (let n = 0; n < M; n++) { d[n] += 2 / mass * F * shape[n] / w[n] * dt; const a = q[n] * cs[n] + d[n] * sn[n]; d[n] = d[n] * cs[n] - q[n] * sn[n]; q[n] = a; out += a * pull[n]; }
    if (i % over === 0) x[i / over] = out;
  }
  // 2. The strings. They share a bridge, so together they lose energy fast; as small tuning differences pull them apart, what is left rings on.
  const { near } = soundboard(wood), start = Math.ceil(i / over), back = (start * over - i) * dt, H = 256, off = Array.from({ length: strings }, (_, s) => ((s - (strings - 1) / 2) * .5 + gauss(r) * .2) * clamp(1 + (key - 60) / 16, 1, 1.8) * apart), lop = off.map(() => (1 + gauss(r) * .07) * stray(.06));
  for (let n = 0; n < M; n++) {
    const amp = Math.hypot(q[n], d[n]) * pull[n]; if (amp < 1e-12) continue; let ph = Math.atan2(q[n], d[n]) + w[n] * back; const fr = f[n];
    const lose = 6.9 * (.025 + fr * 4.5e-5 * lerp(.55, 1, clamp((key - 36) / 36, 0, 1)) * (1 + clamp((key - 72) / 24, 0, 1) * .6)), take = 6.9 * .22 * (f0 / 262) ** .15 / (1 + Math.max(0, 40 - key) / 10) * (1 + fr / 1500) / (1 + fr / 6000) * clamp(near(fr), .2, 3.5) ** .6 / strings * lerp(.27, 1, clamp((key - 28) / 44, 0, 1));   // heavy strings hardly move the bridge, so they ring far longer
    const re = lop.slice(), im = lop.map(() => 0), turn = off.map(c => w[n] * (2 ** (c / 1200) - 1)), sideways = .06 + (strings < 3 ? .14 + .22 * clamp(fr / 1500, 0, 1) : 0), drift = (w[n] * (2 ** (gauss(r) * .9 / 1200) - 1) + (strings < 3 ? TAU * .4 * gauss(r) : 0)) * H / SR, sub = H / SR / 4, whole = lop.reduce((a, b) => a + b) + sideways * strings; for (let j = 0; j < strings; j++) re[j] *= strings / whole; let g0 = 1, h0 = 0, side = sideways * strings / whole, lean = 0; const c1 = Math.cos(w[n] / SR), s1 = Math.sin(w[n] / SR), top = amp; let c = Math.cos(ph), s = Math.sin(ph);
    for (let k = start; k < x.length; k += H) {
      for (let u = 0; u < 4; u++) { let sr = 0, si = 0; for (let j = 0; j < strings; j++) { sr += re[j]; si += im[j]; } for (let j = 0; j < strings; j++) { const a = re[j], b = im[j]; re[j] += (-lose * a - take * sr - turn[j] * b) * sub; im[j] += (-lose * b - take * si + turn[j] * a) * sub; } }
      side *= Math.exp(-lose * H / SR * 1.1); lean += drift; let g1 = side * Math.cos(lean), h1 = side * Math.sin(lean); for (let j = 0; j < strings; j++) { g1 += re[j] / strings; h1 += im[j] / strings; }
      const dg = (g1 - g0) / H, dh = (h1 - h0) / H, m = Math.min(H, x.length - k); let a = g0 * top, b = h0 * top; const da = dg * top, db = dh * top;
      for (let u = 0; u < m; u++) { x[k + u] += s * a + c * b; a += da; b += db; const t = c * c1 - s * s1; s = s * c1 + c * s1; c = t; } g0 = g1; h0 = h1; if (top * Math.hypot(g1, h1) < amp0(x) * 1e-6) break;
    }
  }
  return finish(x, key, v, len, r, wood);
}
let peakOf = null, peakVal = 0; const amp0 = x => { if (peakOf !== x) { peakOf = x; peakVal = 0; for (let i = 0; i < 2000 && i < x.length; i++) peakVal = Math.max(peakVal, Math.abs(x[i])); } return peakVal; };

function finish(x, key, v, len, r, wood = 0) {
  const pk = amp0(x) || 1, halo = .9; for (let i = 0; i < x.length; i++) x[i] /= pk;
  // a string stretched hard also pulls lengthways: the metallic edge of loud bass notes
  if (key < 66) { const y = x.map(a => a * a); biquad(y, 'bp', clamp(1500 / len, 700, 4000), 1.6); mix(x, y, .3 * v * v * clamp((66 - key) / 24, 0, 1)); }
  // the treble bridge sits near the rim, where the board hardly moves at low frequencies; what is heard there is the key hitting its bed
  if (key > 48) biquad(x, 'hp', hz(key) * lerp(.3, .8, clamp((key - 48) / 24, 0, 1)), .6);
  const T = Math.round(.0011 * SR), knock = .1 * clamp(2 ** ((key - 84) / 14), 1, 2) * (.35 + .65 * v); for (let i = 0; i < T; i++) x[i] += knock * Math.sin(TAU * i / T);
  for (let i = 0; i < 9 * T; i++) x[i] += .09 * clamp(2 ** ((key - 60) / 18), .4, 2.4) * (.35 + .65 * v) * Math.sin(Math.PI * i / 9 / T) ** 2;
  const o = through(x, wood);
  // other strings that share a partial with this note start to ring along: slowly, slightly out of tune, and from all over the instrument
  together([o.l, o.r], () => { for (const [up, h] of [[-12, 2], [0, 1], [7, 2], [12, 1], [12, 2], [19, 1], [24, 1], [28, 1], [31, 1], [36, 1]]) for (const b of [o.l, o.r]) {
    const f = hz(key + up) * h; if (f > 6000 || key + up < 24) continue; const g = dB(-33 - 5 * Math.log2(Math.max(1, f / hz(key))) + gauss(r) * 2.5) * halo;
    for (const c of [-.9, 1.1]) ring(b, f * 2 ** ((c + gauss(r) * .5) / 1200), g, clamp(9 * 2 ** (-(key + up - 60) / 20), 1, 14), { rise: .12 + .25 * r(), phase: r() * TAU });
  } });
  return { ...o, release: key > 88 ? 1.2 : lerp(.4, .2, clamp((key - 28) / 40, 0, 1)) };
}
