// One two-bar bass figure goes round from the first note to the last. Nothing in it says what key it is in, so the chords on top keep changing their minds.
// Near the end the tumbling figure moves up to the lead and a second bass finally plays the roots it had been leaving out.
import { machine, voicings, bars } from './machine.mjs';
export const TITLE = 'Coin Laundry', ABOUT = 'A half-time shuffle over one tumbling bass figure that never changes, while the harmony and a lone trumpet keep changing what it means.', BPM = 92, BAR = 4, BEATS = 304, WET = 1.1;
const T = 1 / 3, ROUND = 'G2:2! D3:1 F3:2 D3:1 C3:2 Bb2:1 r:2 F2:1 G2:2! D3:1 F3:2 G3:1 r:2 D3:1 C3:1 Bb2:1 F2:1';                             // counted in thirds of a beat, two bars
// the first note is the root the figure does not play
const V = voicings({ Gm: 'G2 F3 Bb3 D4', Ebj: 'Eb2 G3 Bb3 D4', Cm: 'C2 G3 Bb3 Eb4', Cm9: 'C2 G3 Bb3 D4', Abj: 'Ab1 G3 C4 D4', Ab: 'Ab1 G3 C4 Eb4', Eh: 'E2 G3 Bb3 E4', A7: 'A1 G3 C#4 F4', D7: 'D2 F#3 A3 C4', D7s: 'D2 G3 C4 F4', Bb: 'Bb1 F3 Bb3 D4', F: 'F2 F3 C4 Eb4', Fs: 'F2 F3 Bb3 C4', Gm6: 'G2 G3 Bb3 D4', G: 'G2 G3 B3 D4', Bbs: 'Bb1 F3 Ab3 D4' });
const TUNE = 'Bb4:2 C5:1 D5:9 r:3 D5:2 F5:1 D5:2 C5:1 Bb4:3 Bb4:2 C5:1 D5:9 r:3 D5:2 F5:1 G5:2 F5:1 D5:3 Bb4:2 C5:1 Eb5:9 r:3 Eb5:2 F5:1 Eb5:2 D5:1 C5:3 Bb4:2 D5:1 G5:5 F5:1 E5:3 D5:3 C5:3 A4:3 F#4:3';
const HIGH = 'D5:2 F5:1 G5:6 F5:2 D5:1 / F5:2 G5:1 Bb5:4.5 r:1.5 G5:2 F5:1 / Eb5:3 G5:2 F5:1 Eb5:2 D5:1 C5:3 / D5:2 E5:1 G5:5 r:1 E5:3 / D5:2 F5:1 G5:6 A5:2 Bb5:1 / C6:3 Bb5:2 G5:1 D5:4 r:2 / F5:2 G5:1 Ab5:5 G5:1 F5:2 D5:1 / F#5:3 A5:3 C5:2 D5:1 r:3';
export function song() {
  const S = machine(240), { on, line, beat, pad, solo } = S, b = n => n * 4, tide = h => h.i % 2 ? [0, -5] : [-5, 0], thirds = text => text.replace(/:([\d.]+)/g, (_, d) => ':' + (d / 3).toFixed(4));
  const drum = (from, to, vel = 92, less = ROUND) => { for (let i = from; i < to; i += 2) line('synbass', b(i), less, vel, { unit: T, gate: .8 }); };
  const shuffle = (at, n, kit, end = {}) => { beat(at, n - 1, kit, { step: T }); beat(at + b(n - 1), 1, { ...kit, ...end }, { step: T }); };
  const comp = (ch, at, list, when, vel, up = 0) => list.forEach(h => when.forEach(q => { if (q * T < h.d) h.c.forEach(k => on(ch, at + h.t + q * T, .26, k + up, vel - (q % 3 ? 0 : 6))); }));
  const buzz = (at, d, vel) => { for (const [k, v] of [[54, 0], [66, -8]]) on('organ', at, d, k, vel + v, { seat: .3 }); on('square', at, Math.min(d, 1.2), 54, vel - 10, { seat: .3 }); };
  const WASH = { 36: 'X.. ..x ... ..o', 38: '.-. .-. X.- .-.', 42: 'x.o x.o x.o x.o' }, WASH2 = { 36: 'X.. ..x ..x .o.', 38: '.-. .-. X.- .-.', 42: 'x.o x.o x.o x.o', 46: '... ... ... ..x' }, SPIN = { 36: 'X.. x.x X.. x..', 38: '... X.- .-. X.-', 39: '... x.. ... x..', 42: 'x-o x-o x-o x-o', 46: '..x ... ..x ...' };

  // coins in, door shut
  on('drums', 0, .1, 36, 90); on('drums', .02, .1, 41, 60); drum(0, 4, 84); beat(b(2), 1, { 42: 'o.- o.- o.- o.-' }, { step: T }); beat(b(3), 1, { 42: 'o.- o.- o.- o.-', 38: '... ... ... .--', 36: '... ... ... ..x' }, { step: T });
  // round and round: G minor, E flat, C minor, A flat, and out by way of D
  const A = bars(V, 'Gm Ebj Cm9 D7s+D7', 8); drum(4, 12); shuffle(b(4), 4, WASH); shuffle(b(8), 4, WASH, { 38: '.-. .-. X.. x.x', 42: 'x.o x.o x.. ...' }); comp('epiano', b(4), A, [2, 5, 11, 14, 17, 21], 78); pad('supersaw', b(8), A.slice(2).map(h => ({ ...h, t: h.t - 16 })), 38, { swell: [-8, 0] });

  // the tune
  const B1 = bars(V, 'Gm Ebj Cm Eh+D7', 8); drum(12, 20, 94); on('drums', b(12), .1, 49, 70); shuffle(b(12), 4, WASH2); shuffle(b(16), 4, WASH2, { 38: '.-. .-. X.. xxX', 42: 'x.o x.o x.. ...', 46: '' }); pad('supersaw', b(12), B1, 44, { swell: h => [0, -4] }); comp('epiano', b(12), B1, [2, 5, 14, 17], 68); line('square', b(12), TUNE, 92, { unit: T }); line('epiano', b(12), TUNE, 76, { unit: T, up: -12 });
  // the same tune and the same bass, and none of the same chords
  const B2 = bars(V, 'Ebj+Cm9 Abj+Bbs Ab+F Eh+D7', 8); drum(20, 28, 94); shuffle(b(20), 4, WASH2, { 38: '.-. .-. X.- .xx' }); shuffle(b(24), 4, WASH2, { 38: '.-. .-. X.. ...', 42: 'x.o x.o x.. ...', 46: '', 48: '... ... ... xx.', 45: '... ... ... ..x' }); pad('supersaw', b(20), B2, 46, { swell: tide }); pad('choir', b(20), B2, 46, { up: 12, swell: tide }); comp('organ', b(20), B2, [2, 8, 11], 52, 12);
  line('epiano', b(20), TUNE, 98, { unit: T }); line('marimba', b(20), TUNE, 78, { unit: T, up: 12 }); line('square', b(20), 'r:6 r:3 G5:2 F5:1 D5:9 r:3 r:6 r:3 Ab5:2 G5:1 Bb5:9 r:3 r:6 r:3 C6:2 Bb5:1 G5:6 F5:6 r:24', 66, { unit: T });

  // end of the wash. It buzzes on the one note the bass has never touched, and starts to spin
  drum(28, 30, 90); buzz(b(28), 3.4, 66); on('drums', b(28), .1, 36, 104); beat(b(29), 1, { 36: 'x.. x.. x.x x.x', 42: 'x.. x.. x.x xxx', 38: '... ... ..- -ox' }, { step: T });
  const D = bars(V, 'Gm Bb Cm Eh Ebj Abj Bbs D7'); drum(30, 46, 96); for (const q of [30, 38]) { on('drums', b(q), .1, 49, 86); shuffle(b(q), 8, SPIN, q === 30 ? { 38: '... X.- .xx X.x' } : { 38: '... X.. xx. ...', 48: '... ... ..x ...', 45: '... ... ... xx.', 41: '... ... ... ..X', 46: '', 42: 'x-o x-o ... ...' }); pad('supersaw', b(q), D, 50, { swell: tide }); comp('organ', b(q), D, [2, 5, 8, 11], 52, 12); } comp('epiano', b(38), D, [0, 3, 6, 9], 60); pad('choir', b(38), D, 42, { up: 12, swell: tide });
  solo('trumpet', b(30), thirds(HIGH), 101); line('square', b(38), HIGH.replaceAll('/', ''), 86, { unit: T }); solo('trumpet', b(38), thirds('r:12 r:6 D5:2 F5:1 Bb5:3 / r:6 Bb4:2 C5:1 Eb5:3 G5:5 r:1 E5:2 G5:1 Bb5:3 / r:12 r:9 G5:2 Eb5:1 / D5:5 r:1 F5:2 Ab5:1 Bb5:3 / A5:6 F#5:5'), 80);

  // the door light. No drums, the figure alone in a marimba, and for once nothing underneath it
  const M = bars(V, 'Cm9 Abj Eh D7s+D7', 4); for (const q of [46, 48]) { line('marimba', b(q), ROUND, 92, { unit: T, up: 12 }); line('glock', b(q), ROUND, 46, { unit: T, up: 36 }); } pad('choir', b(46), M, 56, { swell: tide }); pad('supersaw', b(46), M, 34, { up: 12, swell: tide }); beat(b(49), 1, { 38: '... ... ... oxX', 36: '... ... ... ..x' }, { step: T });

  // what it meant all along: the lead tumbles, and the bass has roots
  const R = bars(V, 'Gm Gm Ebj Ebj Cm F Bb D7 Gm Bb Ebj Ebj Abj Abj Cm D7s+D7'), Z = b(50); on('drums', Z, .1, 49, 100); on('drums', Z + 32, .1, 57, 92); const BIG = { ...SPIN, 36: 'X.. x.x ..x X.x', 38: '.-. X.- .-. X.-' }; shuffle(Z, 8, BIG, { 38: '... X.. x.x xxX' }); shuffle(Z + 32, 8, BIG, { 36: 'X.. x.x X.. ...', 38: '... X.. x.x ...', 42: 'x-o x-o ... ...', 46: '', 48: '... ... ... x..', 45: '... ... ... .x.', 41: '... ... ... ..X' });
  for (let i = 0; i < 16; i += 2) { line('square', Z + b(i), ROUND, 82, { unit: T, up: 24 }); line('marimba', Z + b(i), ROUND, 80, { unit: T, up: 24 }); line('synbass', Z + b(i), ROUND, 66, { unit: T, gate: .8 }); } R.forEach(h => { for (const [q, d, up] of [[0, 1.4, 0], [5 * T, .3, 0], [2, .9, 0], [8 * T, .3, 7], [3, .6, 12], [11 * T, .3, 0]]) if (q < h.d) on('synbass', Z + h.t + q, d, h.b + (h.b < 36 ? 12 : 0) + up, 95 - (up ? 8 : 0)); });
  pad('supersaw', Z, R, 58, { swell: tide }); pad('choir', Z, R, 52, { up: 12, swell: tide }); comp('organ', Z, R, [2, 5, 8, 11], 54, 12);
  const LONG = 'D5:6 Bb4:3 C5:2 D5:1 / F5:6 D5:5 r:1 / G5:6 F5:3 Eb5:2 D5:1 / Bb4:6 D5:5 r:1 / Eb5:6 G5:3 F5:2 Eb5:1 / C5:6 A4:3 C5:2 r:1 / D5:6 F5:3 D5:3 / F#5:6 D5:3 C5:2 r:1 / Bb5:6 G5:3 F5:2 G5:1 / F5:6 D5:5 r:1 / G5:6 Bb5:3 G5:2 F5:1 / G5:6 D5:5 r:1 / C6:6 Bb5:3 G5:2 Eb5:1 / D5:6 G5:5 r:1 / F5:3 Eb5:3 D5:3 C5:3 / Bb4:3 A4:3 A4:3 F#4:3'; solo('trumpet', Z, thirds(LONG), 100); line('epiano', Z, LONG.replaceAll('/', ''), 86, { unit: T }); line('supersaw', Z, LONG.replaceAll('/', ''), 56, { unit: T });

  // it slows down the only way a machine on a clock can, by leaving notes out
  const E = b(66), LESS = [ROUND, 'G2:2! D3:1 F3:2 D3:1 C3:2 Bb2:1 r:3 G2:2! D3:1 F3:2 r:4 C3:1 Bb2:1 r:1', 'G2:2 D3:1 F3:3 r:3 r:3 G2:2 D3:1 r:3 C3:3 r:3', 'G2:2 D3:1 r:9 G2:2 r:10']; LESS.forEach((s, i) => line('synbass', E + b(i * 2), s, 92 - i * 5, { unit: T, gate: .8 }));
  const O = bars(V, 'Gm Ebj Cm9 Abj', 8); pad('supersaw', E, O, 44, { swell: [0, -5] }); pad('choir', E + 16, O.slice(2).map(h => ({ ...h, t: h.t - 16 })), 40, { up: 12, swell: [0, -6] }); beat(E, 2, WASH, { step: T }); beat(E + 8, 1, { 36: 'X.. ..x ... ...', 38: '... ... X.. ...', 42: 'x.o x.o x.o x.o' }, { step: T }); beat(E + 12, 1, { 36: 'X.. ... ... ...', 38: '... ... x.. ...', 42: 'x.. o.. o.. o..' }, { step: T }); beat(E + 16, 2, { 36: 'x.. ... ... ...', 42: '... ... o.. ...' }, { step: T, vel: .9 });
  line('epiano', E, 'Bb4:2 C5:1 D5:21 Bb4:2 C5:1 D5:21 Bb4:2 C5:1 D5:21', 88, { unit: T, to: 62 });
  // and it is done
  const X = E + 32; buzz(X, 2.6, 62); on('drums', X + 3.5, .1, 36, 74); on('drums', X + 3.52, .1, 41, 52); for (const [k, q] of [[43, 0], [55, 0], [59, .04], [62, .08], [67, .12]]) on('epiano', X + 4 + q, 4, k, 58); on('synbass', X + 4, 2.4, 43, 70);
  return S.done();
}
