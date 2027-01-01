// A whole song as a stream of samples: the page's mixing desk in plain JavaScript, for places without Web Audio, such as a service worker.
// Everything is computed just before it is heard, so length costs no waiting. The latest sounds are kept, up to KEEP bytes, for repeats and for jumping about.
// A song: { bpm, beats, notes, trim, wet, band, mix: { instrument: dB } } and for sung ones { words, harmony, voice, vox }; lift: dB on the fader for the line that begins with this word. Times are in beats, as score.js writes them.
// how: { instrument: settings }, for instruments that can be set, such as { rack: { ... } }: this song's own version of a sound. The page's desk does not know it, only this one does.
// A note may have settings of its own: play: { string, fret }, over those in `how`. play.lead: seconds that a sound begins before its beat, because it swells towards it.
// fx: effects, see fx.js. double: [{ from, to, gain: dB, seat, seed, of: 'harmony' }], more takes of the same lines (or of the second singer's) laid beside the first, in beats.
//     desk: 'name' sends such a take through effects of its own, as a note's desk does (into the echo alone, or a far room), words: [...] are words of its own. lead: false   nobody sings the words themselves: only what the other takes have of them is there.
import { fast } from './fast.js';
import { SR, TAU, clamp, rng, FFT } from './dsp.js';
import { BANK, LIVELY, VOICES, render, phrase, layerOf } from './index.js';
import { sing } from './singer.js';
import { TUNE } from './plan.js';
import { SAYS, cleaned, embodied, typical, wear } from './styles.js';
import { TAUGHT, forSong } from './taught.js';
import { Desk } from './fx.js';
import { remember } from './memory.js';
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
  let o = shelf.get(id); if (o && o.held < held) { shelf.delete(id); kept -= o.size; o = null; } if (o) shelf.delete(id); else { o = make(); o.held = held; o.size = o.l.byteLength * (o.other ? 4 : o.r === o.l ? 1 : 2); kept += o.size; }
  shelf.set(id, o); for (const [k, x] of shelf) { if (kept <= KEEP || x === o) break; shelf.delete(k); kept -= x.size; } return o;
}
/** Only as much of a note as will be heard if nobody holds it longer than `held` seconds. A pad is mostly loop, and songs with many short chords would push each other off the shelf. */
function trimmed(o, held) { const n = Math.ceil((held + (o.release || .1) * 1.4) * SR) + 2; if (o.oneShot || n >= o.l.length) return o; const l = o.l.slice(0, n); return { ...o, l, r: o.r === o.l ? l : o.r.slice(0, n), loop: o.loop && n > o.loop[1] ? o.loop : undefined, ...(o.other && { other: o.other.map(x => x.slice(0, n)) }), ...(o.bar && { bar: o.bar.slice(0, n) }) }; }
/** How a StereoPanner spreads a two-channel or a mono sound, as [left to left, right to left, left to right, right to right]. */
const spread = (x, mono) => { if (mono) return [Math.cos((x + 1) * Math.PI / 4), 0, Math.sin((x + 1) * Math.PI / 4), 0]; const near = Math.sin(Math.abs(x) * Math.PI / 2), far = Math.cos(Math.abs(x) * Math.PI / 2); return x > 0 ? [far, 0, near, 1] : [1, near, 0, far]; };
const isKit = ch => BANK[ch].kit;

/** How late a string is, in samples, `secs` after its stroke, because a hand pushes the tremolo arm: n.arm is [[beats after the stroke, cents down at the deepest point, beats until then], ...]. The pitch goes down and comes home by itself. */
export const armed = (arm, secs, spb) => { let s = 0; for (const [from, cents, peak] of arm) { const P = peak * spb, u = (secs - from * spb) / P; if (u > 0) s += cents / 1731 * P * Math.E * (1 - (1 + u) * Math.exp(-u)); } return s * SR; };
/** A piece of a sound, from `from` samples after its start, read as late as the arm says. */
function bent(x, loop, arm, spb, from, n) { const o = new Float32Array(n), at = i => { if (loop && i >= loop[1]) i = loop[0] + (i - loop[0]) % (loop[1] - loop[0]); return x[i] || 0; }; let a = armed(arm, from / SR, spb); for (let s = 0; s < n; s += 32) { const b = armed(arm, (from + s + 32) / SR, spb), by = (b - a) / 32; for (let i = s; i < Math.min(n, s + 32); i++) { const p = from + i - a - by * (i - s), k = Math.floor(p), f = p - k; if (k < 1) { o[i] = at(k < 0 ? -1 : k); continue; } const u = at(k - 1), v = at(k), w = at(k + 1), z = at(k + 2); o[i] = v + .5 * f * (w - u + f * (2 * u - 5 * v + 4 * w - z + f * (3 * (v - w) + z - u))); } a = b; } return o; }

/** Sounds that are the same everywhere in their loop, noise and what is made of it, need not go round and round: with `how: { wander: 1 }` they are read in pieces of another order every time, forwards or (turns) backwards, each faded into the next
 *  as two sounds that have nothing to do with each other are, so that not even a note of a minute comes back to what it was. fade: seconds. stay: the shortest and the longest piece, seconds: short ones, or an ear would meet whole pieces again. */
const WANDERS = { gust: { fade: .25, stay: [.4, 1.2], turns: true }, cloud: { fade: 1, stay: [.5, 1.6], turns: true }, aeolian: { fade: .3, stay: [.4, 1.3], turns: true } };
/** What is outside: rain is the same everywhere, but a wave, a car or an insect takes its time, so those places go on for a good part of their loop before they turn to another. */
const EVEN = { fade: .8, stay: [.8, 2.4] }, wanders = (ch, how, [a, z]) => how?.wander && (ch !== 'outside' ? WANDERS[ch] : ['rain', 'brook', 'still', 'reel', 'shower', 'indoors', 'pane'].includes(how.place ?? 'rain') ? EVEN : { fade: Math.min(2.5, (z - a) / SR / 6), stay: [.3, .7].map(u => u * (z - a) / SR) });
/** n samples of such a sound, from `from` samples after its start. path: its pieces so far, [begins, where in the loop, direction, ends], always the same ones for the same seed. */
function wandered({ l, r, loop: [A, Z] }, { fade, stay: [lo, hi], turns }, path, from, n) {
  const W = Math.round(fade * SR), stay = d => Math.round(Math.min(Z - A - W - 1, (lo + (hi - lo) * d()) * SR)), out = [new Float32Array(n), new Float32Array(n)]; if (!path.length) path.push([0, 0, 1, A + stay(path.dice)]);
  while (path.at(-1)[3] < from + n) { const d = path.dice, [t0, s, way, t1] = path.at(-1), was = s + way * (t1 - t0), long = stay(d), go = turns && d() < .5 ? -1 : 1, spots = [d(), d(), d()].map(u => Math.round(u * (Z - A - long - W)) + A + (go < 0 ? long + W - 1 : 0)); path.push([t1, spots.reduce((a, b) => Math.abs(b - was) > Math.abs(a - was) ? b : a), go, t1 + long]); }
  path.forEach(([t0, s, way, t1], j) => { const a = Math.max(0, t0 - from), z = Math.min(n, t1 + W - from), step = Math.PI / 2 / W; for (let i = a; i < z; i++) { const t = from + i, p = s + way * (t - t0), g = (j && t < t0 + W ? Math.sin((t - t0) * step) : 1) * (t > t1 ? Math.cos((t - t1) * step) : 1); out[0][i] += l[p] * g; out[1][i] += r[p] * g; } }); return out;
}

/** A pad with a life of its own (`how: { life: { ... } }`, both ends of it come from index.js): how far each note is on the way from the dark end to the bright one follows slow waves that go through the whole song and never meet again, and every note is a
 *  voice of its own: a little ahead or behind, a few cents and a small step aside. All of it follows from the time in the song, so nothing is remembered and a jump finds the same. life: { deep: how far it goes, slow: seconds of the slowest wave, open: seconds in which a note
 *  opens, loose: cents, wide: 0 to 1, lean: more than 0 for the bright end, seed }. Strength moves all of it towards the bright end */
function between({ l, r, loop, other: [l2, r2] }, { deep = .3, slow = 17, open = 1.2, loose = 2.5, wide = .3, lean = 0, seed = 0 }, e, from, n) {
  const d = rng(73000 + seed * 97 + e.key * 31 + Math.round(e.at / 64) % 100003), own = (d() - .5) * 1.8, rate = 2 ** ((d() * 2 - 1) * loose / 1200), side = (d() * 2 - 1) * wide * .5, gl = Math.sqrt(1 - side), gr = Math.sqrt(1 + side), base = clamp(.52 + lean + (e.n.vel - 52) * .013, .12, .88), q = seed * 1.7, out = [new Float32Array(n), new Float32Array(n)];
  const at = i => { const T = (e.at + i) / SR; return clamp(base - .32 * Math.exp(-i / SR / Math.min(open, e.hold * .35)) + deep * (.6 * Math.sin(TAU * T / slow + q + own) + .4 * Math.sin(TAU * T / slow * 2.618 + 2 * q + own * 1.5)), 0, 1); }; let p = from * rate; if (loop && p >= loop[1]) p = loop[0] + (p - loop[0]) % (loop[1] - loop[0]);
  for (let a = 0, m = at(from); a < n;) { const z = Math.min(n, a + 64 - (from + a) % 64), to = at(from + z), by = (to - m) / (z - a); for (let i = a; i < z; i++) { if (loop && p >= loop[1]) p -= loop[1] - loop[0]; const k = p | 0, u = p - k, j = loop && k + 1 >= loop[1] ? loop[0] : k + 1; if (j < l.length) { out[0][i] = ((l[k] + (l[j] - l[k]) * u) * (1 - m) + (l2[k] + (l2[j] - l2[k]) * u) * m) * gl; out[1][i] = ((r[k] + (r[j] - r[k]) * u) * (1 - m) + (r2[k] + (r2[j] - r2[k]) * u) * m) * gr; } m += by; p += rate; } a = z; m = to; } return out;
}

/** What the turning discs of a vibraphone do to n samples from sample t of the song on, for two ears. */
const swayed = ([w, depth, ...ears], t, n) => ears.map(p => { const o = new Float32Array(Math.max(0, n)), c1 = Math.cos(w), s1 = Math.sin(w); let c = Math.cos(w * t + p), s = Math.sin(w * t + p); for (let i = 0; i < o.length; i++) { o[i] = depth * s; const u = c * c1 - s * s1; s = s * c1 + c * s1; c = u; } return o; });

/** One of the voices in the throat of somebody else. singer: { size: against the voice as it is, seed: how the pitch wanders, style: a way to sing, see styles.js, own: how much of a person of their own they are, 0 to 1, typical: true for the way most people sing, or other numbers than TYPICAL has, says: true for consonants that arrive (SAYS), or consonants of their own, see pieces() in plan.js, quiet: times the loudness of every breath, in and out, most: the smallest throat they may have, inflect: how much they lean on words, see inflect.js, edges, shape, swell, flip, feel: what teachers tell them, see taught.js, sink: how a phrase ends, as habits.sink in plan.js, clean: true against the faults in voice-faults.md, see CLEAN, body: 'woman', 'between' or 'man', a throat, folds and vowels that belong together, see BODIES in styles.js, frame: another entry there for the throat of the same body, as: { size, light, husky, ... } of the voice itself, over everything else }. */
export const ofSinger = (v, singer) => { if (!v || !singer) return v; const told = TAUGHT.some(k => singer[k]) && { ...Object.fromEntries(TAUGHT.filter(k => singer[k]).map(k => [k, singer[k]])), who: singer.seed ?? v.seed ?? 3 }, a = singer.typical ? typical(v, singer.typical === true ? undefined : singer.typical) : v, b = singer.says || singer.most || singer.inflect || told ? { ...a, ...(singer.most && { most: singer.most }), ...((singer.inflect || told) && { habits: { ...a.habits, ...(singer.inflect && { inflect: singer.inflect }), ...(told && { taught: told }) } }), ...(singer.says && { tune: { ...(a.tune ?? TUNE), ...(singer.says === true ? SAYS : singer.says) } }) } : a, own = { ...b, size: b.size * (singer.size ?? 1), seed: singer.seed ?? v.seed }; const o = singer.style ? wear(own, singer.style, singer.seed, singer.own) : own, worn = singer.body ? embodied(o, singer.frame ?? singer.body) : o, e = singer.sink ? { ...worn, habits: { ...worn.habits, sink: singer.sink } } : worn, w = singer.quiet !== undefined ? { ...e, gasp: (e.gasp ?? 0) * singer.quiet, habits: { ...e.habits, sighing: singer.quiet } } : e; const z = singer.clean ? cleaned(w, singer.clean === true ? undefined : singer.clean) : w; return singer.as ? { ...z, ...singer.as } : z; };
/** The words of one singer in the pieces that are computed on their own: a singer takes a breath wherever the words leave room. spb: seconds per beat, up: semitones, most: after so many seconds a short rest will do, because whoever skips into a line waits for all of it. Returns [{ no, t0, end, notes }], no: for the dice of this line, the same whether or not lines before it were cut, in seconds, notes from t0 on as sing() wants them. The page has it as well (tools/build.mjs), so it must not need anything of this file. */
export function breaths(w, spb, up, most = Infinity) {
  const out = []; let no = -1, more = 0; for (let i = 0, j = 1; i < w.length; i = j++) { while (j < w.length && ((w[j].t - w[j - 1].t - w[j - 1].d) * spb < ((w[j].t - w[i].t) * spb > most ? .07 : .3) || (w[j].t - w[i].t) * spb < 3)) j++;
    const part = w.slice(i, j), rest = i ? (w[i].t - w[i - 1].t - w[i - 1].d) * spb : 9, t0 = Math.max(0, part[0].t * spb - .6), last = part.at(-1); if (rest < .3) more++; else { no++; more = 0; }
    out.push({ no: no * 7 + more * 3001, t0, end: (last.t + last.d) * spb + 1, ...(part[part.length >> 1].lift && { lift: part[part.length >> 1].lift }), notes: part.map((n, q) => ({ ...(!q && { rest }), ...(n.held && { held: true }), ...(n.quiet && { quiet: true }), ...(n.inner && { inner: true }), ...(n.heavy !== undefined && { heavy: n.heavy }), ...(n.beat !== undefined && { beat: n.beat }), ...(n.arc !== undefined && { arc: n.arc }), ph: n.ph, vel: n.vel, t: n.t * spb - t0, d: n.d * spb, key: n.key + up })) });
    // `loose`, seconds: this one comes that much beside its note, and what is before it gives way
    const L = out.at(-1).notes; part.forEach((n, q) => { if (!n.loose || !q) return; const a = L[q - 1], b = L[q]; if (a.t + a.d > b.t - .02 || a.t + a.d > b.t + n.loose) a.d = b.t + n.loose - a.t; b.t += n.loose; b.d -= n.loose; });
  } return out;
}
export class Stream {
  /** from: seconds into the song. The same song and position always give the same samples. jump: somebody waits for it: of what is sung before `from` nothing is computed, neither for the room nor the first words of a line that goes on, and the first line has no extra takes. */
  constructor(song, { from = 0, jump = false } = {}) {
    const spb = 60 / song.bpm, v = song.words && forSong(ofSinger(VOICES[song.voice], song.singer), song.words), shift = v?.shift || 0, turn = {}, twins = {}; this.length = Math.round((song.secs ?? song.beats * spb + TAIL) * SR); this.pos = Math.min(this.length, Math.round(from * SR)); this.song = song;
    const band = song.band || 1, own = Object.fromEntries(Object.entries(song.how || {}).map(([ch, h]) => [ch, '~' + JSON.stringify(h)])); this.long = new Map(); if (!ids.has(song)) ids.set(song, song.id ?? ++songs); this.tag = ids.get(song);
    this.events = song.notes.map((n, i) => {
      const key = n.key + (isKit(n.ch) ? 0 : shift), at = Math.round(n.t * spb * SR) - Math.round((n.play?.lead ?? 0) * SR), hold = n.d * spb, hit = n.ch + n.key, take = n.line ? 0 : turn[hit] = ((turn[hit] ?? -1) + 1) % (isKit(n.ch) ? n.key > 48 ? 2 : 4 : BANK[n.ch].takes || 1), vel = LIVELY.includes(n.ch) && song.how?.[n.ch]?.life ? 65 : layerOf(n.ch, n.vel), id = n.line ? 'line' + i : `${n.ch}.${key}.${vel}.${take}${own[n.ch] ?? ''}${n.play ? '@' + JSON.stringify(n.play) : ''}`;
      let seed; if (n.line) { const same = `${n.ch}.${Math.round(n.t * 8)}`; twins[same] = (twins[same] ?? -1) + 1; seed = n.seed ?? Math.round(n.t * 8) + twins[same] * 5003; }   // two flutes that start together are still two people
      return { at, hold, id, n, key, take, vel, seed, gain: (n.vel / 127) ** 2 * band * 10 ** ((song.mix?.[n.ch] || 0) / 20) };
    });
    const struck = {}; for (const e of [...this.events].reverse()) if (e.n.ch === 'grand') { const next = struck[e.key]; if (next < e.at + e.hold * SR) e.hold = Math.max(.02, (next - e.at) / SR); struck[e.key] = e.at; }   // a piano string struck again stops sounding its old note
    if (song.foot || song.how?.vibes?.motor || song.notes.some(n => n.open !== undefined || n.stop !== undefined)) this.events.push(...remember(song, this.events.filter(e => !e.n.line), spb, (e, held) => this.tone(e, held)));
    if (v) for (const [w, g, seed = v.seed ?? 3, tag = '', seat, desk] of [[song.words, 1], [song.harmony, .45, 11], ...(song.double || []).map((d, i) => [(d.words ?? (d.of === 'harmony' ? song.harmony : song.words)).filter(n => n.t >= d.from && n.t < d.to), 10 ** ((d.gain ?? -9) / 20), d.seed ?? 40 + i, '+' + i, d.seat ?? 0, d.desk])].slice(song.lead === false ? 1 : 0)) if (w) breaths(w, spb, v.up + shift, v.mouths ? 9 : undefined).forEach(({ t0, end, notes, lift, no }, k) => { if (jump && tag && t0 < from + 1.5) return;
      if (jump && t0 < from) { const q = notes.findIndex(n => t0 + n.t + n.d > from - .3); if (q < 0) return; const by = Math.max(0, notes[q].t - .6); t0 += by; notes = notes.slice(q).map((n, j) => ({ ...n, t: n.t - by, ...(!j && q && { rest: .3 }) })); }
      this.events.push({ at: Math.round(t0 * SR), id: `voice${g}${tag}.${k}`, seat, ...(desk && { desk }), hold: 1e9, gain: g * (song.vox ?? .85) * 10 ** ((lift ?? 0) / 20), end, sung: () => sing(notes, { ...v, seed: seed + no, ...(tag && { gasp: 0, size: v.size * (seed % 2 ? 1.014 : .988), habits: { ...v.habits, sloppy: .011 } }) }).x }); });
    this.desk = song.fx && new Desk(song, spb);
    // start a little early so that the room, and the echo, are already ringing at `from`
    this.clock = Math.max(0, Math.floor(this.pos / B) * B - Math.ceil((1.1 + (this.desk?.memory || 0)) * SR / B) * B); this.events.sort((a, b) => a.at - b.at); this.next = 0; this.live = []; this.choked = {}; this.room = new Room(); this.kept = [];
    for (const e of this.events) { if (e.n && !e.n.line) this.long.set(e.id, Math.max(this.long.get(e.id) || 0, e.hold)); }
    const V = this.vol = LOUD * (song.trim ?? 1); this.send = REVERB * (song.wet || 1) * V;
  }
  /** The sample after which an event is surely silent. Kit pieces and phrases are given their longest. */
  ends(e) { return e.sung ? e.end * SR : e.at + (e.n.line ? e.hold + 1 : isKit(e.n.ch) ? 4 : e.hold + (BANK[e.n.ch].tail ?? (e.n.ch === 'harp' || e.n.ch === 'glock' ? 2.4 : .8))) * SR; }
  /** One note, the same for every song that sets the instrument the same way. */
  tone(e, held) { return shelved(e.id, held, () => trimmed(render(e.n.ch, e.key, e.vel, e.take, Math.ceil(held), e.how ?? (e.n.play ? { ...this.song.how?.[e.n.ch], ...e.n.play } : this.song.how?.[e.n.ch])), held)); }
  make(e) {
    const spb = 60 / this.song.bpm, { n } = e, own = e.sung || n.line;
    const held = own ? 0 : Math.ceil(this.long.get(e.id) * 4) / 4;
    if (!own) return e.sound ? shelved(e.id, held, () => e.sound(held)) : this.tone(e, held); return shelved(`${this.tag}/${e.id}`, held, () => {
      if (e.sung) { const l = e.sung(); return { l, r: l, oneShot: true }; } return phrase(n.ch, n.line.map(([t, d, k, vel, m]) => ({ t: t * spb, d: d * spb, key: k + e.key - n.key, vel, ...(m && { m }) })), e.seed, this.song.how?.[n.ch]);
    });
  }
  begin(e) {
    const o = this.make(e), ch = e.n?.ch, kit = ch && isKit(ch), mono = !!e.n?.line || e.seat !== undefined, [ll, rl, lr, rr] = spread(e.seat ?? e.n?.seat ?? (ch && BANK[ch].seat || 0), mono), s = e.sung ? .8 : kit ? ch === 'drums' ? .45 : .3 : 1, off = e.stop?.[0] ?? (o.oneShot ? Infinity : e.at + e.hold * SR), rel = e.stop?.[1] ?? (o.release || .1);
    const v = { e, o, ll: ll * e.gain, rl: rl * e.gain, lr: lr * e.gain, rr: rr * e.gain, send: s, off: Math.round(off), k: Math.exp(-6.9 / rel / SR), end: off + rel * 1.4 * SR, fade: 1, sw: e.n?.swell };
    if (o.loop && ch && (v.ways = wanders(ch, { ...this.song.how?.[ch], ...e.n.play }, o.loop))) { v.roam = []; v.roam.dice = rng(71000 + e.at % 1e6 + e.key * 7919); }
    if (o.choke) { const c = this.choked[o.choke]; if (c && c.off > e.at && !c.e.loose) { c.off = e.at; c.k = Math.exp(-6.9 / .05 / SR); c.end = e.at + .07 * SR; } this.choked[o.choke] = v; } this.live.push(v);
  }
  block() {
    const l = new Float32Array(B), r = new Float32Array(B), sl = new Float32Array(B), sr = new Float32Array(B), t0 = this.clock, t1 = t0 + B;
    while (this.next < this.events.length && this.events[this.next].at < t1) { const e = this.events[this.next++]; if (this.ends(e) > t0) this.begin(e); }
    const straight = [l, r, sl, sr];
    this.live = this.live.filter(v => {
      const g0 = this.desk && ((v.e.n?.desk && this.desk.group(v.e.n.desk, B)) || (v.e.desk && this.desk.group(v.e.desk, B)) || this.desk.group(v.e.sung ? 'voice' : v.e.n.ch, B)); if (g0) g0.room = v.send; const [l, r, sl, sr] = g0 ? [g0.l, g0.r, g0.sl, g0.sr] : straight;
      const { o, e } = v, loop = o.loop, L = o.l, R = o.r, len = L.length, a = Math.max(0, e.at - t0), z = Math.min(B, v.end - t0); let p = t0 + a - e.at; if (loop && p >= loop[1]) p = loop[0] + (p - loop[0]) % (loop[1] - loop[0]);
      let f = t0 + a > v.off ? v.fade === 1 ? Math.exp(Math.log(v.k) * (t0 + a - v.off)) : v.fade : 1; const { ll, rl, lr, rr, send, k } = v, sw = v.sw, hold = e.hold * SR, sway = e.sway && swayed(e.sway, t0 + a, Math.ceil(z - a)), arm = e.n?.arm, from = t0 + a - e.at, m = arm && Math.max(0, Math.min(z - a, loop ? B : len - from)), read = arm || v.roam || o.other, len2 = Math.max(0, Math.ceil(z - a)), [wl, wr] = v.roam ? wandered(o, v.ways, v.roam, from, len2) : o.other ? between(o, this.song.how[e.n.ch].life, e, from, len2) : [], bl = arm ? bent(L, loop, arm, 60 / this.song.bpm, from, Math.ceil(m)) : wl, br = arm ? R === L ? bl : bent(R, loop, arm, 60 / this.song.bpm, from, Math.ceil(m)) : wr, more = o.live && o.live.at(from, len2); let g = 1;
      for (let i = a; i < z; i++) { if (p >= len) { if (!loop) return false; } if (loop && p >= loop[1]) p = loop[0]; const t = t0 + i; if (t > v.off) f *= k; if (sw && !(i & 31)) { const u = Math.min(1, (t - e.at) / hold), x = 10 ** (sw[0] / 20), y = 10 ** (sw[1] / 20); g = x + (y - x) * u; } let x = (read ? bl[i - a] : L[p]) * f * g, y = (read ? br[i - a] : R[p]) * f * g; if (more) { x += more[0][i - a] * f * g; y += more[1][i - a] * f * g; } if (sway) { x *= sway[0][i - a]; y *= sway[1][i - a]; } const u = x * ll + y * rl, w = x * lr + y * rr; l[i] += u; r[i] += w; sl[i] += u * send; sr[i] += w * send; p++; }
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
