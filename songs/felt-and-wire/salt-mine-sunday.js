import { pianist, piece } from './hands.mjs';
export const TITLE = 'Salt Mine, Sunday', BPM = 48, BAR = 4, WET = 1.6,
  ABOUT = 'Far down, a slow song in E flat minor. Far above, four church bells in E ring every order there is, once each. In the middle the two keys meet.';
// Plain Bob Minimus: all 24 orders of four bells, between two rows of plain rounds at each end
const ROWS = '1234 1234 1234 2143 2413 4231 4321 3412 3142 1324 1342 3124 3214 2341 2431 4213 4123 1432 1423 4132 4312 3421 3241 2314 2134 1243 1234 1234'.split(' '), BELL = { 1: 88, 2: 87, 3: 85, 4: 83 };
const write = () => {
  const P = pianist(1240), { bar, hand, note, wob } = P;
  P.dyn([[0, 60], [bar(3), 46], [bar(7), 54], [bar(8), 44], [bar(11), 58], [bar(13), 44], [bar(15), 50], [bar(16), 38], [bar(17), 46], [bar(19), 64], [bar(20) + 3, 90], [bar(21), 104], [bar(23), 112], [bar(24), 104], [bar(25), 78], [bar(26), 42], [bar(29), 40], [bar(32), 34], [bar(34), 40]]);
  P.pedal([bar(1), bar(3), ...Array.from({ length: 30 }, (_, i) => bar(i + 4)), bar(12) + 2, bar(14) + 2, bar(22) + 2, bar(22) + 3, bar(23) + 2, bar(30) + 2, bar(34) + 9]);
  // the bells: a short gap after every second row, as ringers leave it, so they drift against the song below
  const far = [[bar(5), 26], [bar(9), 32], [bar(13), 40], [bar(15), 32], [bar(17), 36], [bar(20), 70], [bar(21), 86], [bar(23), 90], [bar(25), 68], [bar(26), 44], [bar(28), 28]], near = t => { let i = 1; while (i < far.length - 1 && far[i][0] < t) i++; const [a, x] = far[i - 1], [c, y] = far[i]; return x + (y - x) * Math.min(1, Math.max(0, (t - a) / (c - a))); };
  let t = bar(5) + .5; ROWS.forEach((row, i) => { for (const b of row) { const v = near(t), at = t + wob(.05); note(at, 2.4, BELL[b], v + (b === '1' ? 3 : 0) + wob(5), 'Rb'); if (v > 62) note(at + .01, 2.4, BELL[b] - 12, v - 12, 'Rb'); t += .74; } if (i % 2) t += .74; });
  const low = { v: -2, ped: true, inner: 2, arch: 0, spread: .09 }, sing = { v: 14, arch: 7, late: .04, legato: 1.1 };
  hand('L', bar(1), 'Eb1+Eb2:4=8.5 | r:2 Bb1:2=4 |', { ...low, ped: false, v: 2 });
  hand('L', bar(3), 'Eb1:4=8 | r | B1+Gb2:4 | Db2+Ab2 | Ab1+Eb2 | Bb0+F1 |', low);
  hand('Lt', bar(3), 'r:1 Bb2 Eb3:1.5 E3:.5 | Eb3:3=5 r:1 / | r B2 Eb3 Gb3 | F3:2 Eb3:1 Db3 | Eb3:1.5 B2:.5 Ab2:2 | Bb2:3 r:1 |', sing);
  // again a little higher, and for two bars the harmony finds the key of the bells
  hand('L', bar(9), 'Eb1+Bb1:4 | r | B1+Gb2 | Gb1+Db2:2 F1+Db2 | E1+B1:4 | A1+E2:2 F#1+C#2 | Bb0+Ab1:4 | Bb0+F1 |', low);
  hand('Lt', bar(9), 'r:1 F2+Bb2 Bb2+Eb3:1.5 B2+E3:.5 | Bb2+Eb3:3=6 r:1 / | r Eb3+Gb3 Gb3+Bb3:1.5 Ab3+B3:.5 | Gb3+Bb3:2 F3+Ab3:1 Db3+Gb3 / | B2+G#3:2 E3+B3:1 C#3+A3 | C#3+G#3:2 A2+F#3:1 C#3+E3 / | D3+F3:2 Ab2+Db3:1 B2 | Bb2:4 |', { ...sing, inner: 12 });
  // the song goes down to the bottom of the piano and pushes
  hand('L', bar(17), 'r:1 Bb0+Bb1 Eb1+Eb2:1.5 E1+E2:.5 | Eb1+Eb2:3 Bb0+Bb1:1 | r C#1+C#2 F#1+F#2:1.5 G1+G2:.5 | F#1+F#2:1 B0+B1 D#1+D#2 F#1+F#2 |', { v: 6, arch: 4, legato: 1.25, inner: 4 });
  hand('R', bar(17), 'Gb3+Bb3+Eb4:4 | Gb3+B3+Eb4 | A3+C#4+F#4 | A3+D#4+F#4:2 B3+D#4+A4:1 F#4+B4 |', { v: -8, ped: true, inner: 5, arch: 0 });
  // daylight: E major, all of it
  hand('L', bar(21), 'E1+B1+E2:4 | C#1+C#2:2 G#1+G#2 | A0+A1:2 F#1+C#2+F#2 | B0+B1:4 | B0+F#1+B1 |', { v: -7, ped: true, inner: 3, arch: 0, spread: .05 });
  hand('Lm', bar(21), 'r:1 B2+G#3 E3+B3 B2+G#3 | r G#2+E3 r D#3+B3 | r E2+C#3 r C#3+A3 | r B2+G#3 E3+B3 B2+G#3 | r F#2+D#3 r:2 |', { v: -19, ped: true, arch: 0, inner: 4 });
  hand('R', bar(21), 'G#3+B3+E4:1.5 F#4:.5 B3+E4+G#4:2 | E4+G#4+B4:2 D#4+A4:1 D#4+B3+G#4 | A3+C#4+F#4:1.5 G#4:.5 C#4+E4+A4:1 A4+C#5 | E4+G#4+B4:3 A4:.5 G#4 | B3+D#4+F#4:4 |', { v: 8, arch: 3, ped: true, inner: 8 });
  // B is also C flat, and C flat is only a step from the dark
  hand('L', bar(26), 'Bb0+Bb1:4 | Eb1+Bb1 | B1+Gb2 | Bb0+F1 | A1+E2:2 Bb1+F2 | Eb1+Bb1:4=9 |', low);
  hand('Lt', bar(26), 'r:1 Bb2 Eb3:1.5 E3:.5 | Eb3:3 r:1 / | r B2 Eb3 Gb3 | F3:3 r:1 / | C#3+E3:2 Db3:2 |', { ...sing, inner: 10 });
  // four last strokes. The lowest bell is C flat, and the mine answers it four octaves down
  [[0, 1, 30], [1.6, 2, 28], [3.3, 3, 27], [5.4, 4, 29]].forEach(([q, b, v]) => note(bar(31) + 1 + q, 3, BELL[b], v, 'Rb'));
  hand('L', bar(33), 'Bb1:1=8 Eb1:3=9 |', { v: 8, arch: 0 }); hand('Lt', bar(33) + 2.2, 'Gb2:.8=7 Bb2:3=6', { v: -4, arch: 0 });
  return P.done(bar(35) + 2, { tempo: [[0, .94], [bar(9), 1], [bar(16), .94], [bar(17), 1], [bar(20), 1.16], [bar(21), 1.04], [bar(23), 1.08], [bar(25), .96], [bar(26), .92], [bar(30), .94], [bar(33), .9]], breath: [[bar(5) + 1, .1], [bar(9), .25], [bar(13), .3], [bar(17), .3], [bar(21), .35], [bar(26), .5], [bar(31), .2]], lean: [[bar(24), .3]] });
};
export const { song, BEATS } = piece(write);
