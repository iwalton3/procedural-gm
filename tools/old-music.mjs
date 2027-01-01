// Old music from MIDI files: a reader, and the means to perform what it reads. Used by songs/borrowed-piano and songs/borrowed-orchestra.
// node tools/old-music.mjs <file.mid> [from-to] [tracks]   lists the tracks, or prints the notes between two quarter-note beats.
// A score file is flat and strict. Each song says, in bars, how loud, how fast and where the phrases are; the functions here turn that into touch, time and pedal.
import fs from 'node:fs'; import { rng, clamp } from '../src/dsp.js';
/** A MIDI file as { tracks: [{ name, notes: [{ t, d, key, vel, ch }] }], tempos, meters, pedals, end }, times in quarter notes. Files are untrusted: every read is bounds-checked. */
export function readMidi(path) {
  const b = fs.readFileSync(path), need = (p, n) => { if (p + n > b.length) throw Error('truncated MIDI file ' + path); }, u32 = p => (need(p, 4), b.readUInt32BE(p)), u16 = p => (need(p, 2), b.readUInt16BE(p));
  if (b.toString('latin1', 0, 4) !== 'MThd') throw Error('not a MIDI file: ' + path); const div = u16(12); if (div & 0x8000 || !div) throw Error('no beats in ' + path);
  const out = { tracks: [], tempos: [], meters: [], pedals: [], end: 0 }; let p = 8 + u32(4);
  while (p + 8 <= b.length) {
    const id = b.toString('latin1', p, p + 4), end = Math.min(b.length, p + 8 + u32(p + 4)); p += 8; if (id !== 'MTrk') { p = end; continue; }
    const T = { name: '', notes: [], text: [] }, open = new Map(); let tick = 0, status = 0; const byte = () => { if (p >= end) throw Error('truncated track in ' + path); return b[p++]; }, vlq = () => { let v = 0; for (let i = 0; i < 4; i++) { const c = byte(); v = v << 7 | c & 127; if (!(c & 128)) break; } return v; };
    while (p < end) {
      tick += vlq(); const t = tick / div; if (b[p] & 128) status = byte(); const kind = status & 0xf0, ch = status & 15;
      if (status === 0xff) { const type = byte(), n = vlq(), a = p; p = Math.min(end, p + n); if (type === 3 && !T.name) T.name = b.toString('utf8', a, p); else if (type === 0x51 && n === 3) out.tempos.push([t, 6e7 / b.readUIntBE(a, 3)]); else if (type === 0x58 && n >= 2) out.meters.push([t, b[a], 2 ** b[a + 1]]); else if (type === 1 || type === 5) T.text.push([t, b.toString('utf8', a, p)]); else if (type === 0x2f) break; continue; }
      if (status === 0xf0 || status === 0xf7) { p += vlq(); continue; }
      const x = byte(), y = kind === 0xc0 || kind === 0xd0 ? 0 : byte(), id = ch * 128 + x;
      if (kind === 0x90 && y) { const n = { t, d: 0, key: x, vel: y, ch }; if (!open.has(id)) open.set(id, []); open.get(id).push(n); T.notes.push(n); } else if (kind === 0x80 || kind === 0x90) { const n = open.get(id)?.shift(); if (n) n.d = t - n.t; } else if (kind === 0xb0 && x === 64) out.pedals.push([t, y >= 64]); else if (kind === 0xc0) T.program = x;
    }
    p = end; T.notes = T.notes.filter(n => n.d > 0); out.end = Math.max(out.end, ...T.notes.map(n => n.t + n.d)); out.tracks.push(T);
  }
  return out;
}
// ---- time and loudness, written as text: '1 p 5 < 8 f 9 p' is soft from bar 1, growing from bar 5 to loud at bar 8, soft again from bar 9. '1 60 30 ~ 32 40 32 60' is a tempo that slackens.
const MARK = { ppp: 32, pp: 42, p: 54, mp: 64, mf: 76, f: 92, ff: 108, fff: 120 };
/** text -> function of the bar number (12.5 is halfway through bar 12) */
export function curve(text) {
  const w = text.trim().split(/\s+/), P = []; let now = 0, ramp = false; if (w.length % 2) throw Error('bar and value do not pair up: ' + text);
  for (let i = 0; i < w.length; i += 2) { const b = +w[i], s = w[i + 1]; if (!isFinite(b) || P.length && b < P.at(-1)[0]) throw Error(`bar ${w[i]} in: ${text}`); if ('<>~'.includes(s)) { P.push([b, now]); ramp = true; continue; } const v = MARK[s] ?? +s; if (!isFinite(v)) throw Error('no such mark: ' + s); if (!ramp && P.length) P.push([b, now]); P.push([b, v]); now = v; ramp = false; }
  return b => { let i = 0; while (i < P.length && P[i][0] <= b + 1e-6) i++; if (!i) return P[0][1]; if (i === P.length) return P.at(-1)[1]; const [a, x] = P[i - 1], [c, y] = P[i]; return x + (y - x) * (b - a) / (c - a); };
}
/** '1 5 9-33/8' -> [1, 5, 9, 17, 25, 33] */
export const bars = text => typeof text !== 'string' ? text : text.trim().split(/\s+/).flatMap(w => { const m = w.match(/^([\d.]+)-([\d.]+)\/([\d.]+)$/); if (!m) return [+w]; const out = []; for (let b = +m[1]; b <= +m[2] + 1e-6; b += +m[3]) out.push(b); return out; });
/** The same marks `by` bars later, for a repeat. more: added to every value, so that the second time is louder or softer. */
export const later = (text, by, more = 0) => ' ' + text.trim().split(/\s+/).map((w, i) => i % 2 ? isNaN(w) ? more && MARK[w] ? MARK[w] + more : w : +w + more : +(+w + by).toFixed(4)).join(' ') + ' ';
/** Where bars begin, in quarter notes. meters: [[bar, quarters per bar], ...] when it changes. */
export function ruler({ bar = 4, pickup = 0, meters } = {}) {
  const M = (meters || [[1, bar]]).map(m => [...m]), S = []; let at = pickup; M.forEach(([b, len], i) => { if (i) at += (b - M[i - 1][0]) * M[i - 1][1]; S.push([b, at, len]); });
  return { beat: b => { let s = S[0]; for (const x of S) if (b >= x[0] - 1e-9) s = x; return s[1] + (b - s[0]) * s[2]; }, bar: t => { let s = S[0]; for (const x of S) if (t >= x[1] - 1e-6) s = x; return s[0] + (t - s[1]) / s[2]; } };
}
/** Pieces of the file in playing order: [[from beat, to beat], ...]. Notes reaching past a cut end there. */
export function arrange(notes, form) { if (!form) return notes.map(n => ({ ...n })); let at = 0; const out = []; form.forEach(([a, b], pass) => { for (const n of notes) if (n.t >= a - 1e-6 && n.t < b - 1e-6) out.push({ ...n, t: n.t - a + at, d: Math.min(n.d, b - n.t), pass }); at += b - a; }); return out.sort((x, y) => x.t - y.t || x.key - y.key); }
/** Beats to seconds. tempo: a curve; phrases breathe by `rubato`: slow to start, forward in the middle, broad at the end. holds: { bar: seconds } keeps a chord down (fermata);
 *  breaths: { bar: seconds } lets go first. */
function clock({ R, end, tempo, phrases = [], rubato = 0, holds = {}, breaths = {} }) {
  const T = curve(tempo), P = phrases.map(R.beat), H = Object.entries(holds).map(([b, s]) => [R.beat(+b), s]), B = Object.entries(breaths).map(([b, s]) => [R.beat(+b), s]), map = [0], Q = 48; let k = 0;
  for (let i = 0; i < (end + 24) * Q; i++) { const t = (i + .5) / Q; while (k < P.length && P[k] <= t) k++; let f = 1; if (k && rubato) { const a = P[k - 1], z = P[k] ?? end, x = clamp((t - a) / (z - a), 0, 1), late = clamp((x - .78) / .22, 0, 1); f = 1 + rubato * (1.25 * Math.sin(Math.PI * Math.min(1, x * 1.08)) - .8 - 1.5 * late * late); } map.push(map.at(-1) + 60 / Q / (T(R.bar(t)) * f)); }
  const add = (L, t, eps) => L.reduce((s, [b, x]) => s + (t > b + eps ? x : 0), 0);
  return (t, ending) => { const x = clamp(t, 0, end + 23) * Q, i = Math.min(map.length - 2, x | 0); return map[i] + (map[i + 1] - map[i]) * (x - i) + add(H, t, -1e-3) + add(B, t, ending ? 1e-3 : -1e-3); };
}
const phraseAt = (P, t) => { let i = 0; while (i < P.length && P[i] <= t + 1e-6) i++; return i - 1; };
/** Replace the note at (beat, key) with a trill. rate: notes per quarter. tail: keys that lead out, played at the same speed. */
export function trill(notes, beat, key, { up = 2, rate = 8, d, tail = [], top = false, turn } = {}) {
  const i = notes.findIndex(n => Math.abs(n.t - beat) < .02 && n.key === key); if (i < 0) throw Error(`no note ${key} at beat ${beat} to trill`); const [n] = notes.splice(i, 1), len = d ?? n.d, list = turn ? turn.map(x => key + x) : []; if (!turn) { let m = Math.max(3, Math.round(len * rate) - tail.length); if ((m % 2 === 0) !== top) m--; for (let j = 0; j < m; j++) list.push(key + ((j % 2 === 0) === top ? up : 0)); list.push(...tail); }
  const step = turn ? 1 / rate : len / list.length; list.forEach((k, j) => notes.push({ ...n, t: beat + j * step, d: j === list.length - 1 ? Math.max(step, n.d - j * step) : step, key: k, shake: j ? 1 : 0 })); notes.sort((a, b) => a.t - b.t || a.key - b.key);
}
/** Same for a slide of small notes ahead of a beat: take them out of the previous note's time. */
export const ahead = (notes, beat, list, hand = 0, step = .09) => { list.forEach((k, j) => notes.push({ t: beat - (list.length - j) * step, d: step, key: k, vel: 90, hand, shake: 1, ch: 0 })); notes.sort((a, b) => a.t - b.t || a.key - b.key); };

/** What has been performed so far, for proofreading from the command line. */
export const played = [];

// ---- a pianist
/** P: { midi, right, left: track numbers, fix(notes, R) corrects the file, form puts its beats in playing order, bar, pickup, meters, bpm, seed, tempo, phrases, rubato, holds, breaths, level, arc,
 *  part(n) -> name in parts: { up: dB, lead: seconds early, ring: 'pedal' | 'legato' | 'key' }, pedal(bar, notes) -> beats in the bar where it changes (none: it stays down), or null for no pedal, or 'file' to follow the marks in it,
 *  touch(n) -> share of the written length, or nothing, beat(n) and accent(n) -> strength added, lead: seconds of silence first, hang: seconds the last chord is held longer, ring(n) -> another way to let go for this note, rolls: bars whose chord is spread, spread: seconds between its notes }
 *  A note knows its hand (0 right, 1 left), top and low (nothing in that hand sounds above or below it), mates (struck with it), bar, pos (quarters into the bar), and secs. */
export function pianist(P) {
  const M = readMidi(P.midi), r = rng(P.seed || 1), wob = a => (r() + r() - 1) * a, R = ruler(P); let N = [[P.right, 0], [P.left, 1]].flatMap(([list, hand]) => [list].flat().flatMap((i, voice) => M.tracks[i].notes.map(n => ({ ...n, hand, voice })))); N.sort((a, b) => a.t - b.t || a.key - b.key); P.fix?.(N, R); N = arrange(N, P.form);
  N = N.filter((n, i) => !N.some((m, j) => j < i && m.key === n.key && Math.abs(m.t - n.t) < .01 && ((m.d = Math.max(m.d, n.d)), true)));   // two voices on one key are one string
  const end = Math.max(...N.map(n => n.t + n.d)), phrases = bars(P.phrases || [1]), PB = phrases.map(R.beat), w = clock({ R, end, tempo: P.tempo, phrases, rubato: P.rubato ?? .05, holds: P.holds, breaths: P.breaths }), level = curve(P.level), rolls = bars(P.rolls || []).map(R.beat);
  for (const hand of [0, 1]) { const H = N.filter(n => n.hand === hand); H.forEach((n, i) => { n.top = n.low = true; n.mates = 0; for (let j = i - 1; j >= 0 && H[j].t > n.t - 8; j--) { const m = H[j]; if (m.t + m.d > n.t + .02) { if (m.key > n.key) n.top = false; if (m.key < n.key) n.low = false; } if (m.t > n.t - .01) n.mates++; } for (let j = i + 1; j < H.length && H[j].t < n.t + .01; j++) { n.mates++; if (H[j].key > n.key) n.top = false; if (H[j].key < n.key) n.low = false; } }); }
  for (const n of N) { n.bar = Math.floor(R.bar(n.t) + 1e-4); n.pos = n.t - R.beat(n.bar); n.secs = w(n.t + n.d, true) - w(n.t); n.part = P.part(n); if (!P.parts[n.part]) throw Error('no part ' + n.part); }
  const line = {}; for (const n of N) (line[n.part] ??= []).push(n); for (const L of Object.values(line)) { L.forEach((n, i) => { let j = i + 1; while (j < L.length && L[j].t < n.t + .01) j++; n.next = L[j]; if (n.next) n.next.prev ??= n; }); }
  const change = P.pedal === 'file' ? M.pedals.map(([t, on]) => [t, on]) : []; if (P.pedal !== 'file') for (let b = Math.floor(R.bar(0)); R.beat(b) < end + 1; b++) for (const q of P.pedal(b, N) || [null]) change.push(q === null ? [R.beat(b), false] : [R.beat(b) + q, true]);
  /** Until when the pedal keeps a note that the finger lets go at beat e. */
  const kept = e => { let i = 0; while (i < change.length && change[i][0] <= e - .02) i++; return i && change[i - 1][1] ? change[i]?.[0] ?? end : i < change.length && Math.abs(change[i][0] - e) < .03 ? e : 0; };
  const out = [], bpm = P.bpm;
  for (const n of N) {
    const part = P.parts[n.part], q = phraseAt(PB, n.t), a = PB[q] ?? 0, z = PB[q + 1] ?? end, x = clamp((n.t - a) / (z - a), 0, 1), arc = (P.arc ?? 7) * (Math.sin(Math.PI * x ** .85) - .55), L = line[n.part]; let s = w(n.t), rel;
    // a long note has to outlive the ones under it; the one after a long note joins what is left of it
    const sing = part.sing ? 2.6 * clamp(Math.log2(n.secs / .3), -.7, 2) - (n.prev && n.prev.secs > 1.2 && n.t > a + .01 ? 3 : 0) : 0, high = part.sing && n.prev && n.next ? clamp((n.key - (n.prev.key + n.next.key) / 2) * .8, -3, 5) : 0;
    const base = level(R.bar(n.t)), v = (base + (arc + (P.beat ? P.beat(n) : n.pos < .02 ? 3 : 0) + (P.accent?.(n) || 0) + sing + high - (n.shake ? 7 : 0)) * (.6 + base / 180)) * 10 ** (part.up / 40) + wob(2.6);
    const t = P.touch?.(n), written = n.t + n.d * (t ?? 1), ring = P.ring?.(n) || (t < 1 ? 'key' : part.ring || 'pedal'), nx = n.next;
    if (ring === 'key') rel = w(written, true); else { const k = ring === 'pedal' ? kept(written) : 0; rel = Math.max(w(written, true), k ? w(k, true) + .05 : 0); if (nx && (ring === 'legato' || part.sing && Math.abs(nx.key - n.key) < 3)) rel = Math.min(Math.max(rel, written > nx.t - .05 ? w(nx.t) + .05 : 0), Math.max(w(nx.t) + .09, w(written, true))); }
    if (n.t + n.d > end - .05) rel += P.hang ?? 1.5; s += wob(P.loose ?? .007) - (part.lead || 0); const chord = rolls.some(b => Math.abs(b - n.t) < .02) ? N.filter(m => Math.abs(m.t - n.t) < .01) : n.mates ? N.filter(m => m.hand === n.hand && Math.abs(m.t - n.t) < .01) : 0;
    if (chord) { const rolled = chord.some(m => m.hand !== n.hand) || rolls.some(b => Math.abs(b - n.t) < .02), span = Math.max(...chord.map(m => m.key)) - Math.min(...chord.map(m => m.key)), i = chord.filter(m => m.key < n.key).length; s += rolled ? (i - chord.length + 1) * (P.spread ?? .06) + .03 : span > 16 ? (i - chord.length + 1) * .045 : i * .003; }
    s = Math.max(0, s); out.push({ s, e: Math.max(s + .07, Math.min(rel, s + 12)), key: n.key, vel: Math.round(clamp(v, 20, 124)) });
  }
  out.sort((x, y) => x.s - y.s); const again = {}; for (const n of [...out].reverse()) { if (again[n.key] !== undefined) n.e = Math.min(n.e, Math.max(n.s + .05, again[n.key] - .005)); again[n.key] = n.s; }
  const t0 = P.lead ?? .3, k = bpm / 60, f = x => +(x * k).toFixed(3); const done = { notes: out.map(n => ({ ch: 'grand', t: f(n.s + t0), d: Math.max(.03, f(n.e - n.s)), key: n.key, vel: n.vel })), beats: Math.ceil((Math.max(...out.map(n => n.e)) + t0 + (P.after ?? .8)) * k), raw: N }; played.push(done); return done;
}

// ---- an orchestra
/** LilyPond writes printed dynamics and hairpins into the strength of each note, squeezed into a range of its own for every instrument. This undoes it. */
const RANGE = { flute: [0, .7], oboe: [0, .7], clarinet: [0, .7], bassoon: [0, .6], horn: [.1, .7], trumpet: [.1, .8], timpani: [.2, .9], violin: [.2, 1], viola: [.1, .7], cello: [.2, .8], bass: [.2, .8] }, PRINTED = [[.1, 20], [.34, 30], [.42, 36], [.49, 44], [.55, 54], [.61, 64], [.68, 76], [.75, 90], [.8, 102], [.85, 110], [1, 116]];
const printed = (vel, [lo, hi]) => { const x = clamp((vel / 127 - lo) / (hi - lo), .1, 1); let i = 1; while (i < PRINTED.length - 1 && PRINTED[i][0] < x) i++; const [a, u] = PRINTED[i - 1], [b, v] = PRINTED[i]; return u + (v - u) * (x - a) / (b - a); };
/** Every note that `which` picks as repeated short ones, `each` beats long: the strokes through a stem, which no MIDI file plays. */
export const tremolo = (notes, which, each = .25) => { for (const n of notes.filter(which)) { notes.splice(notes.indexOf(n), 1); const c = Math.max(1, Math.round(n.d / each)); for (let i = 0; i < c; i++) notes.push({ ...n, t: n.t + i * n.d / c, d: n.d / c, stroke: true }); } notes.sort((a, b) => a.t - b.t || a.key - b.key); };
const PHRASED = new Set(['violin', 'viola', 'cello', 'bass', 'flute', 'oboe', 'clarinet', 'bassoon', 'trumpet', 'horn', 'trombone']);
/** A staff that holds several players, as one line each: the highest note goes to the first player who is free. */
export function players(notes, max = 2) {
  const free = [], out = []; for (let i = 0; i < notes.length;) { let j = i; while (j < notes.length && notes[j].t < notes[i].t + .01) j++; const chord = notes.slice(i, j).sort((a, b) => b.key - a.key); let p = 0; for (const n of chord) { while (p < max - 1 && (free[p] || 0) > n.t + .03) p++; if (p >= max || (free[p] || 0) > n.t + .03 && out[p]?.at(-1)?.t === n.t) break; const last = out[p]?.at(-1); if (last && last.t + last.d > n.t) last.d = n.t - last.t; (out[p] ??= []).push({ ...n }); free[p] = n.t + n.d; p++; } i = j; }
  return out.filter(Boolean).map(L => L.filter(n => n.d > .02));
}
/** P: { midi, form, fix(tracks, R), bar, pickup, meters, bpm, seed, tempo, phrases, rubato, holds, breaths, level, arc, parts }
 *  marked: true takes the loudness from the marks in the file, and `level` then only corrects it, in dB.
 *  A part: { track (one or several), ch, desks (1 is a soloist), seat, wide, db (louder or softer than the level, a number or a curve), up (semitones), only(n) -> keep this note, lines (players on the staff),
 *  touch(n) -> share of the written length, nothing for joined, accent(n) -> strength added, breaths: more bars where it breathes }. Notes know bar, pos, secs, next and prev. */
export function orchestra(P) {
  const M = readMidi(P.midi), r = rng(P.seed || 1), wob = a => (r() + r() - 1) * a, R = ruler(P), T = M.tracks.map(t => t.notes.sort((a, b) => a.t - b.t || a.key - b.key)); if (P.marked) for (const N of T) { const known = N.filter(n => n.vel !== 90); if (known.length) for (const n of N) if (n.vel === 90) n.vel = known.reduce((a, b) => Math.abs(b.t - n.t) + (b.t > n.t ? .5 : 0) < Math.abs(a.t - n.t) + (a.t > n.t ? .5 : 0) ? b : a).vel; }   // 90 means that LilyPond lost track of the marks
  P.fix?.(T, R); const tracks = T.map(N => arrange(N, P.form)), end = P.end ? R.beat(P.end) : Math.max(...tracks.flat().map(n => n.t + n.d));
  const phrases = bars(P.phrases || [1]), PB = phrases.map(R.beat), w = clock({ R, end, tempo: P.tempo, phrases, rubato: P.rubato ?? .02, holds: P.holds, breaths: P.breaths }), level = curve(P.level), out = [], raw = [], t0 = P.lead ?? .4, k = P.bpm / 60, f = x => +(x * k).toFixed(3);
  for (const [pi, part] of P.parts.entries()) {
    const db = typeof part.db === 'string' ? curve(part.db) : () => part.db || 0, name = part.name || part.ch, own = [...PB, ...bars(part.breaths || []).map(R.beat)].sort((a, b) => a - b), N = [part.track].flat().flatMap(i => tracks[i]).map(n => ({ ...n, key: n.key + (part.up || 0), bar: Math.floor(R.bar(n.t) + 1e-4) })); for (const n of N) { n.pos = n.t - R.beat(n.bar); n.secs = w(n.t + n.d, true) - w(n.t); }
    const mine = (part.only ? N.filter(part.only) : N).filter(n => n.t < end - .01).sort((a, b) => a.t - b.t || a.key - b.key), strength = n => { const base = P.marked ? printed(n.vel, part.range || RANGE[part.ch] || [0, 1]) * 10 ** (level(R.bar(n.t)) / 40) : level(R.bar(n.t)), q = phraseAt(PB, n.t), a = PB[q] ?? 0, z = PB[q + 1] ?? end, x = clamp((n.t + n.d / 2 - a) / (z - a), 0, 1); return (base + ((P.arc ?? 5) * (Math.sin(Math.PI * x) - .6) + (n.pos < .02 ? 2.5 : 0) + (part.accent?.(n) || 0)) * (.55 + base / 180)) * 10 ** (db(R.bar(n.t)) / 40); };
    for (const n of mine) raw.push({ ...n, part: name });
    if (!PHRASED.has(part.ch)) { for (const n of mine) { const v = strength(n), a = P.marked ? 1 : level(R.bar(n.t)), z = P.marked ? 1 : level(R.bar(n.t + n.d) - .01), s = Math.max(0, w(n.t) + t0 + wob(.012)), e = Math.max(s + .05, w(n.t + n.d * (part.touch?.(n) ?? 1), true) + t0); out.push({ ch: part.ch, t: f(s), d: f(e - s), key: n.key, vel: Math.round(clamp(v + wob(3), 18, 126)), ...(part.seat !== undefined && { seat: part.seat }), ...(part.ch === 'strings' && { swell: [-1.5, clamp(40 * Math.log10(z / a) - 1.5, -9, 6)].map(x => +x.toFixed(1)) }) }); } continue; }
    for (const [li, L] of players(mine, part.lines || 1).entries()) {
      L.forEach((n, i) => { n.next = L[i + 1]; n.prev = L[i - 1]; }); const mid = L.reduce((s, n) => s + n.key, 0) / L.length, desks = Math.max(1, Math.ceil((part.desks || 1) / (li ? 2 : 1))), each = desks > 1 ? 3.6 - 10 * Math.log10(desks) : 0;
      // rests and phrase marks divide a line first; whatever is still too long for one bow or breath is cut again below, by every player somewhere else
      const runs = []; for (const n of L) { const p = n.prev, mark = p && phraseAt(own, n.t) !== phraseAt(own, p.t); if (!p || mark || w(n.t) - w(p.t + p.d, true) > .45) runs.push([]); runs.at(-1).push(n); n.fresh = mark; }
      for (let d = 0; d < desks; d++) {
        const seat = +clamp((part.seat || 0) + (desks > 1 ? (d / (desks - 1) - .5) * (part.wide ?? .32) : li * .08), -1, 1).toFixed(2), late = .008 + r() * (desks > 1 ? .03 : .008), limit = desks > 1 ? 5 + r() * 3.5 : 11.5;
        const cut = q => { const a = w(q[0].t), z = w(q.at(-1).t + q.at(-1).d, true); if (z - a <= limit || q.length < 2) return [q]; let best = 1, top = -1e9; for (let i = 1; i < q.length; i++) { const at = w(q[i].t), gap = at - w(q[i - 1].t + q[i - 1].d, true), side = Math.min(at - a, z - at); const score = Math.min(3, q[i - 1].secs) + gap * 4 + Math.min(side, 4) * .9 + (q[i].pos < .02 ? .8 : 0) + r() * (desks > 1 ? 1.5 : 0); if (score > top) { top = score; best = i; } } return [...cut(q.slice(0, best)), ...cut(q.slice(best))]; };
        for (const run of runs) for (const q of cut(run)) {
          const s0 = w(q[0].t), notes = q.map((n, i) => { const nx = q[i + 1], share = part.touch?.(n), s = w(n.t) + (i ? wob(Math.min(.012, n.secs * .08)) : 0), stop = w(n.t + n.d, true), e = share === undefined ? nx ? Math.min(stop, w(nx.t)) : n.next && w(n.next.t) - stop < .1 ? stop - Math.min(.14, n.secs * .1) : stop - Math.min(.05, n.secs * .06) : s + (stop - s) * share; return [s, e, n.key, Math.round(clamp((strength(n) + (n.key - mid) * .3 + wob(3)) * 10 ** ((each - (d ? .4 : 0) - (li ? .6 : 0)) / 40), 20, 126)), share === undefined && nx && w(nx.t) - stop < .03]; });
          notes.forEach((n, i) => { if (n[4]) n[1] = notes[i + 1][0]; n[1] = Math.max(n[0] + .05, n[1]); });
          // one note too long for anybody: several bows, overlapping, never at the same moment as a neighbour's
          const parts = notes.length === 1 && notes[0][1] - notes[0][0] > 13 ? (() => { const [s, e, key, v] = notes[0], n = Math.ceil((e - s) / (desks > 1 ? 7 + d % 3 : 11)), at = Array.from({ length: n + 1 }, (_, i) => s + (e - s) * i / n + (i && i < n ? wob(1.2) : 0)); return at.slice(1).map((x, i) => [[at[i], x + (i < n - 1 ? .12 : 0), key, v]]); })() : [notes];
          for (const g of parts) { const a = g[0][0], line = g.map(([s, e, key, v]) => [f(s - a), Math.max(.045, f(e - s)), key, v]), last = line.at(-1); out.push({ ch: part.ch, t: f(Math.max(0, a + t0 + late + wob(.008))), d: +(last[0] + last[1]).toFixed(3), key: line[0][2], vel: Math.max(...line.map(n => n[3])), line, seed: 1000 * (pi + 1) + out.length, seat }); }
        }
      }
    }
  }
  out.sort((a, b) => a.t - b.t); const done = { notes: out, beats: Math.ceil((w(end, true) + t0 + (P.after ?? 1)) * k), raw }; played.push(done); return done;
}

/** The strings of an orchestra where they usually sit. tracks: [first violins, second violins, violas, cellos, basses]; own: what differs, by the same order. */
export const strings = (tracks, own = [], desks = [5, 4, 3, 3, 2]) => ['violin', 'violin', 'viola', 'cello', 'bass'].map((ch, i) => ({ ch, name: ['violins 1', 'violins 2', 'violas', 'cellos', 'basses'][i], track: tracks[i], desks: desks[i], seat: [-.6, -.25, .12, .42, .62][i], lines: 2, ...own[i] })).filter(p => p.track !== undefined && p.track !== null);

/** Everyday bowing and tonguing, for scores whose slurs the file has lost: long notes are full, steps nearly joined, leaps and quick repeats short. For `touch`. */
export const bowed = n => { const near = [n.prev, n.next].filter(Boolean), same = near.some(m => m.key === n.key), step = near.some(m => m.key !== n.key && Math.abs(m.key - n.key) < 3); return n.secs < .14 ? undefined : n.secs < .32 ? same ? .52 : step ? .86 : .6 : n.secs < .62 ? same ? .72 : step ? .93 : .8 : undefined; };
/** An ornament on the note at each beat, using the next note up in the scale (pitch classes). */
export const shakes = (notes, beats, scale, o) => { for (const b of beats) { const top = notes.filter(n => Math.abs(n.t - b) < .02).sort((x, y) => y.key - x.key)[0]; if (!top) throw Error('nothing to shake at beat ' + b); let up = 1; while (!scale.includes((top.key + up) % 12)) up++; trill(notes, top.t, top.key, o.turn ? { ...o, turn: o.turn.map(x => x > 0 ? up : x) } : { up, ...o }); } };
/** Two movements as one piece, `gap` beats apart. Both must have been performed at the same bpm. */
export const together = (a, b, gap = 1) => ({ beats: a.beats + b.beats + gap, notes: [...a.notes, ...b.notes.map(n => ({ ...n, t: +(n.t + a.beats + gap).toFixed(3) }))] });

const NAMES = 'C C# D Eb E F F# G Ab A Bb B'.split(' '), nm = k => NAMES[k % 12] + (Math.floor(k / 12) - 1);
if (process.argv[1]?.endsWith('old-music.mjs')) {
  const [file, range, tracks] = process.argv.slice(2), [a, z] = (range || '').split('-').map(Number), only = tracks?.split(',');
  if (file.endsWith('.js')) {   // a finished song: its notes by bar as performed, with the part each belongs to, its strength and its length in beats
    import(new URL(file, `file://${process.cwd()}/`)).then(() => { for (const { raw } of played) for (let b = a || 1; b < (z || a + 8); b++) for (const p of [...new Set(raw.map(n => n.part))]) { const L = raw.filter(n => n.bar === b && n.part === p); if (L.length && (!only || only.includes(p))) console.log(`${b} ${p}: ` + L.map(n => `${+n.pos.toFixed(2)}:${nm(n.key)}/${+n.d.toFixed(2)}`).join(' ')); } });
  } else {
    const M = readMidi(file); if (!range) { console.log('end', M.end.toFixed(2), 'tempos', M.tempos.slice(0, 40).map(([t, q]) => `${+t.toFixed(2)}:${q.toFixed(1)}`).join(' '), 'meters', M.meters.map(m => `${+m[0].toFixed(2)}:${m[1]}/${m[2]}`).join(' '), 'pedal', M.pedals.length); M.tracks.forEach((T, i) => { const N = T.notes; if (N.length) console.log(i, JSON.stringify(T.name), 'prog', T.program, 'notes', N.length, 'range', nm(Math.min(...N.map(n => n.key))), nm(Math.max(...N.map(n => n.key))), 'from', N[0].t.toFixed(2), 'vel', [...new Set(N.map(n => n.vel))].length, Math.min(...N.map(n => n.vel)) + '-' + Math.max(...N.map(n => n.vel)), 'channels', [...new Set(N.map(n => n.ch))].join()); }); }
    else M.tracks.forEach((T, i) => { const N = T.notes.filter(n => n.t >= a - .01 && n.t < z - .01); if (N.length && (!only || only.includes(String(i)))) console.log(`${i} ${T.name}: ` + N.map(n => `${+n.t.toFixed(2)}:${nm(n.key)}/${+n.d.toFixed(2)}${n.vel !== 90 ? 'v' + n.vel : ''}`).join(' ')); });
  }
}
