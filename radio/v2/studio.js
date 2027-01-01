// Session players of around 1980: a bass that is slapped or fingered with dead notes in between, a guitar that strikes every sixteenth and lets most of them die, two horns that breathe together, and a band that stops as one man.
// They write notes and decide nothing about a song: citypop.js does. Where they come from: docs/research/v2-citypop.md. Their sounds: ../../src/session.js
import { GUITAR } from '../../src/frets.js';
import { BASSES, VOICES } from '../band.js';
import { clamp, during, nearest, pc } from './theory.js';
VOICES.breath = { lo: 55, hi: 86, mid: 71, vel: 90, mono: true, name: 'breath lead' }; VOICES.trombone = { lo: 43, hi: 70, mid: 57, vel: 76, solo: true, name: 'trombone' }; VOICES.cutting = { lo: 50, hi: 81, mid: 66, vel: 88, name: 'thin guitar' }; BASSES.slap = 'slapped bass';
const half = (a, b) => [1, 13].includes(Math.abs(a - b)), swing3 = r => r() + r() + r() - 1.5;

// ---------------------------------------------------------------- the bass
// A figure of two bars, a letter for each sixteenth. The thumb: T a root, t a softer one, 5 the fifth, a a step into the next chord. A finger that pulls: P the octave, p the seventh below it. h: the left hand alone, from the seventh onto the octave. x: a dead note. -: it goes on, .: silence
const ONE = ['T---', 'T--x', 'T-xT', 'T..x', 'T.xt', 'T-.T', 'Tx.T', 'T-.5'], TWO = ['..P.', '.xP.', 'x.P-', '.TP.', 'xxPx', '..Px', 'xT.P', 'P..x', '.xpP', '.5P.', 'xph-', '.phx', '..p.'], THREE = ['..T-', '.T.T', 'x.T-', 'T-x.', '-.T-', '.xTx', 'T.xT', '..tT', '..5T', 'T.5-', '.T5.'], FOUR_ = ['.xPa', '..Pa', '.TPa', 'xxP.', '.xpP', 'x.Pa', 'P.xa', '..pP', 'xph.', '.5pa', '.Tpa', 'P.p5'];
const PLUCK = { one: ['T---', 'T--.', 'T-.T', 'T..T', 'T--x'], two: ['..x.', '.T--', '..T-', '....', 'x...', '..5-'], three: ['..T-', 'T-.T', '.T--', 'T---', '..5-'], four: ['..5a', '..Ta', '.x.a', 'T-.a', '..pa', '...a'] };
/** How well a figure and a tune fill each other's gaps: together where the tune comes beside the beat, busy where it rests, out of the way where it runs. tune: [{ t, d }] over the same two bars. */
export function locked(figure, tune) {
  const at = new Map(tune.map(n => [Math.round(n.t * 4), n])); let q = 0; for (let i = 0; i < 32; i++) { const c = figure[i], hit = 'TtPp5h'.includes(c), n = at.get(i), sounds = tune.some(n => n.t * 4 < i - .5 && (n.t + n.d) * 4 > i + .5); if (n) q += i % 4 ? (hit ? 2.2 : -.8) : hit ? .3 : 0; else if (hit && !sounds) q += .5; else if (hit && [i - 1, i + 1].some(k => at.has(k))) q -= .5; } return q;
}
/** A figure of two bars for a song: the second bar begins like the first and ends in its own way. slapped: thumb and pull, otherwise fingers. busy: 0 to 1 */
export function figure(r, tune, { slapped = true, busy = .5, tries = 160 } = {}) {
  const C = slapped ? [ONE, TWO, THREE, FOUR_] : [PLUCK.one, PLUCK.two, PLUCK.three, PLUCK.four]; let best = null, most = -1e9; for (let k = 0; k < tries; k++) { const a = C.map(L => r.pick(L)), b = [a[0], r.chance(.7) ? a[1] : r.pick(C[1]), r.pick(C[2]), r.pick(C[3])]; if (!slapped && r.chance(.3)) a[3] = a[3].replace('a', '.'); const f = [...a, ...b].join(''), full = [...f].filter(c => !'.-'.includes(c)).length / 32, q = locked(f, tune) + (/[p5h]/.test(f) ? 1.6 : 0) + (/[p5h].*[p5h]/.test(f) ? .8 : 0) - 14 * Math.abs(full - (slapped ? .4 + .24 * busy : .24 + .16 * busy)) + r() * 1.5; if (q > most) { most = q; best = f; } } return best;
}
const FORCE = { T: 104, t: 88, 5: 96, a: 92, P: 100, p: 92, h: 78, x: 62 };
/** Plays a figure over chords, the first letter at beat `from`. how: { ch: 'slap' with thumb and pull, or an instrument for the notes and slap only for the dead ones, lo, hi, vel, r: dice of this hand, bpm, then: the chord after the last one, fill: letters for the last of every eight bars } */
export function low(B, V, fig, { ch = 'slap', lo = 28, hi = 40, vel = 1, r, bpm, from = V[0].t, then, fill, gate = .86, ghosts = .9 } = {}) {
  const ms = bpm / 60000, a = Math.round(V[0].t * 4), z = Math.round((V.at(-1).t + V.at(-1).d) * 4), zero = Math.round(from * 4), slapped = ch === 'slap', letter = i => { const k = i - zero, bar = Math.floor(k / 16); return fill && bar % 8 === 7 && k % 16 >= 16 - fill.length ? fill[k % 16 - 16 + fill.length] : fig[(k % 32 + 32) % 32]; }; let near = Math.min(hi, lo + 7); const roots = new Map(); for (const c of V) roots.set(c, near = nearest(c.bass, (near + lo + 5) / 2, lo, hi)); const end = then && nearest(then.bass, (near + lo + 5) / 2, lo, hi);
  for (let i = a; i < z; i++) {
    let c = during(V, i / 4 + 1e-4), h = letter(i); const first = Math.abs(c.t * 4 - i) < .5; if (h === '-' && first || (h === '.' || h === 'x') && first && i % 16 === 0) h = 'T'; if ('.-'.includes(h)) continue; let j = i + 1; while (j < z && letter(j) === '-' && !V.some(c => Math.abs(c.t * 4 - j) < .5)) j++;
    const root = roots.get(c), next = V[V.indexOf(c) + 1], to = next ? roots.get(next) : end ?? root, up = (...S) => S.map(s => c.root + s).find(p => c.full.includes(pc(p))), above = p => root + (pc(p - root) || 12), seven = up(10, 11, 9); let k = root, touch = 'thumb', d = (j - i) / 4;
    if (h === '5') { const p = up(7, 6, 8); k = p === undefined ? root : above(p); if (k > hi + 4) k -= 12; } if (h === 'P' || h === 'h') { k = root + 12; touch = h === 'h' ? 'hammer' : 'pop'; } if (h === 'p') { k = seven === undefined ? root + 12 : above(seven); touch = 'pop'; } if (h === 'x') touch = 'ghost';
    if (h === 'a') { const side = to > root ? -1 : 1; k = to === root ? (seven === undefined ? root : above(seven) - 12) : [to + side, to + 2 * side].find(q => c.scale.includes(pc(q))) ?? to + side; if (k < lo) k = to + (to === root ? 7 : 1); }
    const dead = touch === 'ghost'; if (dead && ghosts < 1 && !r.chance(ghosts)) continue; const t = Math.max(0, i / 4 + (2 + 5 * swing3(r)) * ms), v = FORCE[h] * vel * (h === 'T' && i % 16 === 0 ? 1.06 : 1) * (1 + .06 * swing3(r));
    if (slapped) B.put('bass', ch, t, dead ? .12 : Math.max(.12, d * (j - i > 1 ? gate : .72)), k, v, { play: { touch } }); else if (dead) B.put('bass', 'slap', t, .12, k, v * .78, { play: { touch } }); else B.put('bass', ch, i / 4, Math.max(.14, d * (j - i > 1 ? gate : .8)), k, v * .96);
  }
}
/** Where the thumb strikes, for the kick drum: X where a figure has a root. */
export const feet = fig => [...fig].map((c, i) => c === 'T' ? 'X' : c === 't' ? 'o' : '.').join('');

// ---------------------------------------------------------------- the guitar
const shapes = new Map();
/** Two or three notes of a chord on the thin strings, under one hand: thirds and sevenths first, near fret `at`. rings: it is held, so nothing in it may rub against the rest of the band. Gives [{ key, string, fret }]. */
export function fragment(c, at = 7, n = 3, rings = false) {
  const id = `${c.full}|${c.root}|${at}|${n}${rings ? '|' + c.keys : ''}`; if (shapes.has(id)) return shapes.get(id); if (shapes.size > 3000) shapes.clear(); let best = [], low = 1e9; const rest = c.tones.filter(p => p !== c.root);
  for (const S of n === 2 ? [[3, 4], [4, 5]] : [[3, 4, 5], [2, 3, 4]]) for (let p = 1; p <= 12; p++) { const go = (i, L) => { if (i === S.length) { const P = new Set(L.map(x => pc(x.key))), third = c.full.some(q => [3, 4, 5].includes(pc(q - c.root)) && P.has(q)), seventh = c.full.some(q => [9, 10, 11].includes(pc(q - c.root)) && P.has(q)), odd = L.some(x => c.keys.some(k => half(k, x.key))), q = Math.abs(p - at) * .5 + (n - P.size) * 4 + (third ? 0 : 5) + (seventh ? 0 : 3) + (P.has(c.root) ? 1.5 : 0) + (odd ? rings ? 20 : 1.2 : 0) + (S[0] === 2 ? .6 : 0) + (rest.every(q => P.has(q)) ? -1 : 0); if (q < low) { low = q; best = L; } return; } for (let f = p; f < p + 4; f++) { const key = GUITAR[S[i]] + f; if (c.full.includes(pc(key)) && !L.some(x => Math.abs(x.key - key) < 2)) go(i + 1, [...L, { key, string: S[i], fret: f }]); } }; go(0, []); }
  shapes.set(id, best); return best;
}
/** Four bars of sixteenths, the third and fourth nearly the first two: X a chord that is heard, x a short one, - it rings on, o a dead stroke, . the hand moves and misses. The accents of the second bar are those of the first, one of them moved. tune: [{ t }], whose places beside the beat it likes. */
export function chop(r, tune = [], { accents = 3, dead = .72 } = {}) {
  const on = new Set(tune.map(n => Math.round(n.t * 4) % 16)), bar = () => { const L = new Set(); while (L.size < accents) L.add(r.weigh([2, 3, 4, 6, 7, 10, 11, 12, 14, 15].map(i => [i, (on.has(i) ? 2.2 : 1) * (i % 4 === 0 ? .6 : 1) * ([...L].some(k => Math.abs(k - i) < 2) ? .1 : 1)]))); return [...L].sort((a, b) => a - b); }, A = bar(), Z = [...A], i = r.int(0, Z.length - 1), by = r.pick([-1, 1]); if (!Z.includes(Z[i] + by) && Z[i] + by < 16) Z[i] += by; else Z.splice(i, 1);
  const Y = Z.filter((_, k) => k !== Z.length - 1 || Z.length < 2), more = r.pick([1, 5, 9, 13, 15].filter(k => !Y.some(x => Math.abs(x - k) < 2)) ) ?? 15; return [A, Z, A, [...Y, more].sort((a, b) => a - b)].map(L => { const long = r.pick(L); return Array.from({ length: 16 }, (_, k) => L.includes(k) ? (k === long ? 'X' : r.chance(.4) ? 'x' : 'X') : L.includes(k - 1) && k - 1 === long ? '-' : r.chance(k % 4 === 0 ? dead * .8 : dead) ? 'o' : '.').join(''); }).join('');
}
/** One guitarist and the right hand that never stops: down on the eighths, up in between. how: { at: where the left hand is, seat, r, bpm, loud: times, notes: strings in a chord } */
export function sixteenths(B, V, pattern, vel, { ch = 'cutting', p = 'chords', at = 7, seat = -.45, r, bpm, from = V[0].t, desk, notes = 3 } = {}) {
  const ms = bpm / 60000, a = Math.round(V[0].t * 4), z = Math.round((V.at(-1).t + V.at(-1).d) * 4), zero = Math.round(from * 4), s = pattern.length, of = i => pattern[((i - zero) % s + s) % s];
  for (let i = a; i < z; i++) { const h = of(i); if ('.-'.includes(h)) continue; let j = i + 1; while (j < z && of(j) === '-') j++; const c = during(V, i / 4 + 1e-4), L = fragment(c, at, notes, (j - i) > 3), up = i % 2 === 1, late = (3 + 6 * swing3(r)) * ms, dead = h === 'o', S = up ? [...L].reverse() : L, f = vel * (dead ? .62 : h === 'x' ? .86 : 1) * (up ? .93 : 1) * (1 + .1 * swing3(r));
    (dead && r.chance(.35) ? S.slice(0, 2) : S).forEach(({ key, string, fret }, y) => B.put(p, ch, Math.max(0, i / 4 + late + y * (dead ? 3 : 5.5) * ms), dead ? .1 : h === 'x' ? .16 : Math.max(.2, (j - i) / 4 * .92), key, f - y * 2, { seat, ...(desk && { desk }), play: { string, fret, ...(dead && { touch: 'dead' }) } })); }
}

// ---------------------------------------------------------------- the horns
/** Two horns as one section: a trumpet on top, a trombone about a sixth below, and synth brass behind them with the whole chord. hits: [{ t, d, v: times, fall: true for a note that drops away }] in beats. high: where the trumpet likes to be. */
export function horns(B, V, hits, { vel = 1, high = 74, r, bpm, behind = true, p = 'answer' } = {}) {
  const ms = bpm / 60000; let top = high, low = 60; for (const { t, d, v = 1, fall } of hits) { const c = during(V, t + .02), T = c.tones.filter(q => q !== c.root).length > 1 ? c.tones.filter(q => q !== c.root) : c.tones, free = k => !c.keys.some(x => half(x, k)), pick = (near, lo, hi, not) => { let best = null, m = 1e9; for (let k = lo; k <= hi; k++) if (T.includes(pc(k)) && pc(k) !== not) { const q = Math.abs(k - near) + (free(k) ? 0 : d >= .7 ? 30 : 2); if (q < m) { m = q; best = k; } } return best; };
    top = pick((top + high) / 2, 65, 79); low = pick(top - 9, 50, top - 3, pc(top)) ?? top - 12; const late = 4 * swing3(r) * ms, arm = fall && { arm: [[+Math.max(.05, d - .3).toFixed(3), 420, .34]] }, line = k => [[0, d, k, Math.round(clamp(104 * vel * v, 30, 124)), '>']]; if (d >= .7) (c.also ??= []).push(top, low);
    B.put(p, 'trumpet', Math.max(0, t + late), d, top, 104 * vel * v, { line: line(top), seat: .34, ...arm }); B.put(p, 'trombone', Math.max(0, t + late + 5 * ms), d, low, 104 * vel * v, { line: line(low), seat: .46, ...arm }); if (behind) c.keys.forEach(k => B.put(p, 'brass', t, d * .92, k, 74 * vel * v)); }
}

// ---------------------------------------------------------------- all of them
/** Nobody plays from a to b, except those that keep() names. What is held there stops at a, and pads that would have gone on come back at b. */
export function silence(B, a, b, keep = () => false) {
  const N = B.N; for (let i = N.length - 1; i >= 0; i--) { const n = N[i]; if (n.p === 'air' || keep(n)) continue; const rest = n.t + n.d - b; if (n.p === 'pads' && n.t < b - .03 && rest > .4) { if (n.t >= a - .03) { n.t = b; n.d = rest; continue; } N.push({ ...n, t: b, d: rest }); } if (n.t >= a - .03 && n.t < b - .03) { N.splice(i, 1); continue; } if (n.t >= a || n.t + n.d <= a) continue; n.d = a - n.t; if (n.line) n.line = n.line.filter(l => l[0] < n.d - .05).map(([t, d, ...x]) => [t, Math.min(d, n.d - t), ...x]); if (n.line && !n.line.length) N.splice(i, 1); }
}
