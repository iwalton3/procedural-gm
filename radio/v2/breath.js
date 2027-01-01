// How a tune breathes. Before this nearly every tune in every genre went busy bar, resting bar, because a motif has two bars and the second one ends in rests, and hardly any phrase led into the next one.
// Two questions, asked once for a song's theme and once for its other tune, and answered like those in craft.js: how all songs answer, how a genre does, what an artist is fond of. Only for artists who are found by name.
//   way   two    as it was: the busy bar, then the quiet one                    late   the long notes first, and the quick bar runs on into the next phrase
//         half   the same, half a bar later: the band has the first beats       one    a single bar, said again at once, and only then in full
//         long   four bars in one breath, twice                                 three  three bars, three bars, and two to come home
//         soar   at half speed first, then as fast as it was meant
//   lead  two or three small notes that lead into a phrase: every one, or every other one
// The first bar of the motif comes back in all of them within eight bars: that is what makes a tune a tune. Numbers and reasons: docs/research/form.md
import { clamp, dice } from './theory.js';
import { motif } from './melody.js';
import { isName } from './names.js';
import { TALK } from './throat.js';
/** globalThis.BREATH, for tests and to compare with: false is how it was, { theme: 'long', verse: 'two', lead: 'all' } asks for something instead of the dice. */
const asking = () => globalThis.BREATH ?? true;
const WAYS = { two: .27, late: .15, half: .13, one: .15, long: .14, three: .04, soar: .06 }, LEADS = { '': .42, some: .34, all: .24 };
/** How many times as likely a genre is to do it. Loops and patterns live from saying the same thing at once; calm music has the longer breath. */
const GENRE = { house: { two: 1.3, one: 1.5, long: .5, soar: .3 }, acid: { two: 1.2, one: 2, long: .3, soar: 0, three: 1.5 }, pulse: { two: 2, long: .5, soar: 0 }, phonk: { one: 1.6, long: .6, soar: .4 }, trance: { long: 1.5, soar: 2 }, dancepop: { one: 1.7, half: 1.3 }, synthpop: { half: 1.3 }, anime: { long: 1.6, soar: 1.5 }, arcade: { one: 1.5, soar: .3 }, easy: { long: 1.7, late: 1.3, one: .5, soar: 0 }, lofi: { late: 1.6, half: 1.4, one: .6 }, ambient: { late: 1.6, one: .4, soar: 0 }, postrock: { long: 1.8, late: 1.4, one: .6, soar: .6 }, shoegaze: { long: 1.5, soar: 1.4 }, sovietwave: { long: 1.4 }, citypop: { half: 1.6, late: 1.3 }, liquid: { late: 1.4, soar: 1.4 }, breakcore: { soar: 1.8, one: 1.3 }, hard: { one: 1.6, soar: 1.3 }, jtrance: { two: 3.4, one: 1, long: .5, soar: 1.4, three: 0, late: 0, half: 0 }, altrock: { late: 1.3, one: 1.2 } };
const LEADING = { acid: { '': 1.8 }, pulse: { '': 12 }, ambient: { '': 3 }, house: { '': 1.6 }, easy: { '': .7 }, citypop: { '': .7 }, jtrance: { '': 6 }, altrock: { '': .8 }, anime: { '': .8 } }, PULL = [0, .4, 1.1, 1.8];
/** Where the first two bars come back, so that craft.js may bring them back note for note: 1 is bar three, 2 is bar five. */
const BACK = { two: [1, 2], late: [1, 2], half: [], one: [2], long: [2], three: [], soar: [] };
const SAYS = { late: 'holds its long notes first, and its quick bar runs on into the next phrase', half: 'always comes in half a bar late', one: 'has a single bar that is said again at once', long: 'takes four bars in one breath', three: 'goes three bars, three bars, and two to come home', soar: 'is said at half speed first, and then as fast as it was meant' };
const RUNS = [[1, [-2, -1]], [1, [2, 1]], [.8, [-4, -2]], [.8, [0, 0]], [.7, [-3, -2, -1]], [.5, [0, 1]], [.4, [-1, 0, -1]]];

const cut = (N, a, z) => N.filter(n => n.t >= a - .01 && n.t < z - .01).map(n => ({ ...n, t: n.t - a, d: Math.min(n.d, z - n.t) })), at = (N, t, up = 0) => N.map(n => ({ ...n, t: n.t + t, s: n.s + up })), plain = N => N.map(({ own, ...n }) => n), mean = L => L.reduce((s, n) => s + n.s, 0) / L.length;
/** A long note to rest on, and two steps that lead to it out of the first notes of a bar. */
const home = (A, bar, r) => { const N = plain(A).filter(n => n.t < bar - .3).slice(0, 4), side = r.chance(.68) ? 1 : -1, k = N.length; return [...N.map((n, i) => ({ ...n, s: i === k - 1 ? side : i === k - 2 && k > 2 ? side * 2 : n.s, ...(i === k - 1 && { d: Math.min(1, bar - n.t) }) })), { t: bar, d: bar * .75, s: 0, last: true }]; };
/** The same bar with other last notes. */
const bent = (A, r) => { const k = Math.max(1, A.length - 2), by = r.pick([-2, -1, 1, 2]); return A.map((n, i) => i < k ? n : { ...n, s: n.s + by * (i - k + 1) }); };

/** Every way, for eight bars and for four, or null: [[from bar, how many, notes, how it is described], ...]. m: { a, b, c, bar }: the first bar of the motif, its second one, and another busy one that goes on from the first. again: the second time in one section. */
const BUILD = {
  late: ({ a, b, bar }, bars, again, r) => { const M = up => [...at(b, 0, up), ...at(a, bar, up)], end = home(b, bar, r).map((n, i, L) => i || L.length > 2 ? n : { ...n, d: bar - .5 }), first = [0, 2, M(0), 'the long notes first']; return bars === 4 ? [first, [2, 2, end, 'brought home']] : [first, [2, 2, M(again ? 1 : r.pick([0, 1])), 'and again'], [4, 2, [...at(b, 0, 2), ...at(bent(a, r), bar, 2)], 'higher, with a new end'], [6, 2, end, 'brought home']]; },
  half: ({ a, b, bar }, bars, again, r) => { const h = bar === 3 ? 1 : bar / 2, all = [...a, ...at(b, bar)], M = up => at(all, h, up), few = plain(a).filter(n => n.t + h < bar - .3), end = [...home(few.length ? few : [{ t: 0, d: 1, s: 1 }], bar - h, r)].map(n => ({ ...n, t: n.t + h, ...(n.last && { d: bar * .75 }) })), first = [0, 2, M(0), 'half a bar late']; return bars === 4 ? [first, [2, 2, end, 'brought home']] : [first, [2, 2, M(r.pick([0, 1])), 'and again'], [4, 2, M(again ? 1 : 2), 'higher'], [6, 2, end, 'brought home']]; },
  one: ({ a, b, bar }, bars, again, r) => { const up = again ? r.pick([1, -1]) : r.pick([0, 1, 1]), twice = u => [...a, ...at(a, bar, u)], full = [...at(bent(a, r), 0, up), ...at(b, bar)], end = home(a, bar, r); return bars === 4 ? [[0, 2, twice(up), 'one bar, said twice'], [2, 2, end, 'brought home']] : [[0, 2, twice(up), 'one bar, said twice'], [2, 2, full, 'and then in full'], [4, 2, twice(up || 1), 'one bar, said twice'], [6, 2, end, 'brought home']]; },
  long: ({ a, b, c, bar }, bars, again, r) => { const up = again ? 2 : r.pick([0, 1, 1]), P = [...a, ...at(c, bar)], end = home(a, bar, r); return bars === 4 ? [[0, 4, [...P, ...at(end, 2 * bar)], 'four bars in one breath, and home']] : [[0, 4, [...P, ...at(a, 2 * bar, up), ...at(b, 3 * bar)], 'four bars in one breath'], [4, 4, [...P, ...at(end, 2 * bar)], 'the same breath, brought home']]; },
  three: ({ a, b, c, bar }, bars, again, r) => { const T = up => [...at(a, 0, up), ...at(c, bar, up), ...at(b, 2 * bar, up)]; return bars === 4 ? null : [[0, 3, T(0), 'three bars'], [3, 3, T(again ? 2 : 1), 'three bars, higher'], [6, 2, home(a, bar, r), 'two bars home']]; },
  soar: ({ a, b, bar }, bars, again, r) => { const M = up => [...at(a, 0, up), ...at(b, bar, up)]; return bars === 4 ? null : [[0, 4, plain(M(1)).map(n => ({ ...n, t: n.t * 2, d: n.d * 2 })), 'at half speed'], [4, 2, M(again ? 1 : 0), 'as fast as it was meant'], [6, 2, home(a, bar, r), 'brought home']]; },
};

/** Asked by compose.js, or null. id: the artist's. G, R: the dice of the song. M, V2: its two motifs. free: { theme, verse }: which of its tunes are made of a motif in the usual way and are the song's own. busy: somebody has a habit already of how phrases begin.
 *  loop: the genre has plans of its own for eight bars; then only the motif itself is turned round or comes later (turned). not: ways that will not do, for the theme of an album. throat: it is sung, speech: and with a rhythm for that (throat.js). */
export function breathing({ id, genre, style, bpm, bar, G, R, artist, M, V2, free, busy, loop, not: never = [], throat, speech }) {
  const ask = asking(); if (!ask || !isName(id) || !free.theme && !free.verse) return null; const secs = 60 / bpm;
  const fond = (name, T, genres) => { const D = dice(`breath|${id}|${name}`), L = Object.entries(T).map(([k, w]) => [k, w * (genres?.[k] ?? 1)]), fav = D.weigh(L), pull = D.pick(PULL); return L.map(([k, w]) => [k, w * Math.exp(k === fav ? pull : 0)]); };
  const ways = fond('way', WAYS, GENRE[genre]), can = (k, m) => k === 'two' || !never.includes(k) && !(loop && !['late', 'half'].includes(k)) && m.len === 2 * bar && cut(m.notes, 0, bar).length > 1 && cut(m.notes, bar, 2 * bar).length > 0 && !(k === 'half' && ![3, 4].includes(bar)) && !(k === 'soar' && bar * 4 * secs > 9.5) && !(k === 'long' && bar * 4 * secs > 12), pick = (name, m, not) => G('breath ' + name).weigh(ways.map(([k, w]) => [k, can(k, m) && k !== not ? w : 0]));
  const way = { theme: free.theme ? pick('theme', M) : 'two', verse: free.verse ? pick('verse', V2, 'soar') : 'two' }, L = G('breath lead'), dealt = L.weigh(fond('lead', LEADS, LEADING[genre])), run = L.weigh(RUNS.map(([w, x]) => [x, w])), each = L.pick(secs > .75 ? [.25, .5] : secs < .36 ? [.5, 1] : [.5, .5, .25]);
  if (typeof ask === 'object') for (const [k, m] of [['theme', M], ['verse', V2]]) if (ask[k] && free[k] && can(ask[k], m)) way[k] = ask[k]; const where = busy ? '' : ask.lead ?? dealt;
  const made = {}, parts = what => made[what] ??= (() => { const m = what === 'theme' ? M : V2, a = cut(m.notes, 0, bar), beat = N => N.map(n => n.t).join(), other = i => cut(motif(G(`breath bar ${what} ${i}`), R(`breath contour ${what} ${i}`), style, bar, artist && { ...artist, finger: null }, throat && { D: R(`breath throat ${what} ${i}`), talk: TALK[what], speech }).notes, 0, bar), tries = [0, 1, 2, 3, 4, 5].map(i => () => other(i)); let c = tries[0](); for (const f of tries.slice(1)) { if (c.length > 1 && beat(c) !== beat(a)) break; c = f(); } const to = a.at(-1).s + G(`breath step ${what}`).pick([-1, 0, 1]) - c[0].s, mid = mean(c) + to; return { a, b: cut(m.notes, bar, 2 * bar), c: at(c, 0, to + Math.round(clamp(mid, -3, 3) - mid)), bar }; })(), did = new Set(), flat = what => ['theme', 'verse'].includes(what) && way[what] !== 'two';
  return {
    way, back: BACK[way.theme],
    /** The motif for a genre that has plans of its own: its two bars change places, or all of it comes half a bar later. */
    get turned() { if (!loop || !flat('theme')) return M; const { a, b } = parts('theme'), h = bar === 3 ? 1 : bar / 2; did.add('theme'); return { ...M, notes: way.theme === 'late' ? [...b, ...at(a, bar)] : at(M.notes, h) }; },
    /** The tune of these bars, or null: then it is made as it always was. */
    tune: (what, len, again, r) => { if (loop || !flat(what) || ![4, 8].includes(len / bar)) return null; const P = BUILD[way[what]](parts(what), len / bar, again, r); if (!P) return null; did.add(what); return { notes: P.flatMap(([b, , N]) => at(N, b * bar)).sort((x, y) => x.t - y.t).map((n, i, L) => L[i + 1] && n.t + n.d > L[i + 1].t ? { ...n, d: L[i + 1].t - n.t } : n).filter(n => n.d > .1), marks: P.map(([b, k, , how]) => ({ t: b * bar, d: k * bar, how })), len }; },
    /** Small notes that lead into phrases, where the note before leaves room for them. t: where these bars begin in the song. */
    led: (X, what, t) => {
      if (!where || !['theme', 'verse', 'bridge'].includes(what)) return X; const N = X.notes.map(n => ({ ...n })), starts = X.marks.map(m => m.t).filter(u => u % bar < .01 && t + u >= bar && (where === 'all' || u % (4 * bar) < .01)); let k = 0;
      for (const u of starts) { const n = N.find(n => n.t >= u - .01 && n.t < u + .26), z = u - run.length * each; if (!n || n.own || N.some(x => x !== n && x.t > z - .2 && x.t < u - .01)) continue; const p = N.findLast(x => x.t < z); if (p && p.t + p.d > z) { if (z - p.t < (p.last ? 1 : .45)) continue; p.d = z - p.t; } run.forEach((s, i) => N.push({ t: z + i * each, d: each, s: n.s + s, lead: true })); N.sort((a, b) => a.t - b.t); k++; } if (!k) return X; did.add('lead'); return { ...X, notes: N }; },
    /** What the page says of a tune, for the first eight bars of it. */
    plan: what => did.has(what) && !loop ? BUILD[way[what]](parts(what), 8, false, G('say ' + what)).map(x => x[3]).filter((x, i, a) => a.indexOf(x) === i).join(', ') : null,
    told: theirs => [...(theirs || did.has('theme') ? [`The tune ${SAYS[(theirs || { way }).way.theme]}.`] : did.has('verse') ? [`Its other tune ${SAYS[way.verse]}.`] : []), ...(did.has('lead') ? [where === 'all' ? 'Small notes lead from every phrase into the next.' : 'Small notes lead into some of its phrases.'] : [])],
    /** theirs: what the theme of an album does, if this song has it. */
    did: theirs => ({ ...((theirs || did.has('theme')) && { theme: (theirs || { way }).way.theme }), ...(did.has('verse') && { verse: way.verse }), ...(did.has('lead') && { lead: where }) }),
  };
}
