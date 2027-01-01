// What becomes of an artist: the genre they live in, and albums that follow from each other. Not a script but dice again: every kind of album is more or less likely by where somebody is, how restless they are, and what came before. A third of all artists
// have no such story and go on as they please. From the study in experiments/persona (docs/research/try-persona.md). The page only says what can be proven in the finished songs: radio/v2/test/career.test.js.
import { dice } from './theory.js';
import { isLate, isName } from './names.js';
/** The genre somebody lives in, and how many live there. Witch house is left out until it is better. */
export const HOMES = { synthpop: 1, dancepop: 1, trance: 1, easy: 1, lofi: 1, liquid: 1, arcade: 1, acid: .8, anime: .8, house: 1, sovietwave: 1, breakcore: .8, phonk: .8, postrock: 1, shoegaze: 1, ambient: .9, pulse: .7 };
/** Genres that came later, with who is next to them. Only people who are found by name (names.js) live there or go there, and a die of its own decides it: so the older ones all stay where they were, and most of the named ones too. */
export const NEWER = { citypop: { w: 1, next: ['synthpop', 'easy', 'house'], by: ['synthpop', 'sovietwave', 'easy'] }, hard: { w: .55, next: ['trance', 'breakcore', 'phonk'], by: ['trance', 'breakcore'] }, altrock: { w: 1, next: ['shoegaze', 'postrock', 'anime'], by: ['shoegaze', 'postrock', 'anime'] } };
/** And later still: genres whose people have names of a kind that was not there before (names.js). So nobody had to move for them, no code that was given out plays another song, and the stations called radio-... keep the twenty genres they were made of. by: who of these people, once they have left, is still next to it. */
const LATER = { jtrance: { w: 1, next: ['trance', 'anime', 'dancepop', 'synthpop'], by: ['trance', 'anime', 'dancepop', 'synthpop'] } };
/** Still being worked on (jtrance was, on 2026-12-28): no page knows these genres, not by a code either, and every station is what it is without them. WORKSHOP=1 before node, or `node radio/build.mjs workshop`, has them. */
export const HELD = [], LATEST = Object.fromEntries(Object.entries(LATER).filter(([g]) => globalThis.WORKSHOP || globalThis.process?.env?.WORKSHOP || !HELD.includes(g)));
const all = o => Object.values(o).reduce((s, x) => s + (x.w ?? x), 0);
export const homesOf = id => isName(id) ? { ...HOMES, ...Object.fromEntries(Object.entries({ ...NEWER, ...LATEST }).map(([g, x]) => [g, x.w])) } : HOMES;
export const homeOf = id => { if (Object.keys(LATEST).length && isLate(id)) return dice(`artist|${id}|latest`).weigh(Object.entries(LATEST).map(([g, x]) => [g, x.w])); if (isName(id)) { const r = dice(`artist|${id}|later`); if (r.chance(all(NEWER) / (all(HOMES) + all(NEWER)))) return r.weigh(Object.entries(NEWER).map(([g, x]) => [g, x.w])); } return dice(`artist|${id}|home`).weigh(Object.entries(HOMES)); };
/** Genres that share a listener with each: where an album goes for a song or two, the nearest first. Nobody visits witch house for now. */
export const NEXT = { synthpop: ['sovietwave', 'dancepop', 'ambient'], dancepop: ['house', 'synthpop', 'anime'], trance: ['acid', 'ambient', 'dancepop'], easy: ['lofi', 'pulse', 'ambient'], lofi: ['easy', 'ambient', 'house'], liquid: ['breakcore', 'ambient', 'lofi'], arcade: ['synthpop', 'anime', 'breakcore'], anime: ['dancepop', 'arcade', 'synthpop'], ambient: ['pulse', 'postrock', 'sovietwave'], pulse: ['ambient', 'house', 'easy'], acid: ['trance', 'house', 'ambient'], house: ['dancepop', 'acid', 'lofi'], sovietwave: ['synthpop', 'ambient', 'shoegaze'], breakcore: ['liquid', 'ambient', 'arcade'], phonk: ['house', 'lofi', 'ambient'], postrock: ['shoegaze', 'ambient', 'sovietwave'], shoegaze: ['postrock', 'ambient', 'sovietwave'], witchhouse: ['phonk', 'ambient', 'sovietwave'] };
/** The same for one artist: the newer genres come second, so that the nearest one stays the nearest. */
export const nextOf = (home, id = '') => { const own = NEWER[home] ?? LATEST[home]; if (own) return own.next; if (!isName(id)) return NEXT[home]; const near = isLate(id) ? { ...LATEST, ...NEWER } : NEWER, more = Object.keys(near).filter(g => near[g].by.includes(home)); return more.length ? [NEXT[home][0], ...more, ...NEXT[home].slice(1)] : NEXT[home]; };
/** Genres where a quiet album can be made without going anywhere else. */
const QUIET = ['ambient', 'easy', 'lofi', 'pulse', 'postrock'], round = x => +x.toFixed(2);
/** The kinds of album, by how much they change of an artist (artist.js, STEP). */
export const LIKE = { first: 'first', rough: 'first', settled: 'settled', polished: 'settled', remix: 'settled', onward: 'onward', quiet: 'onward', bare: 'onward', departure: 'departure', pivot: 'departure', home: 'home', return: 'home' };
/** The albums of somebody who has a story: [{ kind, home: the genre they live in now, rough: 0 to 1, of: numbers of the albums that are played by others }], or null.
 *    rough     the first one, in a hurry         polished  the first one after it that is not     pivot   from here on they live in a neighbouring genre     return  the first genre again, and the theme of the first album
 *    remix     songs of the last two albums      quiet     slow and sparse, more likely late       bare    fewer players, first takes                         first, settled, onward  as with everybody */
export function career(id, count) {
  const D = name => dice(`arc|${id}|${name}`), restless = D('restless')(), first = homeOf(id), out = []; let home = first, rough = 0; if (D('none').chance(.34)) return null;
  for (let n = 1; n <= count; n++) {
    const r = D('album ' + n), u = (n - 1) / Math.max(4, count - 1), before = out.map(x => x.kind), was = out.at(-1), away = home !== first, since = n - 1 - out.findLastIndex(x => ['pivot', 'quiet', 'return'].includes(x.kind)), once = k => !before.includes(k);
    const kind = n === 1 ? r.weigh([['rough', .36], ['first', .64]]) : r.weigh([['onward', 2], ['settled', 1.4], ['polished', out[0].kind === 'rough' && once('polished') ? n === 2 ? 1 : 4 : 0], ['pivot', n < 3 || before.filter(k => k === 'pivot').length > 1 || since < 2 ? 0 : .3 + 1.8 * restless], ['remix', n < 3 || !once('remix') || was.kind === 'quiet' ? 0 : .7], ['quiet', n < 3 || !once('quiet') ? 0 : .2 + 1.6 * u * u], ['return', n > 3 && once('return') && (away || !once('quiet')) ? 1.8 : 0], ['bare', n > 3 && once('bare') && was.rough < .2 ? .7 : 0]]);
    if (kind === 'pivot') home = r.pick(nextOf(home, id).filter(g => homesOf(id)[g] && g !== first).slice(0, 2)) ?? home; if (kind === 'return') home = first;
    rough = kind === 'rough' ? round(r.range(.6, .95)) : kind === 'bare' ? round(r.range(.5, .75)) : ['polished', 'return', 'remix'].includes(kind) ? 0 : rough * .3 < .15 ? 0 : round(rough * .3); const calm = kind === 'quiet' && !QUIET.includes(home) && r.chance(.45) ? nextOf(home, id).find(g => QUIET.includes(g) && HOMES[g]) : null;
    out.push({ kind, home: calm ?? home, rough, ...(kind === 'remix' && { of: out.map((x, i) => [x, i + 1]).filter(([x]) => x.kind !== 'remix').slice(-2).map(x => x[1]) }) });
  } return out;
}
