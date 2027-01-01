// Marimba, vibraphone, glockenspiel: bars of wood, aluminium and steel. Seven eighths to the bar, counted 2 + 2 + 3.
import { sheet, rubato, keys, key } from '../../src/score.js';
export const TITLE = 'Rosewood, Aluminium, Steel', BPM = 148, BAR = 3.5, WET = 1.5;
export const ABOUT = 'Marimba, vibraphone and glockenspiel share one tune in seven: struck bars of wood, aluminium and steel, which differ in this code only by which overtones they have and how long those last.';
let length = 0;
function write() {
  const S = sheet(557), { add } = S, at = b => b * 3.5;
  // one bar: eighth notes for two mallets, '.' is silence; the accents fall on 2 + 2 + 3
  const bar = (ch, b, text, vel, hold = .6, up = 0) => text.split(' ').forEach((w, i) => { if (w !== '.') w.split('+').forEach(k => add(ch, at(b) + i * .5, hold, key(k) + up, vel + ([0, 2, 4].includes(i) ? 8 : -5), .014)); });
  const tune = (ch, b, text, vel, hold, up = 0) => { let q = at(b); for (const w of text.split(' ')) { const [k, d] = w.split(':'); if (k !== 'r') k.split('+').forEach(x => add(ch, q, hold ?? +d + .4, key(x) + up, vel + (+d > 1 ? 5 : 0), .018)); q += +d; } };
  const WOOD = ['A2 E3 A3 E3 B3 C4 E3', 'A2 E3 A3 E3 C4 B3 G3', 'F2 C3 A3 C3 B3 C4 E4', 'G2 D3 B3 D3 A3 B3 D4', 'A2 E3 A3 E3 B3 C4 E3', 'A2 E3 C4 E3 E4 D4 C4', 'D3 A3 F4 A3 E4 F4 C4', 'E3 B3 E4 B3 D4 B3 G#3'];
  WOOD.forEach((t, i) => bar('marimba', i, t, 70 + i * 3));
  // the tune: up a fifth, a step back, and a bar that ends too soon
  const TUNE = ['A4:1 E5:1 D5:.5 C5:.5 B4:.5', 'C5:1 G4:2.5', 'A4:1 F5:1 E5:.5 D5:.5 C5:.5', 'D5:1 B4:2.5', 'E5:1 A5:1 G5:.5 E5:.5 D5:.5', 'E5:1 C5:2.5', 'D5:1 F5:1 E5:.5 D5:.5 C5:.5', 'B4:1 E4:2.5'];
  WOOD.forEach((t, i) => bar('marimba', 8 + i, t, 60)); TUNE.forEach((t, i) => tune('vibes', 8 + i, t, 84)); ['A3+E4', 'C4', 'F3+C4', 'G3+D4', 'A3+C4', 'A3+E4', 'F3+A3', 'G#3'].forEach((t, i) => t.split('+').forEach(k => add('vibes', at(8 + i), 3.3, key(k), 58)));
  // the vibraphone alone: long chords, so that the discs can be heard turning
  [['F3 C4 E4 A4 G5', 76], ['E3 B3 D4 G4 E5', 70], ['D3 A3 C4 F4 C5', 64], ['Bb3 D4 F4 A4 E5', 70]].forEach(([c, v], i) => keys(c).filter(k => k >= 53).forEach((k, j) => add('vibes', at(16 + i * 1.5) + j * .07, 5.1, k, v + j, .01))); tune('vibes', 18.4, 'E5:.7 F5:.7', 56); tune('vibes', 21.3, 'G5:.7 A5:1.6', 52);
  // steel: the tune upside down, high up, and wood answering in single notes
  const ICE = ['A5:1 D5:1 E5:.5 F5:.5 G5:.5', 'F5:1 B5:2.5', 'A5:1 C5:1 D5:.5 E5:.5 F5:.5', 'E5:1 G5:2.5']; ICE.forEach((t, i) => tune('glock', 22 + i, t, 70, undefined, 12)); ['D3 . A3 . D4 . .', '. . G3 . D4 B3 G3', 'F3 . C4 . F4 . .', '. . C3 . G3 E3 C3'].forEach((t, i) => bar('marimba', 22 + i, t, 66));
  // all three, each a bar behind the other, then together
  const RING = ['A4:1 E5:1 D5:.5 C5:.5 B4:.5', 'C5:1 G4:2.5', 'A4:1 F5:1 E5:.5 D5:.5 C5:.5', 'D5:1 B4:2.5']; RING.forEach((t, i) => { tune('marimba', 26 + i, t, 88, .7); tune('marimba', 26 + i, t, 78, .7, -12); tune('vibes', 27 + i, t, 84); tune('glock', 28 + i, t, 72, undefined, 12); });
  WOOD.slice(4).forEach((t, i) => bar('marimba', 30 + i, t, 92)); TUNE.slice(4).forEach((t, i) => { if (i > 1) tune('glock', 30 + i, t, 80, undefined, 12); if (i) tune('vibes', 30 + i, t, 100); }); ['', 'A3+E4', 'D4+A4', 'E4+G#4'].forEach((t, i) => t && t.split('+').forEach(k => add('vibes', at(30 + i), 3.2, key(k), 74)));
  // one bar of rest, and three taps: wood, aluminium, steel
  'A2 E3 A3 C4 E4'.split(' ').forEach((k, j) => { add('marimba', at(34) + j * .05, .7, key(k), 104, .006); }); add('vibes', at(34), 1, key('A4'), 104); add('vibes', at(34), 1, key('E5'), 100); add('glock', at(34), 1, key('A6'), 84);
  add('marimba', at(35) + .5, .7, key('A3'), 70); add('vibes', at(35) + 1.5, 1.4, key('A4'), 64); add('glock', at(35) + 2.5, 5, key('A6'), 54);
  length = rubato(S.N, at(36) + 5, [[0, 1], [at(15.5), 1], [at(16), .74], [at(21.9), .7], [at(22), .92], [at(25.8), .96], [at(26), 1.02], [at(33.8), 1.03], [at(34), 1], [at(36), .9], [at(38), .8]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
