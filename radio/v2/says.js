// A trial, off: nobody in the catalogue has it, and nobody has heard it. How much somebody says, and where their phrases end. Every motif has 4 to 7 notes in two bars and nearly every phrase rests on the first beat of bar eight (docs/research/what-we-overdo.md); new bands could differ in both (version-2x.md).
// who.taste.says = { n: 2 to 16 notes in two bars, end: '' | 'third' | 'early' | 'seven' | 'on', how: 'run' | 'talk' }, each of them optional. The song's own motif is filled up or thinned out, never thrown anew, so themes of albums, second verses, hooks and last choruses go on working. docs/research/try-says.md
import { clamp, dice } from './theory.js';
/** Notes quicker than this nobody hums, seconds. */
const QUICK = .17, heavy = (n, bar) => (n.t % bar === 0 ? 1.5 : n.t % 2 === 0 ? .8 : n.t % 1 === 0 ? .3 : 0) + Math.min(n.d, 2);
/** k notes on the way from step a to step b: straight there, or if they are close together in one arc, away and back. side: which way first. skip: where the count does not come out, one wider step instead of a note said twice. */
function way(a, b, k, side, skip) {
  const all = k + 1, by = Math.abs(b - a), to = Math.sign(b - a) || side; if (by >= all) return Array.from({ length: k }, (_, i) => a + Math.round((b - a) * (i + 1) / all));
  const spare = all - by, out = spare >> 1, up = side, over = up === to ? by + out : out, back = all - spare % 2 - over, path = []; let s = a; for (let i = 0; i < over; i++) path.push(s += up); if (spare % 2) { if (skip && over) for (let i = over >> 1; i < path.length; i++) path[i] += up; s = path.at(-1) ?? a; path.push(skip && over ? s -= up : s); } for (let i = 0; i < back; i++) path.push(s -= up); return path.slice(0, k);
}
/** Filled up with even notes: from the front, so that it runs and then rests, or towards the end, so that it waits and then runs into what follows. */
function much(m, n, { spb, how, r, sung }) {
  const U = .5 * spb >= (sung ? .2 : QUICK) ? .5 : 1, all = Math.round(2 * m.bar / U), at = new Map(); for (const x of m.notes) { const i = Math.min(all - 1, Math.round(x.t / U)); if (!at.has(i) || heavy(x, m.bar) > heavy(at.get(i), m.bar)) at.set(i, x); } n = Math.min(n, all); if (m.notes.length >= n) return m;
  const first = Math.min(...at.keys()), front = r.chance(.65), slots = Array.from({ length: all - first }, (_, i) => first + i), run = new Set(at.keys()); let edge = front ? first : all - 1; for (const i of front ? slots : slots.slice().reverse()) { if (run.size >= n && i * U % 1 === 0) break; run.add(i); edge = i; }
  if (front && edge + 1 < all && !run.has(edge + 1)) run.add(edge + 1);   // the run comes to rest on a beat
  const S = [...run].sort((a, b) => a - b), side = r.pick([1, 1, -1]), s = new Map(); const keys = S.filter(i => at.has(i)); keys.forEach((i, j) => { const next = keys[j + 1], a = at.get(i).s; s.set(i, a); const gap = S.filter(x => x > i && (next === undefined || x < next)); if (!gap.length) return; const b = next === undefined ? a + side * 2 : at.get(next).s, W = how === 'talk' ? gap.map((_, q) => q === gap.length - 1 && Math.abs(b - a) > 1 ? a + Math.sign(b - a) : a) : way(a, b, gap.length, side, r.chance(.6)); gap.forEach((x, q) => s.set(x, clamp(W[q], -6, 8))); });
  const notes = S.map((i, j) => { const gap = ((S[j + 1] ?? all) - i) * U, was = at.get(i); return { t: i * U, d: gap <= U ? gap : Math.min(gap, Math.max(was?.d ?? 1, 1)), s: s.get(i) }; }); return { ...m, notes };
}
/** Thinned out: the notes that count, held. */
function little(m, n) {
  if (m.notes.length <= n) return m; const keep = new Set([m.notes.slice().sort((a, b) => heavy(b, m.bar) - heavy(a, m.bar) || a.t - b.t)[0]]); while (keep.size < n) { const K = [...keep], far = x => Math.min(...K.map(k => Math.abs(k.t - x.t))), next = m.notes.filter(x => !keep.has(x)).sort((a, b) => heavy(b, m.bar) + Math.min(far(b), m.bar) * .8 + (K.some(k => k.s === b.s) ? -.6 : 0) - heavy(a, m.bar) - Math.min(far(a), m.bar) * .8 - (K.some(k => k.s === a.s) ? -.6 : 0))[0]; keep.add(next); }
  const N = [...keep].sort((a, b) => a.t - b.t); return { ...m, notes: N.map((x, i) => ({ t: x.t, s: x.s, d: Math.max(x.d, Math.min(m.bar * .75, (N[i + 1]?.t ?? 2 * m.bar) - x.t)) })) };
}
/** What player() in artist.js adds to somebody who has it. Who has not gets nothing, and every song stays as it is. spb: seconds a beat, compose.js says it once it is known. */
export function sayer(who, seed) {
  const { n, end = '', how = dice(`says|${who.seed ?? ''}`).pick(['run', 'run', 'talk']) } = who.says, few = n !== undefined && n < 4, lots = n > 7, near = (a, b) => Math.abs(a - b) < .01;
  return { few, lots, n, end, spb: .5,
    /** A motif of theirs. Twice is the same as once. */
    say(m, name = '') { if (!n || m.notes.length === n) return m; const r = dice(`says|${who.seed ?? ''}|${seed}|${m.notes.map(x => x.t).join()}|${name}`); return lots && m.notes.length < n ? much(m, this.sung ? Math.min(n, 11) : n, { spb: this.spb, sung: this.sung, how, r }) : few && m.notes.length > n ? little(m, n) : m; },
    /** The end of eight bars, or of four. X: { notes, marks, len }. odd: every other eight, for who does not stop there. */
    rest(X, { bar, odd }) {
      const { len } = X, z = X.notes.find(x => x.last && near(x.t, len - bar)); if (!z || !end && !few && !lots || len < 4 * bar) return X; const a = len - 2 * bar, was = X.notes.filter(x => x.t < a - .01), seven = X.notes.filter(x => x.t >= a - .01 && x !== z), head = X.notes.filter(x => x.t < bar - .01).map(({ last, own, ...x }) => x), side = Math.sign(seven.at(-1)?.s ?? 1) || 1, put = (N, t, s) => N.map(x => ({ ...x, t: x.t + t, s: x.s + s, d: Math.min(x.d, bar - x.t) })), done = N => ({ ...X, notes: [...was.map(x => x.t + x.d > a ? { ...x, d: a - x.t } : x), ...N].sort((p, q) => p.t - q.t) });
      /** Their own first bar, led to the step they want to reach. */
      const lead = to => { const h = head.length ? head : [{ t: 0, d: 1, s: 0 }], by = clamp(to - h.at(-1).s, -4, 4); return put(h, a, by).map((x, i, L) => i === L.length - 1 ? { ...x, s: to } : x); }, before = few ? [] : lots ? lead(side) : seven;
      if (end === 'on' && odd) { const go = head.length ? head : [{ t: 0, d: 2, s: 0 }], on = few ? [{ t: a, d: bar, s: side * 2 }, { t: a + bar, d: bar, s: side }] : [...put(go, a, 1), ...put(go, a + bar, 0).map((x, i, L) => i < L.length - 1 ? x : { ...x, s: (go[0].s || 0) + side, d: Math.max(x.d, .5) })]; return done(on); }
      if (end === 'third' && bar === 4) return done(few ? [{ t: a, d: 3.5, s: side * 2 }, { ...z, t: z.t + 2, d: 1.75 }] : [...before.map(x => ({ ...x, s: x.s + side })), ...(lots ? [0, .5, 1, 1.5] : [0, 1]).map((t, i, L) => ({ t: z.t + t, d: 2 / L.length, s: side * Math.max(1, L.length - i - (lots ? 1 : 0)) })), { ...z, t: z.t + 2, d: 1.75 }]);
      if (end === 'early') return done([...(few ? [{ t: a, d: bar - .5, s: side }] : before).filter(x => x.t < z.t - .55).map(x => ({ ...x, d: Math.min(x.d, z.t - .5 - x.t) })), { ...z, t: z.t - .5, d: z.d + .5 }]);
      if (end === 'seven') { const into = few ? [] : [{ t: a - 1, d: .5, s: side * 2 }, { t: a - .5, d: .5, s: side }], clear = was.filter(x => !into.length || x.t < a - 1.01).map(x => into.length && x.t + x.d > a - 1 ? { ...x, d: a - 1 - x.t } : x); return { ...X, notes: [...clear, ...into, { ...z, t: a, d: bar * 1.25 }] }; }
      return done([...(few ? [{ t: a, d: bar - 1, s: side }] : before), z]);
    } };
}
