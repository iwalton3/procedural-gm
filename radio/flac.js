// FLAC, 16 bits, two channels. frame() writes single frames as they are, at next to no cost, for the media element (element.js). FlacFile makes a file out of a song, piece by piece and small: each channel as the
// difference to a guess from the last samples (fixed predictors, order 0 to 4), Rice codes in partitions, left and right as middle and side where that is shorter. About a tenth larger than what ffmpeg makes of the same song.
// Plain rounding, no dither: the engine's own noise hides the steps. In four genres the error is noise at -101 dB, with dither at -96 dB; only the last three seconds of an ambient song had tones in it, at that level too.
const CRC8 = new Uint8Array(256), CRC16 = new Uint16Array(256); for (let i = 0; i < 256; i++) { let a = i, b = i << 8; for (let j = 0; j < 8; j++) { a = a & 128 ? a << 1 ^ 7 : a << 1; b = b & 32768 ? b << 1 ^ 0x8005 : b << 1; } CRC8[i] = a; CRC16[i] = b; }
const step = x => Math.max(-32768, Math.min(32767, Math.round(x * 32768))), u16 = x => [x >> 8 & 255, x & 255], zeros = n => Array(n).fill(0);
/** Begins a frame at o[0] and returns where it goes on. n: samples per channel, way: how the two channels are written, no: which frame it is. */
function head(o, n, way, no, rate) {
  const num = no < 128 ? [no] : []; if (no > 127) { let x = no, first = 63; while (x > first) { num.unshift(128 | x & 63); x = Math.floor(x / 64); first >>= 1; } num.unshift(~(first * 2 + 1) & 255 | x); }   // numbered as UTF-8 would, up to 31 bits
  const size = n >= 256 && n <= 32768 && Number.isInteger(Math.log2(n)) ? Math.log2(n) : 7; let p = 0, c = 0; for (const x of [255, 0xf8, size << 4 | ({ 44100: 9, 48000: 10 }[rate] ?? 0), way << 4 | 8, ...num, ...(size === 7 ? u16(n - 1) : [])]) { o[p++] = x; c = CRC8[c ^ x]; } o[p++] = c; return p;
}
const foot = (o, p) => { let c = 0; for (let i = 0; i < p; i++) c = (c << 8 ^ CRC16[c >> 8 ^ o[i]]) & 65535; o[p] = c >> 8; o[p + 1] = c; return p + 2; };
/** One frame of samples from -1 to 1, not made smaller. */
export function frame(l, r, no, rate) { const n = l.length, o = new Uint8Array(20 + n * 4); let p = head(o, n, 1, no, rate); for (const x of [l, r]) { o[p++] = 2; for (let i = 0; i < n; i++) { const v = step(x[i]); o[p++] = v >> 8; o[p++] = v; } } return o.subarray(0, foot(o, p)); }
/** The block STREAMINFO without its head. total and md5 are 0 where nobody knows them yet. */
export const streamInfo = (rate, block, total = 0, md5 = zeros(16)) => [...u16(block), ...u16(block), ...zeros(6), rate >> 12, rate >> 4 & 255, (rate & 15) << 4 | 1 << 1, 15 << 4 | Math.floor(total / 2 ** 32), total >>> 24, total >>> 16 & 255, total >>> 8 & 255, total & 255, ...md5];

/** MD5 of bytes that come bit by bit. */
export class Md5 {
  constructor() { this.s = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476]; this.rest = new Uint8Array(64); this.n = 0; this.w = new Int32Array(16); }
  block(b, p) {
    const w = this.w; for (let i = 0; i < 16; i++, p += 4) w[i] = b[p] | b[p + 1] << 8 | b[p + 2] << 16 | b[p + 3] << 24; let [a, x, y, z] = this.s;
    for (let i = 0; i < 64; i++) { const q = i >> 4, f = q === 0 ? x & y | ~x & z : q === 1 ? z & x | ~z & y : q === 2 ? x ^ y ^ z : y ^ (x | ~z), g = q === 0 ? i : q === 1 ? 5 * i + 1 & 15 : q === 2 ? 3 * i + 5 & 15 : 7 * i & 15, t = a + f + SINES[i] + w[g] | 0, s = TURNS[q * 4 + (i & 3)]; a = z; z = y; y = x; x = x + (t << s | t >>> 32 - s) | 0; }
    const S = this.s; S[0] = S[0] + a | 0; S[1] = S[1] + x | 0; S[2] = S[2] + y | 0; S[3] = S[3] + z | 0;
  }
  add(b) { let p = 0, at = this.n % 64; this.n += b.length; if (at) { const k = Math.min(64 - at, b.length); this.rest.set(b.subarray(0, k), at); if (at + k < 64) return this; this.block(this.rest, 0); p = k; } for (; p + 64 <= b.length; p += 64) this.block(b, p); this.rest.set(b.subarray(p)); return this; }
  end() { const bits = this.n * 8, pad = new Uint8Array((this.n % 64 < 56 ? 56 : 120) - this.n % 64 + 8); pad[0] = 128; for (let i = 0; i < 8; i++) pad[pad.length - 8 + i] = Math.floor(bits / 256 ** i) % 256; this.add(pad); return this.s.flatMap(x => [x & 255, x >>> 8 & 255, x >>> 16 & 255, x >>> 24]); }
}
const TURNS = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21], SINES = Int32Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) | 0);

const BLOCK = 4096, FINE = 8;   // samples in a frame; up to 2 ** FINE partitions
/** The cheapest way to write one channel. bps: 16, or 17 for the side. */
function plan(x, n, bps) {
  let same = true; for (let i = 1; i < n && same; i++) same = x[i] === x[0]; if (same) return { bits: 8 + bps, x, n, bps, how: 'same' };
  let a = 0, b = 0, c = 0, d = 0; const sum = [0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { const e0 = x[i], e1 = e0 - a, e2 = e1 - b, e3 = e2 - c, e4 = e3 - d; if (i > 3) { sum[0] += Math.abs(e0); sum[1] += Math.abs(e1); sum[2] += Math.abs(e2); sum[3] += Math.abs(e3); sum[4] += Math.abs(e4); } a = e0; b = e1; c = e2; d = e3; }
  const order = n > 8 ? sum.indexOf(Math.min(...sum)) : 0, u = new Int32Array(n); for (let i = 0; i < n; i++) u[i] = x[i]; for (let k = 0; k < order; k++) for (let i = n - 1; i > k; i--) u[i] -= u[i - 1]; for (let i = order; i < n; i++) u[i] = u[i] < 0 ? -2 * u[i] - 1 : 2 * u[i];
  let part = 0; while (part < FINE && n % (2 << part) === 0 && n >> part + 1 > order) part++; let S = new Float64Array(1 << part), best = null; const w = n >> part; for (let j = 0; j < S.length; j++) for (let i = Math.max(order, j * w); i < (j + 1) * w; i++) S[j] += u[i];
  for (let p = part; p >= 0; p--) { const m = n >> p, K = new Uint8Array(1 << p); let bits = 0; for (let j = 0; j < K.length; j++) { const N = j ? m : m - order; let low = Infinity; for (let k = Math.max(0, Math.min(14, 31 - Math.clz32(S[j] / N) - 1)), z = Math.min(14, k + 2); k <= z; k++) { const t = N * (k + 1) + Math.max(0, (S[j] - N * (2 ** k - 1) / 2) / 2 ** k); if (t < low) { low = t; K[j] = k; } } bits += low + 4; } if (!best || bits < best.bits) best = { bits, p, K }; if (p) { const T = new Float64Array(1 << p - 1); for (let j = 0; j < T.length; j++) T[j] = S[2 * j] + S[2 * j + 1]; S = T; } }
  const bits = 14 + order * bps + best.bits; return bits < 8 + n * bps ? { ...best, bits, x, n, bps, how: 'rice', order, u } : { bits: 8 + n * bps, x, n, bps, how: 'plain' };
}
export class FlacFile {
  constructor(rate) { this.rate = rate; this.l = new Int32Array(BLOCK); this.r = new Int32Array(BLOCK); this.m = new Int32Array(BLOCK); this.s = new Int32Array(BLOCK); this.fill = this.no = this.total = this.size = 0; this.md5 = new Md5(); this.parts = []; this.o = new Uint8Array(BLOCK * 5); this.raw = new Uint8Array(BLOCK * 4); }
  /** Samples from -1 to 1. */
  add(l, r) { for (let i = 0; i < l.length; i++) { this.l[this.fill] = step(l[i]); this.r[this.fill] = step(r[i]); if (++this.fill === BLOCK) this.pack(); } }
  pack() {
    const { l, r, m, s, raw } = this, n = this.fill; for (let i = 0, p = 0; i < n; i++) { const a = l[i], b = r[i]; m[i] = a + b >> 1; s[i] = a - b; raw[p++] = a; raw[p++] = a >> 8; raw[p++] = b; raw[p++] = b >> 8; } this.md5.add(raw.subarray(0, n * 4));
    const L = plan(l, n, 16), R = plan(r, n, 16), M = plan(m, n, 16), S = plan(s, n, 17), [way, A, B] = [[1, L, R], [8, L, S], [9, S, R], [10, M, S]].reduce((a, b) => a[1].bits + a[2].bits <= b[1].bits + b[2].bits ? a : b);
    this.p = head(this.o, n, way, this.no++, this.rate); this.acc = this.have = 0; this.channel(A); this.channel(B); if (this.have) this.put(0, 8 - this.have); const out = this.o.slice(0, foot(this.o, this.p)); this.parts.push(out); this.size += out.length; this.total += n; this.fill = 0;
  }
  /** The lowest n bits of v, at most 24. */
  put(v, n) { let acc = this.acc << n | v & (1 << n) - 1, have = this.have + n; while (have > 7) { have -= 8; this.o[this.p++] = acc >>> have; } this.acc = acc & (1 << have) - 1; this.have = have; }
  channel({ how, x, n, bps, order, u, p, K }) {
    if (how === 'same') { this.put(0, 8); this.put(x[0], bps); return; } if (how === 'plain') { this.put(2, 8); for (let i = 0; i < n; i++) this.put(x[i], bps); return; }
    this.put(8 + order << 1, 8); for (let i = 0; i < order; i++) this.put(x[i], bps); this.put(p, 6); const m = n >> p; for (let j = 0, i = order; j < K.length; j++) { const k = K[j], one = 1 << k; this.put(k, 4); for (; i < (j + 1) * m; i++) { let q = u[i] >>> k; while (q > 9) { const z = Math.min(q, 24); this.put(0, z); q -= z; } this.put(one | u[i] & one - 1, q + 1 + k); } }
  }
  /** All parts of the finished file. tags: [['TITLE', 'text'], ...] */
  end(tags) {
    if (this.fill) this.pack(); const code = new TextEncoder(), le = n => [n & 255, n >>> 8 & 255, n >>> 16 & 255, n >>> 24], text = t => { const b = code.encode(t); return [...le(b.length), ...b]; }, notes = [...text('Numbers station'), ...le(tags.length), ...tags.flatMap(([k, v]) => text(`${k}=${v}`))], info = streamInfo(this.rate, BLOCK, this.total, this.md5.end());
    return [new Uint8Array([102, 76, 97, 67, 0, 0, 0, info.length, ...info, 132, notes.length >> 16, notes.length >> 8 & 255, notes.length & 255, ...notes]), ...this.parts];
  }
}
