// node experiments/tunes/back.mjs [songs, 240] [part/of]   how often a tune goes to another note and straight back (1 2 1), in the songs of the radio, in 23 old tunes (written down from memory, steps of the scale) and in single parts of old scores (refs/mutopia/mid, if it is there); repeated notes count as one. FILLED=0: without the notes that crowd() squeezes in, TURNED=0: without any turn of a band, TURNED=all: one on every long note, as until 31 December 2026 (unfilled() in radio/v2/melody.js). Then where it comes from: the motif, the chords, the filling of gaps. docs/research/back-and-forth.md
import fs from 'node:fs'; import path from 'node:path'; import { compose } from '../../radio/v2/compose.js'; import { disc } from '../../radio/v2/catalogue.js'; import { singers } from '../../radio/v2/edition.js'; import { motif, tune, crowd, fit } from '../../radio/v2/melody.js'; import { dice, chords } from '../../radio/v2/theory.js'; import { readMidi } from '../../tools/old-music.mjs';
const OLD = {
  "Twinkle": "0 0 4 4 5 5 4 | 3 3 2 2 1 1 0 | 4 4 3 3 2 2 1 | 4 4 3 3 2 2 1 | 0 0 4 4 5 5 4 | 3 3 2 2 1 1 0",
  "Brother John": "0 1 2 0 | 0 1 2 0 | 2 3 4 | 2 3 4 | 4 5 4 3 2 0 | 4 5 4 3 2 0 | 0 -3 0 | 0 -3 0",
  "Ode to Joy": "2 2 3 4 4 3 2 1 0 0 1 2 2 1 1 | 2 2 3 4 4 3 2 1 0 0 1 2 1 0 0 | 1 1 2 0 1 2 3 2 0 1 2 3 2 1 0 1 -3 | 2 2 3 4 4 3 2 1 0 0 1 2 1 0 0",
  "Amazing Grace": "-3 0 2 0 2 1 0 -2 -3 | -3 0 2 0 2 1 4 | 2 4 2 4 2 0 | -3 0 2 0 2 1 0",
  "Saints": "0 2 3 4 | 0 2 3 4 | 0 2 3 4 2 0 2 1 | 2 2 1 0 0 2 4 4 4 3 | 2 3 4 2 0 1 0",
  "Mary's lamb": "2 1 0 1 2 2 2 | 1 1 1 | 2 4 4 | 2 1 0 1 2 2 2 2 1 1 2 1 0",
  "Yankee Doodle": "0 0 1 2 0 2 1 | 0 0 1 2 0 -1 | 0 0 1 2 3 2 1 | 0 -1 -3 -2 -1 0 0",
  "Susanna": "0 1 2 4 4 5 4 2 0 1 2 2 1 0 1 | 0 1 2 4 4 5 4 2 0 1 2 2 1 1 0 | 3 3 5 5 5 4 4 2 0 1 | 0 1 2 4 4 5 4 2 0 1 2 2 1 1 0",
  "Auld Lang Syne": "-3 0 0 0 2 1 0 1 | 2 0 0 2 4 5 | 5 4 2 2 0 1 0 1 | 2 0 -2 -2 -3 0",
  "Row your boat": "0 0 0 1 2 | 2 1 2 3 4 | 7 7 7 4 4 4 2 2 2 0 0 0 | 4 3 2 1 0",
  "London Bridge": "4 5 4 3 2 3 4 | 1 2 3 | 2 3 4 | 4 5 4 3 2 3 4 | 1 4 2 0",
  "Birthday": "-3 -3 -2 -3 0 -1 | -3 -3 -2 -3 1 0 | -3 -3 4 2 0 -1 -2 | 3 3 2 0 1 0",
  "Scarborough": "0 0 4 4 4 1 2 1 0 | 4 6 7 6 4 5 3 4 | 7 7 7 6 4 4 3 2 1 0 -1 | 0 4 3 2 1 0 -1 0",
  "Greensleeves": "0 2 3 4 5 4 3 1 -1 0 1 2 0 0 -1 0 1 -1 -3 | 0 2 3 4 5 4 3 1 -1 0 1 2 1 0 -1 -2 -1 0 0",
  "Jingle Bells": "2 2 2 | 2 2 2 | 2 4 0 1 2 | 3 3 3 3 3 2 2 2 2 2 1 1 2 1 4 | 2 2 2 | 2 2 2 | 2 4 0 1 2 | 3 3 3 3 3 2 2 2 4 4 3 1 0",
  "Joy to the World": "7 6 5 4 3 2 1 0 | 4 5 5 6 6 7 | 7 7 6 5 4 4 3 2 | 7 7 6 5 4 4 3 2",
  "My Bonnie": "-3 2 1 0 1 0 -2 -3 -5 | -3 2 1 0 0 -1 0 1 | -3 2 1 0 1 0 -2 -3 -5 | -3 -2 1 0 -1 -2 -1 0",
  "Home on the Range": "-3 -3 0 1 2 0 -1 -2 3 3 3 | 2 3 4 0 0 0 -1 0 1 | -3 -3 0 1 2 0 -1 -2 3 3 3 | 3 2 1 0 -1 0 1 0",
  "Drunken Sailor": "4 4 4 4 4 4 4 0 2 4 | 3 3 3 3 3 3 3 -1 1 3 | 4 4 4 4 4 4 4 5 6 7 | 6 4 3 1 0 0",
  "Camptown": "4 4 2 4 5 4 2 | 2 1 | 2 1 | 4 4 2 4 5 4 2 | 1 2 1 0",
  "Skip to my Lou": "2 2 0 0 2 2 4 | 1 1 -1 -1 1 1 3 | 2 2 0 0 2 2 4 | 1 2 3 2 1 0 0",
  "This Old Man": "4 2 4 | 4 2 4 | 5 4 3 2 1 2 3 | 2 3 4 0 0 0 0 | 0 1 2 3 4 | 4 1 1 3 2 1 0",
  "Danny Boy": "-1 0 1 2 1 2 5 4 2 1 0 -2 | 0 2 3 4 5 4 2 0 2 1 | -1 0 1 2 1 2 5 4 2 1 0 -2 | -1 0 1 2 3 2 1 0 1 0"};
const MAJOR = [0, 2, 4, 5, 7, 9, 11], once = L => L.filter((x, i) => !i || x !== L[i - 1]), cut = L => { const P = []; let was; for (const n of L) { if (!was || n.t - was.t - was.d > 1.6) P.push([]); P.at(-1).push(n.key); was = n; } return P; };
/** P: phrases, lists of keys. step: how much is a step. */
export function tell(name, P, step = 2) { const Q = P.map(once), T = Q.flatMap(q => q.slice(2).map((c, i) => [q[i], q[i + 1], c])), F = Q.flatMap(q => q.slice(3).map((d, i) => [q[i], q[i + 1], q[i + 2], d])), st = T.filter(([a, b]) => Math.abs(b - a) <= step), of = (L, f) => `${(100 * L.filter(f).length / L.length).toFixed(0).padStart(3)} %`; console.log(name.padEnd(44), String(T.length).padStart(6), ' there and back', of(T, g => g[0] === g[2]), ' twice', of(F, g => g[0] === g[2] && g[1] === g[3]), ' after a step: back', of(st, g => g[0] === g[2]), ' on', of(st, g => (g[2] - g[1]) * (g[1] - g[0]) > 0)); }
const many = +(process.argv[2] ?? 240), [part, all] = (process.argv[3] ?? '0/1').split('/').map(Number), sung = [], played = []; singers(true); if (process.env.FILLED === '0') globalThis.FILLED = false; if (process.env.TURNED) globalThis.TURNED = process.env.TURNED === 'all';
for (let i = part; i < many; i += all) { let s; try { s = compose(disc('q' + i, 1).songs[i % 4].options); } catch { continue; } const by = L => L.slice().sort((a, b) => a.t - b.t || b.key - a.key).filter((n, k, A) => !k || n.t > A[k - 1].t + .05); if (s.words?.length) sung.push(...cut(by(s.words))); played.push(...cut(by(s.notes.filter(n => n.p === 'tune').flatMap(n => n.line ? n.line.map(([t, d, key]) => ({ t: n.t + t, d, key })) : [n])))); }   // a solo instrument has its whole phrase in one note
delete globalThis.FILLED; delete globalThis.TURNED;
tell('sung, ours', sung); tell('played, ours', played); tell('old tunes, from memory', Object.values(OLD).flatMap(t => t.split(' | ').map(p => p.split(' ').map(x => MAJOR[(+x % 7 + 7) % 7] + 12 * Math.floor(x / 7)))));
const M = new URL('../../refs/mutopia/mid/', import.meta.url).pathname, walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); if (fs.existsSync(M)) tell('single parts of old scores', walk(M).filter(f => /(violin|clarinet|flut|oboe|solo|trumpet).*\.mid$/i.test(path.basename(f)) && !/score/i.test(path.basename(f))).flatMap(f => cut(readMidi(f).tracks.flatMap(t => t.notes).sort((a, b) => a.t - b.t || b.key - a.key).filter((n, i, A) => !i || n.t > A[i - 1].t + .03))));
const STYLES = ['pop', 'dance', 'trance', 'anime', 'house', 'easy', 'lofi', 'chip'], SONGS = [['minor', '1m b6 b3 b7 1m b6 b3 b7'], ['minor', '1m 4m b6 5m 1m 4m b6 5m'], ['major', '1 5 6m 4 1 5 6m 4'], ['major', '2m 5 1 6m 2m 5 1 1']], A = { raw: [], fit: [], free: [], full: [] };
for (let i = 0; i < 1200; i++) { const [mode, text] = SONGS[i % 4], list = chords(text, { tonic: 0, mode }), X = tune(motif(dice('a' + i), dice('b' + i), STYLES[i % 8]), ['sentence', 'question', 'arch', 'insist'][i % 4], dice('c' + i)), within = N => N.filter(n => n.t < list.at(-1).t + list.at(-1).d), o = { base: 60, lo: 53, hi: 77, tonic: 0, mode, bar: 4 }, keys = (N, more) => fit(within(N), list, { ...o, ...more }).map(n => n.key); A.raw.push(within(X.notes).map(n => n.s)); A.fit.push(keys(X.notes)); A.free.push(keys(X.notes, { firm: 0 })); A.full.push(keys(crowd(X, .8, dice('d' + i)).notes)); }
console.log(); tell('a tune as it is written', A.raw, 1); tell('the same on its chords', A.fit); tell('on them, without having to belong to them', A.free); tell('on its chords, gaps filled (density .8)', A.full);
