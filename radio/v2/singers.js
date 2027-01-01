// Who sings. Most bands have nobody; those who do have one singer, one voice and one way with words for a whole career. What is sung: fitted.js.
import { dice } from './theory.js';
/** OFF since 2026-12-26, until singers sound right and their words fit the tune (TODO.md, "Singers"): nobody has one. Who wants to hear them switches them on, singers() in edition.js. globalThis.SINGERS = true does it for tests, tools and `node radio/build.mjs singers`. 'women' or 'men': only those, the songs of the others are played without a singer, as all of them are when singers are off. */
export const singing = () => globalThis.SINGERS ?? false;
/** 'women', 'men', or nothing for everybody. */
export const only = () => typeof singing() === 'string' ? singing() : '';
/** Words are fitted to the tune by fitted.js, which won in blind listening wherever words could be heard. The older way of lyrics.js is there to compare with: `fit: false` in who.record.lyrics of one song, or globalThis.FITTED = false. */
export const fitted = how => how.fit ?? globalThis.FITTED ?? true;
/** How many of the artists who live in a genre have a singer. Not where the tune is made of single notes. */
export const SINGS = { jtrance: .98, anime: .5, dancepop: .45, shoegaze: .45, synthpop: .4, easy: .25, sovietwave: .25, liquid: .2, house: .2, trance: .15, lofi: .12, breakcore: .12, postrock: .1, phonk: .1, ambient: .06 };
/** Kinds of songs whose tune leaves nothing to sing. */
const BARE = { lofi: ['dusk'], house: ['dub', 'raw', 'bassline'], phonk: ['drive', 'club'], ambient: ['wires', 'bells'] };
export const sings = (genre, feel) => genre in SINGS && !BARE[genre]?.includes(feel);
/** tongue: a language of their own, in which titles are translated. words: English, the words the titles are made of. kana, english: syllables that sound like Japanese or English and mean nothing. */
const WAYS = { tongue: 4, words: 2.6, kana: 1.9, english: 1.5 };
/** One singer in four is a man: an octave lower, in the throat of a man (BODIES in src/styles.js). For variety, not as a cure for the high voices, which are still to be mended. Only among artists who are found by name: the others keep the singer and the tunes they were met with. */
const MEN = .25;
/** Where a singer is what the genre is about, it has a say in who that is. often: in how many of the songs, men: how many are, bright: how many times as many high, light voices as warm ones. */
const OWN = { jtrance: { often: [.94, 1], men: 0, bright: 1e6, ways: { tongue: 3, words: 3, kana: 3, english: .6 } } };
const manSings = (id, home) => id.startsWith('_') && dice(`singer|${id}|kind`).chance(OWN[home]?.men ?? MEN);
/** Genres in which no man sings. */
export const NO_MEN = Object.keys(OWN).filter(g => OWN[g].men === 0);
/** The singer of an artist, or null: { voice, way, often: in how many of the songs that can be sung, size: of the throat, against the voice as it is, seed, body: 'man', or not there, high: their tunes may lie where a small throat is at ease (rangeFor in styles.js) }. */
export function singer(id, home) {
  if (!singing()) return null; const D = name => dice(`singer|${id}|${name}`); if (!D('there').chance(SINGS[home] ?? 0)) return null;
  if (only() && manSings(id, home) !== (only() === 'men')) return null; const { often = [.7, 1], bright = 1.1, ways = WAYS } = OWN[home] ?? {}; return { voice: D('voice').weigh([['clear', bright], ['natural', 1]]), way: D('way').weigh(Object.entries(ways)), often: +D('often').range(...often).toFixed(2), size: +D('size').range(.972, 1.028).toFixed(3), seed: D('seed').int(1, 900), ...(id.startsWith('_') && (manSings(id, home) ? { body: 'man' } : { high: true })) };
}
/** Has this artist a singer, whether or not singers are on? who: 'women' or 'men', if only those count. */
export const hasSinger = (id, home, who) => dice(`singer|${id}|there`).chance(SINGS[home] ?? 0) && (!who || manSings(id, home) === (who === 'men'));
/** What the page calls the voice of a singer. */
export const voiced = ({ voice, body }) => body === 'man' ? { clear: 'A deep, clear voice', natural: 'A deep, warm voice' }[voice] : { clear: 'A high, light voice', natural: 'A warm voice' }[voice];
export const SINGING = { tongue: 'in a language of their own, which the page translates', words: 'in English', kana: 'in words that sound like Japanese and mean nothing', english: 'in words that sound like English and mean nothing' };
