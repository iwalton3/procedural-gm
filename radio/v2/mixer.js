// A mixing desk with one hand on it, for genres that live from who is playing and not from many parts: few parts, and where something changes it is mostly one of them. house.js and sovietwave.js use it.
/** Beats in a bar of this section. */
const barOf = s => s.len / s.bars;
/** Who is up, and when. want(s): the faders that are up when section s ends, in the order they come. first(s): how many of them may move where it begins; the others follow one by one, `every` bars apart.
 *  Gives the stretches of every track [{ s, b: its first bar, n: how many }], and the moves [{ t, up, down }]. */
export function mixer(secs, want, { every = 4, first = () => 1 } = {}) {
  let up = []; const lanes = {}, moves = []; for (const s of secs) { const goal = want(s), todo = [...up.filter(x => !goal.includes(x)).map(x => [x, 0]), ...goal.filter(x => !up.includes(x)).map(x => [x, 1])], slots = []; for (let b = 0; b < s.bars; b += every) slots.push(b);
    const now = slots.length < 2 ? todo.length : Math.min(todo.length, first(s)), rest = todo.length - now, at = todo.map((_, i) => i < now ? 0 : 1 + Math.floor((i - now) * (slots.length - 1) / rest));
    slots.forEach((b, j) => { const m = todo.filter((_, i) => at[i] === j), n = (slots[j + 1] ?? s.bars) - b; up = [...up.filter(x => !m.some(([y, on]) => x === y && !on)), ...m.filter(([, on]) => on).map(([x]) => x)]; if (m.length) moves.push({ t: s.at + b * barOf(s), up: m.filter(x => x[1]).map(x => x[0]), down: m.filter(x => !x[1]).map(x => x[0]) }); for (const x of up) { const L = lanes[x] ??= [], l = L.at(-1); if (l?.s === s && l.b + l.n === b) l.n += n; else L.push({ s, b, n }); } }); }
  return { lanes, moves };
}
/** What all kinds do with it: every track plays its stretches, and its notes know which track they are, so that a hand can take them out again. */
export function run(B, lanes, T) { const V = L => L.s.V.filter(c => c.t >= L.s.at + L.b * barOf(L.s) - 1e-6 && c.t < L.s.at + (L.b + L.n) * barOf(L.s) - 1e-6); for (const [x, L] of Object.entries(lanes)) for (const l of L) { if (!T[x]) throw Error('no track ' + x); const from = B.N.length; T[x](l.s.at + l.b * barOf(l.s), l.n, V(l), l.s, l.b); for (let i = from; i < B.N.length; i++) B.N[i].fader = x; } }
export const off = (B, x, a, z) => { let n = 0; for (let i = B.N.length - 1; i >= 0; i--) { const o = B.N[i]; if (x.includes(o.fader) && o.t >= a - .01 && o.t < z - .01) { B.N.splice(i, 1); n++; } else if (x.includes(o.fader) && o.t < a && o.t + o.d > a && o.d > .4 && !o.line) o.d = a - o.t; } return n; };
/** A part of a section, for say(): from bar b on, n bars of it. */
export const part = (s, b, n, closed = false) => ({ ...s, at: s.at + b * barOf(s), bars: n, len: n * barOf(s), V: s.V.filter(c => c.t >= s.at + b * barOf(s) - 1e-6 && c.t < s.at + (b + n) * barOf(s) - 1e-6), closed });
/** The motif alone, at the bars given. The first time it goes through the section itself, because compose() asks who had the tune there. */
export const calls = (say, s, at, ch, v = 1, n = 2) => at.filter(b => b + n <= s.bars).forEach((b, i) => { if (!i && !b) say(s, 'theme', { ch, v, bars: n, close: false }); else say(part(s, b, n), 'theme', { ch, v }); });
/** The end of the tune, at home, in the last four bars. */
export const home = (say, s, ch, v = 1) => say(part(s, s.bars - 4, 4, s.closed), 'theme', { ch, v });
/** A filter over a section, as fractions of it, for fx(), which is asked after the song may have been cut. */
export const lid = (s, name, ...pts) => { (s.lids ??= {})[name] = pts; };
export const lids = (secs, name, wide = 17000) => { const P = []; for (const s of secs) for (const [u, f] of s.lids?.[name] ?? [[0, wide], [1, wide]]) P.push([+Math.max(s.at + u * (s.len - .1), (P.at(-1)?.[0] ?? -1) + .02).toFixed(2), f]); return P; };
