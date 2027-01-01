// The small movements of a sung line, on top of the tune: which word the line is about, which syllables it leans on, and how it gets from note to note.
// Why, and which of the numbers are guesses: docs/research/sung-line.md. A voice does nothing of this unless habits.inflect asks for it.
import { clamp, gauss, lerp } from './dsp.js';
/** The notes as somebody thinks of them: phrases of syllables. A syllable: { i, last: its first and last note, t, d, key, top: its highest note, heavy }. gap(i): silence before a note. */
export function phrases(P) {
  const S = [], list = [], gap = i => P[i] ? P[i].t - P[i - 1].t - P[i - 1].d : 9;
  P.forEach((n, i) => { const s = S.at(-1); if (n.held && s && gap(i) < .06) { s.last = i; s.d = n.t + n.d - s.t; s.top = Math.max(s.top, n.key); return; } const x = { i, last: i, t: n.t, d: n.d, key: n.key, top: n.key, heavy: n.heavy }; if (!s || gap(i) > .12) list.push([]); S.push(x); list.at(-1).push(x); }); return { list, gap };
}
/** No single syllable jumps out: 5 dB over the middle vowel is the end of what listeners liked, and a dB of effort is two to the ear where the voice brightens much. push: how much it does. */
export function ceiling(P, push) { const own = n => (n.lift ?? 0) - (n.more ?? 0), all = phrases(P).list.flat().map(s => own(P[s.i])).sort((x, y) => x - y), most = all[all.length >> 1], k = clamp(1.25 / (.55 + push), .5, 1); for (const n of P) { const over = own(n) - most - 1.6 * k; if (over > 0) n.lift = (n.more ?? 0) + most + k * (1.6 + .8 * Math.tanh(over / .8 / k)); } }
/** P: the notes of plan.js, in seconds, changed in place. Each may say heavy (1 or 0, the stress of its word) and beat (0 to 1, how strong its place in the bar is).
 *  time: heavy syllables last longer, at the cost of the light one after them. effort: every phrase rises to one goal and sinks after it. reach: only rises are reached from below, and falls are there early. 1 = as designed, 0 = as without.
 *  wander: seconds that a phrase strays from the beat. It remembers where it was: independent dice sound like mistakes. */
export function inflect(P, { time = 1, effort = 1, reach = 1, wander = .012 }, hb, r) {
  const g = () => clamp(gauss(r), -2, 2), { list, gap } = phrases(P), whole = { time, effort, reach };
  const J = P.map((n, i) => i < P.length - 1 && gap(i + 1) < .02), ends = P.map(n => n.t + n.d), at = P.map(n => n.t); let off = 0;
  for (const L of list) {
    const big = P[L[0].i].big ?? 1, time = whole.time * big, effort = whole.effort * Math.min(1.1, big), reach = whole.reach * big;   // n.big: taught.js
    const best = L.filter(s => s.heavy !== 0 && s.d >= .3), goal = best.length ? best.reduce((a, s) => s.top >= a.top ? s : a) : L.findLast(s => s.heavy) ?? L.at(-1), mean = L.reduce((q, s) => q + s.key, 0) / L.length, end = L.at(-1).t + L.at(-1).d; let bent = false;
    for (const s of L) s.w = clamp(.35 * (s.heavy ?? .5) + .25 * (P[s.i].beat ?? .5) + .2 * clamp(s.d / .6, 0, 1) + (s === goal ? .2 : 0) + .15 * (r() * 2 - 1), 0, 1);
    L.forEach((s, k) => { const x = L[k + 1], o = L[k - 1], n = P[s.i];
      if (effort) { const way = s.t < goal.t ? -2.4 * (goal.t - s.t) / (goal.t - L[0].t) : -3.6 * (s.t - goal.t) / Math.max(.4, end - goal.t), climb = hb.climb ?? .28, lift = clamp((s.key - mean) * climb, -9 * climb, 9 * climb) + effort * (1 + way + 4 * (s.w - .5)) + g() * lerp(.9, .3, Math.min(1, effort)) - (s.d < .22 ? .8 : 0); for (let i = s.i; i <= s.last; i++) P[i].lift = lift; }
      if (time) { off = .5 * off + g() * wander * time * .87; for (let i = s.i; i <= s.last; i++) at[i] += off; }
      if (time && x && J[s.last]) at[x.i] += Math.min(.12 * s.d, .04, x.d * .25) * time * clamp((s.w - x.w) * 2, 0, 1); else if (time) ends[s.last] += Math.min(.04 * time, .4 * (P[s.last + 1] ? gap(s.last + 1) : 1));
      if (reach) { const up = o ? s.key - P[o.last].key : 0, fits = !o || up >= 1 && up <= 7; n.bend = undefined; const yes = r() < .55 * (s === goal || !o ? 1.4 : 1) * (s.w > .5 ? 1 : .3), far = r(), slow = r(); if (fits && yes && !bent && s.d > .16) { n.bend = [lerp(.9, 1.9, far) * reach, Math.min(lerp(.06, .09, slow), s.d * .3)]; bent = true; } else bent = false;
        if (up < 0) { n.early = .05 * Math.min(1.4, reach); n.lead = Math.min(o.d * .75, (n.lead ?? hb.lead) + n.early); } } });
  }
  if (time) { P.forEach((n, i) => { n.t += clamp(at[i] - n.t, -.03, .045); }); P.forEach((n, i) => { n.d = Math.max(.06, (J[i] ? P[i + 1].t : Math.min(ends[i], (P[i + 1]?.t ?? 1e9) - .025)) - n.t); }); }
}
