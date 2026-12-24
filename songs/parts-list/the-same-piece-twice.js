// One page of piano music, played by both pianos: first the plain one, then the one with hammers and a soundboard. The notes, the timing and the strengths are the same to the last digit.
import { sheet, rubato, keys, key } from '../../src/score.js';
export const TITLE = 'The Same Piece Twice', BPM = 80, BAR = 4, WET = 1.3;
export const ABOUT = 'The same page of music on two pianos: first one that only adds up fading sine waves, then a felt hammer hitting stiff strings under one soundboard.';
let length = 0;
/** One performance, 12 bars, as plain notes without an instrument. */
function page() {
  const S = sheet(556), { add } = S, p = (t, d, k, v, loose = .018) => add('piano', t, d, typeof k === 'string' ? key(k) : k, v, loose);
  const right = (bar, text, vel, { oct = 0, add: under = [] } = {}) => { let q = bar * 4, long = 0; for (const w of text.split(' ')) { const [k, d] = w.split(':'); if (k !== 'r') { p(q, +d + .08, k, vel + (+d >= 1.5 ? 6 : 0), .012); if (oct) p(q + .01, +d + .08, key(k) + oct, vel - 6, .012); if (+d >= 1.5 && under[long]) keys(under[long++]).forEach((u, i) => p(q + .012 * i, +d, u, vel - 14, .006)); } q += +d; } };
  const left = (bar, text, vel, halves, step = .5) => { const a = text.split(' '); a.forEach((k, i) => p(bar * 4 + i * step, halves ? 2.05 - i % 4 * step : 4.05 - i * step, k, vel + (i ? -6 - (i % 2 ? 3 : 0) : 6))); };   // the pedal holds each bar
  right(0, 'D5:1.5 Eb5:.25 D5:.25 Bb4:2', 52); left(0, 'G2 D3 G3 Bb3 D4 Bb3 G3 D3', 42);
  right(1, 'C5:1.5 D5:.25 C5:.25 G4:2', 50); left(1, 'C2 G2 C3 Eb3 G3 Eb3 C3 G2', 42);
  right(2, 'A4:1 C5:.5 Eb5:.5 F5:2', 58); left(2, 'F2 C3 F3 A3 Eb4 A3 F3 C3', 46);
  right(3, 'Eb5:.5 C5:.5 D5:2 F4:.5 Bb4:.5', 54); left(3, 'Bb1 F2 Bb2 D3 F3 D3 Bb2 F2', 46);
  right(4, 'G5:1.5 Ab5:.25 G5:.25 Eb5:2', 70); left(4, 'Eb2 Bb2 Eb3 G3 Bb3 G3 Eb3 Bb2', 56);
  right(5, 'C5:1 Eb5:.5 G5:.5 F#5:1 A5:1', 82); left(5, 'A1 Eb2 G2 C3 D2 A2 C3 F#3', 68, true);
  // full strength: the tune in octaves, the left hand in the cellar
  right(6, 'D6:1.5 Eb6:.25 D6:.25 Bb5:2', 112, { oct: -12, add: ['G5 Bb5', 'D5 G5'] }); ['G1', 'G2'].forEach(k => p(24, 4, k, 116)); ['D3 G3 Bb3', 'D3 G3 Bb3', 'Eb3 G3 Bb3'].forEach((c, i) => keys(c).forEach(k => p(25 + i, 1.2, k, 86 + i * 3)));
  right(7, 'C6:1.5 D6:.25 C6:.25 A5:2', 116, { oct: -12, add: ['Eb5 G5', 'C5 Eb5'] }); ['C1', 'C2'].forEach(k => p(28, 4, k, 120)); ['C3 Eb3 G3', 'C3 Eb3 G3', 'C3 Eb3 A3'].forEach((c, i) => keys(c).forEach(k => p(29 + i, 1.2, k, 90 + i * 3)));
  // and one line from the top of the keyboard to the bottom
  'A6 F#6 Eb6 C6 A5 F#5 Eb5 C5 A4 F#4 Eb4 C4 A3 F#3 Eb3 C3'.split(' ').forEach((k, i) => p(32 + i * .1875, 1.2, k, 104 + i * .8, .008)); ['D1', 'D2'].forEach(k => p(35, 3.6, k, 118));
  // what is left when it stops ringing
  right(9.75, 'D6:1.5 E6:.25 D6:.25 B5:2', 46); left(9.75, 'G3 D4 G4 B4 D5 B4 G4 D4', 34);
  right(10.75, 'C6:1.5 D6:.25 C6:.25 G5:2', 40); left(10.75, 'G3 C4 Eb4 G4 C5 G4 Eb4 C4', 32);
  p(47, 5, 'G1', 46); [['D3', 0], ['B3', .3], ['G4', .6], ['D5', .9], ['B5', 1.3], ['G6', 1.9]].forEach(([k, t]) => p(47.2 + t, 5 - t, k, 36));
  const end = rubato(S.N, 52, [[0, .9], [3, 1], [14, .98], [16, 1], [22, 1.06], [23.8, .86], [24.5, .98], [31, .94], [32, 1.1], [35, 1], [36, .8], [40, .84], [46, .74], [52, .66]]); return { notes: S.done(), end };
}
export function song() { const { notes, end } = page(); length = 2 * end + .6; return [...notes.map(n => ({ ...n, ch: 'piano' })), ...notes.map(n => ({ ...n, ch: 'grand', t: n.t + end + .6 }))]; }
song(); export const BEATS = Math.ceil(length);
