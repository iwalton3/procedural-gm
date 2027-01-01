// How alike two tunes are, for ears that do not mind another key, tempo, bar or octave: the cheapest way to turn one into the other, 0 the same, about .6 two tunes that have nothing to do with each other.
// Changing a note costs by how far it moves (all of it from a third on) and by how much longer or shorter it gets; leaving one out costs .6.
import { flat, tuneful } from '../../radio/rules.mjs';
/** The notes of the tune in the first eight bars of a section. */
export const theme = (song, last, role) => { const S = song.info.sections, x = last ? S.find(s => s.last) : S.find(s => s.role === role), bar = x.d / x.bars, end = x.t + Math.min(8, x.bars) * bar, N = tuneful(song).filter(n => n.p === 'tune' && n.t >= x.t - .1 && n.t < end - .1), top = []; for (const n of N) { const l = top.at(-1); if (l && Math.abs(l.t - n.t) < .08) { if (n.key > l.key) top[top.length - 1] = n; } else top.push(n); } return top.map(n => ({ t: (n.t - x.t) / bar, d: n.d / bar, key: n.key })); };
export function distance(A, B) {
  if (!A.length || !B.length) return 1; const mean = L => L.reduce((s, n) => s + n.key, 0) / L.length, gap = L => L.map((n, i) => Math.max(.03, (L[i + 1]?.t ?? n.t + n.d) - n.t)), a = gap(A), b = gap(B), base = Math.round(mean(A) - mean(B)); let best = 9;
  for (let by = base - 6; by <= base + 6; by++) for (const pace of [1, 2, .5]) { let row = B.reduce((r, _, j) => [...r, r[j] + .6], [0]); for (let i = 0; i < A.length; i++) { const next = [row[0] + .6]; for (let j = 0; j < B.length; j++) { const d = Math.abs(A[i].key - B[j].key - by), sub = .75 * Math.min(1, d / 3) + .25 * Math.min(1, Math.abs(Math.log2(a[i] * pace / b[j]))); next.push(Math.min(row[j] + sub, row[j + 1] + .6, next[j] + .6)); } row = next; } best = Math.min(best, row.at(-1) / Math.max(A.length, B.length) + (pace === 1 ? 0 : .03)); } return best;
}
/** The share of steps that go the same way, up, down or nowhere, when both have the same notes. */
export const ways = (A, B) => { const n = Math.min(A.length, B.length); let ok = 0; for (let i = 1; i < n; i++) if (Math.sign(A[i].key - A[i - 1].key) === Math.sign(B[i].key - B[i - 1].key)) ok++; return ok / Math.max(1, n - 1); };
export const median = L => [...L].sort((a, b) => a - b)[L.length >> 1], pct = (n, of) => (100 * n / of).toFixed(0).padStart(3) + '%';
