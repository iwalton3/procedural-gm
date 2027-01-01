// Effects for fx.js that are one computed response: rooms with any shape, a loudspeaker, and a bass that opens to the sides. docs/research/space-and-guitars.md says where the numbers come from.
import { SR, TAU, rng, FFT, biquad, clamp } from './dsp.js';
import { fast, vault } from './fast.js';
import { tuned } from './places.js';
const B = 4096, N = 2 * B, M = B, ffts = {}, fourier = n => ffts[n] ??= new FFT(n), kept = new Map();
/** The last few responses, because songs of one genre share them. */
const known = (id, make) => { let o = kept.get(id); if (o) kept.delete(id); else o = make(); kept.set(id, o); if (kept.size > 10) kept.delete(kept.keys().next().value); return o; };

/** A tank of springs, as in the amplifiers of surf guitarists, for two ears: one wire each and a little of the other's. A wave runs to the end and back again and again, and its highs are slower than its lows, up to `cut`, where nothing gets through: so every echo is a chirp, and each one is longer than the last.
 *  spring: seconds that a wave needs from one end to the other, for each wire. Only the measured behaviour is built (Välimäki, Parker and Abel 2010), as one response, not as a chain of filters. */
function sprung({ spring, secs, pre, low, cut }) {
  const n = 1 << 16, hz = SR / n, top = Math.min(cut, 7000), wires = spring.map((T, w) => { const re = new Float64Array(n), im = new Float64Array(n), r = rng(31 + w); let turn = 0, stray = 0; for (let k = 1; k * hz < top * .985; k++) { const f = k * hz, late = T * (.55 + .45 / Math.sqrt(1 - (f / top) ** 2)); turn += TAU * late * hz; stray += (r() - .5) * .35; const edge = Math.min(1, ((top - f) / (top * .2)) ** 1.5); for (let i = 1; i * T < secs * 1.2 && i < 60; i += 2) { const a = 10 ** (-3 * i * T / secs) * edge * (i % 4 === 1 ? 1 : -1), p = -turn * i - stray * Math.sqrt(i - 1); re[k] += a * Math.cos(p); im[k] += a * Math.sin(p); } re[n - k] = re[k]; im[n - k] = -im[k]; } new FFT(n).inverse(re, im); return re; });
  const wait = Math.round(pre * SR), len = Math.min(n, Math.ceil((secs * 1.1 + pre) * SR)), out = [0, 1].map(ear => { const o = new Float32Array(len); for (let i = wait; i < len; i++) o[i] = (wires[ear % wires.length][i - wait] + .4 * wires[(ear + 1) % wires.length][i - wait]) * Math.min(1, (len - i) / 1500); biquad(o, 'hp', low, .7); return o; });
  return out.map(o => { let e = 0; for (const x of o) e += x * x; const g = Math.sqrt(top / 2 / SR / e) * 1.6; return o.map(x => x * g); });
}
/** What the walls do to a sound over the seconds, by shape. T: seconds for 60 dB in this band.
 *  hall: a short early part, then low and flat until 150 ms, then the long tail: more level between 50 and 150 ms only makes things muddy. back: swells for `secs` and stops. bloom: swells for `rise`, then dies away. gate: stays, then shuts. */
const SHAPE = {
  hall: ({ early }) => (t, T) => t < .05 ? 10 ** (early / 20) * Math.min(1, t / .004) * Math.exp(-t / .03) : t < .15 ? .32 * Math.min(1, (t - .05) / .02 + .3) : 10 ** (-3 * (t - .15) / T) * Math.min(1, .32 + (t - .15) / .03),
  back: ({ secs }) => t => t > secs ? 0 : 10 ** ((t / secs - 1) * 1.2) * Math.min(1, (secs - t) / .006),
  bloom: ({ rise }) => (t, T) => t < rise ? t / rise * Math.exp(1 - t / rise) : 10 ** (-3 * (t - rise) / T),
  gate: ({ secs }) => t => t > secs ? 0 : Math.min(1, t / .004, (secs - t) / .015),
};
/** The response of a room for two ears that share nothing. low, cut: what the walls let through, in Hz. bass, air: how long the lows and the highs last, against the middle. modes: instead of all this, only a few tones, see tuned() in places.js. */
export function response({ shape = 'hall', secs = 5, pre = .02, early = -6, bass = 1.2, air = .35, low = 80, cut = 7000, rise = .4, seed = 9, modes, spring }) {
  if (modes) return tuned({ modes, pre, seed });
  if (spring) return sprung({ spring, secs, pre, low, cut });
  const ends = ['back', 'gate'].includes(shape), n = Math.ceil((pre + (ends ? secs : .15 + secs * .75 * Math.max(1, bass) + (shape === 'bloom' ? rise : 0))) * SR), env = SHAPE[shape]({ secs, early, rise }), wait = Math.round(pre * SR);
  const bands = [[low, 250, bass], [250, 1000, 1], [1000, 3000, .8], [3000, 20000, air]].map(([a, b, k]) => [Math.max(a, low), Math.min(b, cut), k]).filter(([a, b]) => b > a * 1.2);
  return [0, 1].map(ear => { const r = rng(seed * 2 + ear), o = new Float32Array(n); let mid = 0; for (const [a, b, k] of bands) { const x = new Float32Array(n - wait).map(() => r() * 2 - 1), T = secs * k; for (const q of [.54, 1.3]) { biquad(x, 'hp', a, q); biquad(x, 'lp', b, q); } let e = 0, s = 0, g = env(0, T);
    for (let i = 0; i < x.length; i += 32) { const h = env((i + 32) / SR, T); for (let j = 0; j < 32 && i + j < x.length; j++) { const y = x[i + j] * (g + (h - g) * j / 32); e += y * y; o[wait + i + j] += y; } g = h; } if (a <= 1000 && b > 300) mid = Math.max(mid, e / (b - a)); }
    const g = 1 / Math.sqrt(mid * SR / 4), end = Math.min(n, 1500); for (let i = 0; i < n; i++) o[i] *= g; if (!ends) for (let i = 0; i < end; i++) o[n - 1 - i] *= i / end; return o; });
}
/** One sound in, two ears out, for as long as the response lasts. Blocks of 4096 samples only. */
class Answer {
  constructor(make, id) {
    this.resp = known(id, () => { const ears = make(), count = Math.ceil(ears[0].length / B), data = new Float32Array(count * 2 * N), re = new Float64Array(N), im = new Float64Array(N);
      for (let p = 0; p < count; p++) { re.fill(0); im.fill(0); for (let i = 0; i < B && p * B + i < ears[0].length; i++) { re[i] = ears[0][p * B + i] / N; im[i] = ears[1][p * B + i] / N; } fourier(N).forward(re, im); const at = p * 2 * N; for (let k = 0; k < M; k++) { data[at + k] = re[k]; data[at + M + k] = im[k]; if (k) { data[at + 2 * M + k] = re[N - k]; data[at + 3 * M + k] = im[N - k]; } } } return { data, count }; });
    this.past = { data: new Float32Array(this.resp.count * N) }; this.last = new Float32Array(B); this.at = 0;
  }
  /** x: the sound, replaced by what the left ear hears. y: for the right ear. */
  run(x, y) {
    if (x.length !== B) throw Error('blocks of ' + B); const { count } = this.resp, resp = fast.on && vault(this.resp), past = resp && vault(this.past);
    if (past) { const at = fast.enter(), re = fast.f64(N), im = fast.f64(N).fill(0), sum = fast.f32(2 * N), L = fast.f32(B), R = fast.f32(B); re.set(this.last); re.set(x, B); this.last.set(x); fast.run.hall(re.byteOffset, im.byteOffset, N, past.byteOffset, resp.byteOffset, count, this.at, sum.byteOffset, L.byteOffset, R.byteOffset, fast.cs.byteOffset, fast.sn.byteOffset); x.set(L); y.set(R); fast.leave(at); }
    else { const f = fourier(N), h = this.resp.data, P = this.past.data, re = new Float64Array(N), im = new Float64Array(N); re.set(this.last); re.set(x, B); this.last.set(x); f.forward(re, im); const to = this.at * N; for (let k = 0; k < M; k++) { P[to + k] = re[k]; P[to + M + k] = im[k]; } re.fill(0); im.fill(0);
      for (let p = 0; p < count; p++) { const u = (this.at - p + count) % count * N, v = p * 2 * N; for (let k = 0; k < M; k++) { const a = P[u + k], b = P[u + M + k], ar = h[v + k], ai = h[v + M + k]; re[k] += a * ar - b * ai; im[k] += a * ai + b * ar; if (k) { const br = h[v + 2 * M + k], bi = h[v + 3 * M + k]; re[N - k] += a * br + b * bi; im[N - k] += a * bi - b * br; } } }
      f.inverse(re, im); for (let i = 0; i < B; i++) { x[i] = re[B + i]; y[i] = im[B + i]; } }
    this.at = (this.at + 1) % count;
  }
}
/** A room of any shape, see response(). Its input is both sides together, so where a sound stands is heard in the sound, not in the room. */
export class Hall {
  constructor({ send, by, out, cab, cone, bias, eq, mix, above, feed, waver, ...how }) { this.answer = new Answer(() => response(how), JSON.stringify(how)); this.memory = this.answer.resp.count * B / SR; }
  run(t0, x, y) { for (let i = 0; i < x.length; i++) x[i] = (x[i] + y[i]) * Math.SQRT1_2; this.answer.run(x, y); }
}

/** A guitar loudspeaker close to a microphone: a broad peak, a dip near 1450 Hz, an end at 5 kHz, and the ripple of a paper cone. Another cone for every seed and side. */
export function cone(seed = 1) { return [0, 1].map(ear => { const r = rng(900 + seed * 2 + ear), n = 700, o = new Float32Array(n), move = 1 + (r() - .5) * .12; o[0] = 1; for (let i = 12; i < 512; i++) o[i] = (r() * 2 - 1) * Math.exp(-i / 132 * 2.3) * .12; biquad(o, 'peak', 1450 * move, 3, -9); biquad(o, 'peak', 2600 * move, .9, 5); biquad(o, 'peak', 700, 2, 2); biquad(o, 'peak', 3500 * move, 4, -4); biquad(o, 'lp', 5000 * move, .54); biquad(o, 'lp', 5000 * move, 1.3); for (let i = 0; i < 200; i++) o[n - 1 - i] *= i / 200; return o; }); }
export class Cabinet {
  constructor(seed = 1) { [this.a, this.b] = known('cone' + seed, () => cone(seed).map(x => { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < x.length; i++) re[i] = x[i] / N; fourier(N).forward(re, im); return [re, im]; })); this.last = [0, 1].map(() => new Float32Array(B)); }
  run([x, y]) {
    if (x.length !== B) throw Error('blocks of ' + B); const re = new Float64Array(N), im = new Float64Array(N), [ar, ai] = this.a, [br, bi] = this.b; [[x, re], [y, im]].forEach(([c, o], q) => { o.set(this.last[q]); o.set(c, B); this.last[q].set(c); }); fourier(N).forward(re, im);
    const p = Float64Array.from(re), q = Float64Array.from(im); for (let k = 0; k < N; k++) { const m = k ? N - k : 0, lr = (p[k] + p[m]) / 2, li = (q[k] - q[m]) / 2, rr = (q[k] + q[m]) / 2, ri = (p[m] - p[k]) / 2, u = lr * ar[k] - li * ai[k], v = lr * ai[k] + li * ar[k], s = rr * br[k] - ri * bi[k], t = rr * bi[k] + ri * br[k]; re[k] = u - t; im[k] = v + s; }
    fourier(N).inverse(re, im); for (let i = 0; i < B; i++) { x[i] = re[B + i]; y[i] = im[B + i]; }
  }
}

/** Width for something that has none: 30 clicks within 30 ms make a stranger out of its own middle, and what lies over `above` Hz of that goes to the left side and, upside down, to the right.
 *  Both together are what they were, so a small speaker loses nothing. g: how much, or [[beat, how much], ...]. */
export class Side {
  constructor({ g = .7, above = 140, seed = 77 }, spb) { const r = rng(seed), T = Array.from({ length: 30 }, (_, i) => [Math.max(1, Math.floor((i + r()) / 30 * .03 * SR)), (r() < .5 ? -1 : 1) * Math.exp(-i / 10)]), e = Math.sqrt(T.reduce((s, [, x]) => s + x * x, 0)); this.taps = T.map(([at, x]) => [at, x / e]); this.g = Array.isArray(g) ? g : [[0, g]]; this.spb = spb; this.len = Math.ceil(.03 * SR) + 1; this.past = new Float32Array(this.len); const w = Math.tan(Math.PI * above / SR); this.f = [.54, 1.3].map(q => { const n = 1 / (1 + w / q + w * w); return { b: n, a1: 2 * (w * w - 1) * n, a2: (1 - w / q + w * w) * n, p: 0, r: 0 }; }); }
  much(t) { const G = this.g, b = t / SR / this.spb; let i = 0; while (i < G.length - 1 && G[i + 1][0] <= b) i++; const [a, x] = G[i], [c, y] = G[i + 1] ?? [a, x]; return c > a ? x + (y - x) * clamp((b - a) / (c - a), 0, 1) : x; }
  run(t0, [l, r]) {
    const { len, taps } = this, n = l.length, line = new Float32Array(len + n), o = new Float32Array(n); line.set(this.past); for (let i = 0; i < n; i++) line[len + i] = (l[i] + r[i]) / 2; for (const [at, g] of taps) for (let i = 0; i < n; i++) o[i] += line[len + i - at] * g;
    for (const f of this.f) for (let i = 0; i < n; i++) { const v = o[i], y = f.b * v + f.p; f.p = -2 * f.b * v - f.a1 * y + f.r; f.r = f.b * v - f.a2 * y; o[i] = y; } const a = this.much(t0), b = this.much(t0 + n); for (let i = 0; i < n; i++) { const s = o[i] * (a + (b - a) * i / n); l[i] += s; r[i] -= s; } this.past = line.slice(n);
  }
}
