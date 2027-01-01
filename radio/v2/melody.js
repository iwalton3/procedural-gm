// Tunes. A motif is a rhythm and a contour. A tune says it, answers it, varies it and comes home; fit() then finds the notes that keep the contour and agree with the chords.
import { MODES, pc, during, nearest, clamp } from './theory.js';
import { LEAPS, contour, spoken } from './throat.js';

/** Rhythms, a bar each, in sixteenths: x starts a note, - holds it, . is a rest. first: how a motif begins, then: how it ends. like: what the style thinks of a contour in steps, [0, 5, 4, 3], added to what it is worth. many: how few and how many notes a motif may have, if not 4 to 7. */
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
export const read = text => { const out = []; [...text].forEach((c, i) => { if (c === 'x') out.push({ t: i / 4, d: .25 }); else if (c === '-') { if (out.length && !out.at(-1).shut) out.at(-1).d += .25; } else if (out.length) out.at(-1).shut = true; }); return out.map(({ t, d }) => ({ t, d })); };

/** How much a contour is worth remembering. */
function worth(s, hits) {
  const d = s.slice(1).map((x, i) => x - s[i]), hi = Math.max(...s), lo = Math.min(...s), leaps = d.filter(x => Math.abs(x) >= 2).length, big = d.filter(x => Math.abs(x) >= 4).length, turns = d.slice(1).filter((x, i) => x * d[i] < 0).length, same = d.filter(x => !x).length, kinds = new Set(s).size; let q = 0;
  q -= Math.max(0, 3 - (hi - lo)) * 2 + Math.max(0, hi - lo - 7) * 2; q -= Math.abs(leaps - 1.5) * 1.2 + Math.max(0, big - 1) * 3; q -= turns === 0 ? 2.5 : Math.max(0, turns - 3); q -= Math.max(0, same - 1) * 1.6 + Math.max(0, 3 - kinds) * 3;
  if (s.filter(x => x === hi).length === 1) q += 1.2; const top = s.indexOf(hi); if (hits[top].d >= .75) q += 1; d.forEach((x, i) => { if (Math.abs(x) >= 3) q += i + 1 < d.length ? (d[i + 1] * x < 0 && Math.abs(d[i + 1]) <= 2 ? 1.2 : -1) : -.4; });
  if ([0, 1, 2, 4, -1, -3].includes(s.at(-1) - s[0])) q += .5; return q;
}
/** shape: a source of chance that does not know the genre: every genre scores the same 160 contours, and its rhythm decides which one wins. voice: { D: dice, talk } for somebody who sings it (throat.js), instead of shape. voice.speech: { how, spb }: with a rhythm for a throat as well. */
export function motif(r, shape, style, bar = 4, artist, voice) {
  const R = RHYTHM[style], [few, lots] = R.many ?? [4, 7]; let hits, text; for (let i = 0; i < 40; i++) { text = r.pick(R.first) + r.pick(R.then); hits = read(text); if (hits.length >= few && hits.length <= lots) break; }
  if (voice?.speech) hits = spoken(hits, voice.speech.how, { bar, spb: voice.speech.spb }).slice(0, 12);
  const walk = Array.from({ length: 160 }, () => { const s = [0]; for (let i = 1; i < 12; i++) s.push(s[i - 1] + shape.weigh([[1, 5], [-1, 6], [0, 2.4], [2, 2.4], [-2, 2.4], [3, 1.2], [-3, .9], [4, 1], [-4, .6], [5, .4]])); return s; });
  const all = walk.map(s => (artist?.finger?.(s) ?? s).slice(0, hits.length)), more = artist?.contours(all);
  const best = all.map((s, i) => ({ s, i, q: worth(s, hits) + (R.like?.(s) ?? 0) + (more?.[i] ?? 0) })).sort((a, b) => b.q - a.q).slice(0, 6), steps = voice ? contour(voice, hits, bar, artist) : shape.pick(best).s, mid = (Math.max(...steps) + Math.min(...steps)) / 2;
  const m = { notes: hits.map((h, i) => ({ ...h, s: steps[i] - Math.round(mid), ...(i < artist?.finger?.long && { own: true }) })), len: bar * 2, bar }; return artist?.says?.say(m) ?? m;   // says: a trial, off (says.js)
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
/** The last note stays in the air: fit() keeps it off the keynote where a genre asks for that. */
const hang = m => map(m, (n, i) => i < m.notes.length - 1 ? n : { ...n, d: Math.max(n.d, Math.min(1.5, m.len - n.t)), last: true });
const DO = { hang, bent: (m, r) => hang(turned(m, r)), same: m => m, invert, stretch, pieces: m => pieces(m, 1), turned, close, rest };
/** A tune without pitches yet: the contour, and where the motif is in it. */
export function tune(m, plan, r, { up = 0 } = {}) {
  const notes = [], marks = []; let t = 0; for (const [what, step, how] of Array.isArray(plan) ? plan : PLANS[plan]) { const x = DO[what](m, r); notes.push(...x.notes.map(n => ({ ...n, t: n.t + t, s: n.s + step + up }))); marks.push({ t, d: x.len, how }); t += x.len; } return { notes, marks, len: t };
}
/** density: under .5 the short notes between the beats go first, over .5 gaps are filled by steps. same: what happens to a note happens to the one so many beats later as well, so that lines keep their rhythm. */
export function crowd(T, density, r, same) {
  const at = {}; let N = T.notes.map(n => ({ ...n, r: same ? at[(n.t % same).toFixed(2)] ??= r() : r() })); if (density < .45) { const cut = (.45 - density) / .45; N = N.filter((n, i) => i === 0 || n.last || n.own || n.t % 1 === 0 && n.r > cut * .35 || n.t % 1 && n.r > cut * (n.d < .5 ? 1.2 : .85)); }
  if (density > .6) { const more = (density - .6) / .4, out = []; N.forEach((n, i) => { const x = N[i + 1]; if (x && !n.own && n.d >= .75 && n.r < more * .85) { const d = n.d >= 1.5 ? .5 : .25, add = Math.abs(x.s - n.s) > 1 ? Math.round((n.s + x.s) / 2) : n.s + (n.r < more * .4 ? 1 : -1), end = n.t + n.d; if (x.t - end < .3) { out.push({ ...n, d: n.d - d }, { t: end - d, d, s: add, r: 1, ...(globalThis.FILLED === false && { fill: 1 }) }); return; } } out.push(n); }); N = out; }
  return { ...T, notes: N };
}

/** A finished song without most of the turns that some bands would put on every long note (note, neighbour, note: turned() in artist.js), and, as a trial, without the notes that crowd() squeezed in front of others (globalThis.FILLED = false) and without as many sighs and stutters (SIGHED, STRUCK; docs/research/habits-too-often.md); the long note gets its time back. Taken out at the very end, so that everybody else plays what they always did (leaving them out from the start moved bass and chords in every tenth song, and sometimes the words). A syllable cannot go, so a singer stays on the note before. docs/research/back-and-forth.md */
export function unfilled(s) {
  if (!s.notes.some(n => n.fill || n.fills) && !s.words?.some(w => w.fill)) return s;
  const end = n => n.t + n.d, tunes = ['tune', 'double', 'answer'], near = (x, n) => x.t < n.t - .05 && Math.abs(end(x) - n.t) < .35, { chords, sections, bar } = s.info ?? {}, still = s.notes.filter(n => !tunes.includes(n.p) && n.p !== 'air' && !n.line && n.d >= .9);
  /** May a note that long stand there? On a strong beat it belongs to the chord, where it begins or ends, and no held note lies a half step beside it: what every song has to obey (radio/rules.mjs). */
  const fits = (t, d, key) => { if (!chords) return true; const q = sections.findLast(x => t >= x.t - .1), u = q && ((t - q.t) / (q.d / q.bars) % 1 + 1) % 1 * bar, strong = q && (Math.min(u, bar - u) < .06 || bar === 4 && Math.abs(u - 2) < .06 && d >= .5); return !(strong && ![t + .08, t + d - .15].some(x => during(chords, x).notes.includes(pc(key)))) && !still.some(y => [1, 13].includes(Math.abs(y.key - key)) && Math.min(t + d, end(y)) - Math.max(t, y.t) >= .9); };
  const stuck = [];      // where a turn stays, because the long note would not fit: for everybody who plays it
  // or because the song says something about its notes: a canon has the same ones in every voice, the end of a song that burns down is counted in its Details, and a last chorus goes higher than all before it, be it in a turn
  const { genre, feel } = s.info ?? {}, counts = genre === 'postrock' && sections?.at(-1).role === 'out' ? sections.at(-1).t - .1 : 1e9; if (genre === 'pulse' && feel === 'canon') return { ...s, notes: s.notes.map(({ fill, fills, ...n }) => n) };
  if (sections?.length) { const T = s.notes.filter(n => n.p === 'tune').flatMap(n => n.line ? n.line.map((l, i) => [n.t + l[0], l[2], n.fills?.[i]]) : [[n.t, n.key, n.fill]]), top = (x, all) => Math.max(...T.filter(n => n[0] >= x.t - .1 && n[0] < x.t + x.d - .1 && (all || !n[2])).map(n => n[1])), z = sections.find(x => x.last && x.role === 'c'), was = Math.max(...sections.filter(x => x.role === 'c' && x !== z).map(x => top(x, true))); if (z && top(z, true) > was && top(z) <= was) { const t = T.filter(n => n[2] && n[0] >= z.t - .1 && n[1] === top(z, true)).sort((a, b) => a[0] - b[0])[0][0]; stuck.push(t, t - .25); } }
  /** L: what one instrument plays, { t, d, key, fill } from `at` on. fill 1: its time goes to the note before, 2: to the one behind. */
  const thin = (L, at = 0) => {
    const N = L.map(n => ({ ...n })).sort((x, y) => x.t - y.t), gone = new Set(), by = n => (x, y) => Math.abs(x.key - n.key) - Math.abs(y.key - n.key), held = t => at + t > counts || stuck.some(x => Math.abs(x - at - t) < .1);
    for (const n of N) if (n.fill === 1) { const z = N.filter(x => !x.fill && near(x, n)).sort(by(n))[0]; if (z && fits(at + z.t, end(n) - z.t, z.key)) { z.d = end(n) - z.t; gone.add(n); } }
    for (const n of N) { if (n.fill || gone.has(n)) continue; const way = []; let t = n.t; for (let w; w = N.find(x => x.fill === 2 && near(x, { t }));) { way.push(...N.filter(x => x.fill === 2 && near(x, { t }) && !way.includes(x))); t = w.t; } if (!way.length || held(t)) continue;
      const d = end(n) - t, key = [n.key, way.filter(x => Math.abs(x.t - t) < .05).sort(by(n))[0].key].find(k => fits(at + t, d, k)); if (key === undefined) { stuck.push(at + t); continue; } for (const x of way) gone.add(x); Object.assign(n, { t, d, key }); }
    return N.filter(n => !gone.has(n)).map(({ fill, ...n }) => n);
  };
  const kin = n => n.p + ' ' + n.ch, some = new Set(s.notes.filter(n => n.fill).map(kin)), first = (x, y) => tunes.indexOf(x.p ?? x.split(' ')[0]) - tunes.indexOf(y.p ?? y.split(' ')[0]), N = s.notes.map((n, i) => [i, n]).filter(x => !some.has(kin(x[1])));
  for (const k of [...some].sort(first)) N.push(...thin(s.notes.map((n, i) => ({ ...n, i })).filter(n => kin(n) === k)).map(({ i, ...n }) => [i, n]));
  /** A phrase in one note. Nobody cuts one that has marks (120 songs); if somebody does, it stays. */
  const phrase = ({ fills, ...n }) => { const L = n.line; if (fills?.length !== L?.length || !L) return n; const line = thin(L.map(([t, d, key, ...rest], i) => ({ t, d, key, rest, fill: fills[i] })), n.t).map(l => [+l.t.toFixed(4), +l.d.toFixed(4), l.key, ...l.rest]); return { ...n, key: line[0][2], line }; };
  for (const x of N.filter(x => x[1].fills).sort((x, y) => first(x[1], y[1]))) x[1] = phrase(x[1]);
  const notes = N.sort((x, y) => x[1].t - y[1].t || x[0] - y[0]).map(x => x[1]);
  const stays = W => W.map((w, i) => { const { fill, ...x } = w, to = fill === 1 ? W.slice(0, i).findLast(y => !y.fill) : fill && W.slice(i).find(y => !y.fill); return to && fits(w.t, w.d, to.key + 12) ? { ...x, key: to.key } : x; }); return { ...s, notes, ...(s.words && { words: stays(s.words) }) };
}
/** The keys of a tune. Every note may take any note of the chord's scale; the cheapest way through them all wins (Viterbi). Strong and long notes must belong to the chord, others may pass by step.
 *  end: 'home' (the keynote), 'open' (rather anything else of the chord), 'away' (rather not the keynote), 'never' (not the keynote whatever it costs). avoid: [{ t, d, key }] that must not be rubbed against. throat: it is sung, so leaps cost more. */
export const rubs = (c, k) => [c.keys, c.also].some(K => K?.some(x => [1, 13].includes(Math.abs(x - k))));   // rubs against what the pads are holding
export function fit(notes, list, { base, lo, hi, tonic, mode, end = 'open', avoid = [], bar = 4, firm = 1, throat = false }) {
  if (!notes.length) return []; const scale = MODES[mode].map(x => pc(x + tonic)), ladder = []; for (let k = lo - 24; k <= hi + 24; k++) if (scale.includes(pc(k))) ladder.push(k); const home = ladder.reduce((b, k, i) => Math.abs(k - base) < Math.abs(ladder[b] - base) ? i : b, 0), want = s => ladder[clamp(home + Math.round(s), 0, ladder.length - 1)];
  const heard = n => { const c = during(list, n.t + 1e-4), left = c.t + c.d - n.t; return left <= .51 && n.d > left * 1.9 ? during(list, c.t + c.d + .01) : c; };   // a note just before a new chord, and tied over into it, belongs to the new one
  let row = null; const back = [];
  for (const [i, n] of notes.entries()) {
    const c = heard(n), heavy = n.d >= .9 || n.t % bar === 0 || (bar === 4 && n.t % 2 === 0 && n.d >= .5), beat = n.t % 1 === 0, target = want(n.s), next = [], hot = avoid.filter(a => a.t < n.t + n.d - .1 && a.t + a.d > n.t + .1 && Math.min(a.t + a.d, n.t + n.d) - Math.max(a.t, n.t) >= .7), later = during(list, n.t + n.d - .3);
    for (let k = lo; k <= hi; k++) {
      const p = pc(k); if (!c.scale.includes(p)) continue; const mine = c.full.includes(p), rub = c.tones.some(x => x !== p && pc(p - x) === 1), under = c.tones.some(x => x !== p && pc(x - p) === 1); let q = Math.abs(k - target) * .62;
      if (!mine) q += (heavy ? 60 : beat ? 3.2 : .7) * firm; if (rub && n.d >= .5) q += n.d >= .9 ? 40 : 5; if (under && n.d >= .9) q += p === c.root ? 9 : 3; if (n.d >= .7 && rubs(c, k) || n.d >= .7 && later !== c && rubs(later, k)) q += 25; if (later !== c && later.t > c.t && !later.full.includes(p)) q += n.t + n.d - later.t >= .7 ? 30 : 5;
      for (const a of hot) if ([1, 13].includes(Math.abs(a.key - k))) q += 25; if (n.last) q += end === 'home' ? (p === pc(tonic) ? 0 : 40) : p === pc(tonic) ? ({ away: 40, never: 200 }[end] ?? 6) : 0; if (n.top) q -= (k - lo) * .3;
      let from = -1; if (row) { let best = 1e9; const gap = n.t - notes[i - 1].t - notes[i - 1].d, w = n.s - notes[i - 1].s; for (const [j, b] of row.entries()) { const d = k - b.k, a = Math.abs(d); let x = b.q + Math.abs(d - (want(n.s) - want(notes[i - 1].s))) * .55; if (gap < 1.5) { if (w === 0 ? d !== 0 : d * w < 0) x += 5.5; if (w && !d) x += 5; if (throat) x += LEAPS(a, w); if (a > 9) x += 3; if (a > 12) x += 30; if (a === 6 || a === 10 || a === 11) x += 3; if (!b.mine && a > 2) x += 6; if (!mine && a > 2) x += 3; } else if (a > 14) x += 8; if (x < best) { best = x; from = j; } } q += best; }
      next.push({ k, q, mine, from });
    }
    if (!next.length) throw Error('no note fits'); back.push(next); row = next;
  }
  let j = row.reduce((b, x, i) => x.q < row[b].q ? i : b, 0); const keys = []; for (let i = notes.length - 1; i >= 0; i--) { keys[i] = back[i][j].k; j = back[i][j].from; } return notes.map((n, i) => ({ t: n.t, d: n.d, key: keys[i], ...(n.last && { last: true }), ...(n.fill && { fill: n.fill }) }));
}

/** Where a tune leaves room: [{ t, d }]. A long held note counts from its second beat on. */
export const gaps = (notes, len, least = 1.5) => { const out = []; let t = 0; for (const n of [...notes, { t: len, d: 0 }]) { if (n.t - t >= least) out.push({ t, d: n.t - t }); t = Math.max(t, n.t + Math.min(n.d, 1.5)); } return out; };
/** A slow line on one note per chord, always the nearest one, that stays clear of the tune. */
export function thread(list, { lo, hi, near, avoid = [] }) {
  let k = near; const out = []; for (const c of list) { let best = null, low = 1e9; for (let x = lo; x <= hi; x++) { const p = pc(x); if (!c.tones.includes(p)) continue; let q = Math.abs(x - k) + (x === k ? 1.5 : 0) + Math.abs(x - near) * .25 + (p === c.root ? 1.5 : 0) + (rubs(c, x) ? 20 : 0); for (const a of avoid) if (a.t < c.t + c.d && a.t + a.d > c.t && [1, 2, 13, 0].includes(Math.abs(a.key - x))) q += a.d >= .7 ? 8 : 2; if (q < low) { low = q; best = x; } } best ??= nearest(c.root, near, lo, hi); const l = out.at(-1); if (l && l.key === best && l.d < 7) l.d += c.d; else out.push({ t: c.t, d: c.d, key: best }); k = best; } return out;
}
