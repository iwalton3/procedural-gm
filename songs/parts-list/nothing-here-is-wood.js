// The five machines without a drum among them. F sharp minor.
import { sheet, keys, key } from '../../src/score.js';
export const TITLE = 'Nothing Here Is Wood', BPM = 112, BEATS = 137, BAR = 4, WET = 1;
export const ABOUT = 'Organ, electric piano, synth bass, seven detuned saws and a square lead, with no drums: the sounds in this set that never pretended to be anything but electricity.';
export function song() {
  const S = sheet(560), { add } = S, on = (ch, t, d, k, v, swell) => (Array.isArray(k) ? k : typeof k === 'string' ? keys(k) : [k]).forEach(x => add(ch, t, d, x, v, 0, swell));
  const tune = (ch, t, text, vel, up = 0) => { let q = t; for (const w of text.split(' ')) { const [k, d] = w.split(':'); if (k !== 'r') add(ch, q, +d * .93, key(k) + up, vel + (+d >= 1 ? 5 : 0), 0); q += +d; } };
  // organ: four chords moving one finger at a time
  [['F#2 C#4 F#4 A4', 58], ['E2 B3 F#4 A4', 60], ['D2 A3 F#4 A4', 64], ['C#2 G#3 E#4 B4', 66]].forEach(([c, v], i) => on('organ', i * 4, 3.95, c.replace('E#4', 'F4'), v));
  // the electric piano finds six notes: down a step, up a sixth, and round
  const CELL = ['C#5:.75 B4:.75 G#5:1 F#5:.5 E5:1', 'C#5:.75 A4:.75 F#5:1 E5:.5 C#5:1', 'B4:.75 A4:.75 F#5:1 E5:.5 D5:1', 'C#5:.75 B4:.75 G#4:1 F4:.5 G#4:1'], CH = ['F#3 A3 C#4 E4', 'D3 A3 C#4 F#4', 'B2 A3 D4 F#4', 'C#3 G#3 B3 F4'];
  CELL.forEach((c, i) => { tune('epiano', 16 + i * 4, c, 88); on('epiano', 16 + i * 4, 1.4, CH[i], 62); on('epiano', 17.75 + i * 4, 1.6, CH[i].split(' ').slice(1).join(' '), 50); });
  // the bass joins: off the beat, an octave apart
  const bass = (t, roots, vel) => roots.split(' ').forEach((k, i) => { for (const [q, d, up] of [[0, .5, 0], [.75, .2, 0], [1.5, .4, 12], [2.25, .2, 0], [2.5, .5, 7], [3.25, .2, 12], [3.5, .4, 10]]) add('synbass', t + i * 4 + q, d, key(k) + up + (up === 10 && 'DA'.includes(k[0])), vel - (up ? 8 : 0), 0); });
  bass(32, 'F#2 D2 B1 C#2', 92); CELL.forEach((c, i) => { tune('epiano', 32 + i * 4, c, 92); on('organ', 32 + i * 4, .3, CH[i], 60); on('organ', 32.75 + i * 4, .3, CH[i], 52); on('organ', 33.5 + i * 4, 2.2, CH[i], 56); });
  // the saws open like a door
  const PAD = ['F#3 C#4 E4 A4', 'D3 A3 E4 F#4', 'A2 E3 C#4 B4', 'E3 B3 E4 G#4', 'F#3 C#4 E4 A4', 'D3 A3 F#4 A4', 'B2 F#3 D4 A4', 'C#3 G#3 C#4 F#4', 'C#3 G#3 B3 F4']; PAD.slice(0, 4).forEach((c, i) => on('supersaw', 48 + i * 4, 4.02, c, 48 + i * 6, i ? [0, 0] : [-14, 0])); bass(48, 'F#2 D2 A1 E2', 96);
  tune('square', 48, 'r:2 C#5:.5 E5:.5 F#5:1 / E5:3 r:1 r:2 C#5:.5 E5:.5 A5:1 / G#5:2 F#5:1 E5:1'.replaceAll('/ ', ''), 92);
  // the square lead has the six notes now, and will not give them back
  PAD.slice(4, 7).forEach((c, i) => on('supersaw', 64 + i * 4, 4.02, c, 66)); on('supersaw', 76, 2.02, PAD[7], 68); on('supersaw', 78, 2, PAD[8], 70); PAD.slice(0, 4).forEach((c, i) => on('supersaw', 80 + i * 4, 4.02, c, 72)); bass(64, 'F#2 D2 B1 C#2 F#2 D2 A1 E2', 90);
  CELL.forEach((c, i) => tune('square', 64 + i * 4, c, 108)); ['C#5:.75 B4:.75 A5:1 G#5:.5 F#5:1', 'A5:.75 F#5:.75 C#6:1 B5:.5 A5:1', 'G#5:.75 E5:.75 B5:1 A5:.5 E5:1', 'F#5:.75 G#5:.75 A5:1 G#5:.5 E5:1'].forEach((c, i) => tune('square', 80 + i * 4, c, 114));
  for (let i = 0; i < 128; i++) { const c = keys(PAD[[4, 5, 6, i % 16 < 8 ? 7 : 8, 0, 1, 2, 3][i >> 4]]); if (i % 16 !== 7) add('epiano', 64 + i * .25, .3, c[[0, 2, 1, 3, 2, 3, 1, 2][i % 8]] + 12, 54 + (i % 4 ? 0 : 14) + i / 16, 0); }
  // it stops as if somebody had tripped over the cable; the organ was on another socket
  on('synbass', 96, 1.2, 'F#2', 106); on('supersaw', 96, 1.2, 'F#3 C#4 F#4 A4', 88); on('square', 96, 1.2, 'C#6', 106);
  [['D2 A3 F#4 A4', 56], ['E2 B3 E4 G#4', 56]].forEach(([c, v], i) => on('organ', 100 + i * 4, 3.95, c, v)); tune('epiano', 100, 'r:1 C#5:.75 B4:.75 G#5:1.5 / r:1 B4:.75 A4:.75 F#5:1.5'.replace('/ ', ''), 72);
  on('organ', 108, 7.9, 'C#2 F#3 C#4 F#4', 54); tune('epiano', 108, 'E5:1.5 C#5:.5 A4:2', 66); on('organ', 116, 8, 'B1 F#3 D4 F#4', 52); tune('epiano', 116, 'r:1 D5:.75 C#5:.75 A5:1.5 G#5:.75 F#5:.75 E5:1.5', 62);
  on('organ', 124, 11, 'F#2 C#4 F#4 A#4', 54, [0, -10]); on('supersaw', 124, 11, 'F#3 C#4 F#4 A#4', 40, [-16, -6]); tune('epiano', 125, 'C#5:.75 B4:.75 G#5:1 F#5:5', 62); on('synbass', 124, 6, 'F#2', 62); return S.done();
}
