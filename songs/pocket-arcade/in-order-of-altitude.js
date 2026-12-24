// The credits. Every level comes past once more, in the order it was flown, and near the end the console turns out to have instruments nobody knew about.
// All album long the five notes have stopped on the B. The sixth note is the last one of the piece.
import { console_ } from './console.mjs';
import { keys } from '../../src/score.js';
export const TITLE = 'In Order of Altitude', ABOUT = 'The credits: every level drifts past in the order it was flown, the console finds an orchestra in its attic, and the five notes finally get their sixth.', BPM = 92, BAR = 4, BEATS = 228, WET = 1.4;
const A = 'E5:1 F5:1 E5:1 ^C6:1 | B5:3 G5:1 | C5:1 D5:1 C5:1 ^A5:1 | G5:3 E5:1 | A4:1 B4:1 C5:1 F5:1 | E5:2 D5:1 C5:1 | D5:1.5 E5:.5 F5:1 A5:1 | G5:3 r:1', A2 = 'E5:1 F5:1 E5:1 ^C6:1 | B5:3 G5:1 | C5:1 D5:1 C5:1 ^A5:1 | G5:3 E5:1 | A5:1 B5:1 C6:1 E6:1 | D6:2 C6:1 Ab5:1 | G5:1.5 A5:.5 B5:1 D6:1 | C6:3 r:1';
const CA = 'C | Em/B | Am | C/G | F | C/E | Dm7 | G7sus G7', CA2 = 'C | Em/B | Am | C/G | F | Fm6 | G7sus G7 | Abmaj7', TWO = 'G4:4 | E4:2 G4:2 | A4:3 C5:1 | C5:2 G4:2 | F4:4 | G4:2 E4:2 | A4:2 D5:2 | C5:2 B4:2', TWO2 = 'C5:3 E5:1 | G5:2 E5:2 | E4:3 E5:1 | C5:2 G4:2 | F5:3 G5:1 | F5:2 D5:2 | D5:2 D5:1 F5:1 | Eb5:3 r:1';
const SLOW = [[0, 1.8, 0], [2, .9, 7, 6], [3, .4, 12, 8], [3.5, .4, 7, 10]], WALK = [[0, .9, 0], [1.5, .4, 0, 8], [2, .9, 7, 4], [3, .4, 12, 6], [3.5, .4, 7, 8]], SOFT = ['k.......k.k.....', '....r.......r...', 'h.h.h.h.h.h.h.h.'], FULL = ['k.....k.k.....k.', '....s.......s...', 'h.hhh.h.h.hhh.o.'];
export function song() {
  const G = console_(6), { S, lead, arp, bass, beat, hit, blip, chart } = G, second = (t, text, v, up = 0) => lead(t, text, v, { up, seat: .3, echo: 0 });
  lead(1, 'E5:1 F5:1 E5:1 C6:3 B5:3', 84, { len: 99 }); arp(8, 'Fmaj7 G7sus', 34, { lo: 72, rate: 4, gate: 1.6 });
  // names begin to roll
  lead(12, A, 98); arp(12, CA, 40, { lo: 67, rate: 6 }); bass(12, CA, 90, SLOW); beat(28, 4, SOFT, { v: -6 });
  lead(44, A2, 100); second(44, TWO2, 80); arp(44, CA2, 42, { lo: 67, rate: 6 }); bass(44, CA2, 96, WALK); beat(44, 8, SOFT); hit(74.5, 's', -14); hit(75, 's', -8); hit(75.5, 's', -2);
  // the gutters, at walking pace
  lead(76, 'r:.5 B4:.5 C5:.5 B4:.5 ^G5:1 F#5:.5 E5:.5 | F#5:.5 G5:.5 B5:1.5 A5:.5 G5:1 | r:.5 G4:.5 A4:.5 G4:.5 ^E5:1 D5:.5 C5:.5 | D5:.5 E5:.5 F#5:1 A5:2', 98); second(76, 'E4:4 | D5:2 B4:2 | C4:4 | A4:2 D5:2', 76); arp(76, 'Em | G/D | C | D', 42, { rate: 8 }); bass(76, 'Em | G/D | C | D', 96, WALK); beat(76, 4, FULL); hit(76, 'x', -12);
  // the ice, with room to turn over
  lead(92, 'C6:.5 B5:.5 C6:1 E5:2 | F5:4 | B5:.5 A5:.5 B5:1 D5:2 | E5:4', 90, { echo: 1 }); arp(92, 'Fmaj7 | Fmaj7 | Em7 | Em7', 42, { rate: 4, lo: 74, span: 6, shape: [0, 2, 4, 1, 3, 5, 2, 4, 3, 5, 1, 3], gate: 1.8 }); bass(92, 'Fmaj7 | Fmaj7 | Em7 | Em7', 88, [[0, 3.6, 0]]);
  // the owl waves
  lead(108, 'A4:.5 r:.5 Bb4:.5 A4:1 F5:1 E5:.5 | r:.5 D5:.5 r:.5 C5:.5 A4:1 F#4:1', 90, { gate: .7, echo: .5 }); second(108, 'r:4 | r:2 D4~:1 F#4~:1', 84); arp(108, 'F6 | D7b9/D', 38, { rate: 6 }); lead(108, 'F2:1 C3:1 A2:1 C3:1 | D3:1 A2:1 F#2:1 A2:1', 82, { ch: 'synbass', echo: 0, gate: .8, seat: 0 }); beat(108, 2, ['k...k...k...k...', '....r.......r...', 'h..hh..hh..hh..h'], { v: -4 });
  // even the lamp, dimmed, and from below; it lifts the whole street up a step
  lead(116, 'G2:.5 A2:.5 G2:.5 E3:1.5 D3:1 | A2:.5 B2:.5 A2:.5 F#3:1.5 E3:1', 92, { ch: 'synbass', echo: 0, seat: 0 }); arp(116, 'Gm7 C7 | A7sus A7', 46, { lo: 67, span: 6, rate: 8 }); lead(116, 'Bb5:2 E5:1 G5:1 | A5:1 D6:1 C#6:1 E6:1', 94); beat(116, 1, ['k...k...k...k...', 'h.h.h.h.h.h.h.h.']); beat(120, 1, ['k.k.k.k.kkkkkkkk', '....s...s.s.ssss'], { v: -2 });
  // in D, and somebody opens the attic: strings, a choir, small bells
  const up = 2, CF = 'C | Em/B | Am | C/G | F | C/E | Dm7 | G7sus G7 | C | Em/B | Am | C/G | F | Fm6 | G7sus G7 | Am F';
  hit(124, 'x', 4); lead(124, A + ' | ' + A2, 106, { up }); second(124, TWO + ' | ' + TWO2.replace('Eb5:3 r:1', 'E5:2 A5:2'), 88, up); arp(124, CF, 44, { up, lo: 72, rate: 6 }); bass(124, CF, 102, WALK, { up }); beat(124, 15, FULL, { v: 4 }); beat(184, 1, ['k...k...kkk.kkkk', '....s...s.s.ssss'], { v: 2 }); hit(156, 'x', 2);
  chart(CF, 124).forEach(([c, b, d], i) => { const late = b >= 156, lo = 55; let n = 0; for (let k = lo; n < 4; k++) if (c.tones.includes(k % 12)) { S.add('strings', b, d + .1, k + up, late ? 72 : 60, 0, i % 2 ? [0, -3] : [-4, 0]); if (late && n < 3) S.add('choir', b, d + .1, k + up, 66, 0, i % 2 ? [0, -3] : [-4, 0]); n++; } });
  lead(156, 'E6:2 r:1 C7:1 | B6:4 | C6:2 r:1 A6:1 | G6:4 | A6:2 E6:2 | D6:4 | C7:2 B6:2 | E6:2 F6:2', 66, { ch: 'glock', up, seat: -.5, echo: 0, len: 4 });
  // the last names. One by one the lights go off, and what is left is the flutter, the leap, the step back
  const CE = 'C/G | G7sus | C/G | G7sus'; hit(188, 'x', 6); arp(188, CE, 40, { up, lo: 72, rate: 6 }); bass(188, CE, 92, SLOW, { up }); beat(188, 2, SOFT, { v: -4 }); lead(188, 'E5:.5 F5:.5 E5:.5 ^C6:1.5 B5:1 | r:4 | E5:.5 F5:.5 E5:.5 ^C6:1.5 B5:1 | r:4', 98, { up }); second(192, 'G4:.5 A4:.5 G4:.5 E5:1.5 D5:1', 84, up); second(200, 'G4:.5 A4:.5 G4:.5 E5:1.5 D5:1', 76, up);
  for (const [t, list, d] of [[188, 'G3 C4 E4 G4', 4], [192, 'G3 C4 D4 F4', 4], [196, 'G3 C4 E4 G4', 4], [200, 'G3 C4 D4 F4', 4.5]]) keys(list).forEach(k => S.add('strings', t, d + .1, k + up, 58 - (t - 188), 0, [-2, -2]));
  lead(206, 'E5:1 F5:1 E5:1 C6:3 B5:4', 84, { up, len: 99, echo: 1.5 }); keys('G3 D4 F4').forEach(k => S.add('strings', 210, 6, k + up, 40, 0, [-6, 0])); lead(212, 'B6:1.5', 50, { ch: 'glock', up, echo: 0, seat: -.4 });
  // home
  lead(217, 'C6:4', 96, { up, len: 99, echo: 1 }); arp(217, 'Cadd9', 40, { up, len: 5, lo: 72, span: 6, rate: 6 }); bass(217, 'C', 90, [[0, 3.8, 0]], { up }); keys('C3 G3 C4 E4 G4').forEach(k => S.add('strings', 217, 8, k + up, 66, 0, [0, -16])); keys('E4 G4 C5').forEach(k => S.add('choir', 217, 8, k + up, 56, 0, [0, -16])); [['C6', 0], ['G6', .75], ['C7', 1.5]].forEach(([k, q]) => S.add('glock', 217 + q, 5, keys(k)[0] + up, 62 - q * 8, 0)); 
  return G.done();
}
