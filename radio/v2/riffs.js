// Riffs for electric guitars: a few bars that one can tap on a table and hum afterwards, invented by dice for a neck that exists. makeRiff() asks four questions, one after the other:
//   where the hand is        neck(): tunes the guitar so that home is an open string
//   when it strikes          a bar is cut into groups of two, three and four steps, and the first of each group is struck. That is what a foot taps
//   which notes those are    many contours are thrown, scored for what makes a line easy to remember, and one of the best is taken. Those that everybody knows already are thrown away
//   what happens in between  the strings ring, or the palm chugs on the home string, or the note is struck twice, or there is silence. One answer for the whole riff
// Then it is said like a sentence of four bars: the same thing two or three times, and at the end a surprise. What a hand could not play is never returned: every riff goes through fingers() of ../../src/frets.js.
// Where the rules come from: docs/research/v2-altrock.md
import { fingers, grip } from '../../src/frets.js';
import { MODES, clamp, nearest, pc } from './theory.js';
const sum = a => a.reduce((x, y) => x + y, 0), last = a => a[a.length - 1];

/** A guitar whose sixth or fifth string is the keynote, tuned down for it where that is needed. drop: the sixth string a step lower still, so that one finger holds a fifth. { open: keys of the six strings, home: the lowest keynote, on: its string } */
export function neck(tonic, { drop = false, deep = false } = {}) {
  const wide = drop ? 7 : 5, low = nearest(tonic, 38, deep ? 33 : 35, 46), on = low > (deep ? 40 : 41) ? 1 : 0, first = on ? low - wide : low; return { open: [0, wide, wide + 5, wide + 10, wide + 14, wide + 19].map(x => first + x), home: low, on, drop };
}
/** Notes a riff may have, in half steps over home. The fifth and the seventh carry it, the others give it a face. */
const COLOUR = { minor: [[0, 3, 5, 7, 10], [0, 2, 3, 5, 7, 10], [0, 3, 5, 7, 8, 10], [0, 3, 5, 6, 7, 10]], dorian: [[0, 3, 5, 7, 10], [0, 3, 5, 7, 9, 10], [0, 2, 3, 5, 7, 10], [0, 3, 5, 6, 7, 10]], mixolydian: [[0, 4, 5, 7, 10], [0, 2, 5, 7, 10], [0, 5, 7, 9, 10]], major: [[0, 2, 5, 7, 9], [0, 2, 4, 5, 7, 9], [0, 4, 5, 7, 9]], lydian: [[0, 2, 4, 7, 9], [0, 2, 4, 6, 7, 9]] };
/** Riffs that belong to everybody: how the struck notes move, in half steps, repeated ones once. Not even their contour is wanted. */
const WORN = [[3, 2, -5, 3, 3, -1], [3, -3, -2, -2, -1], [-2, 2, -5, -1, -1], [3, 2, 3, -1, 1, -1], [2, 1, -1, -2], [1, 1, 3, -3, 3, -3], [12, 3, -9, -1], [3, 1, 6, -3, 7], [2, -2, 3, -3, 5, -1], [12, -5, -7], [3, -3, 5], [-2, -1, -1, -1], [7, -7, 8, -8, 7, -7], [3, -3, 3, 2], [5, -2, 5], [12, -5, -2, 12], [1, 3, 1, 2, 1], [1, 1, -1], [1, 1, 1], [10, 2, -12, 10]];
/** Is one of them in there, wherever it begins? S: the struck notes of what is repeated. */
export function worn(S) { const T = [...S, ...S, ...S], D = T.slice(1).map((x, i) => x - T[i]).filter(Boolean); return WORN.some(w => D.some((_, i) => w.every((x, j) => D[i + j] === x))); }

/** All ways to cut n steps into groups of two, three and four. */
const made = {}, cuts = n => made[n] ??= allCuts(n), allCuts = n => { const out = [], go = (left, g) => { if (!left) out.push(g); for (const k of [2, 3, 4]) if (k <= left) go(left - k, [...g, k]); }; go(n, []); return out; };
const heads = g => g.map((_, i) => sum(g.slice(0, i)));
/** A bar one can tap: not too many strokes, and at least one of them against the beat. dense: how many steps a stroke has on average */
function rhythm(r, n, beat, dense) { if (n > 16) return [...rhythm(r, n >> 1, beat, dense), ...rhythm(r, n - (n >> 1), beat, dense)]; const all = cuts(n).filter(g => g.length > 1), off = g => heads(g).filter(h => h % beat).length; return r.weigh(all.map(g => [g, Math.exp(-1.3 * Math.abs(n / g.length - dense) - (off(g) ? 0 : 1.6) - Math.max(0, off(g) - 3) * .5 + (g.length > 2 && new Set(g).size === 1 ? -1 : 0))])); }

/** How easy a contour is to remember, and how much it wants to begin again. S: half steps over home, at: when each is struck, in steps of a bar of n. */
function hook(S, at, n) {
  const D = S.slice(1).map((x, i) => x - S[i]), kinds = new Set(S).size, hi = Math.max(...S), lo = Math.min(...S), leaps = D.filter(x => Math.abs(x) >= 5).length, home = S.filter(x => x === 0 || x === 12).length / S.length; let q = 0;
  q -= Math.abs(kinds - (S.length > 5 ? 4 : 3)) * 1.1 + Math.max(0, 5 - (hi - lo)) * .6 + Math.max(0, hi - lo - 12) * .7; q += S[0] === 0 ? 1.6 : 0; q -= Math.abs(home - .4) * 4; q -= Math.max(0, leaps - 2) * 1.2 + (leaps ? 0 : .8);
  D.forEach((x, i) => { if (!x) q -= .5; if (Math.abs(x) >= 5 && i + 1 < D.length) q += D[i + 1] * x < 0 ? .7 : -.6; if (!x && !D[i + 1]) q -= 1.2; });
  if (S.filter(x => x === hi).length === 1) q += .9; if (at[S.indexOf(hi)] % 2 || at[S.indexOf(hi)] >= n / 2) q += .4;                      // one highest note, and not at once
  const end = last(S); q += end === 0 ? -1.4 : [2, 3, -2, 10, 1, -1, 7, -5, 5].includes(end) ? .9 : 0; return q;                                 // what leads home: the end of a riff is the way into its beginning
}
/** What happens between two strokes, by how many steps lie between them. h: the stroke, L: the notes there are, next: the stroke after it. */
const BETWEEN = {
  ring: (g, s) => [{ at: 0, for: g, s, how: 'X' }],
  stop: (g, s) => [{ at: 0, for: g > 2 ? 2 : 1, s, how: g > 2 ? 'X' : 'x' }],
  chug: (g, s) => [{ at: 0, for: 1, s, how: 'x' }, ...Array.from({ length: g - 1 }, (_, j) => ({ at: j + 1, for: 1, s: 0, how: 'm' }))],
  gallop: (g, s) => [{ at: 0, for: 1, s, how: 'x' }, ...Array.from({ length: g - 1 }, (_, j) => j % 2 ? [{ at: j + 1, for: 1, s: 0, how: 'm' }] : [{ at: j + 1, for: .5, s: 0, how: 'm' }, { at: j + 1.5, for: .5, s: 0, how: 'm' }]).flat()],
  twice: (g, s) => [{ at: 0, for: 1, s, how: 'x' }, { at: 1, for: Math.max(1, g - 2), s, how: g > 3 ? 'X' : 'x' }],
  back: (g, s) => s === 0 ? [{ at: 0, for: g, s, how: 'X' }] : [{ at: 0, for: 1, s, how: 'x' }, { at: 1, for: g - 1, s: 0, how: g > 2 ? 'X' : 'x' }],                                                  // the finger lets go, and the open string is left
  walk: (g, s, next, L) => { const i = L.indexOf(s), j = L.indexOf(next), d = Math.sign(j - i), k = Math.min(g - 1, Math.abs(j - i) - 1, 2); return [{ at: 0, for: g - Math.max(0, k), s, how: g - k > 1 ? 'X' : 'x' }, ...Array.from({ length: Math.max(0, k) }, (_, q) => ({ at: g - k + q, for: 1, s: L[j - d * (k - q)], how: 'x' }))]; },
};
/** The last bar. Each takes the bar that was expected and gives another one: [{ at, for, s, how }] in steps. */
const SURPRISE = {
  hole: ({ bar, n }) => { const z = Math.ceil(n / 2), N = bar.filter(x => x.at < z).map(x => ({ ...x, for: Math.min(x.for, z - x.at) })); return { N, hole: n - z }; },
  climb: ({ bar, n, L, beat }) => { const z = n - Math.max(4, Math.round(n / 2)), up = L.filter(s => s >= 0 && s <= 12), k = n - z, run = up.length >= k ? up.slice(-k) : [...Array(k - up.length).fill(0), ...up]; return { N: [...cut(bar, z), ...run.map((s, i) => ({ at: z + i, for: 1, s, how: 'x' }))] }; },
  fall: ({ bar, n, r }) => { const k = 4, z = n - k, from = r.pick([5, 6, 4]); return { N: [...cut(bar, z), ...Array.from({ length: k }, (_, i) => ({ at: z + i, for: 1, s: from - i, how: 'x' }))] }; },
  octave: ({ bar, L }) => { const top = Math.max(...bar.filter(x => x.how !== 'm').map(x => x.s)); return top > 7 ? null : { N: bar.map(x => x.how === 'm' ? x : { ...x, s: x.s + 12 }) }; },
  strange: ({ bar, n, r, scale }) => { const z = Math.floor(n / 2), s = r.pick([1, 1, 6].filter(x => !scale.includes(x))); return { N: [...cut(bar, z), { at: z, for: n - z, s, how: 'X' }], strange: s }; },
  threes: ({ n, S }) => { const g = [], N = []; let at = 0, i = 0; while (n - at >= 3) { g.push(3); N.push({ at, for: 2, s: S[i++ % S.length], how: 'X' }); at += 3; } if (at < n) N.push({ at, for: n - at, s: last(S), how: 'X' }); return { N }; },
};
const cut = (bar, z) => bar.filter(x => x.at < z).map(x => ({ ...x, for: Math.min(x.for, z - x.at) }));
/** For "What it did": how the last bar differs. */
export const SURPRISES = { hole: 'stops in the middle of its last bar', climb: 'climbs to the octave in its last bar', fall: 'falls by half steps at its end', octave: 'jumps an octave up for its last bar', strange: 'ends on a note from outside', threes: 'counts in threes in its last bar' };

/** Seconds, strings and frets of notes [{ t, d, key }] in beats, or null if a hand would have to be in two places. slack: how far the guitar is tuned down, by string, for the sound. */
export function held(notes, bpm, open) {
  const spb = 60 / bpm, N = notes.map(n => ({ t: n.t * spb, d: n.d * spb, key: n.key })), F = fingers(N, { open, picked: true }); let was = null, sweep = 0;
  for (const [i, f] of F.notes.entries()) { if (f.hard || f.string === undefined) return null; if (f.fret && was && Math.abs(f.at - was.at) > 5 && N[i].t - was.t < .16) return null; if (f.fret) { sweep = Math.max(sweep, f.fret); was = { at: f.at, t: N[i].t }; } } return sweep > 14 ? null : F.notes.map(({ string, fret }) => ({ string, fret }));
}
/** How much there is to tap in a riff: [{ at, for, s, how }] of what is repeated, over n steps a bar. */
function pulse(N, n, bars, beat) { const A = N.filter(x => x.how !== 'm'), long = new Set(A.map(x => x.for)).size, off = A.filter(x => x.at % beat).length / A.length, per = A.length / bars * 8 / n, end = Math.max(...N.map(x => x.at + x.for)), gap = Math.max(bars * n - end, ...N.slice(1).map((x, i) => x.at - N[i].at - N[i].for)); return -Math.abs(clamp(per, 4.5, 6.5) - per) * 1.7 + (long > 1 ? .9 : 0) - Math.abs(clamp(off, .25, .6) - off) * 4 + (gap >= beat ? .8 : 0); }
/** A riff. mode, bar: beats, bpm. how: { neck, dense: steps to a stroke, between: { ring: 2, chug: 3, ... }, body: { single, fifth, octave, drone: how likely each is }, ends: { hole: 1, ... }, cell: how likely two bars are repeated instead of one, push: how likely the second bar comes in early }.
 *  Returns { notes: [{ t, d, s, how, keys, at: [{ string, fret }] }] over four bars, len, cell: bars, heads: the struck notes of the cell in half steps, groups, between, body, end, hole: beats, neck }. how: X struck and ringing, x short, m with the palm on the string */
export function makeRiff(r, { mode, bar = 4, bpm, neck: N = neck(0), dense, between = {}, body = {}, ends = {}, cell: two = .6, push = .25, step = bpm > 104 ? .5 : .25 }) {
  const n = Math.round(bar / step), beat = Math.round(1 / step), scale = r.pick(COLOUR[mode]), lo = N.on ? N.open[0] - N.home : 0, L = [-1, 0, 1].flatMap(o => scale.map(s => s + 12 * o)).filter(s => s >= lo && s <= 14), zero = L.indexOf(0), some = [];
  const fills = Object.entries({ ring: 1.6, chug: 1.4, gallop: bpm / step < 290 ? .6 : 0, stop: 1.4, twice: 1.4, back: 1.2, walk: 1.6, ...between });
  for (let round = 0; round < 40 && some.length < 9; round++) {
    const cell = r.chance(two) ? 2 : 1, a = rhythm(r, n, beat, dense ?? (beat === 2 ? 2.7 : 3.2)), b = r.weigh([[a, 5], [[...a].reverse(), 2], [rhythm(r, n, beat, dense ?? 2.8), 3]]), groups = cell === 2 ? [a, b] : [a], at = groups.flatMap((g, i) => heads(g).map(h => h + i * n)), one = a.length, same = b === a, G = groups.flat();
    if (at.length < 3 || at.length > 10) continue; const can = [];
    for (let k = 0; k < 60; k++) { const W = [zero + (r.chance(.84) ? 0 : r.pick([2, 3, -1]))]; for (let i = 1; i < at.length; i++) W.push(cell === 2 && same && i >= one && i < at.length - 1 ? W[i - one] : clamp(r.chance(.24) ? zero : W[i - 1] + r.weigh([[1, 4], [-1, 5], [2, 2.4], [-2, 2.2], [3, 1.4], [-3, 1], [0, 1.5], [4, .8]]), 0, L.length - 1)); const S = W.map(i => L[clamp(i, 0, L.length - 1)]); if (new Set(S).size < 3 || worn(S)) continue; can.push({ S, q: hook(S, at, n) + r() * .4 }); }
    if (!can.length) continue; const { S, q } = r.pick(can.sort((x, y) => y.q - x.q).slice(0, 4)), main = r.weigh(fills), other = r.chance(.6) ? r.weigh(fills.filter(([k]) => k !== main)) : main, place = r.chance(.7) ? G.length - 1 : G.indexOf(Math.max(...G)), kind = r.weigh(Object.entries({ single: 2, fifth: 2, octave: .4, drone: .6, ...body }));
    const all = G.flatMap((g, i) => BETWEEN[i === place || cell === 2 && same && i === place - one ? other : main](g, S[i], S[(i + 1) % S.length], L).map(x => ({ ...x, at: x.at + at[i] })));
    const bars = Array.from({ length: cell }, (_, i) => all.filter(x => x.at >= i * n && x.at < (i + 1) * n).map(x => ({ ...x, at: x.at - i * n }))), expected = last(bars), end = r.weigh(Object.entries({ hole: 2, climb: 1.5, fall: 1.2, octave: 1.4, strange: 1, threes: n === 8 || n === 16 ? 1.2 : 0, ...ends })), X = SURPRISE[end]({ bar: expected, n, L, beat, r, S, scale }); if (!X || X.N.filter(x => x.how !== 'm' && !expected.some(y => y.at === x.at && y.s === x.s)).length < (end === 'hole' ? 0 : end === 'strange' ? 1 : 2) || end === 'hole' && expected.filter(x => x.at >= n / 2).length < 2 || worn(all.filter(x => x.how !== 'm').map(x => x.s))) continue;
    // early: the second and the fourth bar begin a step before their first beat, and nobody strikes on it
    const early = r.chance(push) && end !== 'hole', plan = (cell === 1 ? [bars[0], bars[0], bars[0], X.N] : [bars[0], bars[1], bars[0], X.N]).flatMap((B, i) => B.map(x => ({ ...x, at: x.at + i * n }))); let pushed = 0; if (early) for (const i of [1, 3]) { const k = plan.findIndex(x => x.at === i * n && x.how !== 'm'), p = plan[k - 1]; if (k > 0 && p.at + p.for > i * n - 1 && p.for >= 2) p.for -= 1; if (k > 0 && p.at + p.for <= i * n - 1) { plan[k].at--; plan[k].for++; plan[k].how = 'X'; pushed++; } }
    const notes = plan.map(x => { const s = x.s, keys = [s]; if (x.how === 'X' || x.how === 'x' && kind !== 'drone') { if (kind === 'fifth' && s <= 12 && s >= lo) keys.push(s + 7); if (kind === 'octave' && s < 8) keys.push(s + 12); if (kind === 'drone' && x.how === 'X' && [5, 7, 10, 12].includes(s)) keys.unshift(0); } return { t: x.at * step, d: +(x.for * step * (x.how === 'm' ? .8 : x.how === 'x' ? .72 : .95)).toFixed(3), s, how: x.how, keys: keys.map(k => N.home + k) }; });
    some.push({ q: q + pulse(all, n, cell, beat) + r() * .6, notes, len: 4 * bar, bar, step, cell, count: all.filter(x => x.how !== 'm').length, muted: all.some(x => x.how === 'm'), heads: S, groups, between: main, body: kind, end, hole: (X.hole ?? 0) * step, strange: X.strange, early: pushed, neck: N, scale });
  }
  for (const R of some.sort((x, y) => y.q - x.q)) { const F = held(R.notes.flatMap(x => x.keys.map(key => ({ t: x.t, d: x.d, key }))), bpm, N.open); if (!F) continue; let i = 0; for (const x of R.notes) { x.at = F.slice(i, i + x.keys.length); i += x.keys.length; } return R; }
  return makeRiff(r, { mode, bar, bpm, neck: N, step, dense, cell: 0, push: 0, body: { single: 1, fifth: 0, octave: 0, drone: 0 }, ends: { hole: 1, climb: 0, fall: 0, octave: 0, strange: 0, threes: 0 } });
}
/** The riff over another chord: by half steps, and never below the lowest string. A hand that has to move looks for new strings. */
export function moved(riff, by, bpm) { const lo = Math.min(...riff.notes.flatMap(n => n.keys)), up = [by, by - 12, by + 12].filter(x => lo + x >= riff.neck.open[0]).sort((a, b) => Math.abs(a) - Math.abs(b))[0] ?? by; if (!up) return riff; const notes = riff.notes.map(n => ({ ...n, keys: n.keys.map(k => k + up), s: n.s + up })), F = held(notes.flatMap(x => x.keys.map(key => ({ t: x.t, d: x.d, key }))), bpm, riff.neck.open); let i = 0; for (const x of notes) { x.at = F?.slice(i, i + x.keys.length); i += x.keys.length; } return { ...riff, notes, by: up }; }
/** A figure for one guitar that fills bars of any length: small groups of three and four quick notes, each on one string or two. way 'tap': a finger of the right hand drops on the string high up, and the left hand goes on alone below it. way 'hammer': the pick strikes a high string and a low one, and a finger of the left hand drops on the low one.
 *  The first note of every group is the highest, and together they are a line of its own, the same in every bar but the fourth. open: the six strings, by the capo if there is one. at(chord, fourth): one bar of it, [{ t, d, key, string, fret, touch, top }] in beats. */
export function makeTap(r, { bar, open, way = r.pick(['tap', 'hammer']) }) {
  const n = bar * 4, all = [], grow = (left, g) => { if (!left) all.push(g); for (const k of [3, 4]) if (k <= left) grow(left - k, [...g, k]); }; grow(n, []); const G = r.pick(all.filter(g => g.includes(3) && g.filter((x, i) => i && x !== g[i - 1]).length < 5)), breath = r.chance(.5), [lo, hi] = r.pick(way === 'tap' ? [[3, 4], [2, 3], [3, 4], [2, 4]] : [[3, 5], [2, 4], [3, 4], [2, 5]]), third = r.pick([[0, 2, 1], [0, 1, 2]]), order = r.pick([[0, 1], [0, 0, 1], [0, 1, 1]]), steps = G.map(() => 0); let was = 5; const memo = new Map(), good = (c, p) => c.scale.includes(p) && !(c.tones.some(x => [1, 11].includes(pc(x - p))) && !c.tones.includes(p));   // not the root under a major seventh
  for (let i = 1; i < G.length; i++) steps[i] = clamp(steps[i - 1] + r.weigh([[1, 3], [-1, 3], [2, 2], [-2, 1.6], [3, .8], [0, .8]]), -2, 5); const away = steps.map((s, i) => i < G.length / 2 ? s : s + r.pick([1, 2, 3]));
  /** Two notes for the left hand on one string, a below b, near the place where the hand was. */
  const pair = (c, s) => { let best = null, low = 1e9; for (let a = 0; a <= 9; a++) for (let b = a + 2; b <= (a ? a + 4 : 7); b++) { const A = pc(open[s] + a), B = pc(open[s] + b); if (!good(c, A) || !good(c, B)) continue; const q = (c.full.includes(A) ? 0 : 1.4) + (c.full.includes(B) ? 0 : 1) + Math.abs((a || b) - was) * .35 - (a ? 0 : .6); if (q < low) { low = q; best = [a, b]; } } return best ?? [0, 2]; };
  const at = (c, fourth) => { const id = c.name + !!fourth; if (memo.has(id)) return memo.get(id); const L = [pair(c, lo), pair(c, hi)], S = [lo, hi], out = []; was = Math.max(1, Math.min(...L.flat().filter(Boolean))); let t = 0, seen = null;
    G.forEach((g, i) => { const w = way === 'tap' ? order[i % order.length] : 0, s = S[w], [a, b] = L[w], line = (fourth ? away : steps)[i], final = i === G.length - 1 && breath;
      const box = Math.min(...L[0].filter(Boolean)), want = way === 'tap' ? open[s] + b + 6 + line * 1.8 : open[hi] + 1 + line * 1.8; let ts = way === 'tap' ? s : hi, T = null, low = 1e9; for (const q of way === 'tap' ? [s] : hi - 1 > lo ? [hi, hi - 1] : [hi]) for (let f = way === 'tap' ? b + 3 : 0; f <= (way === 'tap' ? Math.min(19, b + 12) : box + 4); f++) { if (way !== 'tap' && f && f < box - 1) continue; const k = open[q] + f, p = pc(k); if (!good(c, p) || way !== 'tap' && k <= open[lo] + b) continue; const x = Math.abs(k - want) + (c.full.includes(p) ? 0 : 1.6) + (k === seen ? 2.5 : 0); if (x < low) { low = x; T = f; ts = q; } } T ??= way === 'tap' ? b + 3 : 0; seen = open[ts] + T;
      const put = (k, string, fret, touch, more) => out.push({ t: (t + k) / 4, d: .25, key: open[string] + fret, string, fret, ...(touch && { touch }), ...more }); put(0, ts, T, way === 'tap' && i ? 'hammer' : null, { top: true }); if (final) { out.at(-1).d = g / 4; t += g; return; }
      if (way === 'tap') { const two = third.slice(1).map(x => x === 2 ? b : a); put(1, s, two[0], 'pull'); put(2, s, two[1], two[1] > two[0] ? 'hammer' : 'pull'); if (g === 4) put(3, s, two[0], two[0] > two[1] ? 'hammer' : 'pull'); } else { put(1, lo, a); put(2, lo, b, 'hammer'); if (g === 4) put(3, lo, a, 'pull'); } t += g; });
    out.forEach((x, i) => { const y = out.find((y, j) => j > i && y.string === x.string); x.d = clamp((y ? y.t : bar) - x.t, .25, 1.5); }); memo.set(id, out); return out; };
  return { at, groups: G, way, breath, strings: [lo, hi] };
}
/** As guitarists write it down, one letter for each step. For people who read this, and for docs. */
export function tab(riff) { const n = Math.round(riff.len / (riff.step /= riff.notes.some(x => x.t / riff.step % 1) ? 2 : 1)), names = riff.neck.open.map(k => 'C C# D Eb E F F# G Ab A Bb B'.split(' ')[k % 12]), rows = riff.neck.open.map(() => Array(n).fill('--')); for (const x of riff.notes) x.at?.forEach(({ string, fret }) => { rows[string][Math.round(x.t / riff.step)] = (x.how === 'm' ? 'x' : String(fret)).padEnd(2, '-'); }); return rows.map((r, i) => names[i].padEnd(3) + r.map((c, j) => (j % Math.round(riff.bar / riff.step) ? '' : '|') + c).join('') + '|').reverse().join('\n'); }
