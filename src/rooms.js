// Effects for fx.js that remember seconds instead of moments: a room as big as a factory, a room heard backwards, and a tape that does not run evenly.
import { SR, TAU, rng } from './dsp.js';
const STEP = 32, amp = x => 10 ** (x / 20);
/** One pole each: takes out what lies under `low` and over `high` Hz. */
class Edges { constructor(low, high) { this.a = 1 - Math.exp(-TAU * low / SR); this.b = 1 - Math.exp(-TAU * high / SR); this.x = this.y = 0; } step(v) { this.x += (v - this.x) * this.a; this.y += (v - this.x - this.y) * this.b; return this.y; } }
/** Smears a click into a cloud. */
class Smear { constructor(n, g) { this.d = new Float32Array(n); this.g = g; this.p = 0; } step(x) { const { d, g, p } = this, u = d[p], v = x - g * u; d[p] = v; if (++this.p === d.length) this.p = 0; return u + g * v; } }
const LINES = [1831, 2207, 2551, 2999, 3463, 4001, 4451, 5003], BITS = 13, SIZE = 1 << BITS, MASK = SIZE - 1;
/** Eight long corridors that lead into each other. secs: until it has died away by 60 dB, cut: what the walls swallow, in Hz, size: 1 for a church. */
export class Space {
  constructor({ secs = 5, cut = 3200, low = 170, size = 1 }) {
    this.len = LINES.map(n => Math.min(SIZE - 40, Math.round(n * size))); this.g = Float64Array.from(this.len, n => 10 ** (-3 * n / SR / secs) / Math.sqrt(8)); this.d = new Float32Array(8 * SIZE); this.lp = new Float64Array(8); this.out = new Float64Array(8); this.k = 1 - Math.exp(-TAU * cut / SR); this.p = 0;
    this.edge = [0, 1].map(() => new Edges(low, cut * 2)); this.smear = [[241, 197, 659, 487], [263, 181, 631, 509]].map(L => L.map((n, i) => new Smear(n, i < 2 ? .72 : .6))); this.level = 2.1 / Math.sqrt(secs) * Math.sqrt(Math.min(1, cut / 9000)) ** -.5; this.memory = Math.min(8, secs * .75);
  }
  run(t0, x, y) {
    const { len, g, d, lp, out: o, k, edge, smear, level } = this, n = x.length, now = new Float64Array(8), to = new Float64Array(8), turn = t => len.map((_, i) => i % 2 ? 0 : 14 * Math.sin(TAU * (.31 + .07 * i) * t / SR + i)); let a = turn(t0), p = this.p;
    for (let s = 0; s < n; s += STEP) { const b = turn(t0 + s + STEP); for (let i = 0; i < 8; i++) { now[i] = len[i] + a[i]; to[i] = (b[i] - a[i]) / STEP; } a = b;
      for (let i = s; i < Math.min(n, s + STEP); i++) { let u = edge[0].step(x[i]), v = edge[1].step(y[i]); for (let q = 0; q < 4; q++) { u = smear[0][q].step(u); v = smear[1][q].step(v); }
        for (let j = 0; j < 8; j++) { const w = now[j]; now[j] += to[j]; const c = w | 0, f = w - c, at = j << BITS, r = d[at + (p - c & MASK)], e = r + (d[at + (p - c - 1 & MASK)] - r) * f; lp[j] += (e - lp[j]) * k; o[j] = lp[j] * g[j]; }
        for (let h = 1; h < 8; h <<= 1) for (let j = 0; j < 8; j++) if (!(j & h)) { const A = o[j], B = o[j + h]; o[j] = A + B; o[j + h] = A - B; }
        for (let j = 0; j < 8; j++) d[(j << BITS) + (p & MASK)] = o[j] + (j & 1 ? v : u) * (j & 2 ? -.35 : .35);
        x[i] = (lp[0] - lp[2] + lp[4] - lp[6]) * level; y[i] = (lp[1] - lp[3] + lp[5] - lp[7]) * level; p = p + 1 & MASK; } }
    this.p = p;
  }
}
/** The opposite of an echo: what goes in comes back softly, swells for `secs`, and stops at once. Nothing has to be known in advance. */
export class Swell {
  constructor({ secs = .9, cut = 5200, low = 220, seed = 7 }) {
    const r = rng(seed), K = 56; this.n = Math.ceil(secs * SR) + 64; this.d = [new Float32Array(this.n), new Float32Array(this.n)]; this.p = 0; this.memory = secs + .1; this.edge = [0, 1].map(() => new Edges(low, cut)); this.smear = [[331, 113], [307, 127]].map(L => L.map(n => new Smear(n, .62)));
    this.taps = [0, 1].map(() => Array.from({ length: K }, (_, i) => { const u = (i + r()) / K; return [Math.max(1, Math.round(u * secs * SR)), amp((u - 1) * 24) * (r() < .5 ? -1 : 1)]; })).map(T => { const e = Math.sqrt(T.reduce((s, [, g]) => s + g * g, 0)); return { at: Int32Array.from(T, t => t[0]), g: Float64Array.from(T, t => t[1] / e) }; });
  }
  run(t0, x, y) {
    const { n, d, edge, smear, taps } = this, m = x.length, X = [x, y]; for (let c = 0; c < 2; c++) { let p = this.p; const D = d[c], { at, g } = taps[c], K = at.length, line = new Float32Array(n + m); for (let i = 0; i < n; i++) line[i] = D[(p + i) % n]; for (let i = 0; i < m; i++) line[n + i] = edge[c].step(X[c][i]);
      const o = X[c].fill(0); for (let q = 0; q < K; q++) { const w = g[q], from = n - at[q]; for (let i = 0; i < m; i++) o[i] += line[from + i] * w; } for (let i = 0; i < m; i++) o[i] = smear[c][1].step(smear[c][0].step(o[i])); D.set(line.subarray(m, m + n)); } this.p = 0;
  }
}
/** A delay that breathes, so that the pitch of everything in it wavers. cents: how far, hz or beats: how often, flutter: a faster, smaller wobble in cents, apart: how much later the right side does it, 0 to 1 turn. */
export class Waver {
  constructor({ hz, beats, cents = 10, flutter = 0, apart = 0, start = 0 }, spb) {
    const w = TAU * (hz ?? 1 / (beats * spb)), swing = (c, w) => c / 1731 / w * SR; this.w = w / SR; this.a = swing(cents, w); this.w2 = TAU * 6.3 / SR; this.a2 = swing(flutter, TAU * 6.3); this.apart = apart * TAU; this.start = start * TAU; this.base = this.a + this.a2 + 4; let bits = 8; while (1 << bits < 2 * this.base + 16) bits++; this.mask = (1 << bits) - 1; this.d = [0, 1].map(() => new Float32Array(1 << bits)); this.p = 0;
  }
  late(t, c) { return this.base + this.a * Math.sin(this.w * t + this.start - c * this.apart) + this.a2 * Math.sin(this.w2 * t + 2 * Math.sin(this.w * t * .37)); }
  run(t0, chans) {
    const { mask } = this, n = chans[0].length; chans.forEach((x, c) => { const d = this.d[c]; let p = this.p, a = this.late(t0, c); for (let s = 0; s < n; s += STEP) { const b = this.late(t0 + s + STEP, c), by = (b - a) / STEP; for (let i = s; i < Math.min(n, s + STEP); i++) { d[p & mask] = x[i]; const k = a | 0, f = a - k, u = d[p - k + 1 & mask], v = d[p - k & mask], w = d[p - k - 1 & mask], z = d[p - k - 2 & mask]; x[i] = v + .5 * f * (w - u + f * (2 * u - 5 * v + 4 * w - z + f * (3 * (v - w) + z - u))); a += by; p++; } a = b; } }); this.p = this.p + n & mask;
  }
}
/** A tape that is stopped: from beat `at` on it needs `secs` until it stands still, and what is on it gets lower on the way. Afterwards nothing comes. */
export class Halt {
  constructor({ at, secs = 1.4 }, spb) { this.from = Math.round(at * spb * SR); this.n = Math.round(secs * SR); this.d = [new Float32Array(this.n + 4), new Float32Array(this.n + 4)]; }
  run(t0, chans) { const { from, n, d } = this; if (t0 + chans[0].length <= from) return; chans.forEach((x, c) => { const D = d[c]; for (let i = Math.max(0, from - t0); i < x.length; i++) { const k = t0 + i - from; if (k >= n) { x[i] = 0; continue; } D[k] = x[i]; const u = k / n, at = k * (1 - u / 2), a = at | 0; x[i] = (D[a] + (D[Math.min(a + 1, k)] - D[a]) * (at - a)) * Math.min(1, (1 - u) * 4); } }); }
}
