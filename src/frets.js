// Where a left hand is. Gives every note of one player a string and a fret, so that a chord is a shape, a string holds one note, and the hand moves little. It chooses strings, never pitches.
// Knows nothing about sound: src/guitars.js and stream.js use what it finds. Numbers and how they were tested: docs/research/try-hands.md.
import { SR } from './dsp.js';
export const GUITAR = [40, 45, 50, 55, 59, 64], BASS = [28, 33, 38, 43];
/** How stiff each steel string is, open: partial h runs sharp by sqrt(1 + B h h). */
export const STIFF = [1.1e-4, 6.5e-5, 4.5e-5, 8.4e-5, 2.9e-5, 1.1e-5];
/** The string a note is played on when nobody knows where the hand is, 0 is the lowest. */
export const stringOf = key => Math.max(0, GUITAR.findLastIndex(o => o <= key + .5));
/** For the sounds that were made without strings, `clean` and `guitar`: what another string than stringOf's changes. The right hand and the pickup stay where they are, so they are `near` times as far along a string that is stopped higher up. */
export function elsewhere(key, { string, fret, slack = 0 } = {}) {
  if (string === undefined) return null; const s = stringOf(key), up = fret - Math.max(0, key - GUITAR[s]); return { near: 2 ** (up / 12), stiff: STIFF[string] / STIFF[s] * 4 ** (up / 12) * 2 ** (slack / 6), wound: string < 3, was: s < 3 };
}
/** A finger that slides along a sounding string: the pitch starts `from` half steps away and arrives after `over` seconds, fret by fret. */
export function glide(x, from, over = .08) {
  const o = new Float32Array(x.length); let p = 0; for (let i = 0; i < o.length; i++) { const k = p | 0, f = p - k; o[i] = k + 1 < x.length ? x[k] + (x[k + 1] - x[k]) * f : 0; const y = Math.abs(from) * (1 - i / SR / over); p += y > 0 ? 2 ** (Math.sign(from) * (Math.floor(y) + Math.min(1, y % 1 / .4)) / 12) : 1; } return o;
}
/** What the left hand does to a string without the right one, for `touch`. hammer: a finger drops on it, pull: a finger leaves it, slide: it only moves. The string goes on with what it had, so the treble is old, and there is no pick.
 *  Times the strength of partial h at fr Hz. */
export const lefthand = { hammer: (h, fr) => .8 / (1 + (fr / 1300) ** 1.6) + .22 * Math.abs(Math.sin(h * .13)), pull: (h, fr) => .7 / (1 + (fr / 1500) ** 1.6) + .4 * Math.abs(Math.sin(h * .16)), slide: (h, fr) => 1 / (1 + (fr / 1500) ** 1.6),
  // a finger that only touches the string at a knot: hardly more than the first partials of the bell above
  bell: (h, fr) => (h === 1 ? 1 : .3 / h) / (1 + (fr / 2600) ** 2) };
// Nylon strings as Woodhouse et al. measured them (Acta Acustica 98, 2012, table I), lowest first: pull in N, stiffness in 1e-6 N m2, g/m, and what they lose: always, to the air, and by bending.
const PULL = [71.6, 73.9, 71.2, 58.3, 53.4, 70.3], BEND = [57, 40, 51, 310, 160, 130], HEAVY = [6.24, 3.61, 1.95, .9, .52, .38], LOSS = [2, 7, 5, 14, 40, 40], AIR = [1.2, .9, 1.2, 1.7, 1.2, 1.5], INNER = [.02, .025, .02, .02, .02, .024];
/** One over the seconds in which a partial at f Hz falls by 60 dB because of the string alone. */
const lost = (s, fret, f, f0) => { const w = 2 * Math.PI * f, k = (Math.PI * f / f0 / (.65 * 2 ** (-fret / 12))) ** 2, b = BEND[s] * 1e-6 * k; return (PULL[s] * (LOSS[s] * 1e-5 + AIR[s] / w) + b * INNER[s]) / (PULL[s] + b) * w / 13.8; };
/** The same as elsewhere() for nylon: also how much longer another string rings, given that it now rings t seconds at f Hz. What the body takes grows with the weight of the string. */
export function gut(key, how) {
  const e = elsewhere(key, how); if (!e) return null; const s = stringOf(key), stop = Math.max(0, key - GUITAR[s]), f0 = 440 * 2 ** ((key - 69) / 12), z = i => Math.sqrt(PULL[i] * HEAVY[i]);
  return { near: e.near, longer: (f, t) => { const was = lost(s, stop, f, f0); return 1 / (Math.max(.3 / t, 1 / t - was) * z(how.string) / z(s) + lost(how.string, how.fret, f, f0)); } };
}
const HIGHEST = 19, EASY = 7, REACH = 10.2, STRETCH = 12.7;                                  // cm between the outer fingers: four frets at the nut are 9.7, five are 12.6
const cm = Array.from({ length: 40 }, (_, f) => 64.8 * (1 - 2 ** (-f / 12)));
/** What a shape costs the hand, Infinity if no hand can hold it. frets: one for each string, 0 is open, undefined is not played. */
export function grip(frets) {
  let lo = 99, hi = 0, first = -1, last = -1; for (let s = 0; s < frets.length; s++) { const f = frets[s]; if (!f) continue; if (f < lo) { lo = f; first = s; } if (f === lo) last = s; if (f > hi) hi = f; } if (!hi) return 0;
  const wide = cm[hi] - cm[lo]; if (wide > STRETCH) return Infinity;
  let bar = true, low = 0, up = 0; for (let s = first; s <= last; s++) if (frets[s] === 0) bar = false;      // a finger laid over an open string stops it
  for (let s = 0; s < frets.length; s++) { const f = frets[s]; if (f === lo) low++; else if (f && f !== frets[s - 1]) up++; }   // neighbours at one fret share a finger
  const tips = low + up, laid = bar ? 1 + up : 9, work = Math.min(tips > 4 ? Infinity : tips === 4 ? .4 : 0, laid > 4 ? Infinity : laid === 4 ? 1.2 : .8);
  return work + Math.max(0, wide - EASY) * .25 + Math.max(0, wide - REACH) * .8 + Math.max(0, hi - 12) * .15;
}
/** All ways to put these keys on different strings, as { at: frets by string, on: the string of each key }. */
const known = new Map();
function places(keys, open) {
  const id = keys + '|' + open; let L = known.get(id); if (L) return L; L = []; const at = Array(open.length).fill(undefined), on = [];
  const go = i => { if (i === keys.length) { L.push({ at: at.slice(), on: on.slice(), cost: grip(at) }); return; } for (let s = 0; s < open.length; s++) { const f = keys[i] - open[s]; if (at[s] !== undefined || f < 0 || f > HIGHEST) continue; at[s] = f; on[i] = s; go(i + 1); at[s] = undefined; } };
  go(0); if (known.size > 4000) known.clear(); known.set(id, L); return L;
}
/** Every shape that a hand can hold for these keys, the easiest first. */
export const shapes = (keys, open = GUITAR) => places(keys, open).filter(x => x.cost < Infinity).map(({ at, cost }) => ({ frets: at, cost })).sort((a, b) => a.cost - b.cost);

/** notes: [{ t, d, key }] of one player in seconds, sorted by t. how: { open: what the strings are tuned to, picked: notes are meant to ring into each other, as in a broken chord; without it single notes are a tune }.
 *  Returns { notes: for each one { string, fret, hard: no hand can hold this stroke }, cost, moved: cm the hand has travelled }. A note without a string is one too many: it needs somebody else. Keeps the best few ways open, so an early choice cannot lead into a corner. */
export function fingers(notes, { open = GUITAR, picked = false, keep = 12, together = .06 } = {}) {
  let beam = [{ cost: 0, at: 3, moved: 0, on: Array(open.length).fill(null), up: null, last: -1 }];
  for (let a = 0; a < notes.length;) {
    let b = a + 1; while (b < notes.length && notes[b].t - notes[a].t < together) b++; const t = notes[a].t, rest = a ? t - notes[a - 1].t : 9, G = []; for (let i = a; i < b; i++) G.push(i); G.sort((x, y) => notes[x].key - notes[y].key); a = b;
    const K = []; for (const i of G) if (notes[i].key >= open[0] && notes[i].key !== notes[K.at(-1)]?.key) K.push(i); let P = places(K.map(i => notes[i].key), open); while (!P.length) { K.splice(K.length >> 1, 1); P = places(K.map(i => notes[i].key), open); }   // too many, too low or twice the same: somebody else's
    const tune = G.length === 1 && !picked, next = [];
    for (const w of beam) for (const p of P) {
      const hard = p.cost === Infinity || K.length < G.length, on = w.on.slice(), all = p.at.slice(), live = []; let cost = w.cost + p.cost;
      if (p.cost === Infinity) { const F = p.at.filter(Boolean); cost = w.cost + 12 + cm[Math.max(...F)] - cm[Math.min(...F)]; }
      // what still sounds: its string is struck again, or its finger has to go
      const left = o => Math.min(1, (o.end - t) / o.d); for (let s = 0; s < on.length; s++) { const o = on[s]; if (!o || o.end <= t + .03) { on[s] = null; continue; } if (p.at[s] === undefined) { live.push(s); all[s] = o.fret; } else { if (o.fret !== p.at[s]) cost += 1.6 * left(o); on[s] = null; } }
      if (p.cost < Infinity) { live.sort((x, y) => on[x].end - on[y].end); while (live.length && grip(all) === Infinity) { const i = Math.max(0, live.findIndex(s => all[s])), [s] = live.splice(i, 1); all[s] = undefined; cost += 1.3 * left(on[s]); on[s] = null; } }
      const F = all.filter(Boolean), lo = Math.min(...F), hi = Math.max(...F), at = F.length ? Math.min(Math.max(w.at, hi - 3), lo) : w.at, move = Math.abs(cm[at] - cm[w.at]); cost += move * (.09 + .05 / Math.max(.08, rest));
      if (tune) { if (w.last >= 0) cost += Math.abs(p.on[0] - w.last) * .06; if (p.at[p.on[0]] === 0) cost += .5; }   // a tune stays near one string, and off the open ones: a finger cannot colour them
      else { let u = -1; for (let s = 0; s < all.length; s++) { if (p.at[s] === 0) cost -= .12; if (p.at[s] !== undefined) { if (u >= 0) cost += .15 * (s - u - 1); u = s; } } }
      K.forEach((i, j) => { const s = p.on[j], n = notes[i]; on[s] = { fret: p.at[s], end: n.t + n.d, d: n.d }; }); next.push({ cost, at, moved: w.moved + move, on, last: tune ? p.on[0] : -1, up: { up: w.up, K, G, p, hard, at } });
    }
    next.sort((x, y) => x.cost - y.cost); const seen = new Set(); beam = []; for (const x of next) { const id = x.on.map(o => o ? o.fret : '-').join() + '/' + x.at + '/' + x.last; if (seen.has(id)) continue; seen.add(id); if (beam.push(x) >= keep) break; }
  }
  const out = notes.map(() => ({})), best = beam[0]; for (let u = best.up; u; u = u.up) { for (const i of u.G) if (u.hard) out[i].hard = true; for (const i of u.G) out[i].at = u.at; u.K.forEach((i, j) => { out[i].string = u.p.on[j]; out[i].fret = u.p.at[u.p.on[j]]; }); }
  return { notes: out, cost: best.cost, moved: best.moved };
}

/** Shapes for a chord that is only a name: the hand looks for its own notes. chord: { root, bass, notes: pitch classes }. how: { open, strings: [fewest, most] that sound, low: where the lowest note may be }.
 *  The bass is at the bottom, every note of the chord is there (the fifth may go first), nothing rubs, and at most one string between the outer ones is silent. */
export function voicings({ root, bass = root, notes }, { open = GUITAR, strings = [5, 6], low = [40, 55], reach = 12 } = {}) {
  const pc = k => (k % 12 + 12) % 12, fifth = pc(root + 7), need = notes.filter(p => p !== fifth || notes.length < 4), found = new Map(), at = [], K = [];
  const go = (s, from) => { if (s === open.length) { const n = K.length; if (n < strings[0] || n > strings[1] || !need.every(p => K.some(k => pc(k) === p))) return; const first = at.findIndex(f => f !== undefined), last = at.findLastIndex(f => f !== undefined), gaps = last - first + 1 - n; if (gaps > 1) return; const cost = grip(at); if (cost > 3) return;
      const count = p => K.filter(k => pc(k) === p).length, third = notes.find(p => [3, 4].includes(pc(p - root))), free = at.filter(f => f === 0).length; found.set(at.map(f => f ?? 'x').join(), { frets: at.slice(), keys: K.slice(), cost: cost + gaps * .5 + (third !== undefined ? Math.max(0, count(third) - 1) * .5 : 0) - free * .45 + (6 - n) * .15 }); return; }
    at[s] = undefined; go(s + 1, from); const add = f => { const k = open[s] + f; if (!notes.includes(pc(k)) && pc(k) !== bass) return; if (!K.length ? pc(k) !== bass || k < low[0] || k > low[1] : k <= K.at(-1) || K.some(x => [1, 13].includes(k - x)) || (K.at(-1) < 48 && k - K.at(-1) < 5) || (pc(k) === bass && !notes.includes(bass))) return; at[s] = f; K.push(k); go(s + 1, from); K.pop(); at[s] = undefined; };
    add(0); for (let f = Math.max(1, from); f <= Math.min(reach, from + (from > 6 ? 4 : 3)); f++) add(f); };
  for (let p = 1; p <= reach - 2; p++) go(0, p); return [...found.values()].sort((a, b) => a.cost - b.cost);
}
/** A way through a progression: one shape for each chord, near each other, with strings that go on ringing from one to the next. Returns { cost, path: [{ frets, keys }] }. */
export function progression(chords, how) {
  let ways = [{ cost: 0, path: [], at: null }]; const memo = new Map(), low = f => { const F = f.filter(Boolean); return F.length ? Math.min(...F) : null; };
  for (const c of chords) { const id = JSON.stringify([c.root, c.bass, c.notes]); if (!memo.has(id)) memo.set(id, voicings(c, how).slice(0, 40)); const L = memo.get(id), next = []; if (!L.length) return { cost: Infinity, path: [], stuck: c };
    for (const v of L) { let best = null; for (const w of ways) { const p = w.path.at(-1), a = low(v.frets); let cost = w.cost + v.cost; if (p) { cost += (a && w.at ? Math.abs(cm[a] - cm[w.at]) * .12 : 0) + Math.abs(v.keys.at(-1) - p.keys.at(-1)) * .12; v.frets.forEach((f, s) => { if (f !== undefined && f === p.frets[s]) cost -= f ? .15 : .3; }); } if (!best || cost < best.cost) best = { cost, path: w.path, at: a ?? w.at }; } next.push({ cost: best.cost, path: [...best.path, v], at: best.at }); }
    ways = next.sort((a, b) => a.cost - b.cost).slice(0, 16); }
  return ways[0];
}
