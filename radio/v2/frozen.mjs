// node radio/v2/frozen.mjs [write] [part/of]   what links bring, against radio/v2/frozen.json. Since 30 December 2026 version 2 is frozen: whatever a code brings, it brings for good: which songs a station plays and in what order, who plays them, their titles, notes, chords, words and form. How it sounds may still get better: instruments, voices, levels, rooms, how a word is pronounced.
// One exception, 1 January 2027: a turn on every long note of a tune was a bug (turned() in artist.js). So every song is composed twice: with all turns (TURNED = true), which has to be what frozen.json says, and as it is heard now, which may only differ by turns that are gone: onlyTurns().
// New music needs new codes, as version 2 did. `write` is only for more codes in LIST, never to make a difference go away. test/frozen.test.js runs this.
import fs from 'node:fs'; import { createHash } from 'node:crypto'; import * as E from './edition.js';
const print = x => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 12), FILE = new URL('frozen.json', import.meta.url), r = x => typeof x === 'number' ? Math.round(x * 1000) / 1000 : x;
const WORDS = 'paperwhistle rainy night fern vox tea blue late one kettle lighthouse signal'.split(' ');
/** Station codes, each looked at from song 1 to 25 and at 400. */
export const STATIONS = [...WORDS.map(w => 'fm-' + w), 'fm-paperwhistle-all-light50-drive50-voices50-again50', 'fm-rainy-easy-lofi-light80-drive20', 'fm-night-trance-hard-drive100', 'fm-fern-jtrance', 'fm-tea-citypop-dancepop-voices100', 'fm-blue-again0', 'fm-late-light0', 'fm-one-women', 'fm-vox-men', 'fm-kettle-inst', 'fm-signal-all-women', 'radio-rainy', 'radio-night-lofi', 'radio-x9-breakcore-phonk', 'station2-rainy', 'station2-fern-lofi', 'station-0', 'station-rainy-lofi'];
/** Codes of single songs: by name, by short code, the oldest ones, changed, and played by a band of another genre. */
export const SONGS = ['band-my-cat-3-5', 'band-my-cat-3-5-bpm90', 'band-my-cat-2-1-lofi', 'band-the-late-kettles-1-1', 'by-ggdqb-7-3', 'by-ggdqb-7-3-women', 'by-4dp6c-6-1-men', 'by-4dp6c-6-1-inst', 'by-cptdn-3-3-house', 'artist-fern-3-5', 'artist-fern-3-5-nodrums', 'artist-fern-3-5-lofi', 'trance-fern-bpm138', 'lofi-0'];
/** And whose albums: every title. */
export const BANDS = ['_my_cat', '_the_late_kettles', 'fern', '7'];
/** What is different between a song with every turn and the same as it is heard now, if it is anything but turns that became long notes: '' if not. */
export function onlyTurns(a, b) {
  const J = JSON.stringify, tunes = ['tune', 'double', 'answer'], rest = s => s.notes.filter(n => !tunes.includes(n.p)), starts = s => s.notes.filter(n => tunes.includes(n.p)).flatMap(n => (n.line ?? [[0]]).map(l => r(n.t + l[0]))), A = starts(a), B = starts(b), at = new Set(A), said = s => (s.words ?? []).map(w => [w.text, w.t, w.d, w.ph]);
  if (J(rest(a)) !== J(rest(b))) return 'another part has changed'; if (J(said(a)) !== J(said(b))) return 'other words'; if (B.length > A.length || B.some(t => !at.has(t))) return 'a tune with new notes'; if (J([a.bpm, a.beats, a.mix, a.fx, a.trim, a.info.title, a.info.genre, a.info.sections, a.info.chords]) !== J([b.bpm, b.beats, b.mix, b.fx, b.trim, b.info.title, b.info.genre, b.info.sections, b.info.chords])) return 'another song'; return A.length !== B.length && !a.info.habits?.includes('turn') && !/Mix|Version|Rework/.test(a.info.title) ? 'notes are gone and nobody here turns' : '';
}
/** One song of it as somebody hears it: everything that was composed, nothing that is sound. */
export function piece(o) { const was = globalThis.TURNED; let s; globalThis.TURNED = true; try { s = E.perform(o); } finally { globalThis.TURNED = was; } const other = onlyTurns(s, E.perform(o)); if (other) throw Error(`${s.info.title}: ${other}`); const i = s.info; return { bpm: s.bpm, beats: r(s.beats), title: i.title, genre: i.genre, form: i.sections.map(x => [r(x.t), r(x.d), x.role]), notes: s.notes.map(n => [n.ch, r(n.t), r(n.d), n.key]), words: (s.words ?? []).map(w => [r(w.t), r(w.d), w.key, w.text]) }; }
export function look(part = 0, of = 1) {
  const out = {}, seen = {}; STATIONS.forEach((code, c) => {
    const { station, sung } = E.decode(code + '-n1') ?? {}; if (!station) throw Error('no station: ' + code); E.singers(sung); const list = [...Array.from({ length: 25 }, (_, k) => k + 1), 400].map(n => E.track(station, n)); if (c % of === part) out[code] = print(list.map(t => t && [t.title, t.artist, t.album, t.genre, r(t.secs ?? 0), E.encode(t.o)]));
    list.forEach((t, k) => { if (!t || (seen[t.genre] = (seen[t.genre] ?? 0) + 1) > 5 && k !== c % 25) return; if ((c * 26 + k) % of === part) out[`${code}-n${t.n ?? k + 1} ${t.genre}`] = print(piece({ ...station.keep, ...t.o })); }); });
  SONGS.forEach((code, c) => { if (c % of !== part) return; const d = E.decode(code); if (!d) throw Error('no song: ' + code); if (d.station) E.singers(d.sung); out[code + ' song'] = print(piece(d.station ? { ...E.track(d.station, d.station.n).o, ...d.song } : d)); });
  BANDS.forEach((id, c) => { if (c % of !== part) return; const s = E.somebody(id); out[id + ' albums'] = print([s.name, s.albums.map(a => { const d = E.disc(id, a.n); return [d.title, a.kind, d.songs.map(x => [x.title, x.genre])]; })]); });
  return out;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const write = process.argv.includes('write'), [part, of] = (process.argv.slice(2).find(a => /^\d+\/\d+$/.test(a)) ?? '0/1').split('/').map(Number), now = look(part, of); if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(now, null, 1) + '\n');
  if (write) { fs.writeFileSync(FILE, JSON.stringify(now, null, 1) + '\n'); console.log(Object.keys(now).length, 'kept'); } else { const was = JSON.parse(fs.readFileSync(FILE)), bad = Object.keys(now).filter(k => was[k] !== now[k]); console.log(bad.length ? 'OTHER THAN IT WAS:\n' + bad.join('\n') : `${Object.keys(now).length} links bring what they brought`); process.exit(bad.length ? 1 : 0); }
}
