// Tunes for a throat. On since "slightly more pleasant" ("Songs and players"); off with globalThis.THROAT = false, or who.throat = false for one song. Only where somebody sings, and only for artists who are found by name.
// Our sung lines moved like the tunes of keyboards: 2.9 half steps from note to note, where sung melodies in the charts move by 2.0 to 2.3, and no higher on a strong beat than beside it. A sung line has been described to us as "almost like monotone talking that is modulated up and down to agree with the music", with long movements up and down and small ones on the words.
// So the contour of a motif is thrown by other dice and judged otherwise (contour), and fit() in melody.js finds its keys with leaps that cost more (LEAPS). Its rhythm stays what it was. Smoother tunes lost three blind pairs, but those were instruments. Sources and numbers: docs/research/form.md
import { isName } from './names.js';
export const throaty = who => (who?.throat ?? globalThis.THROAT ?? true) && isName(String(who?.taste?.seed ?? ''));
/** What a step of a half steps costs a voice in fit(), beyond what it costs everybody. w: what the contour wanted, in steps of the scale. */
export const LEAPS = (a, w) => Math.max(0, a - 4) * 1.1 + (a > 7 ? 3 : 0) + (Math.abs(w) < 2 ? Math.max(0, a - 2) * 1.5 : 0);
/** How the next note moves, in steps of the scale: the same one again and small steps; a leap goes up more easily than down. */
const MOVES = [[0, 5.2], [-1, 5], [1, 4.4], [-2, 1.7], [2, 1.5], [3, .8], [4, .45], [-3, .35], [5, .15], [-4, .1]], sum = a => a.reduce((x, y) => x + y, 0);

/** What share of a contour should stay on its note: a verse talks more, a chorus has fewer words and wider steps, as in the charts. */
export const TALK = { theme: .24, verse: .42, both: .33 };
/** How well a contour sits in a throat, and whether one would know it again. hits: [{ t, d }] over two bars. */
export function sits(s, hits, bar, talk = TALK.both) {
  const d = s.slice(1).map((x, i) => x - s[i]), n = d.length, strong = h => h.t % bar === 0 || bar === 4 && h.t % 2 === 0 ? 1 : h.t % 1 === 0 ? .5 : 0, hi = Math.max(...s), lo = Math.min(...s), same = d.filter(x => !x).length / n, leaps = d.map((x, i) => [x, i]).filter(([x]) => Math.abs(x) > 2), mid = sum(s) / s.length, top = s.indexOf(hi); let q = 0;
  q -= Math.abs(same - talk) * 5 + (new Set(s).size < 3 ? 3 : 0) + Math.max(0, hi - lo - 5) * 1.6 + Math.max(0, 3 - (hi - lo)) * 1.4; d.forEach((x, i) => { if (!x && !d[i + 1] && !d[i + 2] && i + 2 < n) q -= 2; });   // talking on one note, but not all the time
  q -= Math.abs(leaps.length - .8) * 1.3; for (const [x, i] of leaps) q += (x > 0 ? .5 : -.9) + (i + 1 < n ? d[i + 1] <= 0 && d[i + 1] > -3 === x > 0 ? .8 : -1 : -1.2) + (strong(hits[i + 1]) + (hits[i + 1].d >= .9 ? .5 : 0)) * .7;   // up, onto a syllable that counts, and gently away from it
  if (s.filter(x => x === hi).length < 3) q += .5; q += (strong(hits[top]) + (hits[top].d >= .75 ? .6 : 0)) * .9;   // songwriters put stressed syllables on the highest notes, on strong beats and on long notes
  d.forEach((x, i) => { q += .22 * Math.sign(x) * Math.sign(strong(hits[i + 1]) - strong(hits[i])); }); q += s.at(-1) < mid ? .9 : s.at(-1) > mid + 1 ? -.7 : 0; if (n && Math.abs(d[n - 1]) > 2) q -= 1;   // a line lets go at its end
  const turns = d.filter(Boolean).slice(1).filter((x, i) => x * d.filter(Boolean)[i] < 0).length; return q - Math.max(0, turns - 2) * .9 - (turns ? 0 : 1.2);
}
/** The steps of a motif for a throat. D: dice of its own, talk: see TALK. artist: what somebody likes about a contour counts for half. */
export function contour({ D, talk }, hits, bar, artist) { const all = Array.from({ length: 220 }, () => { const s = [0]; for (let i = 1; i < 12; i++) s.push(s[i - 1] + D.weigh(MOVES)); return (artist?.finger?.(s) ?? s).slice(0, hits.length); }), more = artist?.contours(all); return D.pick(all.map((s, i) => ({ s, q: sits(s, hits, bar, talk) + (more?.[i] ?? 0) * .5 })).sort((a, b) => b.q - a.q).slice(0, 6)).s; }

// ---------------------------------------------------------------- a rhythm for a throat. It won ("Voice clinic 5"). Off: globalThis.SPEECH = false, who.speech = false for one song, or speech: false in the table of a genre (or of a kind of song)
// The rhythm of a motif is thrown for instruments: in 38% of the stretches between two rests there were one or two notes (4% in songs whose words were set by hand), and in 41% a long note came right after another long one (13%). A sentence needs three syllables and more
// before the next stop, and English has a light one after nearly every heavy one. So a rhythm is not thrown anew but said as somebody would say it: spoken() closes rests around loose notes, and lets a short note lead from a long one into the next. Numbers: docs/research/lyrics.md, "A rhythm for a throat"
export const speaking = (who, g) => (who?.speech ?? globalThis.SPEECH ?? g?.speech ?? true) && isName(String(who?.taste?.seed ?? ''));
/** How somebody says one tune, everywhere it comes: D(name) gives dice of the song or of the theme of its album. loose: it means to be in pieces. into: what the short note before a long one is, the same note once more, the next one already, or one in between. */
export const saying = D => { const r = D('speech'); return { loose: r.chance(.1), into: r.weigh([['same', 4], ['next', 3], ['between', 3]]), bare: Array.from({ length: 32 }, () => r.chance(.14)) }; };
const PAUSE = .25, LONG = .55, QUICK = .2;
/** Rests go where they leave one or two notes alone. A line that gets longer than eleven notes by that stops for breath after its longest note instead, and if it has none, the rest stays. most: seconds of rest that can be sung over. */
export function unbroken(notes, spb, most = 1.4) {
  const N = notes.map(n => ({ ...n })), gap = i => (N[i + 1].t - N[i].t - N[i].d) * spb, stay = new Set();
  for (let tries = 0; tries < 80; tries++) {
    const E = N.flatMap((n, i) => i === N.length - 1 || gap(i) > PAUSE ? [i] : []), size = E.map((e, k) => e - (E[k - 1] ?? -1)); let best = -1, least = most; E.forEach((e, k) => { if (k === E.length - 1 || stay.has(e) || size[k] > 2 && size[k + 1] > 2 || N[e].own) return; if (gap(e) < least) { least = gap(e); best = k; } }); if (best < 0) break;
    const e = E[best], from = (E[best - 1] ?? -1) + 1, to = E[best + 1]; if (to - from + 1 > 11) { let cut = -1; for (let i = from + 2; i <= to - 3; i++) if (i !== e && !N[i].own && N[i].d * spb > .55 && (cut < 0 || N[i].d > N[cut].d)) cut = i; if (cut < 0) { stay.add(e); continue; } N[cut].d -= (PAUSE + .05) / spb; }
    N[e].d = N[e + 1].t - N[e].t; } return N;
}
/** Notes { t, d, s } in beats -> the same ones, as somebody would say them. What it does to a note hangs on that note, its neighbours and its place in two bars only, so a motif that comes back does so with the same rhythm. Notes that are somebody's own (own) stay.
 *  sung: a voice has them, which cannot say two syllables within a fifth of a second: the weaker of two such notes goes. */
export function spoken(notes, how, { bar, spb, sung, marks = [] }) {
  if (!how || notes.length < 3) return notes; let N = [...notes].sort((a, b) => a.t - b.t); const small = [.25, .5, 1].find(e => e * spb >= QUICK), on = t => t % bar === 0 ? 3 : t % 2 === 0 ? 2 : t % 1 === 0 ? 1 : 0;
  if (sung) { const K = []; for (const n of N) { const k = K.at(-1); if (!k || (n.t - k.t) * spb >= QUICK - .005 || n.own) { K.push({ ...n }); continue; } if (on(n.t) > on(k.t) && !k.own) { K.pop(); const p = K.at(-1); if (p && k.t - p.t - p.d < .05) p.d = n.t - p.t; K.push({ ...n }); } else { k.d = Math.max(k.d, n.t + n.d - k.t); if (n.last) k.last = true; } } N = K; }
  if (!how.loose) N = unbroken(N, spb); const out = [];
  N.forEach((n, i) => { const x = N[i + 1]; if (!x || n.own || x.t - n.t - n.d > .02 || n.d * spb < LONG || x.d * spb < LONG && !(n.d * spb > 1.3) || n.d < 2 * small || how.bare[Math.round((n.t % (2 * bar)) * 4) % 32]) { out.push(n); return; } const by = x.s - n.s; out.push({ ...n, d: n.d - small }, { t: n.t + n.d - small, d: small, ...(n.s !== undefined && { s: how.into === 'next' ? x.s : how.into === 'between' && Math.abs(by) > 1 ? n.s + Math.round(by / 2) : n.s }), said: true }); });
  // a line does not end on two quick notes: the last word gets the time of both
  if (sung) { const starts = breaths(out, marks, spb).map(m => m.t); for (let i = out.length - 1, from; i > 3; i = from - 1) { from = i; while (from > 0 && out[from].t - out[from - 1].t - out[from - 1].d <= PAUSE / spb && !starts.some(t => Math.abs(t - out[from].t) < .01)) from--; const a = out[i - 1], z = out[i]; if (i - from > 3 && !z.own && !a.own && z.d * spb < .42 && a.d * spb < .42 && z.t - a.t - a.d < .02) out.splice(i - 1, 2, { ...z, t: a.t, d: z.t + z.d - a.t }); } }
  return out;
}
/** Where the lines of a tune begin for somebody who sings it: up to three quick notes that lead into a phrase belong to it, and the breath comes before them. marks: [{ t, how }], N: notes { t, d } in the same time. */
export const breaths = (N, marks, spb) => marks.map(m => { const at = N.findIndex(n => n.t >= m.t - .01); let i = at; while (i > 0 && at - i < 3 && N[i - 1].d * spb < .42 && N[i].t - N[i - 1].t - N[i - 1].d < .02) i--; return i > 0 && i < at && N[i - 1].d * spb >= .42 ? { ...m, t: N[i].t } : m; });
