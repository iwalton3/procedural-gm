// What a guitarist does with a tune and with the others, for post rock and shoegaze. Everything here writes or changes notes; the amplifiers are in the effects of each genre.
// docs/research/v2-postrock.md and v2-shoegaze.md say where it comes from.
import { ARM, stringOf } from '../../src/guitars.js';
import { GUITAR, progression } from '../../src/frets.js';
import { shape } from '../guitars.js';
import { rubs } from './melody.js';
import { clamp, during, nearest, pc } from './theory.js';
/** The one switch for shapes that a left hand can hold, with open strings (hands() below). Off until somebody has heard them: listening/try-hands. */
export const SHAPES = { on: false };
const half = (a, b) => [1, 13].includes(Math.abs(a - b));
/** The composer writes a chord for every bar. This makes one of all bars that have the same. What the guitars add to it (`also`) is still seen by the tune. */
export const whole = V => V.reduce((O, c) => { const l = O.at(-1); if (l && l.name === c.name && Math.abs(l.t + l.d - c.t) < .01) { l.d += c.d; if (c.also && c.also !== l.also) l.also.push(...c.also); c.also = l.also; } else { c.also ??= []; O.push({ ...c }); } return O; }, []);

/** Held over: where the harmony moves under a tune, the tune stays on a note of the old chord, rubs against the new one, and then gives way by a step. N: the tune, from beat `at` on. V: its chords. Nothing is changed that somebody means to end on.
 *  Returns the new tune; every note that waited has `held`. */
export function sighs(N, V, at, { hold = 1, least = 1.5, bar = 4 } = {}) {
  const out = N.map(n => ({ ...n })); let last = -9; for (const [i, c] of V.entries()) { const was = V[i - 1]; if (!was || was.name === c.name) continue; const T = c.t - at, j = out.findIndex(n => Math.abs(n.t - T) < .01), n = out[j], p = out[j - 1]; if (!n || n.last || p?.lean || n.d < least || T - last < bar * 1.5) continue;
    let up = [2, 1].map(s => n.key + s).find(k => was.full.includes(pc(k)) && !c.full.includes(pc(k)) && c.full.includes(pc(n.key))); if (up === undefined && p && p.d >= .5 && T - p.t - p.d < .3 && !c.full.includes(pc(p.key)) && was.full.includes(pc(p.key))) { const to = [1, 2].map(s => p.key - s).find(k => c.full.includes(pc(k)) && Math.abs(k - n.key) < 5 && !rubs(c, k)); if (to) { n.key = to; up = p.key; } } if (up === undefined) continue; const rub = rubs(c, up); if (rub && rubs(was, up)) continue; const wait = Math.min(rub ? .75 : hold, n.d - .75), before = rubs(was, up), same = p && p.key === up && T - p.t - p.d < .3 && !before;
    if (same) p.d = T + wait - p.t; else { const from = before || p && T - p.t < 1.45 ? .5 : 1; if (T - from < 0 || p && T - from - p.t < .4) continue; if (p) p.d = Math.min(p.d, T - from - p.t); out.push({ t: T - from, d: from + wait, key: up }); }
    n.t += wait; n.d -= wait; n.held = true; last = T; } return out.sort((a, b) => a.t - b.t);
}
/** For "What it did". n: how many notes waited. */
export const sighed = n => n > 3 ? ['Again and again the tune stays on its old note when the chord changes, and then gives way.'] : n ? ['Now and then the tune stays on its old note when the chord changes, and then gives way.'] : [];
/** A line that climbs from chord to chord, each time to a note of the new one, and walks there. It keeps away from a tune: avoid [{ t, d, key }]. */
export function ascent(V, { from, to, avoid = [] }) {
  const L = whole(V), out = []; let k = null;
  L.forEach((c, i) => { const { t, d } = c, want = from + (to - from) * i / Math.max(1, L.length - 1); let best = null, low = 1e9; for (let x = from - 4; x <= to + 3; x++) { if (!c.full.includes(pc(x)) || rubs(c, x)) continue; let q = Math.abs(x - want) + (k !== null && x <= k ? 3 : 0); for (const a of avoid) if (a.t < t + d && a.t + a.d > t && half(a.key, x)) q += a.d >= .7 ? 9 : 2; if (q < low) { low = q; best = x; } } best ??= nearest(c.root, want, from - 5, to + 6); out.push({ t, d, key: best }); k = best; });
  return out.flatMap((n, i) => { const x = out[i + 1]; if (!x || Math.abs(x.key - n.key) < 3 || n.d < 4) return [n]; const c = during(V, n.t + n.d - .1), way = []; for (let q = n.key + Math.sign(x.key - n.key); q !== x.key; q += Math.sign(x.key - n.key)) if (c.scale.includes(pc(q))) way.push(q); const some = way.slice(-2); return !some.length ? [n] : [{ ...n, d: n.d - some.length }, ...some.map((key, j) => ({ t: n.t + n.d - some.length + j, d: 1, key }))]; });
}
/** Which part of a beat comes nearest to eleven strokes a second: as fast as a wrist goes. */
export const wrist = bpm => [1 / 4, 1 / 6, 1 / 8].reduce((a, b) => Math.abs(bpm / 60 / b - 11) < Math.abs(bpm / 60 / a - 11) ? b : a);
/** One string struck as fast as a hand can, for every note of a line. level: beat => dB. */
export function tremolo(B, N, bpm, { p = 'double', ch = 'axe', desk = 'storm', seat = .3, level = () => 0 } = {}) {
  const by = wrist(bpm); for (const n of N) for (let i = 0; i * by < n.d - .02; i++) { const t = n.t + i * by, x = +(level(t) + (i ? 0 : 1.5) + (B.r() - .5)).toFixed(1); B.put(p, ch, t, by * 1.04, n.key, i % 2 ? 100 : 116, { seat, desk, swell: [x, x] }); }
}
/** The same tune with holes in it: `gone` of its notes, 0 to 1, are missing, the light ones first. A note before a hole rings a little longer. */
export function worn(N, gone, r, bar = 4) {
  const weight = n => (n.last ? 9 : 0) + (n.t % (2 * bar) < .1 ? 2 : 0) + (n.t % bar < .1 ? .8 : 0) + Math.min(n.d, 3) * .4 + r() * .9, own = N.filter(n => !n.lean), order = own.map(n => ({ n, w: weight(n) })).sort((a, b) => a.w - b.w), out = new Set(order.slice(0, Math.round(own.length * gone)).map(o => o.n)); return N.filter((n, i) => !out.has(n.lean ? N[i + 1] : n));   // a note that leans goes or stays with the one it gives way to
}
/** `axe` plays with the palm on the strings below a strength of 82. Whoever wants it soft and ringing turns the volume down instead, and the amplifier gets cleaner by itself. */
export function gentle(notes) { for (const n of notes) if (n.ch === 'axe' && n.vel < 84 && n.desk !== 'palm') { const x = 40 * Math.log10(n.vel / 84); n.swell = (n.swell ?? [0, 0]).map(y => +(y + x).toFixed(1)); n.vel = 84; } }
/** Bells on open strings: a finger that only touches one at a half, a third or a quarter of its length. Only the notes that a guitar has there: [key, string]. */
const NODES = GUITAR.flatMap((o, s) => [[o + 12, s], [o + 19, s], [o + 24, s]]).filter(([k]) => k >= 62);
export const bells = c => NODES.filter(([k]) => c.full.includes(pc(k)) && !c.full.some(p => pc(k - p) === 1 || pc(p - k) === 1));
/** Chords as shapes on six strings, or as they are voiced when the switch is off. how: { strings: [fewest, most], low: where the lowest note may be }. Strings that would rub against the rest of the band are left out. */
export function hands(V, how) {
  if (!SHAPES.on) return V; const L = whole(V), W = progression(L.map(c => ({ root: c.root, bass: c.bass, notes: c.full })), how); if (W.stuck) return V;
  let i = -1, was = null; return V.map(c => { if (c.name !== was) { i++; was = c.name; } const v = W.path[i], free = v.keys.filter(k => !c.keys.some(x => [1, 11].includes(pc(x - k))) && !shape(c).low.some(x => half(x, k))); return free.length < 4 ? c : { ...c, keys: free }; });
}
/** Dips of the tremolo arm for one note: [[beats after the stroke, cents on the third string, beats to the deepest point]]. */
export const dips = (key, list) => list.map(([t, c, b]) => [+t.toFixed(3), +(c * ARM[stringOf(key)]).toFixed(1), b]);
