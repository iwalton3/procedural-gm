// A station: one word that holds an endless, numbered playlist. Song 12 is always song 12. Genres that came later are slotted in between the old songs and have a letter for each
// batch: 12, 12a, 13. So nothing that people have written down ever moves, and a station without the new genres is the old one. A filter skips songs, it never renumbers them.
import { GENRES } from './genres.js';
import { title } from './title.js';
import { dice } from './theory.js';
/** The first seven songs of every round bring one of each of these. Never change the list: add genres as a new batch. */
const FIRST = ['synthpop', 'dancepop', 'trance', 'easy', 'lofi', 'liquid', 'arcade'], K = FIRST.length;
/** By letter, up to seven genres each. A batch that is out is finished too. */
const LATER = { a: ['anime', 'ambient', 'pulse', 'acid'], b: ['house', 'sovietwave', 'breakcore', 'phonk', 'postrock', 'shoegaze', 'witchhouse'] };
export const ORDER = [...FIRST, ...Object.values(LATER).flat()];
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789', MARKS = ['', ...Object.keys(LATER)], round = (seed, b) => dice(`${seed}|station|${b}`).shuffle(FIRST), split = id => { const [, n, mark] = /^(\d+)([a-z]?)$/.exec(id); return [+n, mark]; };
function genre(seed, n, mark) {
  const b = Math.floor((n - 1) / K), i = (n - 1) % K; if (mark) return dice(`${seed}|station ${mark}|${b}`).shuffle(Array.from({ length: K }, (_, j) => LATER[mark]?.[j] ?? null))[i];
  const list = round(seed, b); if (b && round(seed, b - 1)[K - 1] === list[0]) [list[0], list[1]] = [list[1], list[0]]; return list[i];   // never the same genre twice in a row
}
/** Song 12 or '12a' of a station: { n, genre, seed }. null: nothing was slotted in there. */
export function track(seed, id) { const [n, mark] = split(id), g = n >= 1 && genre(seed, n, mark); if (!g) return null; const r = dice(`${seed}|song|${id}`); return { n: mark ? n + mark : n, genre: g, seed: Array.from({ length: 6 }, () => r.pick(LETTERS)).join('') }; }
/** Which of two songs comes first: a number to sort by. */
export const position = id => { const [n, mark] = split(id); return n * MARKS.length + MARKS.indexOf(mark); };
const step = (seed, id, by, mix) => { for (let p = Math.max(position(id) + by, by > 0 ? MARKS.length : 0); p >= MARKS.length; p += by) { const t = track(seed, Math.floor(p / MARKS.length) + MARKS[p % MARKS.length]); if (t && mix.includes(t.genre)) return t; } return null; };
/** The next song of these genres after song id (0: the first of all). */
export const after = (seed, id, mix) => step(seed, id, 1, mix);
/** The one before it, or null. */
export const before = (seed, id, mix) => step(seed, id, -1, mix);
export const named = t => ({ ...t, title: title(dice(`${t.seed}|title`)), genreName: GENRES[t.genre].name });
