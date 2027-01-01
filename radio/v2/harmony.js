// Chords of version 2: the progressions of version 1 by name, or a genre's own. A genre may have `harmony: (r, mode) => ({ a, c, lift, bridge, ... })`, in the shape that ../harmony.js gives.
import { harmony as old, home } from '../harmony.js';
export { home };
export const harmony = (r, by, mode) => typeof by === 'function' ? by(r, mode) : old(r, by, mode);

/** How often a song borrows a chord: more where the chords go round and never leave their scale, never where there is one chord or where nearly every chord is borrowed already. */
const LENDS = { acid: 0, pulse: 0, easy: 0, liquid: 0, citypop: 0, ambient: .35, altrock: .4, lofi: .4, phonk: .4, postrock: .45, shoegaze: .4, hard: .35, house: .3, breakcore: .35 };
export const lending = genre => LENDS[genre] ?? .2;
/** What a chord may give way to: [chord, how gladly], by scale. The chord on the same step, or the one that is nearest to it, from a darker or a lighter scale. Nothing is darker than minor except what uneasy.js does. */
const DARKER = { major: { 4: ['4m', 5], '2m': ['4m', 1.5], '6m': ['b6', 1] }, lydian: { 2: ['2m', 3], '6m': ['4', 1] }, mixolydian: { 4: ['4m', 4], '2m': ['4m', 1] }, dorian: { 4: ['4m', 4], '2m': ['b6', 1.5] }, minor: {} }, LIGHTER = { major: { '2m': ['2', 3], '3m': ['3', 3] }, lydian: { '3m': ['3', 2] }, mixolydian: { '5m': ['5', 4], '2m': ['2', 1.5] }, dorian: { '5m': ['5', 4] }, minor: { '4m': ['4', 5], '5m': ['5', 3], b6: ['4', 1] } };
const TOP = { m: { M7: 'm7', M9: 'm9', add9: 'madd9', 7: 'm7', 9: 'm9', 6: 'm6', 69: 'm69', '': 'm' }, '': { m7: '7', m9: '9', madd9: 'add9', m11: '9', m6: '6', m69: '69', m: '' } };
/** '4M9/1' with '4m' -> '4m9/1': what stood on top of the chord stays there where it can. */
function swap(word, to) { const m = /^([b#]?\d)([^/]*)(\/.*)?$/.exec(word), [, root, minor] = /^([b#]?\d)(m?)/.exec(to); if (/b5|dim/.test(to) || root !== m[1]) return to; const q = TOP[minor][m[2]]; return q === undefined ? null : root + q + (m[3] ?? ''); }
/** One chord of the hook comes from the scale next door, once one knows how it goes: a surprise is liked where one was sure (docs/research/liked.md), and it is a lever for the mood that leaves the scale alone. Never in the first eight bars, never in the last two where a song comes home or changes its key.
 *  secs: the sections of compose(), whose text it changes. light: under 0 darker, over 0 lighter. Gives the sentence for "What it did", or null if no chord can. */
export function lend(secs, { light, mode, kind, r }) {
  const T = (light < 0 ? DARKER : LIGHTER)[mode], plain = w => /^([b#]?\d)(m(?!a))?/.exec(w)[0], H = secs.filter(s => s.role === kind), rounds = H.flatMap((s, i) => i || s.bars >= 16 ? [{ s, from: s.bars - 8 }] : []).filter(x => x.from >= 0 && x.from % 8 === 0); if (!rounds.length) return null;
  const once = r.chance(.5), use = once ? rounds.slice(-1) : rounds, words = use[0].s.text.split(' ').slice(use[0].from), end = use.some(x => x.s.closed || x.s.next && x.s.next.up !== x.s.up) ? 5 : 7, can = words.map((w, i) => { const t = T[plain(w)], n = !t || i > end || w.includes('+') || /sus|dim|b5/.test(w) ? null : swap(w, t[0]); return [{ i, was: w, now: n }, n && n !== w ? t[1] * (i > 2 ? 1.5 : 1) : 0]; }).filter(x => x[1]); if (!can.length) return null;
  const { i, was, now } = r.weigh(can); let from = i, to = i; while (words[from - 1] === was) from--; while (to < end && words[to + 1] === was) to++; if (to > from) from = Math.max(from + Math.ceil((to - from + 1) / 2), 1);   // a chord that is held for long turns in its second half
  let n = 0; for (const { s, from: at } of use) { const L = s.text.split(' '); if (L[at + from] !== was) continue; for (let k = from; k <= to; k++) if (L[at + k] === was) { L[at + k] = now; n++; } s.text = L.join(' '); }
  return n ? `${once || use.length === 1 ? 'Once, late in the song,' : 'Whenever the hook comes back'} one of its chords ${/^[b#]?\dm/.test(was) === /^[b#]?\dm/.test(now) ? `comes from a ${light < 0 ? 'darker' : 'lighter'} scale` : `turns ${light < 0 ? 'minor' : 'major'}`}.` : null;
}
