// A whole song as a stream of samples: the page's mixing desk in plain JavaScript, for places without Web Audio, such as a service worker.
// Everything is computed just before it is heard, so length costs no waiting. The latest sounds are kept, up to KEEP bytes, for repeats and for jumping about.
// A song: { bpm, beats, notes, trim, wet, band, mix: { instrument: dB } } and for sung ones { words, harmony, voice, vox }. Times are in beats, as score.js writes them.
// how: { instrument: settings }, for instruments that can be set, such as { rack: { ... } }: this song's own version of a sound. The page's desk does not know it, only this one does.
// fx: effects, see fx.js. double: [{ from, to, gain: dB, seat, seed, of: 'harmony' }], more takes of the same lines (or of the second singer's) laid beside the first, in beats.
import { fast } from './fast.js';
import { SR, TAU, rng, FFT } from './dsp.js';
import { BANK, VOICES, render, phrase, layerOf } from './index.js';
import { sing } from './singer.js';
import { Desk } from './fx.js';
const B = 4096, N = 2 * B, TAIL = 3, REVERB = .28, LOUD = 1.8;

/** The page's reverb, a decaying noise that darkens, cut into blocks and kept as spectra. Left in the real part and right in the imaginary one:
 *  out = X * sum + conj(mirrored X) * diff handles both ears in one go. */
let hall;
function reverb() {
  if (hall) return hall; const n = Math.floor(2.2 * SR), r = rng(4), ear = [0, 1].map(() => { let s = 0; return new Float32Array(n).map((_, i) => { const t = i / SR; s += (r() * 2 - 1 - s) * (.75 * Math.exp(-t * 2.2) + .05); return s * Math.exp(-t * 3.1) * Math.min(1, t / .012); }); });
  let e = 0; for (const x of ear) for (const v of x) e += v * v; const g = 10 ** (-58 / 20) / Math.sqrt(e / n / 2) / N, fft = new FFT(N), parts = [];   // the level browsers give a ConvolverNode
  for (let at = 0; at < n; at += B) { const [a, b] = ear.map(x => { const re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < B && at + i < n; i++) re[i] = x[at + i] * g; fft.forward(re, im); return [re, im]; }), P = [0, 1, 2, 3].map(() => new Float64Array(N)); for (let k = 0; k < N; k++) { P[0][k] = (a[0][k] + b[0][k]) / 2; P[1][k] = (a[1][k] + b[1][k]) / 2; P[2][k] = (a[0][k] - b[0][k]) / 2; P[3][k] = (a[1][k] - b[1][k]) / 2; } parts.push(P); }
  return hall = { fft, parts };
}
/** The reverb in fast memory: the hall once, and what the last seconds sounded like for a few songs at a time. A song that comes back after losing its place brings its past along. */
let quick; const places = []; function placed(room) {
  const parts = room.h.parts, size = parts.length * 4 * N; if (quick === undefined) { quick = null; if (fast.fits(size * 4 * 5 + (40 << 20))) { quick = fast.keep32(size); parts.forEach((p, i) => p.forEach((x, j) => quick.set(x, (i * 4 + j) * N))); for (let i = 0; i < 4; i++) places.push({ past: fast.keep32(size), room: null }); } } if (!quick) return null;
  let i = places.findIndex(p => p.room === room); if (i < 0) { i = places.length - 1; const p = places[i]; if (p.room) p.room.left = p.past.slice(); if (room.left) p.past.set(room.left); else p.past.fill(0); room.left = null; p.room = room; } const [p] = places.splice(i, 1); places.unshift(p); return p.past;
}
class Room {
  constructor() { this.h = reverb(); this.past = this.h.parts.map(() => [new Float64Array(N), new Float64Array(N)]); this.at = 0; this.pl = new Float32Array(B); this.pr = new Float32Array(B); this.re = new Float64Array(N); this.im = new Float64Array(N); }
  /** Adds the room's answer to the block (sl, sr) onto (l, r). */
  add(sl, sr, l, r) {
    const past = fast.on && placed(this); if (past) { const at = fast.enter(), re = fast.f64(N), im = fast.f64(N), sum = fast.f32(2 * N), L = fast.f32(B).fill(0), R = fast.f32(B).fill(0), M = this.h.parts.length; re.set(this.pl); im.set(this.pr); re.set(sl, B); im.set(sr, B); this.pl.set(sl); this.pr.set(sr);
      fast.run.room(re.byteOffset, im.byteOffset, N, past.byteOffset, quick.byteOffset, M, this.at, sum.byteOffset, L.byteOffset, R.byteOffset, fast.cs.byteOffset, fast.sn.byteOffset); for (let i = 0; i < B; i++) { l[i] += L[i]; r[i] += R[i]; } this.at = (this.at + 1) % M; fast.leave(at); return; }
    const { fft, parts } = this.h, M = parts.length, { re, im } = this, X = this.past[this.at]; for (let i = 0; i < B; i++) { X[0][i] = this.pl[i]; X[1][i] = this.pr[i]; X[0][B + i] = this.pl[i] = sl[i]; X[1][B + i] = this.pr[i] = sr[i]; } fft.forward(X[0], X[1]); re.fill(0); im.fill(0);
    for (let p = 0; p < M; p++) { const [xr, xi] = this.past[(this.at - p + M) % M], [ar, ai, br, bi] = parts[p]; for (let k = 0; k < N; k++) { const m = k ? N - k : 0, a = xr[k], b = xi[k], c = xr[m], d = -xi[m]; re[k] += a * ar[k] - b * ai[k] + c * br[k] - d * bi[k]; im[k] += a * ai[k] + b * ar[k] + c * bi[k] + d * br[k]; } }
    fft.inverse(re, im); for (let i = 0; i < B; i++) { l[i] += re[B + i]; r[i] += im[B + i]; } this.at = (this.at + 1) % M;
  }
}
const KEEP = 160e6, shelf = new Map(), ids = new WeakMap(); let kept = 0, songs = 0;
/** A sound from the shelf, or a new one from make(). held: seconds it must last. */
function shelved(id, held, make) {
  let o = shelf.get(id); if (o && o.held < held) { shelf.delete(id); kept -= o.size; o = null; } if (o) shelf.delete(id); else { o = make(); o.held = held; o.size = o.l.byteLength * (o.r === o.l ? 1 : 2); kept += o.size; }
  shelf.set(id, o); for (const [k, x] of shelf) { if (kept <= KEEP || x === o) break; shelf.delete(k); kept -= x.size; } return o;
}
/** Only as much of a note as will be heard if nobody holds it longer than `held` seconds. A pad is mostly loop, and songs with many short chords would push each other off the shelf. */
function trimmed(o, held) { const n = Math.ceil((held + (o.release || .1) * 1.4) * SR) + 2; if (o.oneShot || n >= o.l.length) return o; const l = o.l.slice(0, n); return { ...o, l, r: o.r === o.l ? l : o.r.slice(0, n), loop: o.loop && n > o.loop[1] ? o.loop : undefined }; }
/** How a StereoPanner spreads a two-channel or a mono sound, as [left to left, right to left, left to right, right to right]. */
const spread = (x, mono) => { if (mono) return [Math.cos((x + 1) * Math.PI / 4), 0, Math.sin((x + 1) * Math.PI / 4), 0]; const near = Math.sin(Math.abs(x) * Math.PI / 2), far = Math.cos(Math.abs(x) * Math.PI / 2); return x > 0 ? [far, 0, near, 1] : [1, near, 0, far]; };
const isKit = ch => BANK[ch].kit;

/** How late a string is, in samples, `secs` after its stroke, because a hand pushes the tremolo arm: n.arm is [[beats after the stroke, cents down at the deepest point, beats until then], ...]. The pitch goes down and comes home by itself. */
export const armed = (arm, secs, spb) => { let s = 0; for (const [from, cents, peak] of arm) { const P = peak * spb, u = (secs - from * spb) / P; if (u > 0) s += cents / 1731 * P * Math.E * (1 - (1 + u) * Math.exp(-u)); } return s * SR; };
/** A piece of a sound, from `from` samples after its start, read as late as the arm says. */
function bent(x, loop, arm, spb, from, n) { const o = new Float32Array(n), at = i => { if (loop && i >= loop[1]) i = loop[0] + (i - loop[0]) % (loop[1] - loop[0]); return x[i] || 0; }; let a = armed(arm, from / SR, spb); for (let s = 0; s < n; s += 32) { const b = armed(arm, (from + s + 32) / SR, spb), by = (b - a) / 32; for (let i = s; i < Math.min(n, s + 32); i++) { const p = from + i - a - by * (i - s), k = Math.floor(p), f = p - k; if (k < 1) { o[i] = at(k < 0 ? -1 : k); continue; } const u = at(k - 1), v = at(k), w = at(k + 1), z = at(k + 2); o[i] = v + .5 * f * (w - u + f * (2 * u - 5 * v + 4 * w - z + f * (3 * (v - w) + z - u))); } a = b; } return o; }

export class Stream {
  /** from: seconds into the song. The same song and position always give the same samples. */
  constructor(song, { from = 0 } = {}) {
    const spb = 60 / song.bpm, v = song.words && VOICES[song.voice], shift = v?.shift || 0, turn = {}, twins = {}; this.length = Math.round((song.secs ?? song.beats * spb + TAIL) * SR); this.pos = Math.min(this.length, Math.round(from * SR)); this.song = song;
    const band = song.band || 1, own = Object.fromEntries(Object.entries(song.how || {}).map(([ch, h]) => [ch, '~' + JSON.stringify(h)])); this.long = new Map(); if (!ids.has(song)) ids.set(song, song.id ?? ++songs); this.tag = ids.get(song);
    this.events = song.notes.map((n, i) => {
      const key = n.key + (isKit(n.ch) ? 0 : shift), at = Math.round(n.t * spb * SR), hold = n.d * spb, hit = n.ch + n.key, take = n.line ? 0 : turn[hit] = ((turn[hit] ?? -1) + 1) % (isKit(n.ch) ? n.key > 48 ? 2 : 4 : BANK[n.ch].takes || 1), vel = layerOf(n.ch, n.vel), id = n.line ? 'line' + i : `${n.ch}.${key}.${vel}.${take}${own[n.ch] ?? ''}`;
      let seed; if (n.line) { const same = `${n.ch}.${Math.round(n.t * 8)}`; twins[same] = (twins[same] ?? -1) + 1; seed = n.seed ?? Math.round(n.t * 8) + twins[same] * 5003; }   // two flutes that start together are still two people
      return { at, hold, id, n, key, take, vel, seed, gain: (n.vel / 127) ** 2 * band * 10 ** ((song.mix?.[n.ch] || 0) / 20) };
    });
    const struck = {}; for (const e of [...this.events].reverse()) if (e.n.ch === 'grand') { const next = struck[e.key]; if (next < e.at + e.hold * SR) e.hold = Math.max(.02, (next - e.at) / SR); struck[e.key] = e.at; }   // a piano string struck again stops sounding its old note
    // a singer takes a breath wherever the words leave room, and each breath is computed on its own
    if (v) for (const [w, g, seed = v.seed ?? 3, tag = '', seat] of [[song.words, 1], [song.harmony, .45, 11], ...(song.double || []).map((d, i) => [(d.of === 'harmony' ? song.harmony : song.words).filter(n => n.t >= d.from && n.t < d.to), 10 ** ((d.gain ?? -9) / 20), d.seed ?? 40 + i, '+' + i, d.seat ?? 0])]) if (w) for (let i = 0, j = 1, k = 0; i < w.length; i = j++, k++) { while (j < w.length && ((w[j].t - w[j - 1].t - w[j - 1].d) * spb < .3 || (w[j].t - w[i].t) * spb < 3)) j++;
      const part = w.slice(i, j), rest = i ? (w[i].t - w[i - 1].t - w[i - 1].d) * spb : 9, t0 = Math.max(0, part[0].t * spb - .6), last = part.at(-1); this.events.push({ at: Math.round(t0 * SR), id: `voice${g}${tag}.${k}`, seat, hold: 1e9, gain: g * (song.vox ?? .85), end: (last.t + last.d) * spb + 1, sung: () => sing(part.map((n, q) => ({ ...(!q && { rest }), ph: n.ph, vel: n.vel, t: n.t * spb - t0, d: n.d * spb, key: n.key + v.up + shift })), { ...v, seed: seed + k * 7, ...(tag && { gasp: 0, size: v.size * (seed % 2 ? 1.014 : .988), habits: { ...v.habits, sloppy: .011 } }) }).x }); }
    this.desk = song.fx && new Desk(song, spb);
    // start a little early so that the room, and the echo, are already ringing at `from`
    this.clock = Math.max(0, Math.floor(this.pos / B) * B - Math.ceil((1.1 + (this.desk?.memory || 0)) * SR / B) * B); this.events.sort((a, b) => a.at - b.at); this.next = 0; this.live = []; this.choked = {}; this.room = new Room(); this.kept = [];
    for (const e of this.events) { if (e.n && !e.n.line) this.long.set(e.id, Math.max(this.long.get(e.id) || 0, e.hold)); }
    const V = this.vol = LOUD * (song.trim ?? 1); this.send = REVERB * (song.wet || 1) * V;
  }
  /** The sample after which an event is surely silent. Kit pieces and phrases are given their longest. */
  ends(e) { return e.sung ? e.end * SR : e.at + (e.n.line ? e.hold + 1 : isKit(e.n.ch) ? 4 : e.hold + (BANK[e.n.ch].tail ?? (e.n.ch === 'harp' || e.n.ch === 'glock' ? 2.4 : .8))) * SR; }
  make(e) {
    const spb = 60 / this.song.bpm, { n } = e, own = e.sung || n.line;
    const held = own ? 0 : Math.ceil(this.long.get(e.id) * 4) / 4;
    return shelved(own ? `${this.tag}/${e.id}` : e.id, held, () => {
      if (e.sung) { const l = e.sung(); return { l, r: l, oneShot: true }; } if (n.line) return phrase(n.ch, n.line.map(([t, d, k, vel]) => ({ t: t * spb, d: d * spb, key: k + e.key - n.key, vel })), e.seed, this.song.how?.[n.ch]); return trimmed(render(n.ch, e.key, e.vel, e.take, Math.ceil(held), this.song.how?.[n.ch]), held);
    });
  }
  begin(e) {
    const o = this.make(e), ch = e.n?.ch, kit = ch && isKit(ch), mono = !!e.n?.line || e.seat !== undefined, [ll, rl, lr, rr] = spread(e.seat ?? e.n?.seat ?? (ch && BANK[ch].seat || 0), mono), s = e.sung ? .8 : kit ? ch === 'drums' ? .45 : .3 : 1, off = o.oneShot ? Infinity : e.at + e.hold * SR, rel = o.release || .1;
    const v = { e, o, ll: ll * e.gain, rl: rl * e.gain, lr: lr * e.gain, rr: rr * e.gain, send: s, off: Math.round(off), k: Math.exp(-6.9 / rel / SR), end: off + rel * 1.4 * SR, fade: 1, sw: e.n?.swell };
    if (o.choke) { const c = this.choked[o.choke]; if (c && c.off > e.at) { c.off = e.at; c.k = Math.exp(-6.9 / .05 / SR); c.end = e.at + .07 * SR; } this.choked[o.choke] = v; } this.live.push(v);
  }
  block() {
    const l = new Float32Array(B), r = new Float32Array(B), sl = new Float32Array(B), sr = new Float32Array(B), t0 = this.clock, t1 = t0 + B;
    while (this.next < this.events.length && this.events[this.next].at < t1) { const e = this.events[this.next++]; if (this.ends(e) > t0) this.begin(e); }
    const straight = [l, r, sl, sr];
    this.live = this.live.filter(v => {
      const g0 = this.desk && ((v.e.n?.desk && this.desk.group(v.e.n.desk, B)) || this.desk.group(v.e.sung ? 'voice' : v.e.n.ch, B)); if (g0) g0.room = v.send; const [l, r, sl, sr] = g0 ? [g0.l, g0.r, g0.sl, g0.sr] : straight;
      const { o, e } = v, loop = o.loop, L = o.l, R = o.r, len = L.length, a = Math.max(0, e.at - t0), z = Math.min(B, v.end - t0); let p = t0 + a - e.at; if (loop && p >= loop[1]) p = loop[0] + (p - loop[0]) % (loop[1] - loop[0]);
      let f = t0 + a > v.off ? v.fade === 1 ? Math.exp(Math.log(v.k) * (t0 + a - v.off)) : v.fade : 1; const { ll, rl, lr, rr, send, k } = v, sw = v.sw, hold = e.hold * SR, arm = e.n?.arm, from = t0 + a - e.at, m = arm && Math.max(0, Math.min(z - a, loop ? B : len - from)), bl = arm && bent(L, loop, arm, 60 / this.song.bpm, from, Math.ceil(m)), br = arm && (R === L ? bl : bent(R, loop, arm, 60 / this.song.bpm, from, Math.ceil(m))); let g = 1;
      for (let i = a; i < z; i++) { if (p >= len) { if (!loop) return false; } if (loop && p >= loop[1]) p = loop[0]; const t = t0 + i; if (t > v.off) f *= k; if (sw && !(i & 31)) { const u = Math.min(1, (t - e.at) / hold), x = 10 ** (sw[0] / 20), y = 10 ** (sw[1] / 20); g = x + (y - x) * u; } const x = (arm ? bl[i - a] : L[p]) * f * g, y = (arm ? br[i - a] : R[p]) * f * g, u = x * ll + y * rl, w = x * lr + y * rr; l[i] += u; r[i] += w; sl[i] += u * send; sr[i] += w * send; p++; }
      v.fade = f; return t1 < v.end && (loop || p < len);
    });
    this.desk?.run(t0, l, r, sl, sr);
    for (let i = 0; i < B; i++) { l[i] *= this.vol; r[i] *= this.vol; sl[i] *= this.send; sr[i] *= this.send; } this.room.add(sl, sr, l, r); this.clock = t1; return [l, r];
  }
  /** The next n samples as [left, right], fewer at the end, or null when the song is over. */
  read(n = B) {
    n = Math.min(n, this.length - this.pos); if (n <= 0) return null; const L = new Float32Array(n), R = new Float32Array(n); let got = 0;
    while (got < n) { if (!this.kept.length || this.kept[0][2] <= this.pos) { this.kept = []; const at = this.clock, [l, r] = this.block(); this.kept = [[l, r, at + B]]; if (at + B <= this.pos) continue; }
      const [l, r, end] = this.kept[0], from = B - (end - this.pos), m = Math.min(n - got, B - from); L.set(l.subarray(from, from + m), got); R.set(r.subarray(from, from + m), got); got += m; this.pos += m; }
    return [L, R];
  }
}
