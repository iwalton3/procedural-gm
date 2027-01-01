// Mains hum (60 Hz) is close to a low B, so everything in the kitchen is in B whether it wants to be or not. When the compressor cuts out, the music finds itself
// in E flat with a bass line of its own; the hum comes back under a held E flat, which is also a D sharp, and there it is at home again. No drums.
import { rubato } from '../../src/score.js';
import { machine, voicings, bars } from './machine.mjs';
export const TITLE = 'The Refrigerator Sings in B', ABOUT = 'No drums. A viola hums along with the fridge, the fridge stops, and the music wanders off until it starts again.', BPM = 84, BAR = 3, WET = 1.4;
const V = voicings({ Bm: 'B1 F#3 B3 D4', 'G/B': 'B1 G3 B3 D4', 'A/B': 'B1 A3 C#4 E4', 'Em/B': 'B1 G3 B3 E4', B: 'B1 F#3 B3 D#4', 'F#/B': 'B1 F#3 A#3 C#4', 'E/B': 'B1 G#3 B3 E4', 'C#m/B': 'B1 G#3 C#4 E4', 'C/B': 'B1 G3 C4 E4', Bs: 'B1 F#3 B3 E4', B9: 'B1 F#3 C#4 D#4',
  Eb: 'Eb2 G3 Bb3 Eb4', 'Bb/D': 'D2 F3 Bb3 D4', Cm7: 'C2 G3 Bb3 Eb4', Abj: 'Ab1 G3 C4 Eb4', Fm7: 'F1 Ab3 C4 Eb4', Bb7: 'Bb1 F3 Ab3 D4', 'G7/B': 'B1 F3 G3 D4', Cm: 'C2 G3 C4 Eb4', Ao: 'A1 Gb3 C4 Eb4', 'Eb/Bb': 'Bb1 G3 Bb3 Eb4', Abm: 'Ab1 Ab3 B3 Eb4' });
const WARM = 'Eb Bb/D Cm7 Abj Fm7 Bb7 G7/B Cm Abj Ao Eb/Bb Bb7 B Abm Bb7 Eb';
const ALOUD = 'Bb4:1 G5:2 F5:1 Eb5:.5 D5:1.5 Eb5:1 Bb5:2 Ab5:.5 G5:2.5 C5:1 Ab5:2 G5:1 F5:1 D5:1 F5:1.5 D5:.5 B4:1 C5:3 C5:1 G5:2 Gb5:1 Eb5:2 G5:1 Bb5:1 Eb6:1 D6:1.5 C6:.5 Bb5:1 Bb5:1 Gb5:2 Ab5:1 Eb5:2 F5:1 G5:.5 F5:.5 D5:1 Eb5:3';
const FEET = 'Eb3:2 Eb3:1 D3:2 D3:1 C3:2 Bb2:1 Ab2:2 G2:1 F2:2 F2:1 Bb2:3 B2:2 B2:1 C3:2 Bb2:1 Ab2:2 Ab2:1 A2:3 Bb2:2 Bb2:1 Bb2:1 C3:1 D3:1 B2:3 Ab2:3 Bb2:3 Eb3:3';
let length = 0;
function write() {
  const S = machine(60), { on, line, pad, solo, add } = S, b = n => n * 3, tide = h => h.i % 2 ? [0, -5] : [-5, 0];
  const drops = (at, list, vel, up = 0, shape = [0, 1, 2, 3, 2, 1]) => list.forEach(h => { const c = [...h.c, h.c[0] + 12]; for (let s = 0; s < h.d * 2; s++) on('epiano', at + h.t + s * .5, s ? .9 : 1.4, c[shape[s % 6]] + up, vel - (s ? 7 : 0) - (s % 2 ? 4 : 0)); });
  // the compressor: a shudder, a hum that creeps up on you, and a thump that rattles the bottles in the door
  const hum = (from, to, vel, creep = -7) => { [0, .14, .29, .45, .63, .84].forEach((q, i) => { on('marimba', from + q, .2, 47, 52 - i * 5); on('synbass', from + q, .12, 35, 62 - i * 6); }); on('organ', from, to - from, 35, vel, { swell: [creep, 0] }); on('organ', from + .5, to - from - .5, 47, vel - 18, { swell: [creep, 0] }); on('supersaw', from, to - from, 35, vel - 22, { swell: [creep, 0] }); };
  const stop = t => { on('synbass', t, .2, 28, 86); on('marimba', t, .3, 40, 74); on('marimba', t + .13, .3, 37, 50); [[.05, 103, 40], [.12, 98, 34], [.21, 106, 28], [.36, 101, 20]].forEach(([q, k, v]) => add('glock', t + q, .5, k, v)); };

  hum(0, b(24), 58);
  const I = bars(V, 'Bm G/B Bm A/B G/B C/B', 3), A = bars(V, 'Bm G/B A/B G/B Em/B B F#/B Bm', 3), A2 = bars(V, 'E/B E/B C#m/B F#/B B G/B C/B F#/B', 3); drops(b(2), I, 60); drops(b(8), A, 54); drops(b(16), A2, 59);
  solo('viola', b(8), 'F#4:1 D5:2 C#5:1 B4:2 / A4:1 E5:2 D5:1 C#5:.5 B4:1.5 / G4:1 E5:2 D#5:1.5 C#5:.5 B4:1 / C#5:1 A#4:2 B4:2.5', 92); pad('supersaw', b(12), A.slice(4).map(h => ({ ...h, t: h.t - 12 })), 32, { swell: tide });
  solo('viola', b(16), 'G#4:1 B4:1 E5:1 F#5:2 E5:1 / E5:1 C#5:2 F#4:1 A#4:1 C#5:1 / D#5:2 C#5:1 D5:2 B4:1 / G4:1 B4:1 E5:1 C#5:1 A#4:1.9', 100); pad('supersaw', b(16), A2, 40, { swell: tide }); pad('choir', b(20), A2.slice(4).map(h => ({ ...h, t: h.t - 12 })), 42, { up: 12, swell: tide });
  stop(b(24));

  // now that you can hear it is gone
  const W = bars(V, WARM, 3), P = b(26); line('epiano', P, ALOUD, 82, { to: 90 }); drops(P, W, 43, 0, [0, 2, 1, 2, 0, 1]); line('synbass', P, FEET, 66); pad('choir', P + b(8), W.slice(8).map(h => ({ ...h, t: h.t - 24 })), 44, { swell: tide }); on('organ', P + b(12), 2.9, 35, 44, { swell: [-12, 0] }); on('synbass', P + b(12), .12, 35, 50);
  const Q = P + b(16); line('square', Q, ALOUD, 100); line('supersaw', Q, ALOUD, 76); line('epiano', Q, ALOUD, 84, { up: -12 }); drops(Q, W, 64, 12); line('synbass', Q, FEET, 98); pad('supersaw', Q, W, 60, { swell: tide }); pad('choir', Q, W, 60, { up: 12, swell: tide }); on('organ', Q + b(12), 2.9, 35, 50, { swell: [-12, 0] }); on('synbass', Q + b(12), .12, 35, 54);
  solo('viola', Q, 'G4:3 Bb4:2 F4:1 / G4:3 C5:2 Eb5:1 / F4:2 Ab4:1 Bb4:3 / G4:2 D5:1 G4:1 Eb5:1.8 / Eb5:2 C5:1 C5:2 A4:1 / Bb4:3 F4:1 Ab4:1 Bb4:1 / Gb4:1 B4:2 B4:3 / Ab4:2 F4:1 G4:2.6', 92);
  for (const [t, k] of [[b(10), 'G5'], [b(11), 'Bb5']]) add('glock', Q + t, 2, k === 'G5' ? 91 : 94, 46);

  // one held note with two names
  const H = Q + b(16); line('epiano', H - 1, 'Eb5:4 r:3 Eb5:6', 74); drops(H, bars(V, 'Eb Eb', 3), 50, 0, [0, 1, 2, 3, 2, 1]); pad('choir', H, bars(V, 'Eb Eb B B', 3), 48, { up: 12, swell: tide }); pad('supersaw', H, bars(V, 'Eb Eb B B', 3), 38, { swell: tide }); on('synbass', H, 5, 51, 74);
  const K = H + b(2); hum(K, K + b(26), 58, -4); drops(K, bars(V, 'B B', 3), 52);
  const R = K + b(2), D = bars(V, 'B E/B C#m/B B Em/B B F#/B B', 3), D2 = bars(V, 'E/B E/B C#m/B F#/B B G/B C/B F#/B', 3); drops(R, D, 54); pad('supersaw', R, D, 40, { swell: tide }); solo('viola', R, 'F#4:1 D#5:2 C#5:1 B4:2 / G#4:1 E5:2 D#5:1 C#5:.5 B4:1.5 / G4:1 E5:2 D#5:1.5 C#5:.5 B4:1 / C#5:1 A#4:2 B4:2.5', 96); line('square', R, 'r:3 r:1 F#5:1 G#5:1 E5:3 r:1 F#5:1 D#5:1 B4:3 r:1 F#5:1 D#5:1 E5:2 C#5:1 D#5:3', 62);
  drops(R + b(8), D2, 60); pad('supersaw', R + b(8), D2, 46, { swell: tide }); pad('choir', R + b(8), D2, 48, { up: 12, swell: tide }); solo('viola', R + b(8), 'G#4:1 B4:1 E5:1 F#5:2 G#5:1 / G#5:1 E5:2 F#4:1 A#4:1 C#5:1 / D#5:2 C#5:1 D5:2 B4:1 / G4:1 B4:1 E5:1 C#5:1 A#4:2', 106, { to: 80 }); line('epiano', R + b(8), 'G#4:1 B4:1 E5:1 F#5:2 G#5:1 G#5:1 E5:2 F#4:1 A#4:1 C#5:1 D#5:2 C#5:1 D5:2 B4:1 G4:1 B4:1 E5:1 C#5:1 A#4:2', 72);
  // the tune puts itself to bed first, then the fridge
  const Z = R + b(16); drops(Z, bars(V, 'B Em/B B', 3), 48); solo('viola', Z, 'B4:3 G4:1 E5:1 D#5:3.6', 74, { to: 58 }); pad('choir', Z, bars(V, 'B Em/B B', 3), 40, { swell: [0, -6] }); [['F#3', 0], ['B3', .5], ['C#4', 1], ['F#4', 1.5], ['D#5', 2]].forEach(([k], i) => line('epiano', Z + b(3) + i * .5, k + ':5', 56 - i * 2));
  stop(K + b(26)); length = rubato(S.N, K + b(26) + 5, [[0, 1], [60, 1], [71.5, .84], [78, .94], [90, 1.03], [120, 1.05], [125, .92], [129, 1.02], [150, 1.1], [162, 1.06], [173, .82], [186, .94], [200, 1], [228, 1.03], [240, .86], [248, .78], [400, .78]]);
  return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
