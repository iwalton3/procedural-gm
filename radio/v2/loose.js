// Small words that do not wait for their note. In English a light syllable stands where talk would put it between two heavy ones, up to 40 to 80 ms from its note, by the habit of the singer; heavy ones, and the first and the last of a line, stay. The score does not change: `loose` stands beside a word, in seconds, and only the one who sings it looks at it (breaths() in src/stream.js), so links bring what they brought (frozen.js).
// Heard on 31 December ("Small words"): two picks of four passages for it, none against; docs/research/how-consonants-work.md, 5b.
import { SECS, STRETCHES as X } from '../../src/plan.js';
import { rng } from '../../src/dsp.js';
const VOWEL = /^(IY|IH|EH|AE|AA|AO|AH|UH|UW|ER|EY|AY|OW)$/, SMALL = /\b(the|and|you)\b/i;
/** Real English, not one of the languages that only sound like it: those have no "the". */
export const english = lines => (lines ?? []).filter(l => SMALL.test(l.text ?? '')).length > 2;
/** Most seconds from the note, everybody their own. */
export const looseness = seed => .04 + .04 * rng(seed * 331 + 17)();
/** When the vowels of these syllables would come if they were said, seconds: score() of src/speak.js without its dice. */
function said(H) {
  let now = 0; const n = H.length; return H.map((h, k) => { const ph = h.ph.split(' '), nuc = Math.max(0, ph.findIndex(p => VOWEL.test(p))), small = !h.heavy && !h.inner && !H[k + 1]?.inner, ends = !H[k + 1]?.inner; let many = 1; for (let i = k; H[i]?.inner; i--) many++; for (let i = k + 1; H[i]?.inner; i++) many++; let at = now;
    ph.forEach((p, j) => { const v = j === nuc, coda = j > nuc, x = v ? (h.heavy ? X.strong : 0) + (small ? X.small : 0) + (k === n - 2 ? X.before : 0) + (j === ph.length - 1 && ends ? X.open : 0) + X.many * (Math.min(4, many) - 1) : (!coda && h.heavy ? X.on : 0) + ((coda ? ph.length - nuc > 2 : nuc > 1) ? X.pair : 0) + (coda ? X.coda : 0) + (small ? X.smallc : 0); if (v) at = now; now += Math.max(.028, (SECS[p] ?? .07) * 1.09 * Math.exp(x)); }); return at; });
}
/** The same words, `loose` beside the light ones that move. spb: seconds per beat. */
export function loose(words, lines, spb, seed) {
  if (!english(lines)) return words; const most = looseness(seed), out = words.map(w => w);
  for (const l of lines) {
    const I = words.flatMap((w, i) => w.t >= l.t - .01 && w.t < l.t + l.d - .01 && !w.held ? [i] : []), H = I.map(i => words[i]), n = H.length; if (n < 3 || H.some(h => !h.ph)) continue; const R = said(H), fixed = H.flatMap((h, q) => !q || q === n - 1 || h.heavy ? [q] : []);
    H.forEach((h, q) => { if (fixed.includes(q)) return; const a = fixed.findLast(x => x < q), b = fixed.find(x => x > q), to = H[a].t + (R[q] - R[a]) * (H[b].t - H[a].t) / (R[b] - R[a]), by = Math.max(-most, Math.min(most, (to - h.t) * spb)), before = words[I[q] - 1]; if (Math.abs(by) < .005 || h.d * spb - by < .06 || before.d * spb + by < .06) return; out[I[q]] = { ...h, loose: +by.toFixed(3) }; });
  }
  return out;
}
