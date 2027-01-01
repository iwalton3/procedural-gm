// A small model that reads aloud. The rules of speak.js say what most readers do; this makes up what ONE reader does, with another one for every seed: how long every sound lasts, how it goes up and down, how loud it is, where there are pauses, and how the mouth gets from sound to sound. It learned from thousands of sentences that a speech model had made-up people read (experiments/reader/, docs/research/small-reader.md); none of their sound is here. The voice stays that of speak.js: the model only says how it moves.
// Two networks in plain JavaScript: the first turns noise into a reading of the whole text in a few steps (flow matching), so that it knows the end when it begins; the second gives the shape of the sound every 10 ms.
import { SR, FFT, clamp, rng, gauss } from './dsp.js';
import { clauses } from './read.js';
const SOUNDS = 'AA AE AH AO B CH D DH EH ER EY AY F G HH IH IY JH K L M N NG OW P R S SH T TH UH UW V W Y Z ZH'.split(' '), VOWEL = /^(IY|IH|EH|AE|AA|AO|AH|UH|UW|ER|EY|AY|OW)$/, MARK = { '': 0, ',': 1, ';': 1, ':': 1, '-': 1, '…': 2, '.': 3, '!': 4, '?': 5, '\n': 3 };
/** The bands of the shape: middles in Hz. */
export const MIDS = Float64Array.from({ length: 40 }, (_, i) => 90 * (11500 / 90) ** ((i + 1) / 41));

// ---------------------------------------------------------------- numbers
/** The tables of the file: rows of 8 bits, each with its scale. */
function unpack(M) {
  if (M.t) return M.t; const s = atob(M.data), raw = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) raw[i] = s.charCodeAt(i); const T = {};
  for (const [name, [at, ...shape]] of Object.entries(M.at)) { const rows = shape.length > 1 ? shape[0] : 1, len = shape.reduce((a, b) => a * b, 1) / rows, k = new Float32Array(raw.buffer.slice(at, at + 4 * rows)), q = new Int8Array(raw.buffer, at + 4 * rows, rows * len), o = new Float32Array(rows * len); for (let r = 0; r < rows; r++) for (let i = 0; i < len; i++) o[r * len + i] = q[r * len + i] * k[r]; T[name] = o; }
  M.words && (M.ix = new Map(M.words.split(' ').map((w, i) => [w, i]))); return M.t = T;
}
/** y = W x + b for n rows of x. */
function dense(W, b, x, n, from, to, out = new Float32Array(n * to)) {
  for (let r = 0; r < n; r++) for (let j = 0, w = 0; j < to; j++) { let s = 0, s1 = 0, s2 = 0, s3 = 0, i = 0, p = r * from; for (; i + 3 < from; i += 4, w += 4, p += 4) { s += W[w] * x[p]; s1 += W[w + 1] * x[p + 1]; s2 += W[w + 2] * x[p + 2]; s3 += W[w + 3] * x[p + 3]; } for (; i < from; i++) s += W[w++] * x[p++]; out[r * to + j] = s + s1 + s2 + s3 + (b ? b[j] : 0); }
  return out;
}
function evenly(g, b, x, n, d, out = new Float32Array(n * d)) { for (let r = 0; r < n; r++) { let m = 0, v = 0; const o = r * d; for (let i = 0; i < d; i++) m += x[o + i]; m /= d; for (let i = 0; i < d; i++) v += (x[o + i] - m) ** 2; const k = 1 / Math.sqrt(v / d + 1e-5); for (let i = 0; i < d; i++) out[o + i] = (x[o + i] - m) * k * g[i] + b[i]; } return out; }
/** Every column by itself with its few neighbours in time. */
function around(W, b, x, n, d, size, apart, out = new Float32Array(n * d)) { const h = size >> 1; for (let r = 0; r < n; r++) for (let i = 0; i < d; i++) { let s = b[i]; for (let k = 0; k < size; k++) { const q = r + (k - h) * apart; if (q >= 0 && q < n) s += W[i * size + k] * x[q * d + i]; } out[r * d + i] = s; } return out; }
const silu = x => { for (let i = 0; i < x.length; i++) x[i] = x[i] / (1 + Math.exp(-x[i])); return x; }, add = (x, y) => { for (let i = 0; i < x.length; i++) x[i] += y[i]; return x; };

// ---------------------------------------------------------------- the text
/** One row for every sound: see tokens() in experiments/reader/prep.py. asks: questions with who, what, where get the sign of the others. */
export function tokens(text, { asks = false } = {}) {
  const W = clauses(text).flatMap(c => c.words.map((w, i) => ({ ...w, end: i === c.words.length - 1 ? c.end : '', wh: c.wh }))), mark = W.map(w => w.end === '?' && w.wh && !asks ? 6 : MARK[w.end] ?? 0), rows = [];
  W.forEach((w, k) => { const clause = mark.slice(k).find(e => e) ?? 3, last = mark.slice(0, k).findLast(e => e) ?? 3, many = w.syl.reduce((s, x) => s + x.ph.length, 0); let q = 0; w.syl.forEach((s, si) => { const v = Math.max(0, s.ph.findIndex(p => VOWEL.test(p))); s.ph.forEach((p, j) => { rows.push({ p, k, si, f: [SOUNDS.indexOf(p), s.heavy > 0 ? 1 : 0, w.small ? 1 : 0, j < v ? 0 : j === v ? 1 : 2, si ? 0 : 1, si === w.syl.length - 1 ? 1 : 0, q ? 0 : 1, q === many - 1 ? 1 : 0, mark[k], clause, last] }); q++; }); }); });
  return { W, rows };
}

// ---------------------------------------------------------------- the first network: a reading out of noise
const CARD = [39, 2, 2, 3, 2, 2, 2, 2, 7, 7, 7], HEADS = 4, STEEP = Math.PI / 4;
function said(M, { W, rows }, kind, style) {
  const T = unpack(M), d = M.td, n = rows.length, o = new Float32Array(n * d), k0 = kind * d, st = dense(T['t.style.weight'], T['t.style.bias'], Float32Array.from(style), 1, 4, d), vec = new Float32Array(12);
  rows.forEach((r, i) => { r.f.forEach((v, j) => { const E = T[`t.e.${j}.weight`]; for (let q = 0; q < d; q++) o[i * d + q] += E[v * d + q]; }); const w = M.ix.get(W[r.k].text.toLowerCase()); vec.fill(0); if (w !== undefined) vec.set(T.words.subarray(w * 12, w * 12 + 12)); const x = dense(T['t.w.weight'], T['t.w.bias'], vec, 1, 12, d); for (let q = 0; q < d; q++) o[i * d + q] += x[q] + T['t.k.weight'][k0 + q] + st[q]; }); return o;
}
/** Which way every sound of a half finished reading y wants to go at moment t, 0 to 1. */
export function flow(M, cond, y, n, t) {
  const T = unpack(M), d = M.td, h = d / HEADS, w = new Float32Array(16); for (let i = 0; i < 8; i++) { w[i] = Math.sin(t * STEEP * 2 ** i); w[8 + i] = Math.cos(t * STEEP * 2 ** i); } const e = dense(T['t.t2.weight'], T['t.t2.bias'], silu(dense(T['t.t1.weight'], T['t.t1.bias'], w, 1, 16, d)), 1, d, d), x = dense(T['t.y.weight'], T['t.y.bias'], y, n, 6, d); for (let i = 0; i < n; i++) for (let q = 0; q < d; q++) x[i * d + q] += cond[i * d + q] + e[q];
  for (let l = 0; l < M.tl; l++) { const P = k => T[`t.b.${l}.${k}`]; add(x, around(P('c.weight'), P('c.bias'), evenly(P('n1.weight'), P('n1.bias'), x, n, d), n, d, 5, 1)); const Q = dense(P('q.weight'), P('q.bias'), evenly(P('n2.weight'), P('n2.bias'), x, n, d), n, d, 3 * d), o = new Float32Array(n * d), a = new Float32Array(n);
    for (let g = 0; g < HEADS; g++) { const slope = Math.log1p(Math.exp(P('slope')[g])) * .3, side = P('side')[g], qk = g * h; for (let i = 0; i < n; i++) { let top = -1e9; for (let j = 0; j < n; j++) { let s = 0; const u = i * 3 * d + qk, v = j * 3 * d + d + qk; for (let q = 0; q < h; q++) s += Q[u + q] * Q[v + q]; a[j] = s = s / Math.sqrt(h) - Math.abs(j - i) * slope + Math.sign(j - i) * side; if (s > top) top = s; } let z = 0; for (let j = 0; j < n; j++) z += a[j] = Math.exp(a[j] - top); for (let j = 0; j < n; j++) { const s = a[j] / z; if (s < 1e-7) continue; const v = j * 3 * d + 2 * d + qk; for (let q = 0; q < h; q++) o[i * d + qk + q] += s * Q[v + q]; } } }
    add(x, dense(P('o.weight'), P('o.bias'), o, n, d, d)); add(x, dense(P('f2.weight'), P('f2.bias'), silu(dense(P('f1.weight'), P('f1.bias'), evenly(P('n3.weight'), P('n3.bias'), x, n, d), n, d, 2 * d)), n, 2 * d, d)); }
  return dense(T['t.out.weight'], T['t.out.bias'], evenly(T['t.n.weight'], T['t.n.bias'], x, n, d), n, d, 6);
}
/** A whole reading as numbers, for every sound: seconds, three heights in half steps against the middle of the voice, dB against the vowels, seconds of silence after it. noise: to begin with. */
export function drawn(M, text, { kind = 1, style = [0, 0, 0, 0], noise, steps = 8 } = {}) {
  const K = typeof text === 'string' ? tokens(text) : text, n = K.rows.length, cond = said(M, K, kind, style), y = Float32Array.from(noise); for (let k = 0; k < steps; k++) { const v = flow(M, cond, y, n, k / steps); for (let i = 0; i < y.length; i++) y[i] += v[i] / steps; }
  return K.rows.map((r, i) => { const v = [0, 1, 2, 3, 4, 5].map(j => y[i * 6 + j] * M.sd[j] + M.mu[j]); return { ...r, raw: v, d: clamp(Math.exp(v[0]), .022, .45), tone: [v[1] * 4, v[2] * 4, v[3] * 4], loud: clamp(v[4] * 8, -45, 10), gap: Math.max(0, Math.exp(clamp(v[5] * 1.6, -3, 3.2)) - 1) * .04 }; });
}

// ---------------------------------------------------------------- the second network: how the mouth moves
const DIL = [1, 2, 4, 1, 2, 4, 1, 2], line = (X, Y, x) => { let i = 1; while (i < X.length - 1 && X[i] < x) i++; return x <= X[0] ? Y[0] : x >= X.at(-1) ? Y.at(-1) : Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1] || 1); };
/** What the network sees at every 10 ms: rows() in experiments/reader/mouth.py. L: [{ f, a, d, tone, loud }], a: when a sound begins. */
export function moments(L, n) {
  const I = new Int32Array(n * 4), C = new Float32Array(n * 13), N = L.length, b = L.map(x => x.a + x.d), tk = L.flatMap(x => [.1, .5, .9].map(u => x.a + x.d * u)), ty = L.flatMap(x => x.tone), lk = L.map(x => x.a + x.d / 2), ll = L.map(x => x.loud), y = Float64Array.from({ length: n }, (_, q) => line(tk, ty, (q + .5) * .01)); let i = 0;
  for (let q = 0; q < n; q++) { const t = (q + .5) * .01; while (i < N - 1 && L[i + 1].a <= t) i++; const x = L[i], early = t < L[0].a, inside = t >= x.a && t < b[i] + .004, far = i < N - 1 ? L[i + 1].a : b[N - 1] + .5, st = inside ? x.a : early ? L[0].a - .5 : b[i], en = inside ? b[i] : early ? L[0].a : far, u = clamp((t - st) / Math.max(en - st, .01), 0, 1), before = i ? L[i].a - b[i - 1] > .02 : true, after = i < N - 1 ? L[i + 1].a - b[i] > .02 : true, s = j => L[j]?.f[0] ?? 39;
    I[q * 4] = inside ? s(i) : 39; I[q * 4 + 1] = inside ? before ? 39 : s(i - 1) : early ? 39 : s(i); I[q * 4 + 2] = inside ? after ? 39 : s(i + 1) : early ? s(0) : s(i + 1); I[q * 4 + 3] = inside ? x.f[3] : 0; const w = q === 0 ? y[1] - y[0] : q === n - 1 ? y[n - 1] - y[n - 2] : (y[q + 1] - y[q - 1]) / 2;
    [u, Math.sin(Math.PI * u), Math.exp(-Math.max(t - st, 0) / .03), Math.exp(-Math.max(en - t, 0) / .03), Math.log(Math.max(en - st, .02) / .08), y[q] / 4, clamp(w, -2, 2), line(lk, ll, t) / 8, (inside ? x.loud : -40) / 8, inside ? 1 : 0, inside ? x.f[1] : 0, inside ? x.f[2] : 0, inside ? x.f[7] : 0].forEach((v, j) => { C[q * 13 + j] = v; }); }
  return { I, C, n };
}
/** dB / 10 in 40 bands for every moment. noise: 4 numbers a moment. sees, gives: how many numbers go in and come out for a moment. */
export function mouthed(M, { I, C, n }, kind, noise, sees = 13, gives = 40) {
  const T = unpack(M), d = M.md, x = dense(T['m.c.weight'], T['m.c.bias'], C, n, sees, d), z = dense(T['m.z.weight'], null, noise, n, 4, d), k = kind * d; for (let i = 0; i < n; i++) for (let q = 0; q < d; q++) x[i * d + q] += z[i * d + q] + T['m.p.weight'][I[i * 4] * d + q] + T['m.b.weight'][I[i * 4 + 1] * d + q] + T['m.a.weight'][I[i * 4 + 2] * d + q] + T['m.s.weight'][I[i * 4 + 3] * d + q] + T['m.k.weight'][k + q];
  for (let l = 0; l < M.ml; l++) { const P = k => T[`m.${k}`], h = P(`f1.${l}.bias`).length; add(x, dense(P(`f2.${l}.weight`), P(`f2.${l}.bias`), silu(dense(P(`f1.${l}.weight`), P(`f1.${l}.bias`), around(P(`dw.${l}.weight`), P(`dw.${l}.bias`), evenly(P(`n.${l}.weight`), P(`n.${l}.bias`), x, n, d), n, d, 5, DIL[l]), n, d, h)), n, h, d)); }
  return dense(T['m.o2.weight'], T['m.o2.bias'], evenly(T['m.o1.weight'], T['m.o1.bias'], x, n, d), n, d, gives);
}

// ---------------------------------------------------------------- a reading as score() of speak.js gives one
/** A sentence with most of the vowels: what utter() learns the colour of a voice from. */
const PROBE = 'We saw her father walk the new dog home, and it was a good, easy day.';
/** Seconds of silence from which a pause is one. */
const PAUSE = .07;
/**
 * Any text, read by somebody who has never read it before: phrases as score() makes them, with a shape for utter().
 * kind: 0 a man, 1 a warm woman, 2 a high one. rate: times as fast. lively: times as much up and down. seed: another reading. person: whose: a number for somebody made up by dice (left out: somebody else for every seed), or { slow, wide, strong }: -2 to 2, how slowly they speak, how far their tune goes, how much their loudness changes, 0 as most do. warm: 0 to 1, how much of the dice: at 0 everybody reads alike. moves: false: our own mouth, only the reading.
 * mover: the model of src/reader-move.js instead of the mouth of M: twice as many moments, and it says how much of the voice is breath (docs/research/voice-shape.md). Then person has two numbers more: air, how breathy they are, and reach, how far their mouth goes; breath: dB of breath more than it says; false: folds and breath move together, as they did before.
 * given: a function that gives the sounds of tokens() their d, tone, loud and gap, as drawn() does: somebody's reading instead of one that is made up (experiments/speaking/residual.mjs).
 * asks: true: every question goes up at its end, also those with who, what, where: a reading in which one does not is made again, up to five times, and then lifted. Left to its dice the network lets 4 of 10 fall, and a listener misses the question then, whatever textbooks say about "who" and "or" (docs/research/what-the-reader-learned.md). seams: true: as much silence where a long text is cut as after any other sentence.
 */
export function made(M, text, { kind = 1, rate = 1, lively = 1, seed = 1, person = seed, warm = .85, steps = 8, moves = true, mover, breath = 0, given, asks = false, seams = false } = {}) {
  const K = tokens(text, { asks }), n = K.rows.length; if (!n) return []; const r = rng(seed * 7919 + 11), who = whose(person), z = (k, by = 1) => Float32Array.from({ length: k }, () => clamp(gauss(r), -3, 3) * by), L = portions(K.rows).flatMap((rows, i, all) => { const draw = () => drawn(M, { W: K.W, rows }, { kind, style: [who.slow ?? 0, who.wide ?? 0, who.strong ?? 0, 0], noise: z(rows.length * 6, warm), steps }); let o = given ? given(rows) : draw(); if (asks) { if (!given) for (let k = 0, x; k < 5 && asking(o) < ASKS; k++) if (asking(x = draw()) > asking(o)) o = x; asking(o, true); } if (i < all.length - 1) { const g = gauss(r); o.at(-1).gap = seams && rows.at(-1).f[8] > 1 ? clamp(.65 * Math.exp(.25 * g), .35, 1.2) : clamp(.42 + .1 * g, .2, .7); } return o; }), phrases = []; let t = .1, now = [];
  L.forEach((x, i) => { x.d /= rate; x.a = t; t += x.d; const word = K.W[x.k], last = i === n - 1 || L[i + 1].k !== x.k; now.push(x); if (last && (x.gap > PAUSE || i === n - 1)) { t += i === n - 1 ? 0 : x.gap / Math.sqrt(rate); phrases.push(now); now = []; } });
  if (moves && mover) return moving(mover, L, phrases, K, { kind, lively, breath, who, n: Math.ceil((t + .15) * 100), noise: k => z(k, .7), probe: () => made(M, PROBE, { kind, person: {}, mover }) });
  const all = Math.ceil((t + .15) * 100), D = moves && mouthed(M, moments(L, all), kind, z(all * 4, .7)), low = D && vowels(L, all); let level = 0; if (D) { let m = 0; for (let q = 0; q < all; q++) if (low[q]) { m++; for (let b = 0; b < 40; b++) level += D[q * 40 + b] * 10 / 40; } level /= m || 1; }
  return phrases.map(P => {
    const { t0, secs, ...phrase } = spelled(P, K, lively), from = Math.round(t0 * 100) - 10, len = Math.ceil(secs * 100) + 25;
    return { t0, secs, ...phrase, ...(D && { shape: { from: from / 100 - t0, level, D: Float32Array.from({ length: len * 40 }, (_, i) => { const q = from + (i / 40 | 0); return q >= 0 && q < all ? D[q * 40 + i % 40] * 10 : -50; }), vow: Uint8Array.from({ length: len }, (_, i) => i < 9 || (from + i) / 100 > t0 + secs ? 0 : low[from + i] ?? 0) } }) };   // not those of the phrases beside it, where this one is silent: lay() takes the mean of them (test/level.test.js)
  });
}
/** The sounds of one phrase as score() of speak.js gives them. */
function spelled(P, K, lively) {
  const t0 = P[0].a, secs = P.at(-1).a + P.at(-1).d - t0, notes = [], tk = P.flatMap(x => [.1, .5, .9].map(u => x.a + x.d * u - t0)), ty = P.flatMap(x => x.tone.map(y => y * lively));
  for (const x of P) { let o = notes.at(-1); if (!o || o.k !== x.k || o.si !== x.si) { const s = K.W[x.k].syl[x.si]; notes.push(o = { k: x.k, si: x.si, phones: [], t: x.a - t0, heavy: s.heavy && !K.W[x.k].small ? 1 : 0, ...(x.si && !s.heavy && { inner: true }) }); } o.phones.push([x.p, x.a - t0, x.a + x.d - t0]); o.d = x.a + x.d - t0 - o.t; o.ph = o.phones.map(p => p[0]).join(' '); }
  const words = [...new Set(P.map(x => x.k))].map(k => { const mine = P.filter(x => x.k === k); return { from: K.W[k].from, to: K.W[k].to, t0: mine[0].a, t1: mine.at(-1).a + mine.at(-1).d }; });
  return { t0, secs, notes, words, end: K.W[P.at(-1).k].end, curve: Array.from({ length: Math.ceil(secs / .02) + 1 }, (_, q) => [q * .02, line(tk, ty, q * .02)]), loud: P.map(x => [x.a + x.d / 2 - t0, x.loud]) };
}
/** The same with the mover: shape, how much of it is breath (dB in 14 regions) and the small ways of the pitch, filled in to a moment every 5 ms. */
function moving(M, L, phrases, K, { kind, lively, breath, who, n, noise, probe }) {
  const S = moments(L, n), W = 55, C = new Float32Array(n * 15), low = new Uint8Array(2 * n), said = new Uint8Array(2 * n); for (let q = 0; q < n; q++) { C.set(S.C.subarray(q * 13, q * 13 + 13), q * 15); C[q * 15 + 13] = who.air ?? 0; C[q * 15 + 14] = who.reach ?? 0; }
  const Y = mouthed(M, { I: S.I, C, n }, kind, noise(n * 4), 15, W), at = (q, b) => { const u = clamp(q / 2, 0, n - 1.001), k = u | 0, a = Y[k * W + b]; return a + (Y[k * W + W + b] - a) * (u - k); }; for (const x of L) { const b = x.a + x.d; if (VOWEL.test(x.p)) low.fill(1, (x.a * 200 | 0) + 2, Math.max((x.a * 200 | 0) + 4, b * 200 | 0)); said.fill(1, Math.max(0, Math.ceil((x.a - .03) * 200)), Math.ceil((b + .05) * 200)); }
  return phrases.map(P => { const p = spelled(P, K, lively), from = Math.round(p.t0 * 200) - 20, len = Math.ceil(p.secs * 200) + 50, D = new Float32Array(len * 40).fill(-50), air = new Float32Array(len * 14), is = m => Uint8Array.from({ length: len }, (_, i) => m[from + i] ?? 0), tk = p.curve.map(c => c[0]), ty = p.curve.map(c => c[1]);
    for (let i = 0; i < len; i++) { const q = from + i; if (q < 0 || q >= 2 * n) continue; for (let b = 0; b < 40; b++) D[i * 40 + b] = at(q, b) * 10; if (breath !== false) for (let b = 0; b < 14; b++) air[i * 14 + b] = clamp(at(q, 40 + b) * 10 + breath, -40, 0); }
    return { ...p, every: .01, curve: Array.from({ length: Math.ceil(p.secs / .01) + 1 }, (_, q) => [q * .01, line(tk, ty, q * .01) + lively * at((p.t0 + q * .01) * 200, 54)]), shape: { from: from / 200 - p.t0, step: .005, D, vow: is(low), said: is(said), ...(breath !== false && { air }), kind, probe } }; });
}
/** Half steps that a question goes up at least. */
const ASKS = 1.5;
/** How far the question that goes up least goes up: from the middle of its last heavy vowel to the end of its last sound with a voice. lift: what is missing is laid on that way, more and more; a man goes up far enough by himself in one reading of ten. */
function asking(L, lift) {
  let least = Infinity; L.forEach((x, i) => {
    if (x.f[8] !== 5 || !x.f[7]) return; let a = i, e = i, v = -1; while (a > 0 && !(L[a - 1].f[8] && L[a - 1].k !== x.k)) a--; while (e > a && /^(P|T|K|CH|F|TH|S|SH|HH)$/.test(L[e].p)) e--;
    for (let q = i; q >= a; q--) if (L[q].f[3] === 1) { const heavy = L[q].f[1] && !L[q].f[2]; if (v < 0 || heavy) v = q; if (heavy) break; } if (v < 0) return;
    const up = L[e].tone[2] - L[v].tone[1], n = 3 * (e - v) + 1; least = Math.min(least, up); if (lift && up < ASKS) for (let q = v; q <= i; q++) L[q].tone = L[q].tone.map((y, j) => y + (ASKS - up) * clamp((3 * (q - v) + j - 1) / n, 0, 1));
  }); return least;
}
/** The model has only read short texts: a long one goes to it a few sentences at a time. */
function portions(rows) { const out = [[]]; rows.forEach((x, i) => { const now = out.at(-1); now.push(x); const mark = x.f[8], n = now.length; if (i < rows.length - 1 && x.f[7] && (mark > 1 && n >= 70 || mark && n >= 150 || n >= 220)) out.push([]); }); return out; }
const whose = p => { if (typeof p === 'object') return p; const r = rng(p * 104729 + 5), one = () => clamp(gauss(r) * .7, -1.5, 1.5); return { slow: one(), wide: one(), strong: one() }; };
/** Which moments lie inside a vowel. */
function vowels(L, n) { const m = new Uint8Array(n); for (const x of L) if (VOWEL.test(x.p)) for (let q = (x.a * 100 | 0) + 1; q < Math.max((x.a * 100 | 0) + 2, (x.a + x.d) * 100 | 0) && q < n; q++) m[q] = 1; return m; }

// ---------------------------------------------------------------- the movement laid on our voice
const BIG = 2048, SMALL = 1024, STEP = 256, HZ = SR / BIG, up = new FFT(BIG), on = new FFT(SMALL), PANE = Float64Array.from({ length: SMALL }, (_, i) => Math.sqrt(.5 - .5 * Math.cos(2 * Math.PI * i / SMALL)));
/** The shape of a sound at sample c without its partials: dB in 40 bands. A window of three turns, smoothed over two thirds of the pitch, as in the CheapTrick of Morise (2015); the same as shape() in experiments/reader/hear.py. */
export function shape(x, c, f, out, o) {
  f = f > 0 ? Math.max(f, 3.2 * SR / BIG) : 260; const h = 1.5 * SR / f, re = new Float64Array(BIG), im = new Float64Array(BIG), H = BIG / 2; let s = 0, w = 0, w2 = 0; for (let k = Math.ceil(-h); k < h; k++) { const u = .5 + .5 * Math.cos(Math.PI * k / h), v = (x[c + k] ?? 0) * u; re[k + H] = v; s += v; w += u; w2 += u * u; } for (let k = Math.ceil(-h); k < h; k++) re[k + H] -= (.5 + .5 * Math.cos(Math.PI * k / h)) * s / w; up.forward(re, im);
  const P = new Float64Array(H + 1); for (let k = 0; k <= H; k++) P[k] = (re[k] ** 2 + im[k] ** 2) / w2; const Q = P.slice(); for (let k = 0; k * HZ < f; k++) { const u = clamp((f - k * HZ) / HZ, 0, H - 1), i = u | 0; Q[k] += P[i] + (P[i + 1] - P[i]) * (u - i); }
  const sum = new Float64Array(3 * H + 2), full = i => Q[i < 0 ? -i : i > H ? 2 * H - i : i]; for (let i = 0; i <= 3 * H; i++) sum[i + 1] = sum[i] + (full(i - H) ?? 0); const at = p => { const u = clamp(p + H, 0, 3 * H), i = u | 0; return sum[i] + (sum[i + 1] - sum[i]) * (u - i); }, hw = f / 3 / HZ;
  im.fill(0); for (let k = 0; k <= H; k++) re[k] = re[BIG - k & BIG - 1] = Math.log((at(k + .5 + hw) - at(k + .5 - hw)) / (2 * hw) + 1e-10); up.inverse(re, im); for (let i = 0; i < BIG; i++) { const q = Math.min(i, BIG - i) / SR, u = Math.PI * f * q; re[i] *= (i ? Math.sin(u) / u : 1) * (1.18 - .18 * Math.cos(2 * u)) / BIG; im[i] = 0; } up.forward(re, im);
  for (let b = 0; b < 40; b++) { const u = MIDS[b] / HZ, i = u | 0; out[o + b] = (re[i] + (re[i + 1] - re[i]) * (u - i)) * 10 / Math.LN10; }
}
/** x: a phrase of ours that begins pad seconds before it speaks. S: shape of made(). hz: its pitch at a time in seconds, 0 where there is no voice. size: times as high as the resonances that the model has in mind. hisses: [[from, to]], seconds, sounds whose colour is made by a mouth and not by the model: it learned the mean of thousands of readers, and laid over them every S was the same smooth noise again. Over 1 kHz they only become as loud as it says, as heard. roofs: [[from, to, Hz]], hisses and bursts whose top is ours from there on (TOPS in hiss.js): the model learned it from voices that end at 12 kHz, and its last band went on for ever. */
export function lay(x, S, hz, pad, { size = 1, much = 1, hisses, roofs } = {}) {
  const n = S.vow.length, E = new Float32Array(n * 40), at = q => Math.round((pad + S.from + q * .01) * SR); let top = -99; for (let q = 0; q < n; q++) { if (at(q) < 0 || at(q) >= x.length) { E.fill(-99, q * 40, q * 40 + 40); continue; } shape(x, at(q), hz(S.from + q * .01), E, q * 40); for (let b = 0; b < 40; b++) top = Math.max(top, E[q * 40 + b]); }
  let D = S.D; if (size !== 1) { const by = Math.log(size) / Math.log(MIDS[1] / MIDS[0]); D = Float32Array.from(D, (_, i) => { const u = clamp(i % 40 - by, 0, 38.999), k = i - i % 40 + (u | 0); return S.D[k] + (S.D[k + 1] - S.D[k]) * (u % 1); }); }
  const mE = new Float64Array(40), mD = new Float64Array(40); let m = 0, lev = 0; for (let q = 0; q < n; q++) if (S.vow[q]) { m++; for (let b = 0; b < 40; b++) { mE[b] += E[q * 40 + b]; mD[b] += D[q * 40 + b]; } } if (!m) return x; for (let b = 0; b < 40; b++) { mE[b] /= m; mD[b] /= m; lev += mD[b] / 40; } lev -= S.level;
  const G = new Float32Array(n * 40); for (let q = 0; q < n; q++) { let a = -99, c = -99; for (let b = 0; b < 40; b++) { a = Math.max(a, D[q * 40 + b]); c = Math.max(c, E[q * 40 + b]); } const some = clamp((a + 38) / 8, 0, 1) * clamp((c - top + 62) / 8, 0, 1) * much; for (let b = 0; b < 40; b++) G[q * 40 + b] = clamp(D[q * 40 + b] - mD[b] + lev - E[q * 40 + b] + mE[b], -24, 22) * some; }
  if (hisses) for (let q = 0, h = 0; q < n; q++) { const t = pad + S.from + q * .01; while (h < hisses.length - 1 && t > hisses[h][1] + .01) h++; const [a, z] = hisses[h] ?? [9e9, 0]; if (t < a - .005 || t > z + .005) continue; let as = 0, is = 0; for (let b = 0; b < 40; b++) if (MIDS[b] > 1000) { const e = E[q * 40 + b]; is += 10 ** (.023 * e); as += 10 ** (.023 * (e + G[q * 40 + b])); } const all = 10 * Math.log10(as / is) / .23; for (let b = 0; b < 40; b++) { const w = clamp(Math.log2(MIDS[b] / 800) / .8, 0, 1); G[q * 40 + b] += (all - G[q * 40 + b]) * w; } }
  if (roofs) for (let q = 0, h = 0; q < n; q++) { const t = pad + S.from + q * .01; while (h < roofs.length - 1 && t > roofs[h][1] + .01) h++; const [a, z, hz] = roofs[h] ?? [9e9, 0]; if (t < a - .005 || t > z + .005) continue; const k = MIDS.findLastIndex(f => f <= hz); for (let b = k + 1; b < 40; b++) G[q * 40 + b] = clamp(G[q * 40 + b], G[q * 40 + k] - 3, G[q * 40 + k]); }   // what it takes off up there, ours has taken off already
  const y = new Float32Array(x.length), w = new Float32Array(x.length), re = new Float64Array(SMALL), im = new Float64Array(SMALL), bin = Array.from({ length: SMALL / 2 + 1 }, (_, k) => { const f = Math.max(60, k * SR / SMALL), u = clamp(Math.log(f / MIDS[0]) / Math.log(MIDS[1] / MIDS[0]), 0, 38.9999); return [u | 0, u % 1]; });
  for (let a = -SMALL + STEP; a < x.length; a += STEP) {
    const u = clamp(((a + SMALL / 2) / SR - pad - S.from) * 100, 0, n - 1.001), q = u | 0, v = u - q; for (let i = 0; i < SMALL; i++) { re[i] = (x[a + i] ?? 0) * PANE[i]; im[i] = 0; } on.forward(re, im);
    for (let k = 0; k <= SMALL / 2; k++) { const [b, c] = bin[k], p = q * 40 + b, r = p + 40, g = 10 ** (((G[p] * (1 - c) + G[p + 1] * c) * (1 - v) + (G[r] * (1 - c) + G[r + 1] * c) * v) / 20); re[k] *= g; im[k] *= g; if (k && k < SMALL / 2) { re[SMALL - k] = re[k]; im[SMALL - k] = -im[k]; } }
    on.inverse(re, im); for (let i = Math.max(0, -a); i < SMALL && a + i < x.length; i++) { y[a + i] += re[i] * PANE[i] / SMALL; w[a + i] += PANE[i] ** 2; }
  }
  for (let i = 0; i < y.length; i++) y[i] /= Math.max(w[i], .1); return y;
}
const TURNS = new FFT(1024), ROUND = Float64Array.from({ length: 1024 }, (_, i) => .5 + .5 * Math.cos(2 * Math.PI * (i - 512) / 1024));
/** What lies on and between the partials at sample c: four turns of the folds, stretched until all of them are equally long, so that partial h falls on bin 4 h and bin 4 h + 2 has only what is no partial. f: Hz there, rise: Hz a second. */
function valleys(x, c, f, rise, out, o) {
  const re = new Float64Array(1024), im = new Float64Array(1024), k = rise / (2 * f ** 3); for (let i = 0; i < 1024; i++) { const u = (i - 512) / 256, p = c + (u / f - k * u * u) * SR, j = Math.floor(p), t = p - j, a = x[j - 1] ?? 0, b = x[j] ?? 0, d = x[j + 1] ?? 0, e = x[j + 2] ?? 0; re[i] = (b + t * (.5 * (d - a) + t * (a - 2.5 * b + 2 * d - .5 * e + t * (.5 * (e - a) + 1.5 * (b - d))))) * ROUND[i]; }
  TURNS.forward(re, im); for (let i = 0; i <= 512; i++) out[o + i] = re[i] ** 2 + im[i] ** 2;
}
const EDGE_ = Math.log(MIDS[1] / MIDS[0]);
/** How much of a voice is no partial, dB in 40 bands: shares() of experiments/shape/bench.py. V: valleys() of this moment, the one before and the one after. */
function share(A, V, B, f, out, o) {
  const top = Math.min(512, Math.floor(11800 / (f / 4))); for (let b = 0; b < 40; b++) { const wide = Math.max(EDGE_, 1.6 * f / MIDS[b]), lo = Math.max(0, Math.ceil(MIDS[b] * Math.exp(-wide) * 4 / f)), hi = Math.min(top, Math.floor(MIDS[b] * Math.exp(wide) * 4 / f)); let n = 0, wn = 0, a = 0, wa = 0;
    for (let i = lo; i <= hi; i++) { const g = 1 - Math.abs(Math.log(Math.max(i * f / 4, 30) / MIDS[b])) / wide; if (g <= 0) continue; const p = (A[i] + 2 * V[i] + B[i]) / 4; a += g * p; wa += g; if (i % 4 === 2) { n += g * p; wn += g; } } out[o + b] = clamp(10 * Math.log10((n / (wn || 1)) / (a / (wa || 1) || 1e-20) + 1e-12), -40, 0); }
}
/** Nothing quicker than about 35 Hz, as the model learned it: single turns of the folds leave a ripple in both measures. X: rows of w numbers every 5 ms; only where ok. */
function calm(X, w, n, ok) { const Y = new Float32Array(X.length), K = [.07, .24, .38, .24, .07]; for (let q = 0; q < n; q++) { if (!ok(q)) continue; let s = 0; for (let j = 0; j < 5; j++) { const p = q + j - 2; if (p < 0 || p >= n || !ok(p)) continue; s += K[j]; for (let b = 0; b < w; b++) Y[q * w + b] += K[j] * X[p * w + b]; } for (let b = 0; b < w; b++) Y[q * w + b] /= s; } return Y; }
const BIN = Array.from({ length: SMALL / 2 + 1 }, (_, k) => { const u = clamp(Math.log(Math.max(60, k * SR / SMALL) / MIDS[0]) / EDGE_, 0, 38.9999); return [u | 0, u % 1]; });
const A1 = new Float64Array(BIG), A2 = new Float64Array(BIG), HB = BIG / 2, P1 = new Float64Array(HB + 1), P2 = new Float64Array(HB + 1), SUM = new Float64Array(3 * HB + 2);
/** shape() for two moments at once, c and d with pitch f and g: a transform of two real rows costs as much as one. */
function shapes(x, c, f, d, g, out, o, p) {
  f = f > 0 ? Math.max(f, 3.2 * HZ) : 260; g = g > 0 ? Math.max(g, 3.2 * HZ) : 260; const w = [opened(x, c, f, A1), opened(x, d, g, A2)]; up.forward(A1, A2);
  for (let k = 0; k <= HB; k++) { const m = BIG - k & BIG - 1, a = A1[k], b = A2[k], u = A1[m], v = A2[m]; P1[k] = ((a + u) ** 2 + (b - v) ** 2) / (4 * w[0]); P2[k] = ((b + v) ** 2 + (a - u) ** 2) / (4 * w[1]); }
  even(P1, f, A1); even(P2, g, A2); up.inverse(A1, A2); for (let i = 0; i < BIG; i++) { const q = Math.min(i, BIG - i) / SR, l = (f, z) => { const u = Math.PI * f * q; z[i] *= (i ? Math.sin(u) / u : 1) * (1.18 - .18 * Math.cos(2 * u)) / BIG; }; l(f, A1); l(g, A2); } up.forward(A1, A2);      // both are even, so their transforms are real and stay apart
  for (let b = 0; b < 40; b++) { const u = MIDS[b] / HZ, i = u | 0; out[o + b] = (A1[i] + (A1[i + 1] - A1[i]) * (u - i)) * 4.342944819; out[p + b] = (A2[i] + (A2[i + 1] - A2[i]) * (u - i)) * 4.342944819; }
}
/** Three turns around sample c, without their mean, in the middle of z; the energy of the window. */
function opened(x, c, f, z) { z.fill(0); const h = 1.5 * SR / f, k0 = Math.ceil(-h), turn = Math.PI / h, cs = Math.cos(turn), sn = Math.sin(turn); let s = 0, w = 0, w2 = 0, re = Math.cos(turn * k0), im = Math.sin(turn * k0); for (let k = k0; k < h; k++) { const u = .5 + .5 * re, v = (x[c + k] ?? 0) * u; z[k + HB] = v; s += v; w += u; w2 += u * u; const t = re * cs - im * sn; im = im * cs + re * sn; re = t; } s /= w; re = Math.cos(turn * k0); im = Math.sin(turn * k0); for (let k = k0; k < h; k++) { z[k + HB] -= (.5 + .5 * re) * s; const t = re * cs - im * sn; im = im * cs + re * sn; re = t; } return w2; }
/** The logarithm of a spectrum, smoothed over two thirds of the pitch and mirrored. */
function even(P, f, z) {
  const top = f / HZ, a = P.slice(0, Math.ceil(top) + 3); for (let k = 0; k < top; k++) { const u = Math.max(0, top - k), i = u | 0; P[k] += a[i] + (a[i + 1] - a[i]) * (u - i); }
  let s = 0; for (let i = 0; i <= 3 * HB; i++) { SUM[i] = s; const j = i - HB; s += P[j < 0 ? -j : j > HB ? 2 * HB - j : j]; } SUM[3 * HB + 1] = s; const hw = f / 3 / HZ, at = p => { const i = p | 0; return SUM[i] + (SUM[i + 1] - SUM[i]) * (p - i); };
  for (let k = 0; k <= HB; k++) z[k] = z[BIG - k & BIG - 1] = Math.log((at(k + HB + .5 + hw) - at(k + HB + .5 - hw)) / (2 * hw) + 1e-10);
}
/** Like lay(), for a shape of moving(): folds and breath each get what they need, so that both the whole and the share of the breath go as the model says, in steps of 5 ms and as far as it takes. Twice, because a window of 23 ms blurs what it does. tune: Hz at a time in seconds, also where there is no voice. tint: the vowels of this voice as they are on average, dB in 40 bands, which stay; left out: the mean of this phrase. Gives { x, tint, weight: how many moments of vowels that mean has }. */
export function part(folds, rest, S, hz, tune, pad, { size = 1, tint, times = 2 } = {}) {
  const n = S.vow.length, len = folds.length, when = q => S.from + q * S.step, at = q => Math.round((pad + when(q)) * SR), ok = Uint8Array.from({ length: n }, (_, q) => S.said[q] && at(q) >= 0 && at(q) < len ? 1 : 0), voice = Float32Array.from({ length: n }, (_, q) => ok[q] ? hz(when(q)) : 0), first = ok.indexOf(1), last = ok.lastIndexOf(1); if (first < 0) return { x: folds.map((v, i) => v + rest[i]), weight: 0 };
  let D = S.D, weight = 0; if (size !== 1) { const by = Math.log(size) / EDGE_; D = Float32Array.from(D, (_, i) => { const u = clamp(i % 40 - by, 0, 38.999), k = i - i % 40 + (u | 0); return S.D[k] + (S.D[k + 1] - S.D[k]) * (u % 1); }); }
  const was = folds.map((v, i) => v + rest[i]); for (let time = 0; time < Math.max(1, times); time++) {
    const most = time ? 15 : 45, x = folds.map((v, i) => v + rest[i]), raw = new Float32Array(n * 40), bare = new Float32Array(n * 40), G = new Float32Array(n * 80), turns = []; for (let q = first; q <= last; q += 2) shapes(x, at(q), voice[q], at(q + 1), voice[q + 1] ?? 0, raw, q * 40, Math.min(q + 1, n - 1) * 40);
    for (let q = first; q <= last; q++) { if (!ok[q]) continue; if (voice[q] && S.air) { const t = when(q); valleys(x, at(q), tune(t), (tune(t + .004) - tune(t - .004)) / .008, turns[q] = new Float32Array(513), 0); } }
    for (let q = first; q <= last; q++) if (turns[q]) share(turns[q - 1] ?? turns[q], turns[q], turns[q + 1] ?? turns[q], tune(when(q)), bare, q * 40); const E = calm(raw, 40, n, q => ok[q]), ours = calm(bare, 40, n, q => turns[q]);
    if (!tint) { const s = new Float64Array(40); for (let q = first; q <= last; q++) if (S.vow[q] && ok[q]) { weight++; for (let b = 0; b < 40; b++) s[b] += E[q * 40 + b] - D[q * 40 + b]; } if (!weight) return { x, weight }; tint = s.map(v => v / weight); }
    if (!times) break;
    for (let q = first; q <= last; q++) { if (!ok[q]) continue; for (let b = 0; b < 40; b++) { const i = q * 40 + b, g = clamp(D[i] + tint[b] - E[i], -45, most); let f = 0, r = 0; if (turns[q]) { const u = Math.min(b / 3, 12.999), j = u | 0, share = S.air[q * 14 + j] + (S.air[q * 14 + j + 1] - S.air[q * 14 + j]) * (u - j); r = clamp(share - ours[i], -15, 25); const then = clamp(10 ** ((ours[i] + r) / 10), 1e-5, .98); f = clamp(10 * Math.log10((1 - then) / Math.max(1 - 10 ** (ours[i] / 10), .02)), -15, 6); } G[q * 80 + b] = g + f; G[q * 80 + 40 + b] = g + r; } }
    [folds, rest] = painted(folds, rest, G, n, t => (t / SR - pad - S.from) / S.step, at(first) - SMALL, at(last) + SMALL);
  }
  const x = folds.map((v, i) => v + rest[i]); if (times) guarded(x, was, q => { let s = 0; for (let b = 0; b < 40; b++) s += Math.exp((D[q * 40 + b] + tint[b]) * .2302585) * MIDS[b]; return s * EDGE_ / (SR / 2); }, ok, at, first, last); return { x, tint, weight };
}
/** Where x is more than 6 dB stronger than it should be, it is turned down, in steps of 5 ms; at the edges, where nothing is asked for, than it was. Our T bursts now and then 10 ms later than the model's: then the silence before it is lifted by up to 45 dB, and the beginning of the burst with it. may: the mean square that is wanted at a moment. */
function guarded(x, was, may, ok, at, first, last) {
  const lo = first - 4, n = last + 5, want = {}, g = {}, H = SR * .005 | 0, power = (x, c) => { let s = 0; for (let i = c - H; i < c + H; i++) s += (x[i] ?? 0) ** 2; return s / (2 * H); }; for (let q = first; q <= last; q++) if (ok[q]) want[q] = may(q);
  for (let q = lo; q < n; q++) { let top = 0; for (let j = -2; j <= 2; j++) top = Math.max(top, want[q + j] ?? 0); const s = power(x, at(q)), most = Math.max(4 * top, want[q] === undefined ? power(was, at(q)) : 0); g[q] = s > most ? Math.sqrt(most / s) : 1; }
  for (let q = lo; q < n; q++) { const a = Math.min(g[q], g[q - 1] ?? 1), b = Math.min(g[q], g[q + 1] ?? 1); if (a === 1 && b === 1) continue; const c = at(q) - (H >> 1); for (let i = Math.max(0, c); i < c + H && i < x.length; i++) x[i] *= a + (b - a) * (i - c) / H; }
}
/** f and r with the gains of G (dB, 40 bands for each), from sample lo to hi; outside they stay as they are. moment: which row belongs to a sample. Both go through one transform, as its real and its imaginary half. */
function painted(f, r, G, n, moment, lo, hi) {
  const len = f.length, F = new Float32Array(len), R = new Float32Array(len), w = new Float32Array(len), re = new Float64Array(SMALL), im = new Float64Array(SMALL), g = [new Float64Array(80), new Float64Array(SMALL / 2 + 1), new Float64Array(SMALL / 2 + 1)];
  for (let a = Math.max(-SMALL + STEP, lo - lo % STEP - SMALL); a < Math.min(len, hi); a += STEP) {
    const u = clamp(moment(a + SMALL / 2), 0, n - 1.001), q = u | 0, v = u - q, o = q * 80, from = Math.max(0, -a), to = Math.min(SMALL, len - a); re.fill(0); im.fill(0); for (let i = from; i < to; i++) { re[i] = f[a + i] * PANE[i]; im[i] = r[a + i] * PANE[i]; w[a + i] += PANE[i] ** 2; } on.forward(re, im);
    for (let b = 0; b < 80; b++) g[0][b] = G[o + b] * (1 - v) + G[o + 80 + b] * v;
    for (let k = 0; k <= SMALL / 2; k++) { const [b, c] = BIN[k], m = SMALL - k & SMALL - 1, gf = Math.exp((g[0][b] * (1 - c) + g[0][b + 1] * c) * .1151293) / 2, gr = Math.exp((g[0][40 + b] * (1 - c) + g[0][41 + b] * c) * .1151293) / 2, fr = (re[k] + re[m]) * gf, fi = (im[k] - im[m]) * gf, rr = (im[k] + im[m]) * gr, ri = (re[m] - re[k]) * gr; re[k] = fr - ri; im[k] = fi + rr; re[m] = fr + ri; im[m] = rr - fi; }
    on.inverse(re, im); for (let i = from; i < to; i++) { F[a + i] += re[i] * PANE[i] / SMALL; R[a + i] += im[i] * PANE[i] / SMALL; }
  }
  for (let i = 0; i < len; i++) if (w[i] > .5) { F[i] /= w[i]; R[i] /= w[i]; } else { F[i] = f[i]; R[i] = r[i]; } return [F, R];
}
/** dB of loudness of a reading laid on a phrase, where the mouth stays ours. */
export function louder(x, loud, pad) { const T = loud.map(q => q[0]), Y = loud.map(q => q[1]); if (T.length < 2) return x; for (let i = 0; i < x.length; i++) x[i] *= 10 ** (clamp(line(T, Y, i / SR - pad), -14, 10) / 20); return x; }
