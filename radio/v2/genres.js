// The genres of version 2: those of version 1, and what has been written anew. Each new one has a file of its own, named after it, that exports an entry like those in ../genres.js; it replaces the old one of that name.
// Beyond what version 1 knows, an entry may have
//   harmony: (r, mode) => ...   chords of its own, see harmony.js. It may give a kind of section chords that are neither those of the verse nor of the chorus: own: { in: '1 1 1 1', x: ... }
//   levels: { 'part/instrument': dB }, trim   what ../balance.js says for version 1. levels.mjs measures them
//   feels: { name: { w: how likely, roles: { centre: 3 }, and anything of the entry that is different, from tempo to play } }   kinds of song within the genre. An album chooses them by the role of a song, and by what the artist likes
//          way: 'riff'   songs of this kind begin like that (ways.js), and those that begin like that are of this kind. theme: false   not for a song that has the theme of an album, or begins in a way of its own, because this kind never says a tune in full. theme: 'again'   it can bring a theme back, but not say it for the first time
//          own: C => ({ ... })   a kind that is made of something else than a motif, a verse and a chorus: it answers what way() in ways.js does, and with fx and ends: the desk, once it is known what was played, and the last sentence
//          seven: false   phrases of eight bars are never cut to seven, because something in it runs across them
//   play(C): C.ending says that the artist ends the song in a way of their own (signature.js), so a kind must not fade it out itself
//   away: [0, 3, 8]   the part in the middle (b) stands in another key, so many half steps up. Its chords are written against that key
//   live: 2.4   artists live in the kinds they like, the more the higher. Without it an album chooses anew
//   What play() returns are sentences, or functions of the finished notes that give one, for what can only be counted at the end. It may carry .kept (what was held back, or null) and .plan (what happens to the motif, instead of the plan of the chorus)
//   not: ['alone', ...]   habits of an artist (artist.js) that would contradict this kind of song
//   vox   how loud a singer is, if a listener asks for one
//   strict: true   nobody's own way with the tempo is heard here: the beat never moves
//   loop: true   the chords go round and never come home, and no phrase of the tune rests on its keynote
//   plans: [...]   names out of PLANS of melody.js: how eight bars of tune are built. Every eight bars are the same then
//   names: { a: 'Verse', ... }   what its sections are called
// Rhythms for tunes: put a style into RHYTHM of melody.js. Who takes over parts, and drum machines: put a row into CAST of cast.js.
import { GENRES as OLD } from '../genres.js';
import { CAST as BEFORE } from '../cast.js';
import { CAST } from './cast.js';
import { breakcore } from './breakcore.js';
import { house } from './house.js';
import { LOFI } from './lofi.js';
import { sovietwave } from './sovietwave.js';
import { phonk } from './phonk.js';
import { postrock } from './postrock.js';
import { shoegaze } from './shoegaze.js';
import { ambient } from './ambient.js';
import { pulse } from './pulse.js';
import { citypop } from './citypop.js';
import { hard } from './hard.js';
import { altrock } from './altrock.js';
import { jtrance } from './jtrance.js';
import { HELD, LATEST } from './career.js';
export const GENRES = { ...OLD, breakcore, lofi: LOFI, house, sovietwave, phonk, postrock, shoegaze, ambient, pulse, citypop, hard, altrock, jtrance };
for (const g of HELD) if (!LATEST[g]) delete GENRES[g];
/** The song that version 1 writes, as one kind among the new ones, where it won or tied in blind listening (listening/README.md, `genres`). What only the new entry has does not apply to it, so it is put back to nothing. `classic` of an entry: what is different all the same. */
const CLASSIC = { postrock: [3.2, { climb: 2, single: 1.4, portrait: 1.4, centre: .5, interlude: .2 }], shoegaze: [2.4, { single: 1.6, trip: 1.4, interlude: .4 }], house: [4.4, { single: 1.6, climb: 1.4, centre: .6 }], sovietwave: [4, { portrait: 1.4, night: 1.4, opening: 1.4 }], pulse: [1.3, { climb: 1.4, single: 1.4 }], breakcore: [1.6, { single: 1.2, climb: 1.2 }] };
for (const [genre, [w, roles]] of Object.entries(CLASSIC)) { const g = GENRES[genre]; g.feels.classic = { ...Object.fromEntries(Object.keys(g).filter(k => !['feels', 'live', 'levels', 'classic'].includes(k)).map(k => [k, undefined])), ...OLD[genre], levels: null, w, roles, ...g.classic }; CAST[genre + ' classic'] = BEFORE[genre]; }
/** What a kind of song adds to the levels of ../balance.js. levels: null   nothing, it is the song those were measured for. */
export const levelsOf = (genre, feel) => { const g = GENRES[genre], f = g.feels?.[feel]?.levels; return f === null ? {} : { ...g.levels, ...f }; };
/** The entry of a genre as one kind of song has it. */
export const kindOf = (genre, feel) => { const g = GENRES[genre], f = g?.feels?.[feel]; return f ? { ...g, ...f } : g; };
/** The kinds of song that can begin like this. start: a way of ways.js, plain: it has to begin with a motif, because it is a theme or has bars of its own. */
export const kinds = (genre, { start, plain, theme } = {}) => { const all = Object.entries(GENRES[genre].feels ?? {}), same = start ? all.filter(([, f]) => f.way === start) : []; return same.length ? same : all.filter(([, f]) => !((start || plain || theme) && f.way) && !(start && f.own) && !((theme || start) && f.theme === false) && !(theme === 'first' && f.theme === 'again')); };
