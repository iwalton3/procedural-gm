// Both versions of the radio behind one door, for the page. Whatever a code says first tells what it is, so nothing that was ever saved changes its meaning:
//   trance-fern-bpm138            a song of version 1                 station-rainy-lofi-n12     a station of version 1
//   artist-fern-3-5-nodrums       version 2: a song by an artist      station2-rainy-lofi-n12    a station of version 2, where artists play
//   artist-fern-3-5-lofi          the same song, played by a lofi band
//   by-k3f9x-3-5                  the same for somebody who is found by name: a short code for every name that can be met (names.js)
//   band-my-cat-3-5               and the name itself, which any name can be       radio-rainy-lofi-n12       a station where such people play
//   fm-rainy-n12                  a station that is somebody (dial.js): the word gives it genres, a mood and bands it comes back to
//   fm-rainy-easy-lofi-light80-drive20-n12     the same word, tuned: only these genres, or all; light, drive, voices, again, far from 0 to 100
//   by-k3f9x-3-5-inst             without singers. Any code of version 2 that does not say so has them (until 2026-12-28 it was the other way round, with -sung, which is still understood); version 1 has none
//   by-k3f9x-3-5-women            only women sing, or only -men: whoever else sings is left out of their songs, and an fm station with this looks for other bands
// Only by, band and fm are given out now. artist, station2 and radio are from the first weeks of version 2, and still find what they found.
// A station: { kind: 1, 2, 3 or 'artist', seed, mix, keep, n }. Kind 3 is fm: mix is what somebody has chosen, or empty, and tune what they have set. An artist is a station too: their albums, one song after the other.
// A song's options are what version 1 calls them; a song by an artist has `artist: 'fern-3-5'` as well, and `genre` only means something if it is not the song's own.
import { compose as compose1 } from '../compose.js';
import { ORDER, after as after1, before as before1, named as named1, position as position1, track as track1 } from '../station.js';
import { decode as decode1, encode as encode1, encodeStation as encodeStation1 } from '../code.js';
import { compose as compose2, even } from './compose.js';
import { EVERYWHERE, LIVING, after as after2, before as before2, disc, livingFor, neighbours, piece, somebody, track as track2 } from './catalogue.js';
import { TUNES, character, invented, keyOf as dialKey, place, station as dial, tuned, written } from './dial.js';
import { cover } from './record.js';
import { GENRES } from './genres.js';
import { idFrom, idOf, isName, known, like, shortOf, spelled } from './names.js';
import { NO_MEN, only, singing } from './singers.js';
const kind = st => st.kind ?? 1, split = at => { const [id, n, k] = at.split('-'); return [id, +n, +k]; }, found = at => piece(...split(at)), of = s => ({ artist: `${s.id}-${s.disc}-${s.n}`, genre: s.genre, seed: s.seed ?? `${s.id}-${s.disc}-${s.n}` });
/** The genres that a kind of station has. */
export const genresOf = st => kind(st) === 1 ? ORDER : kind(st) === 3 || kind(st) === 'artist' && isName(st.seed) ? EVERYWHERE : livingFor(st.seed);
/** The genres that are on the air. */
export const airOf = st => kind(st) === 3 ? character(st).air.map(x => x[0]) : st.mix;
/** Two stations with the same key have the same songs at the same places. The filter of an older kind only skips songs. */
export const keyOf = st => `${kind(st)} ${kind(st) === 3 ? dialKey(st) : st.seed}`;

/** 'fern-3-5' -> 'artist-fern-3-5', '_ice_rink_choir-3-5' -> 'by-' and its short code, '_my_cat-3-5' -> 'band-my-cat-3-5'. */
export const address = at => { if (!isName(at)) return 'artist-' + at; const [id, ...rest] = at.split('-'), c = shortOf(id); return [c ? 'by-' + c : 'band-' + id.slice(1).replace(/_/g, '-'), ...rest].join('-'); };
/** Where album and song stand in the words of such a code: the last two numbers in a row. A name may have numbers too. */
const pair = w => { for (let i = w.length - 2; i > 1; i--) if (/^\d+$/.test(w[i]) && /^\d+$/.test(w[i + 1])) return i; return 0; };
const SET = new RegExp(`^(${TUNES.join('|')})(\\d{1,3})$`), words = t => String(t).trim().replace(/^.*#/, '').normalize('NFD').replace(/[\u0300-\u036f'\u2019]/g, '').toLowerCase().replace(/&/g, ' and ').split(/[^a-z0-9]+/).filter(Boolean);

/** Singers in version 2: true, 'women', 'men' or false, for everything that is asked from now on. Without an argument: which are on? */
export function singers(on) { if (on !== undefined) { globalThis.STYLES = globalThis.TYPICAL = !!on; globalThis.SINGERS = MARKS.includes(on) ? on : !!on; } return singing(); }
const MARKS = ['women', 'men'];
const mark = () => only() ? [only()] : singing() ? [] : ['inst'];

// ---- songs
/** Options as the page has them -> a song. */
export function perform({ artist, genre, seed, ...knobs }) {
  if (!artist) return compose1({ genre, seed, ...knobs }); const s = found(artist), other = genre && genre !== s.genre, copy = other && cover(s.options, genre, compose2(even(s.options))), base = other ? { ...copy, who: { ...copy.who, taste: s.options.who.taste } } : s.options, song = { ...base, ...knobs };
  if (knobs.length && song.who.record) song.who = { ...song.who, record: { ...song.who.record, form: undefined } }; if (knobs.mode && song.who.way) song.who = { ...song.who, way: undefined };
  const out = compose2(song); return { ...out, info: { ...out.info, ...(other && { story: [`On the album its genre is ${GENRES[s.genre].name.toLowerCase()}. Here the same tune and chords are played as ${GENRES[genre].name.toLowerCase()}.`, ...out.info.story] }), title: s.title, seed: artist, by: { id: s.id, disc: s.disc, n: s.n, name: s.artist, album: s.album, ...(other && { cover: true }) } } };
}
/** Who sings a song if nobody asks for somebody else, or undefined. */
export const voiceOf = o => o.artist && (!o.genre || o.genre === found(o.artist).genre) ? found(o.artist).options.voice : undefined;
/** What is changed in a song, without what it is. */
export const changesOf = ({ seed, genre, artist, ...o }) => o;
/** Options -> text. */
export function encode(o) { if (!o.artist) return encode1(o); const words = encode1({ ...changesOf(o), genre: 'x', seed: 'x' }).split('-').slice(2); return [address(o.artist), ...(o.genre && o.genre !== found(o.artist).genre ? [o.genre] : []), ...words, ...mark()].join('-'); }
/** Do two codes begin with the same song? */
export const same = (a, b) => { const head = t => { const w = t.split('-'); return w.slice(0, w[0] === 'band' ? (pair(w) || w.length) + 2 : w[0] === 'artist' || w[0] === 'by' ? 4 : 2).join('-'); }; return head(a) === head(b); };

// ---- stations
export function encodeStation(st) { if (kind(st) === 'artist') return [address(st.n ?? st.seed + '-1-1'), ...encode1({ ...st.keep, genre: 'x', seed: 'x' }).split('-').slice(2), ...mark()].join('-'); if (kind(st) === 1) return encodeStation1(st); if (kind(st) === 3) return ['fm', st.seed, ...tuned(st), ...encodeStation1({ ...st, seed: 'x', mix: ORDER }).split('-').slice(2), ...mark()].join('-');
  const there = livingFor(st.seed), some = there.every(g => st.mix.includes(g)) ? [] : there.filter(g => st.mix.includes(g)), rest = encodeStation1({ ...st, seed: 'x', mix: ORDER }).split('-').slice(2); return [isName(st.seed) ? 'radio-' + st.seed.slice(1) : 'station2-' + st.seed, ...some, ...rest, ...mark()].join('-'); }
const page = (id, n, k) => { const p = somebody(id), a = Math.min(p.albums.length, Math.max(1, n || 1)); return `${p.id}-${a}-${Math.min(p.albums[a - 1].songs, Math.max(1, k || 1))}`; };
/** Text -> { station }, options of a song, or null. sung: for every code of version 2, whether it has singers. An artist's song is a station that begins there; what is changed in it comes as `song`. */
export function decode(text) {
  const w = words(text), p = w[0] === 'band' ? pair(w) : 0; if (!w.length) return null; const says = (w[0] !== 'band' || p > 0) && w.length > 2 && w.at(-1), sung = MARKS.includes(says) ? says : says !== 'inst';
  const by = (id, at, rest) => { const n = page(id, ...at), genre = rest[0] in GENRES ? rest.shift() : undefined, o = rest.length ? decode1(['lofi', 'x', ...rest].join('-')) : {}, song = { ...changesOf(o), ...(genre && { genre }) }; return { station: { kind: 'artist', seed: id, n, mix: livingFor(id), keep: null }, ...(Object.keys(song).length && { song }), sung }; };
  if (w[0] === 'band' && w[1]) return by(idOf(w.slice(1, p || undefined).join(' ')), p ? [+w[p], +w[p + 1]] : [], p ? w.slice(p + 2) : []);
  if ((w[0] === 'artist' || w[0] === 'by') && w[1]) { const id = w[0] === 'by' ? idFrom(w[1]) : w[1].slice(0, 24), at = []; if (!id) return null; let i = 2; while (at.length < 2 && /^\d+$/.test(w[i] ?? '')) at.push(+w[i++]); return by(id, at, w.slice(i)); }
  if (w[0] === 'fm' && w[1]) { const { station: s } = decode1(['station', ...w.slice(1)].join('-')), more = w.slice(2), tune = {}; for (const x of more) { const m = SET.exec(x); if (m) tune[m[1]] = Math.min(100, +m[2]); } return { station: { kind: 3, seed: s.seed, mix: more.includes('all') ? [...EVERYWHERE] : EVERYWHERE.filter(g => more.includes(g)), tune, keep: s.keep, ...(s.n && { n: parseInt(s.n) }) }, sung }; }
  if (w[0] === 'station2' || w[0] === 'radio' && w[1]) { const d = decode1(['station', ...w.slice(1)].join('-')); if (!d) return null; const seed = (w[0] === 'radio' ? '_' : '') + d.station.seed, there = livingFor(seed), mix = there.filter(g => w.slice(2).includes(g)); return { station: { ...d.station, seed, kind: 2, mix: mix.length ? mix : [...there], ...(d.station.n && { n: parseInt(d.station.n) }) }, sung }; }
  return decode1(text);
}
/** A name or a word says nothing about singers: they stay as they are. */
const open = code => { const o = decode(code); if (o) delete o.sung; return o; };
/** What somebody typed who may not know any codes: a code, the name of an artist, a genre, or a word for a station: of version 1 if that is on (now), else a new one. Several words that are neither genres nor settings are the name of somebody we have not met yet. */
export function typed(text, now = 1) {
  const w = words(text), knob = x => x in GENRES || SET.test(x) || x === 'all' || /^n\d+[a-z]?$/.test(x) || Object.keys(decode1('lofi-x-' + x)).length > 2; if (!w.length) return null; const one = w.join(''); if (written(one) !== one) return open('fm-' + one); if (now !== 1 && !/-/.test(text) && w.every(x => EVERYWHERE.includes(x))) return open(`fm-${w[0]}-${w.join('-')}`); if (/^(station2?|artist|band|radio|fm)$/.test(w[0]) && w[1] || w[0] === 'by' && idFrom(w[1])) return decode(text);
  if (known(text) || !w.slice(w[0] in GENRES ? 2 : 1).every(knob)) return open(address(idOf(text) + '-1-1')); return open((w[0] in GENRES ? '' : now === 1 ? 'station-' : 'fm-') + w.join('-'));
}
const listing = s => s && { ...s, o: of(s) };
/** Number n of a station: { n, genre, o: options, ... }. */
export function track(st, n) { if (kind(st) === 'artist') { const s = found(String(n)); return s ? { ...listing(s), n: String(n) } : null; } if (kind(st) === 3) { if (!(n >= 1)) return null; const { id, disc, n: k, back } = place(st, +n); return { ...listing(piece(id, disc, k)), n: +n, ...(back && { back }) }; } if (kind(st) === 2) { const s = track2(st.seed, +n); return s && { ...listing(s), n: s.place }; } const t = track1(st.seed, n); return t && { ...t, o: { genre: t.genre, seed: t.seed } }; }
function walk(id, n, k, by) { const p = somebody(id); k += by; if (k < 1) { n--; if (n < 1) return null; k = p.albums[n - 1].songs; } else if (k > p.albums[n - 1].songs) { n = n % p.albums.length + 1; k = 1; } return `${id}-${n}-${k}`; }   // after the last album comes the first one
/** The next one after n that the mix lets through (n = 0: the first). An artist plays all of their songs. */
export function after(st, n) { if (kind(st) === 'artist') return track(st, n ? walk(...split(String(n)), 1) : `${st.seed}-1-1`); if (kind(st) === 3) return track(st, (+n || 0) + 1); if (kind(st) === 2) { const s = after2(st.seed, +n || 0, st.mix); return s && { ...listing(s), n: s.place }; } const t = after1(st.seed, n, st.mix); return t && { ...t, o: { genre: t.genre, seed: t.seed } }; }
export function before(st, n) { if (kind(st) === 'artist') { const at = walk(...split(String(n)), -1); return at && track(st, at); } if (kind(st) === 3) return track(st, n - 1); if (kind(st) === 2) { const s = before2(st.seed, +n, st.mix); return s && { ...listing(s), n: s.place }; } const t = before1(st.seed, n, st.mix); return t && { ...t, o: { genre: t.genre, seed: t.seed } }; }
/** A number to sort by. */
export const position = (st, n) => { if (kind(st) !== 'artist') return kind(st) >= 2 ? +n : position1(n); const [, a, k] = split(String(n)); return a * 100 + k; };
/** For a list: { no, title, about }. */
export const row = (st, t) => kind(st) === 'artist' ? { no: t.n.split('-')[2], title: t.title, about: `${t.album}, ${t.secs / 60 | 0}:${String(t.secs % 60).padStart(2, 0)}` } : kind(st) >= 2 ? { no: t.n, title: t.title, about: `${t.artist}. ${GENRES[t.genre].name}` } : { no: t.n, title: named1(t).title, about: named1(t).genreName };
/** What a station is called. */
export const called = st => kind(st) === 'artist' ? somebody(st.seed).name : `Station ${kind(st) === 3 ? written(st.seed) : wordOf(st.seed)}`;
/** The word of a station, as one types it, and the other way round: of the kind that belongs to a version. */
export const wordOf = seed => seed.replace(/^_/, '');
export const seedFor = (kind, word) => kind !== 2 ? wordOf(word) : '_' + wordOf(word);
/** The same song without any changes. */
export const plain = o => o.artist ? of(found(o.artist)) : { genre: o.genre, seed: o.seed };
export { EVERYWHERE, LIVING, NO_MEN, ORDER, TUNES, character, dial, disc, invented, like, neighbours, somebody, spelled, written };
