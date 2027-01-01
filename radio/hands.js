// The left hand of every guitarist in a finished song.
//   fingered(song) gives each note a string and a fret, and lets broken chords ring for as long as string and finger are free. Pitches and beginnings stay as written, so it may be used on songs whose notes are frozen.
//   revoiced(song, { part }) lets the hand choose: only the names of the chords stay, the notes are whatever a good shape has under it, open strings first. For songs that owe nothing to older ones.
// Both return a new song. Notes get play: { string, fret, slack }, which guitars.js, garage.js and instruments.js understand.
import { GUITAR, fingers, grip, progression, stringOf } from '../src/frets.js';
import { ARM } from '../src/guitars.js';
import { sway } from './genres3.js';
import { during, pc } from './theory.js';
const PLAYS = ['guitar', 'clean', 'axe'], STROKE = .06;
/** Who is one player: one part, on one instrument, through one amplifier, at one place. */
const player = n => [n.p, n.ch, n.desk, n.seat].join('/'), by = (notes, f) => { const M = new Map(); for (const n of notes) { const id = f(n); M.has(id) || M.set(id, []); M.get(id).push(n); } return M; };
/** Parts whose notes are meant to sound into each other. */
const picks = (N, spb) => N.length > 3 && N.filter((n, i) => N[i + 1] && N[i + 1].t - n.t > STROKE / spb && n.t + n.d > N[i + 1].t + .1).length > N.length / 4;
/** When the chord under a note ends, in beats. The same chord twice is one. */
const changes = (chords, t) => { let c = during(chords, t + .06); if (!c) return null; let k = chords.indexOf(c); while (chords[k + 1]?.name === c.name) c = chords[++k]; return c.t + c.d; };
/** A note on the way between two others that rubs against the chord: the hand does not let it ring. */
const passing = (chords, t, key) => { const c = during(chords, t + .06); return !!c && !c.notes.includes(pc(key)) && c.notes.some(p => [1, 11].includes(pc(p - key))); };
/** S: { t, d, string, fret } in seconds. A picked note rings until its string is struck again, its finger has to go, or until(note). */
function letRing(S, until) {
  for (let i = 0; i < S.length; i++) { const n = S[i]; if (n.string === undefined) continue; const at = []; at[n.string] = n.fret; let end = until(n); for (let j = i + 1; j < S.length && S[j].t < end; j++) { const m = S[j]; if (m.string === undefined || m.t - n.t < STROKE) continue; if (m.string === n.string) { end = m.t; break; } const was = at[m.string]; at[m.string] = m.fret; if (grip(at) === Infinity) { if (n.fret) { end = m.t; break; } at[m.string] = was; } } n.end = end; }
}
/** A hand that lets strings ring also stops them: where the player pauses, everything ends as written, and a string makes way for a tune (T, sorted by t) a half step beside it. */
function hush(S, T) {
  let last = 0; for (let i = S.length - 1; i >= 0; i--) { const n = S[i], z = n.t + n.d; last = S[i + 1] && S[i + 1].t <= z + .05 ? Math.max(last, z) : z; n.end = Math.min(n.end ?? z, last); }
  let a = 0; for (const n of S) { const z = n.t + n.d; if (n.end <= z) continue; while (a < T.length && T[a].t < n.t - 12) a++; for (let j = a; j < T.length && T[j].t < n.end; j++) if ([1, 11, 13].includes(Math.abs(T[j].key - n.key)) && T[j].t + T[j].d > z) n.end = Math.max(z, T[j].t); }
}
/** Takes the tremolo arm off a note again: when it was struck by the score, and the dips as sway() wants them. */
function unsway(n) {
  if (!n.arm) return { ...n }; let late = 0; for (let i = 0; i < 30; i++) late = n.arm.reduce((s, [F, c, b]) => { const f = F - late; return f < 0 ? s + c / 1731 * b * Math.E * (1 - (1 - f / b) * Math.exp(f / b)) : s; }, 0);
  const { arm, ...o } = n, k = ARM[n.play?.string ?? stringOf(n.key)]; return { ...o, t: n.t + late, d: n.d - late, dips: arm.map(([F, c, b]) => [n.t + F, c / k, b]) };
}
const resway = n => { const { dips, ...o } = n; if (dips) sway([o], dips); return o; };

/** Notes that know their string already are left alone. what: { only: these instruments, tone: a string sounds like that string and follows the arm like it, ring: broken chords ring on, and a string holds one note }, tell: gets what was found for each player. A guitar that has to go below its lowest string is tuned down as a whole, by up to five half steps. */
export function fingered(song, { tone = true, ring = true, only = PLAYS, tell } = {}) {
  const spb = 60 / song.bpm, chords = song.info?.chords ?? [], swap = new Map(), tunes = song.notes.filter(n => ['tune', 'double', 'answer'].includes(n.p)).flatMap(n => (n.line ?? [[0, n.d, n.key]]).map(([t, d, key]) => ({ t: (n.t + t) * spb, d: d * spb, key }))).sort((a, b) => a.t - b.t);
  for (const [id, N] of by(song.notes.filter(n => only.includes(n.ch) && !n.line && !n.play), player)) {
    N.sort((a, b) => a.t - b.t || a.key - b.key); const slack = Math.min(5, Math.max(0, GUITAR[0] - Math.min(...N.map(n => n.key)))), picked = picks(N, spb), S = N.map(n => ({ t: n.t * spb, d: n.d * spb, key: n.key, sung: n.p === 'tune' })), F = fingers(S, { open: GUITAR.map(k => k - slack), picked }); F.notes.forEach((f, i) => Object.assign(S[i], f));
    if (picked) { letRing(S, n => passing(chords, n.t / spb, n.key) ? n.t + n.d : Math.max(n.sung ? n.t + n.d : n.t + .05, (changes(chords, n.t / spb) ?? (n.t + n.d) / spb) * spb)); hush(S, tunes); }
    else for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length && S[j].t < S[i].t + S[i].d; j++) if (S[j].string === S[i].string && S[j].string !== undefined) { S[i].end = S[j].t; break; }
    N.forEach((n, i) => { const s = S[i]; let o = { ...n }; if (tone && s.string !== undefined) { o = resway({ ...unsway(n), play: { string: s.string, fret: s.fret, ...(slack && { slack }) } }); } if (ring && s.end !== undefined) o.d = +Math.max(.05, s.end / spb - o.t).toFixed(4); swap.set(n, o); }); tell?.({ id, picked, slack, notes: S, cost: F.cost, moved: F.moved });
  }
  return { ...song, notes: song.notes.map(n => swap.get(n) ?? n).sort((a, b) => a.t - b.t) };
}

/** What only a left hand does, in the tunes of a song that has been through fingered(): hammer-ons and pull-offs from a stronger beat to a weaker one, and slides into a long note. Only where two notes follow each other on one string, never twice in a row, and at most one slide in four bars.
 *  parts: which players may, tell: gets every place. */
export function gestures(song, { parts = n => ['tune', 'answer', 'arp'].includes(n.p), tell } = {}) {
  const spb = 60 / song.bpm, bar = song.info?.bar ?? 4, swap = new Map(), weight = t => { const q = Math.round(t * 4) / 4; return q % bar === 0 ? 3 : q % 1 === 0 ? 2 : q % .5 === 0 ? 1 : 0; };
  for (const [, N] of by(song.notes.filter(n => n.play && !n.play.touch && parts(n)), player)) { N.sort((a, b) => a.t - b.t); let slid = -99, last = null; const near = .07 / spb;
    for (let i = 1; i < N.length; i++) { const a = N[i - 1], b = N[i], gap = b.t - a.t - a.d, wait = (b.t - a.t) * spb, by = b.key - a.key; if (a === last || b.play.string !== a.play.string || gap > .2 || wait < .09 || wait > 1.1 || !by || N[i + 1]?.t - b.t < near || a.t - (N[i - 2]?.t ?? -9) < near) continue;
      let touch = null; if (weight(b.t) < weight(a.t) && wait < .8 && Math.abs(by) <= 4) touch = by > 0 ? 'hammer' : 'pull'; else if (weight(b.t) >= 2 && b.d >= .9 && Math.abs(by) >= 2 && Math.abs(by) <= 7 && b.t - slid >= 4 * bar) { touch = 'slide'; slid = b.t; } if (!touch) continue;
      last = b; const over = touch === 'slide' ? Math.min(.12, .035 + .018 * Math.abs(by)) : 0, t = touch === 'slide' ? b.t - over / spb * .7 : b.t; swap.set(a, { ...(swap.get(a) ?? a), d: +(t - a.t).toFixed(4) }); swap.set(b, { ...b, t: +t.toFixed(4), d: +(b.d + b.t - t).toFixed(4), vel: Math.round(b.vel * (touch === 'slide' ? .9 : .84)), play: { ...b.play, touch, ...(over && { from: -by, over: +over.toFixed(3) }) } }); tell?.({ touch, t: b.t, by, ch: b.ch, p: b.p }); } }
  return { ...song, notes: song.notes.map(n => swap.get(n) ?? n).sort((a, b) => a.t - b.t) };
}

/** Tunings that people use, and the frets a capo goes to: what a player with a taste would have one of. */
export const TUNINGS = { standard: GUITAR, 'drop D': [38, 45, 50, 55, 59, 64], DADGAD: [38, 45, 50, 55, 57, 62], 'open G': [38, 43, 50, 55, 59, 62], 'open C': [36, 43, 48, 55, 60, 64] };
/** The tuning in which a progression lies best, by its first 24 chords and every one that only comes later, since a single chord without a shape would stop the player: { name, up: half steps, above 0 a capo, below 0 tuned down, open, path }. */
export function tuned(chords, how, tunings = TUNINGS) { const some = chords.filter((c, i) => i < 24 || chords.findIndex(x => x.name === c.name) === i); let best = null; for (const [name, open] of Object.entries(tunings)) for (let up = -4; up <= 5; up++) { const o = open.map(k => k + up), w = progression(some, { ...how, open: o }), cost = w.cost / some.length + Math.abs(up) * .04 + (name === 'standard' ? 0 : .25); if (!best || cost < best.cost) best = { cost, name, up, open: o }; } return best; }
/** Where shapes were tried, for `revoiced`: a part of a genre, and what each of its players looks for. */
export const TRIED = { postrock: { part: 'arp/clean', how: i => i ? { strings: [4, 5], low: [50, 64] } : { strings: [5, 6], low: [38, 52] } }, shoegaze: { part: 'chords/axe', how: i => i % 2 ? { strings: [5, 6], low: [42, 55] } : { strings: [5, 6], low: [35, 47] } }, lofi: { part: 'arp/guitar', how: () => ({ strings: [4, 6], low: [45, 57] }) }, easy: { part: 'chords/guitar', how: () => ({ strings: [4, 5], low: [45, 57] }) } };
/** part: 'arp/clean'. how: for the shapes, see voicings(), of: one part may have two players, how(i) for the i-th. tunings: which guitars are in the room. */
export function revoiced(song, { part, how = () => ({}), tunings, tell }) {
  const spb = 60 / song.bpm, names = song.info.names, chords = song.info.chords.filter((c, i, all) => !i || c.name !== all[i - 1].name).map(c => ({ t: c.t, name: c.name, root: c.notes[0], bass: c.name.includes('/') ? names.indexOf(c.name.split('/')[1]) : c.notes[0], notes: c.notes })), swap = new Map(); let who = 0;
  for (const [id, N] of by(song.notes.filter(n => n.p + '/' + n.ch === part && !n.line), player)) {
    const shape = how(who++), T = tuned(chords, shape, tunings), W = progression(chords, { ...shape, open: T.open }); if (W.stuck) throw Error('no shape for ' + W.stuck.name + ' in ' + T.name);
    N.sort((a, b) => a.t - b.t || a.key - b.key); const picked = picks(N, spb), plain = N.map(unsway), at = t => { let k = 0; while (chords[k + 1]?.t <= t + .06) k++; return k; }, made = [], play = (n, k, s) => { const f = W.path[k].frets[s], up = Math.max(0, T.up); return { ...n, key: T.open[s] + f, play: { string: s, fret: f + up, ...(GUITAR[s] + up !== T.open[s] && { slack: GUITAR[s] + up - T.open[s] }) }, k, s }; };
    if (picked) for (const [k, L] of by(plain, n => at(n.t))) { const K = [...new Set(L.map(n => n.key))].sort((a, b) => a - b), strings = W.path[k].frets.flatMap((f, s) => f === undefined ? [] : [s]), last = strings.length - 1; for (const n of L) { const j = K.indexOf(n.key); made.push(play(n, k, strings[K.length > strings.length ? Math.round(j * last / (K.length - 1)) : j + Math.max(0, Math.floor((strings.length - K.length) / 2))])); } }
    else for (let a = 0; a < plain.length;) { let b = a + 1; while (b < plain.length && plain[b].t - plain[a].t < STROKE / spb) b++; const G = plain.slice(a, b); a = b; const k = at(G[0].t), strings = W.path[k].frets.flatMap((f, s) => f === undefined ? [] : [s]), step = G.length > 1 ? (G.at(-1).t - G[0].t) / (G.length - 1) : 0; strings.forEach((s, y) => { const g = G[Math.min(y, G.length - 1)]; made.push(play({ ...g, t: G[0].t + y * step }, k, s)); }); }
    made.sort((a, b) => a.t - b.t); if (picked) for (let i = 0; i < made.length; i++) { const n = made[i]; let k = n.k; while (W.path[k + 1] && W.path[k + 1].frets[n.s] === W.path[n.k].frets[n.s]) k++; let end = chords[k + 1]?.t ?? n.t + n.d; const again = made.find((m, j) => j > i && m.s === n.s); if (again && again.t < end) end = again.t; n.d = +Math.max(.05, end - n.t).toFixed(4); }   // a string that the next shape does not touch rings on into it
    N.forEach((n, i) => swap.set(n, i ? [] : made.map(({ k, s, ...n }) => resway(n)))); tell?.({ id, tuning: T.name, up: T.up, shapes: W.path.map((v, i) => [chords[i].name, v.frets.map(f => f ?? 'x').join(' ')]), open: W.path.reduce((x, v) => x + v.frets.filter(f => f === 0).length, 0) / W.path.reduce((x, v) => x + v.keys.length, 0) });
  }
  return { ...song, notes: song.notes.flatMap(n => swap.get(n) ?? n).sort((a, b) => a.t - b.t) };
}
