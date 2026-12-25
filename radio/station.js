// A station: one word that holds an endless, numbered playlist. Song 12 is always song 12: a filter skips songs, it never renumbers them, and any song is found without going through the ones before it.
import { GENRES } from './genres.js';
import { title } from './title.js';
import { dice } from './theory.js';
/** What the word 'station' plays, and in which order the dice see it. People keep these codes: give a new genre a new word ('station2') instead of adding it here. */
export const ORDER = ['synthpop', 'dancepop', 'trance', 'easy', 'lofi', 'liquid', 'arcade'];
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789', K = ORDER.length, round = (seed, b) => dice(`${seed}|station|${b}`).shuffle(ORDER);
/** Song n of a station, from 1 on. Every seven songs bring each genre once, and never the same one twice in a row. */
export function track(seed, n) {
  const b = Math.floor((n - 1) / K), list = round(seed, b); if (b && round(seed, b - 1)[K - 1] === list[0]) [list[0], list[1]] = [list[1], list[0]];
  const r = dice(`${seed}|song|${n}`), song = Array.from({ length: 6 }, () => r.pick(LETTERS)).join(''); return { n, genre: list[(n - 1) % K], seed: song };
}
/** The nearest song of these genres from number n on, going up (step 1) or down (step -1). null: there is none before the first. */
export function along(seed, n, step, mix) { for (; n >= 1; n += step) { const t = track(seed, n); if (mix.includes(t.genre)) return t; } return null; }
export const named = t => ({ ...t, title: title(dice(`${t.seed}|title`)), genreName: GENRES[t.genre].name });
