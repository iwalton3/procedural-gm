import { pianist, piece } from './hands.mjs';
export const TITLE = 'Lamp Left On', BPM = 56, BAR = 4, WET = 1.4,
  ABOUT = 'One A flat keeps sounding while the harmony changes around it. The tune steps around that note until the last page, when it comes home to it.';
const write = () => {
  const P = pianist(5607), { bar, hand } = P, mel = { v: 13, arch: 6, late: .03 }, low = { v: -7, ped: true, spread: .07, inner: 3, arch: 0 };
  P.dyn([[0, 50], [bar(4), 50], [bar(7), 58], [bar(10), 46], [bar(12), 42], [bar(16), 54], [bar(18), 44], [bar(19), 48], [bar(23), 62], [bar(25), 86], [bar(26), 82], [bar(27), 64], [bar(28), 48], [bar(29), 38], [bar(32), 33], [bar(33), 40], [bar(34), 30]]);
  P.pedal([...Array.from({ length: 33 }, (_, i) => bar(i + 1)).filter(b => b !== bar(1)), bar(34) + 7]);

  // the lamp: second beat of every bar, never quite the same twice
  const lamp = [0, -3, 1, -2, 6, 0, 2, -1, 0, 5, -2, 0, -3, 8, 0, 1, 0, 2]; lamp.forEach((v, i) => hand('Rl', bar(i + 1) + 1, 'Ab4:3', { v: v + (i ? 0 : 1), ped: i > 0, loose: .03 }));
  for (let i = 19; i <= 28; i++) hand('Rl', bar(i) + 1, i > 23 && i < 26 ? 'Ab4+Ab5:3' : 'Ab4:3', { v: i > 23 && i < 27 ? 5 : -1, inner: 4, ped: true });
  for (let i = 29; i <= 32; i++) hand('Rl', bar(i) + 1, 'Ab4:3', { v: [9, 5, 4, 2][i - 29], ped: true, loose: .03 });

  hand('L', bar(2), 'Db2+Ab2+F3:4~ | Bb1+F2+Db3~ | Gb1+Db2+Bb2~ | F2+C3+Eb3~ | Eb2+Bb2+Gb3~ | F2+Db3+Ab3~ | Gb2+Db3+A3~ | Ab1+Gb2+C3~ | Db2+Ab2:2~ F3:1 Eb3 | Ab1+C3:4~', low);
  hand('R', bar(2), 'r:2 F5:1 Eb5 | C5:2 / Eb5:1 Db5 | Bb4:2 / Db5:1 C5 | r:2 / Bb4:1 C5 | Db5:2 Eb5:1 Gb5 | F5:3 Eb5:1 | Eb5:1.5 F5:.5 Eb5:1 Db5 | C5:2 Bb4 | r:4 | r:2 / F5:1 Eb5', mel);
  // the same tune over a bass that slides down in half steps, out of the key
  hand('L', bar(12), 'E2+C3:4~ | Eb2+Bb2+Gb3~ | D2+C3+F3~ | Db2+Bb2+F3~ | C2+Gb2+Eb3~ | B1+F#2+D#3~ | B1+A2+C#3:4~', { ...low, v: -8 });
  hand('R', bar(12), 'C5:2 / Eb5:1 Db5 | Bb4:2 / Db5:1 C5 | r:2 / Bb4:1 C5 | Db5:2 Eb5:1 Gb5 | F5:2 Eb5:1 F5 | D#5:4 | r:4', mel);
  // E major. The left hand starts to move
  hand('L', bar(19), 'E2:.5 B2 F#3 B2 G#3 B2 F#3 B2 | A1 E2 C#3 E2 B2 E2 C#3 E2 | F#2 C#3 A3 C#3 E3 C#3 A3 C#3 | G#1 D#2 B2 D#2 F#3 D#2 B2 D#2 | A1 E2 C#3 E3 B2 E3 C#3 E3 | B1 F#2 D#3 F#2 C#3 F#2 D#3 F#2 | C#2 G#2 E3 G#2 B2 G#2 E3 G#2 | F#1 C#2 A2 E3 C#3 A2 E3 C#3', { v: -13, ped: true, arch: 5, lean: .2 });
  hand('R', bar(19), 'r:2 F#5:1 E5 | C#5:2 / F#5:1 E5 | B4:2 / E5:1 D#5 | r:2 / C#5:1 D#5 | E5:2 F#5:1 A5 | B5:2 C#6:1 D#6 | E6:2 D#6:1 C#6 | B5:1.5 C#6:.5 A5:1 F#5', { ...mel, v: 11, arch: 7 });
  hand('L', bar(27), 'Ab1+Eb2+Gb2:4~ | Ab1+Gb2+C3~', low); hand('R', bar(27), 'Eb5:2 F5:1 Db5 | C5:2 Bb4', mel);
  // home, with less and less of it
  hand('L', bar(29), 'Db2+Ab2+F3:4~ | Bb1+F2+Db3~ | r | Ab1+Gb2+Db3~ | Db1+Ab1+F2~', { ...low, v: -5 });
  hand('L', bar(31), 'Gb1+Db2:4', { ...low, v: -5, ped: false }); hand('L', bar(31), 'Bb2:2 A2', { ...low, v: -4, ped: false });
  hand('R', bar(29), 'r:2 F5:1 Eb5 | C5:2 / Eb5:1 Db5 | Bb4:2 Db5 | r:2 / C5:1 Bb4', mel);
  hand('R', bar(33), 'Ab4:2=7^ F5:1=1.6 Eb5:1=1.1 | Db5:4=6', { v: 8, arch: 0, late: .05 }); hand('L', bar(34) + .04, 'Db1+Db2:4=6', { v: -2, inner: 0 });
  return P.done(bar(35) + 2, { tempo: [[0, .96], [bar(5), 1.02], [bar(9), .97], [bar(12), 1], [bar(17), .92], [bar(19), 1.1], [bar(24), 1.2], [bar(26), 1.08], [bar(28), .86], [bar(29), .94], [bar(32), .84], [bar(34), .66]],
    breath: [[bar(5) + 2, .18], [bar(12), .15], [bar(19), .5], [bar(29), .3], [bar(33), .55, 1], [bar(34), .2]], lean: [[bar(7), .15], [bar(14), .2], [bar(25), .3]] });
};
export const { song, BEATS } = piece(write);
