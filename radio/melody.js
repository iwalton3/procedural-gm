// Tunes. A motif is a rhythm and a contour. A tune says it, answers it, varies it and comes home; fit() then finds the notes that keep the contour and agree with the chords.
import { MODES, pc, during, nearest, clamp } from './theory.js';

/** Rhythms, a bar each, in sixteenths: x starts a note, - holds it, . is a rest. first: how a motif begins, then: how it ends. */
export const RHYTHM = {
  anime: { first: ['..x-x-x-x---x---', 'x-x-x-x-----x---', 'x-----x-x-x-x---', 'x--x--x-x--x--x-', '..x---x-x-x-x---', 'x-x-x---x--x----', 'x--x--x---x-x-x-', '..x-x-x-x-x-x---', 'x--x--x-----x-x-'], then: ['x-------........', 'x-x-----........', 'x--x--x---------', 'x-----x---......', '--------........', 'x---x-------....'] },
  still: { first: ['x-------x-------', 'x-----------x---', '....x-------x---', 'x---x---x-------', 'x-------x---x---', '....x---x-------'], then: ['x-------x-------', '....x---x-------', 'x-----------x---', 'x---x-----------', 'x-------x---....'] },
  pulse: { first: ['x-----x-----', 'x---x---x---', 'x-x---x-----', '..x---x-x---', 'x-----x-x---', 'x-x-x-----x-', 'x---x-----x-'], then: ['x-----------', 'x-----x-----', 'x---x-------', '..x---x-----', 'x-x-----....'] },
  acid: { first: ['x..x..x...x.....', '..x...x..x......', 'x..x......x..x..', '....x..x..x.x...', 'x.x..x..x.......', '..x..x..x..x....'], then: ['x...............', '..x...x.........', 'x..x............', 'x..x..x.........', '....x.....x.....'] },
  house: { first: ['..x..x..x...x---', 'x..x..x.....x.x.', '..x-x...x--x----', 'x--x--x-........', '....x-x-..x-x---', 'x-..x-..x-x-....', '..x---x-..x---..'], then: ['x-------........', '..x-x-----......', 'x--x------......', '....x---........', 'x-x---..........'] },
  cosmos: { first: ['x-------x---x---', 'x-----x-x-------', 'x---x---x-----x-', '..x-x-x-x-------', 'x-----x-----x---', 'x-x-x---x-------', 'x-------..x-x-x-'], then: ['x---------------', 'x-------x-------', 'x-----------....', 'x-----x---------', 'x---x-----------'] },
  core: { first: ['x-----x---x-----', 'x---x---x---x---', 'x-------x---x---', '..x---x---x-----', 'x---x-------x---', 'x-----x-----x-x-'], then: ['x---------------', 'x-----x---------', 'x---x-----------', 'x-------........', '....x---x-------'] },
  phonk: { first: ['x..x..x.x..x....', 'x.x..x..x.x.....', 'x..x..x..x..x.x.', 'x...x.x.x...x...', 'x..x.x..x..x.x..', '..x.x..x..x.x...'], then: ['x..x............', 'x...............', 'x..x..x.........', 'x.x.x...........', '..x..x..........'] },
  post: { first: ['x-----------x---', 'x-------x-------', 'x---x---x-------', 'x-----x-----x---', 'x-------x---x---'], then: ['x---------------', 'x-------x-------', 'x---x-----------', 'x-----------....'] },
  gaze: { first: ['x---------x-x---', 'x-----x---------', 'x---x-------x---', '..x-----x-------', 'x-------x---x-x-', '....x---x-------'], then: ['x---------------', 'x-------x-------', 'x-----x---------', 'x-----------....'] },
  witch: { first: ['x---x---x-------', 'x-----x-x-------', 'x-x-x-------....', '..x-x---x-------', 'x---x-x---------', 'x-------x-x-x---'], then: ['x---------......', 'x-------........', 'x---x-------....', 'x-x---------....'] },
  pop: { first: ['x-x-x---x---x---', 'x--x--x---x-x---', '..x-x-x-x---x---', 'x---x-x-x---....', 'x--x--x-x--x--x-', 'x-----x-x---x---', '....x-x-x--x----', 'x-x---x-x---x-x-', 'x--x----x--x----'], then: ['x-------........', 'x---x---........', 'x-----x---------', 'x-x-x-----......', '--------........', 'x--x--------....'] },
  dance: { first: ['x--x--x-..x-x---', 'x-x-..x-x--x--x-', 'x--x--x--x--x---', '..x-x-..x-x-x---', 'x-x-x--x--x-....', 'x--x--x-x-------', 'x---x--x--x-x---'], then: ['x--x----........', '..x-x-x-........', 'x-------....x-x-', 'x--x--x---......', '--------........'] },
  trance: { first: ['x-----x-----x---', 'x--x--x--x--x-x-', 'x-------x---x---', 'x---x-x---x-x---', 'x-x---x-x---x---', 'x-----x-x-----x-'], then: ['x---------------', 'x-------x---x---', 'x-----x---------', 'x---x-----------'] },
  easy: { first: ['x-----x-x---x---', 'x-------x---x---', 'x---x---x---x---', '..x-x-x-x-------', 'x-----x-x-------', 'x---x-x-x---x---', '....x---x---x---', 'x-----x-----x-x-'], then: ['x-----------....', 'x-------x---....', 'x-----x-----....', 'x---x-------....', '------------....'] },
  waltz: { first: ['x-------x---', 'x---x---x---', 'x-----x-x---', '....x---x---', 'x-x-x---x---'], then: ['x-----------', 'x-------....', 'x---x-------', '--------....'] },
  lofi: { first: ['..x-x---x--x----', 'x--x----....x-x-', '....x-x-x---x---', 'x-x---x-----....', '..x---x-x-------', 'x-----x---x-....', '..x-x-x-----x---', 'x---..x-x-x-....'], then: ['x-------........', '................', 'x---x-----......', '..x-----........', '--------........', 'x-x-------......'] },
  drift: { first: ['x-----------x---', 'x-----x-----x---', '....x---x---x---', 'x---x-------x---', 'x-------x-------'], then: ['x---------------', 'x-------........', 'x-----x---------'] },
  chip: { first: ['x-x-x-..x---x---', 'x--x--x-x---x---', 'x-x-x---x-x-x---', 'x---x-x-x---x---', 'x--x--x--x--x---', 'x-x-..x-x-..x-x-', 'x-x---x-x---x---'], then: ['x---x---........', '--------........', 'x-------........', '................'] },
};
const read = text => { const out = []; [...text].forEach((c, i) => { if (c === 'x') out.push({ t: i / 4, d: .25 }); else if (c === '-') { if (out.length && !out.at(-1).shut) out.at(-1).d += .25; } else if (out.length) out.at(-1).shut = true; }); return out.map(({ t, d }) => ({ t, d })); };

/** How much a contour is worth remembering. */
function worth(s, hits) {
  const d = s.slice(1).map((x, i) => x - s[i]), hi = Math.max(...s), lo = Math.min(...s), leaps = d.filter(x => Math.abs(x) >= 2).length, big = d.filter(x => Math.abs(x) >= 4).length, turns = d.slice(1).filter((x, i) => x * d[i] < 0).length, same = d.filter(x => !x).length, kinds = new Set(s).size; let q = 0;
  q -= Math.max(0, 3 - (hi - lo)) * 2 + Math.max(0, hi - lo - 7) * 2; q -= Math.abs(leaps - 1.5) * 1.2 + Math.max(0, big - 1) * 3; q -= turns === 0 ? 2.5 : Math.max(0, turns - 3); q -= Math.max(0, same - 1) * 1.6 + Math.max(0, 3 - kinds) * 3;
  if (s.filter(x => x === hi).length === 1) q += 1.2; const top = s.indexOf(hi); if (hits[top].d >= .75) q += 1; d.forEach((x, i) => { if (Math.abs(x) >= 3) q += i + 1 < d.length ? (d[i + 1] * x < 0 && Math.abs(d[i + 1]) <= 2 ? 1.2 : -1) : -.4; });
  if ([0, 1, 2, 4, -1, -3].includes(s.at(-1) - s[0])) q += .5; return q;
}
/** shape: a source of chance that does not know the genre: every genre scores the same 160 contours, and its rhythm decides which one wins. */
export function motif(r, shape, style, bar = 4) {
  const R = RHYTHM[style]; let hits, text; for (let i = 0; i < 40; i++) { text = r.pick(R.first) + r.pick(R.then); hits = read(text); if (hits.length >= 4 && hits.length <= 7) break; }
  const walk = Array.from({ length: 160 }, () => { const s = [0]; for (let i = 1; i < 12; i++) s.push(s[i - 1] + shape.weigh([[1, 5], [-1, 6], [0, 2.4], [2, 2.4], [-2, 2.4], [3, 1.2], [-3, .9], [4, 1], [-4, .6], [5, .4]])); return s; });
  const best = walk.map((s, i) => ({ s: s.slice(0, hits.length), i })).map(c => ({ ...c, q: worth(c.s, hits) })).sort((a, b) => b.q - a.q).slice(0, 6), steps = shape.pick(best).s, mid = (Math.max(...steps) + Math.min(...steps)) / 2;
  return { notes: hits.map((h, i) => ({ ...h, s: steps[i] - Math.round(mid) })), len: bar * 2, bar };
}

// ---- what can be done with a motif. Each takes and gives { notes: [{ t, d, s }], len }
const map = (m, f, o) => ({ ...m, notes: m.notes.map(f), ...o });
export const lift = (m, by) => map(m, n => ({ ...n, s: n.s + by }));
export const invert = m => map(m, n => ({ ...n, s: -n.s }));
export const stretch = m => map(m, n => ({ ...n, t: n.t * 2, d: n.d * 2 }), { len: m.len * 2 });
/** Only its first notes, and then their echo a step on. */
const pieces = (m, up) => { const half = m.len / 2, a = m.notes.filter(n => n.t < half).map(n => ({ ...n, d: Math.min(n.d, half - n.t) })); return { ...m, notes: [...a, ...a.map(n => ({ ...n, t: n.t + half, s: n.s + up }))] }; };
/** The same beginning with another end. */
const turned = (m, r) => { const k = Math.max(1, m.notes.length - 2), by = r.pick([-2, -1, 1, 2]); return map(m, (n, i) => i < k ? n : { ...n, s: n.s + by * (i - k + 1) }); };
/** The beginning, and then a long note to rest on. */
const close = (m, r) => { const half = m.len / 2; let a = m.notes.filter(n => n.t < half - .3).slice(0, 4).map(n => ({ ...n, d: Math.min(n.d, half - n.t) })); if (a.length < 2) a = [{ t: half / 2, d: half / 4, s: 1 }, { t: half * .75, d: half / 4, s: 1 }]; const k = a.length, side = r.chance(.68) ? 1 : -1; a = a.map((n, i) => ({ ...n, s: i === k - 1 ? side : i === k - 2 && k > 2 ? side * 2 : n.s }));   // its own first notes, then two steps to the resting place
  a.at(-1).d = Math.min(1, half - a.at(-1).t); return { ...m, notes: [...a, { t: half, d: m.bar * .75, s: 0, last: true }] }; };
const rest = m => ({ ...m, notes: [] });

/** Ways to build eight bars out of a motif of two. Each part: [what is done, how many steps up, how it is described]. */
export const AGAIN = [['same', 0, 'stated again'], ['same', 1, 'repeated a step higher'], ['turned', 2, 'with a new end'], ['close', 0, 'brought home']];
export const PLANS = {
  sentence: [['same', 0, 'stated'], ['same', 1, 'repeated a step higher'], ['pieces', 2, 'cut in half, climbing'], ['close', 0, 'brought home']],
  question: [['same', 0, 'stated'], ['invert', 1, 'answered upside down'], ['same', 0, 'stated again'], ['close', 0, 'brought home']],
  arch: [['same', 0, 'stated'], ['same', 2, 'repeated two steps higher'], ['turned', 3, 'at its highest, with a new end'], ['close', 0, 'brought home']],
  insist: [['same', 0, 'stated'], ['same', 0, 'repeated'], ['same', 1, 'repeated a step higher'], ['close', 1, 'brought home']],
  calling: [['same', 0, 'stated'], ['rest', 0, 'left for another player to answer'], ['turned', 1, 'given a new end'], ['close', 0, 'brought home']],
  falling: [['same', 3, 'stated high'], ['same', 2, 'a step lower'], ['same', 1, 'lower again'], ['close', 0, 'brought home']],
  wide: [['stretch', 0, 'at half speed'], ['pieces', 1, 'cut in half'], ['close', 0, 'brought home']],
  mirror: [['invert', 0, 'upside down'], ['invert', 1, 'upside down, a step higher'], ['pieces', 2, 'cut in half, climbing'], ['close', 0, 'brought home']],
};
const DO = { same: m => m, invert, stretch, pieces: m => pieces(m, 1), turned, close, rest };
/** A tune without pitches yet: the contour, and where the motif is in it. */
export function tune(m, plan, r, { up = 0 } = {}) {
  const notes = [], marks = []; let t = 0; for (const [what, step, how] of Array.isArray(plan) ? plan : PLANS[plan]) { const x = DO[what](m, r); notes.push(...x.notes.map(n => ({ ...n, t: n.t + t, s: n.s + step + up }))); marks.push({ t, d: x.len, how }); t += x.len; } return { notes, marks, len: t };
}
/** density: under .5 the short notes between the beats go first, over .5 gaps are filled by steps. */
export function crowd(T, density, r) {
  let N = T.notes.map(n => ({ ...n, r: r() })); if (density < .45) { const cut = (.45 - density) / .45; N = N.filter((n, i) => i === 0 || n.last || n.t % 1 === 0 && n.r > cut * .35 || n.t % 1 && n.r > cut * (n.d < .5 ? 1.2 : .85)); }
  if (density > .6) { const more = (density - .6) / .4, out = []; N.forEach((n, i) => { const x = N[i + 1]; if (x && n.d >= .75 && n.r < more * .85) { const d = n.d >= 1.5 ? .5 : .25, add = Math.abs(x.s - n.s) > 1 ? Math.round((n.s + x.s) / 2) : n.s + (n.r < more * .4 ? 1 : -1), end = n.t + n.d; if (x.t - end < .3) { out.push({ ...n, d: n.d - d }, { t: end - d, d, s: add, r: 1 }); return; } } out.push(n); }); N = out; }
  return { ...T, notes: N };
}

/** The keys of a tune. Every note may take any note of the chord's scale; the cheapest way through them all wins (Viterbi). Strong and long notes must belong to the chord, others may pass by step.
 *  end: 'home' (the keynote), 'open' (anything else of the chord). avoid: [{ t, d, key }] that must not be rubbed against. */
export const rubs = (c, k) => [c.keys, c.also].some(K => K?.some(x => [1, 13].includes(Math.abs(x - k))));   // rubs against what the pads are holding
export function fit(notes, list, { base, lo, hi, tonic, mode, end = 'open', avoid = [], bar = 4, firm = 1 }) {
  if (!notes.length) return []; const scale = MODES[mode].map(x => pc(x + tonic)), ladder = []; for (let k = lo - 24; k <= hi + 24; k++) if (scale.includes(pc(k))) ladder.push(k); const home = ladder.reduce((b, k, i) => Math.abs(k - base) < Math.abs(ladder[b] - base) ? i : b, 0), want = s => ladder[clamp(home + Math.round(s), 0, ladder.length - 1)];
  const heard = n => { const c = during(list, n.t + 1e-4), left = c.t + c.d - n.t; return left <= .51 && n.d > left * 1.9 ? during(list, c.t + c.d + .01) : c; };   // a note just before a new chord, and tied over into it, belongs to the new one
  let row = null; const back = [];
  for (const [i, n] of notes.entries()) {
    const c = heard(n), heavy = n.d >= .9 || n.t % bar === 0 || (bar === 4 && n.t % 2 === 0 && n.d >= .5), beat = n.t % 1 === 0, target = want(n.s), next = [], hot = avoid.filter(a => a.t < n.t + n.d - .1 && a.t + a.d > n.t + .1 && Math.min(a.t + a.d, n.t + n.d) - Math.max(a.t, n.t) >= .7), later = during(list, n.t + n.d - .3);
    for (let k = lo; k <= hi; k++) {
      const p = pc(k); if (!c.scale.includes(p)) continue; const mine = c.full.includes(p), rub = c.tones.some(x => x !== p && pc(p - x) === 1), under = c.tones.some(x => x !== p && pc(x - p) === 1); let q = Math.abs(k - target) * .62;
      if (!mine) q += (heavy ? 60 : beat ? 3.2 : .7) * firm; if (rub && n.d >= .5) q += n.d >= .9 ? 40 : 5; if (under && n.d >= .9) q += p === c.root ? 9 : 3; if (n.d >= .7 && rubs(c, k) || n.d >= .7 && later !== c && rubs(later, k)) q += 25; if (later !== c && later.t > c.t && !later.full.includes(p)) q += n.t + n.d - later.t >= .7 ? 30 : 5;
      for (const a of hot) if ([1, 13].includes(Math.abs(a.key - k))) q += 25; if (n.last) q += end === 'home' ? (p === pc(tonic) ? 0 : 40) : p === pc(tonic) ? 6 : 0; if (n.top) q -= (k - lo) * .3;
      let from = -1; if (row) { let best = 1e9; const gap = n.t - notes[i - 1].t - notes[i - 1].d, w = n.s - notes[i - 1].s; for (const [j, b] of row.entries()) { const d = k - b.k, a = Math.abs(d); let x = b.q + Math.abs(d - (want(n.s) - want(notes[i - 1].s))) * .55; if (gap < 1.5) { if (w === 0 ? d !== 0 : d * w < 0) x += 5.5; if (w && !d) x += 5; if (a > 9) x += 3; if (a > 12) x += 30; if (a === 6 || a === 10 || a === 11) x += 3; if (!b.mine && a > 2) x += 6; if (!mine && a > 2) x += 3; } else if (a > 14) x += 8; if (x < best) { best = x; from = j; } } q += best; }
      next.push({ k, q, mine, from });
    }
    if (!next.length) throw Error('no note fits'); back.push(next); row = next;
  }
  let j = row.reduce((b, x, i) => x.q < row[b].q ? i : b, 0); const keys = []; for (let i = notes.length - 1; i >= 0; i--) { keys[i] = back[i][j].k; j = back[i][j].from; } return notes.map((n, i) => ({ t: n.t, d: n.d, key: keys[i], ...(n.last && { last: true }) }));
}

/** Where a tune leaves room: [{ t, d }]. A long held note counts from its second beat on. */
export const gaps = (notes, len, least = 1.5) => { const out = []; let t = 0; for (const n of [...notes, { t: len, d: 0 }]) { if (n.t - t >= least) out.push({ t, d: n.t - t }); t = Math.max(t, n.t + Math.min(n.d, 1.5)); } return out; };
/** A slow line on one note per chord, always the nearest one, that stays clear of the tune. */
export function thread(list, { lo, hi, near, avoid = [] }) {
  let k = near; const out = []; for (const c of list) { let best = null, low = 1e9; for (let x = lo; x <= hi; x++) { const p = pc(x); if (!c.tones.includes(p)) continue; let q = Math.abs(x - k) + (x === k ? 1.5 : 0) + Math.abs(x - near) * .25 + (p === c.root ? 1.5 : 0) + (rubs(c, x) ? 20 : 0); for (const a of avoid) if (a.t < c.t + c.d && a.t + a.d > c.t && [1, 2, 13, 0].includes(Math.abs(a.key - x))) q += a.d >= .7 ? 8 : 2; if (q < low) { low = q; best = x; } } best ??= nearest(c.root, near, lo, hi); const l = out.at(-1); if (l && l.key === best && l.d < 7) l.d += c.d; else out.push({ t: c.t, d: c.d, key: best }); k = best; } return out;
}
