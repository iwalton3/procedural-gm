// node experiments/singing/faults.mjs [settings]                  what is wrong with our singers: 28 songs of the radio, every genre with both voices, the singer alone and dry. For each fault a number for every way of singing, what people have, and where it is worst (song, second, syllable)
// node experiments/singing/faults.mjs check                        does each detector react? The engine's own settings overdone, one at a time, and made-up tones whose faults are known
// node experiments/singing/faults.mjs song <code> [settings]       every syllable of one song
// settings: JSON for the singer, such as '{"clean":true}', then the table has two halves, without and with. What the numbers mean, where the limits come from, and which faults no detector here can hear: docs/research/voice-faults.md
import { spawn } from 'node:child_process'; import { artist, homeOf } from '../../radio/v2/artist.js'; import { disc, piece } from '../../radio/v2/catalogue.js'; import { compose } from '../../radio/v2/compose.js';
import { VOICES } from '../../src/index.js'; import { ofSinger } from '../../src/stream.js'; import { plan } from '../../src/plan.js'; import { pulseVoice } from '../../src/pulse-voice.js'; import { FFT, SR, TAU, biquad, clamp, gauss, rng } from '../../src/dsp.js';
globalThis.SINGERS = globalThis.STYLES = globalThis.TYPICAL = true;
const dB = x => 10 * Math.log10(x + 1e-14), q = (L, p) => { const s = L.filter(x => x === x).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; }, med = L => q(L, .5), mean = L => L.reduce((a, b) => a + b, 0) / (L.length || 1), sd = L => { const m = mean(L); return Math.sqrt(mean(L.map(x => (x - m) ** 2))); };
const VOW = /^(IY|IH|EH|AE|AA|AO|AH|UH|UW|ER|EY|AY|OW|[aiueo])$/;

/** One song, cut into stretches and sung as stream.js does it, without harmony, double takes and room. over: changes to the voice itself, to overdo a fault. */
export function sung(s, singer = s.singer, over, most = 1e9) {
  const spb = 60 / s.bpm, v0 = ofSinger(VOICES[s.voice], singer), v = over ? { ...v0, ...over, habits: { ...v0.habits, ...over.habits } } : v0, w = s.words, out = [];
  for (let i = 0, j = 1, k = 0; i < w.length && w[i].t * spb < most; i = j++, k++) { while (j < w.length && ((w[j].t - w[j - 1].t - w[j - 1].d) * spb < .3 || (w[j].t - w[i].t) * spb < 3)) j++; const t0 = Math.max(0, w[i].t * spb - .6), V = { ...v, seed: (v.seed ?? 3) + k * 7 };
    const P = plan(w.slice(i, j).map((n, q) => ({ ...(!q && { rest: i ? (w[i].t - w[i - 1].t - w[i - 1].d) * spb : 9 }), ...(n.held && { held: true }), ...(n.quiet && { quiet: true }), ...(n.inner && { inner: true }), ...(n.heavy !== undefined && { heavy: n.heavy }), ...(n.beat !== undefined && { beat: n.beat }), text: n.text, ph: n.ph, vel: n.vel, t: n.t * spb - t0, d: n.d * spb, key: n.key + v.up + (v.shift || 0) })), V); if (over?.nose) for (const g of P.segs) if (g.vow) for (let i = Math.round(g.t0 * 1000); i < g.t1 * 1000; i++) P.nasal[i] = over.nose;
    out.push({ P, V, x: pulseVoice(P, V).x, t0 }); } return out;
}

// ---- the yardstick. The pitch is known, so the wave is read at 256 points for each cycle of the folds, however it slides: then every partial sits on a bin of its own, and what is between them is noise or creak.
const C = 256, W = 8, N = C * W, TAPS = 16, FINE = 64, SINC = Array.from({ length: FINE + 1 }, (_, f) => Float64Array.from({ length: TAPS }, (_, i) => { const d = i - TAPS / 2 + 1 - f / FINE, w = .5 + .5 * Math.cos(Math.PI * d / (TAPS / 2)); return d ? Math.sin(Math.PI * d) / Math.PI / d * w : 1; })), HANN = Float64Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(TAU * i / N)), fft = new FFT(N);
const read = (x, t) => { const k = Math.floor(t), u = (t - k) * FINE, f = u | 0, a = SINC[f], b = SINC[f + 1], g = u - f; let s = 0; for (let i = 0; i < TAPS; i++) s += (x[k + i - TAPS / 2 + 1] || 0) * (a[i] + (b[i] - a[i]) * g); return s; };
/** The starts of the cycles between two moments, in samples. key: a pitch for every millisecond. */
function cycles(key, a, b) { const T = []; let t = a * SR; const f = t => 440 * 2 ** (((key[Math.min(key.length - 1, Math.round(t / SR * 1000))]) - 69) / 12); while (t < b * SR) { T.push(t); t += SR / f(t + SR / f(t) / 2); } return T; }
const unrolled = (x, T) => { const y = new Float64Array((T.length - 1) * C); for (let c = 0; c < T.length - 1; c++) { const by = (T[c + 1] - T[c]) / C; for (let i = 0; i < C; i++) y[c * C + i] = read(x, T[c] + i * by); } return y; };
/** Partials and what lies between them, eight cycles at a time: { t, f, H: power of each partial, B: power of the noise that belongs to it, S: share of a pitch half as high }. */
function frames(y, T, hop = 4) {
  const out = [], re = new Float64Array(N), im = new Float64Array(N); for (let c = 0; c + W < T.length; c += hop) { for (let i = 0; i < N; i++) { re[i] = y[c * C + i] * HANN[i]; im[i] = 0; } fft.forward(re, im); const p = k => re[k] ** 2 + im[k] ** 2, f = W * SR / (T[c + W] - T[c]), n = Math.min(100, Math.floor(10500 / f)), H = new Float64Array(n + 1), B = new Float64Array(n + 1); let half = 0, all = 0;
    for (let h = 1; h <= n; h++) { const k = h * W; H[h] = p(k) * 8 / N ** 2; B[h] = (p(k + 3) + p(k + 4) + p(k + 5) + p(k - 3) + p(k - 4) + p(k - 5)) / 6 * 42.7 / N ** 2; if (h * f < 5000) { half += p(k - 4) - (p(k - 3) + p(k - 5)) / 2; all += p(k); } } out.push({ t: (T[c] + T[c + W]) / 2 / SR, f, H, B, S: dB(Math.max(0, half) / (all + 1e-20)) }); } return out;
}
const HEAR = x => biquad(biquad(x.slice(), 'hp', 100, .6), 'peak', 3000, .7, 4), band = (x, a, b) => biquad(biquad(biquad(biquad(x.slice(), 'hp', a, .7), 'hp', a, .7), 'lp', b, .7), 'lp', b, .7);
const level = (x, a, b) => { let e = 0; const i = Math.max(0, Math.round(a * SR)), j = Math.min(x.length, Math.round(b * SR)); for (let k = i; k < j; k++) e += x[k] ** 2; return dB(e / Math.max(1, j - i)); };
/** Power between two frequencies, partials (or noise) of one frame. */
const between = (F, a, b, what = 'H') => { let s = 0; for (let h = 1; h < F.H.length; h++) if (h * F.f >= a && h * F.f < b) s += F[what][h]; return s; };
const straight = L => { const n = L.length, m = (n - 1) / 2, a = mean(L); let u = 0, v = 0; L.forEach((y, i) => { u += (i - m) * (y - a); v += (i - m) ** 2; }); return L.map((y, i) => y - a - u / (v || 1) * (i - m)); };
/** How quickly and how far a pitch swings: the strongest swing between 2 and 12 a second, and how far, in cents from the middle. */
function swing(L, rate) { const y = straight(L); let best = [0, 0]; for (let f = 2; f <= 12; f += .1) { let a = 0, b = 0, w = 0; y.forEach((v, i) => { const h = .5 - .5 * Math.cos(TAU * i / y.length); a += h * v * Math.cos(TAU * f * i / rate); b += h * v * Math.sin(TAU * f * i / rate); w += h; }); const e = 2 * Math.hypot(a, b) / w; if (e > best[1]) best = [f, e]; } return best; }

/** Everything about one vowel. at: { x, ear, mid, top }, the sound and what is cut out of it, key: pitch by the millisecond, a and b in seconds, F: its resonances in Hz or none, want: the note. */
export function vowel(at, key, a, b, F, want) {
  const T = cycles(key, a, b); if (T.length < W + 3) return null; const y = unrolled(at.x, T), R = frames(y, T), m = R[R.length >> 1], sum = (lo, hi, what) => mean(R.map(f => between(f, lo, hi, what))), all = sum(0, 1e4), h = k => dB(mean(R.map(f => f.H[k] || 0))), o = { t: a, d: b - a, f: m.f, frames: R.length };
  // one cycle against the next, in the band where fry is heard
  const z = unrolled(at.mid, T), E = Array.from({ length: T.length - 1 }, (_, c) => { let e = 0; for (let i = 0; i < C; i++) e += z[c * C + i] ** 2; return dB(e / C); }), next = E.slice(1).map((e, i) => Math.abs(e - E[i])); o.shimmer = med(next); o.uneven = q(next, .95); { const lost = E.map((e, i) => { const near = L => L.length ? Math.max(...L) : -99; return Math.min(near(E.slice(Math.max(0, i - 6), i)), near(E.slice(i + 1, i + 7))) - e > 3; }); o.creak = lost.filter(x => x).length / lost.length; }   // a cycle that is lost between louder ones, not a rise or a fall
  { const n = Math.max(1, Math.round(m.f / 25 / 2)), slow = E.map((_, i) => mean(E.slice(Math.max(0, i - n), i + n + 1))); const in_ = Math.ceil(.04 * m.f), L = E.map((e, i) => Math.abs(e - slow[i])).slice(in_, -in_); o.rough = L.length > 5 ? q(L, .9) : NaN; }   // the edges belong to the consonants
  { const L = [], lo = unrolled(at.low, T); for (let c = 1; c < T.length - 1; c++) { let best = -9, w = 0; const v = []; for (let d = -8; d <= 8; d++) { let s = 0; for (let i = 0; i < C; i++) s += lo[(c - 1) * C + i] * (lo[c * C + i + d] ?? 0); v.push(s); if (s > best) { best = s; w = d + 8; } } const [p, r, s] = [v[w - 1], v[w], v[w + 1]]; L.push((w - 8 + (p !== undefined && s !== undefined ? .5 * (p - s) / (p - 2 * r + s) : 0)) / C * 100); } o.jitter = mean(L.slice(1).map((d, i) => Math.abs(d - L[i]))); }
  { const S = R.map(f => 10 ** (f.S / 10)); o.half = dB(q(S.map((_, i) => mean(S.slice(i, i + 3))), .9)); }
  // weight and register: the first two partials as they are, and with what the mouth does to them taken off
  const gain = f => F ? F.reduce((s, c, i) => s - 10 * Math.log10((1 - (f / c) ** 2) ** 2 + (f * [85, 115, 160][i] / c / c) ** 2), 0) : 0; o.h12 = h(1) - h(2); o.h13 = h(1) - h(3); o.folds = o.h12 - gain(m.f) + gain(2 * m.f); o.nose = o.folds - (h(2) - h(4) - gain(2 * m.f) + gain(4 * m.f)); o.flute = R.filter(f => dB(f.H[1]) - dB(f.H[2]) > 20).length / R.length;
  o.slope = (() => { const X = [], Y = []; for (let k = 1; k * m.f < 6000; k++) if (k * m.f > 500) { X.push(Math.log2(k * m.f)); Y.push(h(k)); } const mx = mean(X), my = mean(Y); return X.reduce((s, x, i) => s + (x - mx) * (Y[i] - my), 0) / X.reduce((s, x) => s + (x - mx) ** 2, 0); })();
  // breath and wheeze
  o.over = [[100, 1000], [1000, 2000], [2000, 4000], [4000, 7500]].map(([a, b]) => dB(sum(a, b) / (sum(a, b, 'B') + 1e-14))); o.breath = dB(sum(1500, 5000) / (sum(1500, 5000, 'B') + 1e-14)); { const n = R[0].B.length - 1, L = Array.from({ length: n }, (_, k) => dB(mean(R.map(f => f.B[k + 1] || 0)))); let p = 0; for (let k = 2; k < n - 2; k++) if (m.f * (k + 1) > 700 && m.f * (k + 1) < 6500) { const near = L.filter((_, j) => Math.abs(Math.log2((j + 1) / (k + 1))) < .6); p = Math.max(p, L[k] - med(near)); } o.whistle = p; }
  // buzz: how deeply the treble pulses with the folds, and how much treble there is
  const pulse = x => { const y = unrolled(x, T), e = new Float64Array(16); for (let i = 0; i < y.length; i++) e[(i % C) >> 4] += Math.abs(y[i]); let a = 0, b = 0, s = 0; e.forEach((v, i) => { a += v * Math.cos(TAU * i / 16); b += v * Math.sin(TAU * i / 16); s += v; }); return 2 * Math.hypot(a, b) / (s + 1e-12); }; o.pulse = pulse(at.top); o.bright = dB((sum(5000, 8000)) / all); o.glare = dB(sum(2000, 6500) / all); o.dull = [[4500, 7000], [7000, 10000]].map(([a, b]) => dB((sum(a, b) + sum(a, b, 'B')) / (all + sum(0, 1e4, 'B')))); o.bands = [[0, 1000], [1000, 2000], [2000, 4500], [4500, 10000]].map(([a, b]) => dB(sum(a, b) / all));
  // a mouth that does not move
  if (b - a > .4) { const S = R.filter(f => f.t > a + .1 && f.t < b - .1), L = k => straight(S.map(f => dB(f.H[k] || 0))), sds = (a, b) => med(Array.from({ length: b - a + 1 }, (_, i) => a + i).filter(k => k * m.f < 8000).map(k => sd(L(k)))); if (S.length > 8) { o.wander = [sds(2, 4), sds(5, 10), sds(11, 20)]; const c = []; for (let k = 5; k < 10; k++) { const u = L(k), v = L(k + 1); c.push(mean(u.map((x, i) => x * v[i])) / (sd(u) * sd(v) + 1e-9)); } o.step = med(c); } }
  // pitch
  const cents = Array.from(key.slice(Math.round(a * 1000), Math.round(b * 1000)), k => 100 * (k - want)); o.off = mean(cents.slice(Math.floor(cents.length * .3), Math.ceil(cents.length * .8))); o.begins = cents[Math.min(cents.length - 1, 12)]; o.still = b - a > .4 ? sd(straight(cents.slice(120, -80))) : NaN; if (b - a > .8) o.swing = swing(cents.slice(150, -220), 1000);   // without the fall at the end
  // loudness: against others (below), the quickest rise, and the steepest fall inside it
  o.loud = level(at.ear, a + .02, b - .01); o.partials = R.map(f => [f.t, f.H]); return o;
}
/** One hiss: where it lies, how wide it is, and whether it whistles. Hz and dB. */
export function hissing(x, a, b) {
  const n = 1024, f = new FFT(n), P = new Float64Array(n / 2), i0 = Math.round((a + (b - a) * .2) * SR), i1 = Math.round((b - (b - a) * .2) * SR); let m = 0; for (let i = i0; i === i0 || i + n < i1 + n / 2; i += n >> 2, m++) { const re = Float64Array.from({ length: n }, (_, k) => (x[i + k - (i1 - i0 < n ? (n - i1 + i0) >> 1 : 0)] || 0) * (.5 - .5 * Math.cos(TAU * k / n))), im = new Float64Array(n); f.forward(re, im); for (let k = 0; k < n / 2; k++) P[k] += re[k] ** 2 + im[k] ** 2; }
  const at = k => k * SR / n, use = [...P.keys()].filter(k => at(k) > 700 && at(k) < 16000), all = use.reduce((s, k) => s + P[k], 0), c = use.reduce((s, k) => s + P[k] * at(k), 0) / all, wide = Math.sqrt(use.reduce((s, k) => s + P[k] * (at(k) - c) ** 2, 0) / all), smooth = (k, o) => { let s = 0, w = 0; for (let j = Math.max(1, Math.round(k / 2 ** o)); j <= Math.min(n / 2 - 1, k * 2 ** o); j++) { s += P[j]; w++; } return s / w; }, top = use.reduce((a, k) => smooth(k, .1) > smooth(a, .1) ? k : a, use[0]);
  return { centre: c, wide, peak: at(top), whistle: dB(smooth(top, .04) / smooth(top, .5)) };
}
export const cut = x => ({ x, ear: HEAR(x), mid: band(x, 400, 5000), low: biquad(biquad(x.slice(), 'lp', 1000, .7), 'lp', 1000, .7), top: band(x, 3000, 8000) });
const kind = g => !g.f || !g.hiss ? null : g.F[1] === 1450 ? 'S' : g.F[1] === 1850 && g.F[0] === 320 ? 'SH' : g.F[1] === 1100 && !g.av ? 'F' : null;

/** Every vowel and hiss of one song. */
export function examined(s, singer, over, most) {
  const V = [], H = [], J = []; for (const { P, V: v, x, t0 } of sung(s, singer, over, most)) { const at = cut(x), size = v.size, notes = P.notes, inside = []; let last = null;
    P.segs.forEach((g, i) => { if (g.vow) { const n = g.note, fn = 440 * 2 ** ((n.key - 69) / 12), m = Math.round((g.t0 + g.t1) * 500), own = P.F[0][m] * size, F = [Math.max(own, fn * 1.03, (v.jaw ?? 1.03) > 1.03 ? Math.min(fn * v.jaw, own * 1.5) : 0), P.F[1][m] * size, P.F[2][m] * size * .985], held = notes.filter(o => o.head === n).length > 1, first = held ? Math.min(g.t1, n.t + n.d) : g.t1, o = vowel(at, P.pitch, g.t0 + .005, first - .005, F, n.key); if (!o) return;
        const w = notes.indexOf(n); Object.assign(o, { sec: t0 + g.t0, text: (n.text ?? n.ph).trim(), ph: n.ph.split(' ').find(p => VOW.test(p)), key: n.key, size, first: n.first, held, before: P.segs[i - 1]?.note ? null : P.segs[i - 1], bent: !!n.bend, ends: !n.legato && !held && !n.co.length, len: n.d, sing: !!last && n.t - last.note.t - last.note.d < .02, step: o.step }); o.leap = last && o.sing ? n.key - last.note.key : NaN; o.breaks = last && o.sing ? o.folds - last.o.folds : NaN; o.flip = last && o.sing ? o.h12 - last.o.h12 : NaN;
        if (o.ends) { const L = []; for (let t = g.t0; t < n.t + n.d + .1; t += .005) L.push(level(at.ear, t, t + .02)); const top = q(L.slice(0, Math.ceil(L.length * .6)), .8), k = L.findLastIndex(l => l > top - 6); o.gone = Math.min(1, (k + 1) * .005 / n.d); }
        V.push(o); inside.push(o); last = { note: notes.findLast(o => o.head === n) ?? n, o }; }
      const k = kind(g); if (k && g.t1 - g.t0 > .05 && P.segs[i - 1]?.hiss !== false) H.push({ k, sec: t0 + g.t0, size, loud: level(at.ear, g.t0 + (g.t1 - g.t0) * .2, g.t1 - (g.t1 - g.t0) * .2), ...hissing(x, g.t0, g.t1) }); });
    // joints: how suddenly the voice gets louder where it does not stop, within 20 ms
    for (let i = 1; i < P.segs.length; i++) { const g = P.segs[i], o = P.segs[i - 1]; if (!g.vow || g.t0 - o.t1 > .001 || o.vow || !(o.nas || o.av > .45) || o.f || g.note.first) continue; const L = []; for (let t = o.t0; t < g.t0 + .08; t += .005) L.push(level(at.ear, t - .01, t + .01)); let up = 0; for (let k = 4; k < L.length; k++) up = Math.max(up, L[k] - L[k - 4]); J.push({ sec: t0 + g.t0, up, deep: Math.max(...L.slice(-10)) - Math.min(...L), nose: !!o.nas, text: (g.note.text ?? '').trim() }); }
  }
  const mid = med(V.map(o => o.loud)); for (const o of V) { o.over_ = o.loud - mid; delete o.partials; } for (const h of H) h.loud -= mid; return { V, H, J };
}
/** The songs: for every genre the first artist with each of the two voices. */
export function songs() { const got = {}; for (let i = 1; i < 9000 && Object.keys(got).length < 28; i++) { const id = 'voice' + i, g = homeOf(id), v = artist(id).singer?.voice; if (!v || got[g + v]) continue; const j = disc(id, 1).songs.findIndex(s => s.options.voice && s.genre === g); if (j >= 0) got[g + v] = `${id}-1-${j + 1}`; } return Object.values(got); }
export const song = code => { const [id, d, n] = code.split('-'); return compose(piece(id, +d, +n).options); };
const way = s => s.singer.typical ? 'typical' : s.singer.style?.says ? 'styled' : typeof s.singer.style === 'string' ? 'styled' : 'radio';

// ---- the faults: [name, unit, what people have or bear, number of one song from { V, H, J }, how bad one place is, higher = worse]
const long = V => V.filter(o => o.d > .4), share = (L, f) => 100 * L.filter(f).length / (L.length || 1);
export const FAULTS = [
  ['creak: cycles over 3 dB softer than those before and after', '% of time', 'fry is heard at 70 pulses a second or fewer; none in clean singing', ({ V }) => 100 * mean(V.map(o => o.creak)), o => o.creak],
  ['a pitch half as high in it, worst tenth', 'dB', 'heard from -26 to -15', ({ V }) => q(V.map(o => o.half), .9), o => o.half],
  ['shimmer, middle vowel', 'dB', 'people .12, heard from 1 to 1.4', ({ V }) => med(V.map(o => o.shimmer)), o => o.shimmer],
  ['roughness: quick changes of level (over 25 a second), worst tenth', 'dB', 'swings of 2 to 5% are heard in tones, 5% reads .5 here', ({ V }) => q(V.map(o => o.rough), .9), o => o.rough],
  ['jitter', '%', 'people .13, clinic under 1, heard from 2', ({ V }) => med(V.map(o => o.jitter)), o => o.jitter],
  ['vowels that begin over a semitone off, bends apart', '%', '2 to 4 semitones was heard as fry', ({ V }) => share(V.filter(o => !o.bent && !o.first), o => Math.abs(o.begins) > 100), o => o.bent || o.first ? 0 : Math.abs(o.begins)],
  ['voice over breath, 1.5 to 5 kHz', 'dB', 'women 7 [5, 9], trained 16', ({ V }) => med(V.map(o => o.breath)), o => -o.breath],
  ['breath with a pitch of its own (a peak in the noise)', 'dB', 'no number; a wheeze is a narrow peak over 100 ms', ({ V }) => med(V.map(o => o.whistle)), o => o.whistle],
  ['1st over 2nd partial', 'dB', 'pop 1.7, women 4 to 5 below A#4', ({ V }) => med(V.map(o => o.h12)), null],
  ['weight of the folds: the same without the mouth', 'dB', 'chest 3 to 15, falsetto 11 to 34; a change of 4 to 6 is heard', ({ V }) => med(V.map(o => o.folds)), null],
  ['nose or muffle: how far the fundamental stands above the line through partials 2 and 4', 'dB', 'one 6 dB too strong was heard as nasal by most', ({ V }) => med(V.map(o => o.nose)), o => o.nose],
  ['time as a flute: 2nd partial 20 dB down', '%', 'pop 7, opera 17', ({ V }) => 100 * V.reduce((s, o) => s + o.flute * o.d, 0) / V.reduce((s, o) => s + o.d, 0), o => o.flute * o.d],
  ['flips: neighbours of which one is a flute, 1st over 2nd partial 12 dB apart', '% of steps', '12 is chest against falsetto', ({ V }) => share(V.filter(o => o.flip === o.flip), o => Math.abs(o.flip) > 12), o => Math.abs(o.flip)],
  ['register breaks: folds change by over 6 dB on a step of up to 4', '% of steps', 'chest to falsetto is 12', ({ V }) => share(V.filter(o => Math.abs(o.leap) <= 4), o => Math.abs(o.breaks) > 6), o => Math.abs(o.leap) <= 4 ? Math.abs(o.breaks) : 0],
  ['register: weight against height', 'dB an octave', 'folds get lighter upwards', ({ V }) => { const X = V.map(o => o.key / 12), Y = V.map(o => o.folds), a = mean(X), b = mean(Y); return X.reduce((s, x, i) => s + (x - a) * (Y[i] - b), 0) / X.reduce((s, x) => s + (x - a) ** 2, 0); }, null],
  ['throat, 1 = a low voice (read from the settings, not from the sound)', 'times', '1.33 fine, 1.40 "helium"', ({ V }) => V[0]?.size, null],
  ['glare: 2 to 6.5 kHz against the whole, worst tenth', 'dB', '-14 liked, -4.5 "too loud Es"', ({ V }) => q(V.map(o => o.glare), .9), o => o.glare],
  ['loudest vowels over the middle one, worst twentieth', 'dB', '3 to 5 fine, 9 "too pronounced"', ({ V }) => q(V.map(o => o.over_), .95), o => o.over_],
  ['buzz: treble (3 to 8 kHz) that pulses with the folds', '0 to 1', 'more is buzzier', ({ V }) => med(V.map(o => o.pulse)), o => o.pulse],
  ['muffled: 4.5 to 7 kHz against the whole, notes up to F#4', 'dB', 'women raw -33, finished records -29; above 5 kHz more is also buzzier', ({ V }) => med(V.filter(o => o.f < 380).map(o => o.dull[0])), null],
  ['muffled: 7 to 10 kHz', 'dB', 'women raw -41, finished records -32', ({ V }) => med(V.filter(o => o.f < 380).map(o => o.dull[1])), null],
  ['robot: partials 5 to 10 wander in a held vowel', 'dB', 'people 2.6, with rooms', ({ V }) => med(long(V).map(o => o.wander?.[1])), o => o.wander ? -o.wander[1] : -9],
  ['robot: neighbours in step', '-1 to 1', 'people .16 to .27', ({ V }) => med(long(V).map(o => o.step)), null],
  ['pitch: middle of the note off, middle of all', 'cents', 'people 17 to 25, heard from 20 to 50', ({ V }) => med(V.map(o => Math.abs(o.off))), null],
  ['pitch: over 50 cents off', '%', 'heard as wrong', ({ V }) => share(V.filter(o => o.d > .12), o => Math.abs(o.off) > 50), o => o.d > .12 ? Math.abs(o.off) : 0],
  ['pitch: moves inside a held vowel', 'cents', 'people 13 [10, 15]', ({ V }) => med(long(V).map(o => o.still)), null],
  ['wobble or bleat: vibrato (over 20 cents) slower than 5 or faster than 8 a second', '% of all vibrato', 'slower than 5 "unacceptably slow", faster than 8 "nervous"', ({ V }) => { const L = V.filter(o => o.swing?.[1] > 20); return L.length > 2 ? share(L, o => o.swing[0] < 5 || o.swing[0] > 8) : NaN; }, o => o.swing && (o.swing[0] < 5 || o.swing[0] > 8) ? o.swing[1] : 0],
  ['S: where it is loudest', 'Hz', '6,900; S from 4,500 to 6,500, above it like F', ({ H }) => med(H.filter(h => h.k === 'S').map(h => h.peak)), null],
  ['S: centre', 'Hz', '', ({ H }) => med(H.filter(h => h.k === 'S').map(h => h.centre)), null],
  ['S: width', 'Hz', '', ({ H }) => med(H.filter(h => h.k === 'S').map(h => h.wide)), null],
  ['SH: where it is loudest', 'Hz', '3,700; SH up to 3,000, S from 4,500', ({ H }) => med(H.filter(h => h.k === 'SH').map(h => h.peak)), null],
  ['SH: centre', 'Hz', '', ({ H }) => med(H.filter(h => h.k === 'SH').map(h => h.centre)), null],
  ['S against the middle vowel, loudest tenth', 'dB', 'speech -10, singers -7 [-12, -1]', ({ H }) => q(H.filter(h => h.k === 'S').map(h => h.loud), .9), null],
  ['S that whistles: a peak over what is around it', 'dB', 'no number', ({ H }) => med(H.filter(h => h.k === 'S').map(h => h.whistle)), null],
  ['pops: rise within 20 ms after M N L R W', 'dB', 'people 3.5 [2.6, 4.5]', ({ J }) => med(J.map(j => j.up)), null],
  ['holes: how deep M N L R W are', 'dB', 'people 3 to 13', ({ J }) => med(J.map(j => j.deep)), null],
  ['last syllables on an open vowel that are 6 dB down for the last third of their note', '%', 'people fall by 17 dB in 85 to 260 ms', ({ V }) => share(V.filter(o => o.ends && o.len < .6), o => o.gone < .67), o => o.ends && o.len < .6 ? 1 - o.gone : 0],
];
const round = x => x === null || !(x === x) ? '-' : Math.abs(x) >= 1000 ? x.toFixed(0) : Math.abs(x) >= 20 ? x.toFixed(1) : x.toFixed(2);

if (process.argv[1] === new URL(import.meta.url).pathname) { const [what, a, b, c] = process.argv.slice(2);
  if (what === 'part') { const L = songs(), [part, of] = a.split('/').map(Number), more = JSON.parse(b || '{}'), R = []; L.forEach((code, i) => { if (i % of !== part) return; const s = song(code); if (!s.words?.length) return; R.push({ code, genre: s.info.genre, voice: s.voice, way: way(s), ...examined(s, { ...s.singer, ...more }) }); }); process.stdout.write(JSON.stringify(R)); }
  else if (what === 'song') { const s = song(a), { V, H, J } = examined(s, { ...s.singer, ...JSON.parse(b || '{}') }); console.log(a, s.info.genre, s.voice, way(s)); for (const o of V) console.log([o.sec.toFixed(1), o.text.padEnd(9), o.ph.padEnd(2), o.key, `${(o.d * 1000).toFixed(0)} ms`, `loud ${round(o.over_)}`, `h1-h2 ${round(o.h12)}`, `folds ${round(o.folds)}`, `glare ${round(o.glare)}`, `uneven ${round(o.uneven)}`, `rough ${round(o.rough)}`, `half ${round(o.half)}`, `begins ${round(o.begins)}`, `off ${round(o.off)}`, o.gone === undefined ? '' : `gone at ${round(o.gone)}`].join('  ')); for (const [n, u, p, f] of FAULTS) console.log(`${n} [${u}]: ${round(f({ V, H, J }))}   (${p})`); }
  else if (what === 'check') import('./faults-check.mjs').then(m => m.default());   // not awaited: it imports this file
  else { const runs = [null, ...(what ? [what] : [])], all = []; for (const more of runs) all.push((await Promise.all(Array.from({ length: 6 }, (_, i) => new Promise((ok, no) => { const p = spawn(process.execPath, [new URL(import.meta.url).pathname, 'part', `${i}/6`, more ?? '{}'], { stdio: ['ignore', 'pipe', 'inherit'] }); let o = ''; p.stdout.on('data', d => o += d); p.on('close', k => k ? no(Error('a part failed')) : ok(JSON.parse(o, (k, v) => v === null ? NaN : v))); })))).flat());
    const WAYS = ['radio', 'styled', 'typical'], first = all[0]; console.log(`${first.length} songs, ${first.reduce((s, r) => s + r.V.length, 0)} vowels, ${first.reduce((s, r) => s + r.H.length, 0)} hisses. Middle song of each way of singing, then the lowest and the highest song${what ? '; second line: with ' + what : ''}\n`);
    for (const [name, unit, people, f, bad] of FAULTS) { console.log(`${name} [${unit}]   people: ${people || '-'}`); for (const R of all) { const L = R.map(r => [r, f(r)]).filter(x => x[1] === x[1]), v = L.map(x => x[1]); console.log(`   ${WAYS.map(w => `${w} ${round(med(L.filter(x => x[0].way === w).map(x => x[1])))}`).join('   ')}   all ${round(med(v))}   from ${round(Math.min(...v))} (${L.find(x => x[1] === Math.min(...v))?.[0].code}) to ${round(Math.max(...v))} (${L.find(x => x[1] === Math.max(...v))?.[0].code})`); }
      if (bad) { const L = first.flatMap(r => r.V.map(o => [bad(o), r, o])).filter(x => x[0] === x[0]).sort((a, b) => b[0] - a[0]), seen = new Set(), top = L.filter(([, r]) => !seen.has(r.code) && seen.add(r.code)).slice(0, 4); console.log(`   worst: ${top.map(([v, r, o]) => `${r.code} ${o.sec.toFixed(1)} s "${o.text}" ${round(Math.abs(v))}`).join('; ')}`); } }
    console.log('\nS and SH by singer: throat, then loudest / centre / width in Hz, how many'); for (const r of [...first].sort((a, b) => a.V[0].size - b.V[0].size)) console.log(`   ${r.code.padEnd(13)} ${r.genre.padEnd(10)} ${r.voice.padEnd(7)} ${r.V[0].size.toFixed(2)}   ${['S', 'SH'].map(k => { const L = r.H.filter(h => h.k === k); return `${k} ${L.length ? ['peak', 'centre', 'wide'].map(x => med(L.map(h => h[x])).toFixed(0)).join(' / ') : '-'} (${L.length})`; }).join('   ')}`); } }
