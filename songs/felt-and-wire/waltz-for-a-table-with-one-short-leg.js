import { pianist, piece } from './hands.mjs';
import { keys } from '../../src/score.js';
export const TITLE = 'Waltz for a Table with One Short Leg', BPM = 138, BAR = 3, WET = 1.2,
  ABOUT = 'Every fourth bar is a beat short, so the waltz tips over. In the middle somebody folds a napkin under the leg, and for a while it stands level.';
const LIMP = [3, 3, 3, 2], times = (n, x) => Array.from({ length: n }, () => x).flat();
const write = () => {
  const P = pianist(3311, [3, 2, ...times(16, LIMP), ...times(32, 3), ...times(4, LIMP), 3, 2, 3, 2, 2, 1, 2, 3]), { bar, hand, note } = P;
  const A1 = 3, A2 = 19, B = 35, A3 = 51, TRIO = 67, A4 = 99, CODA = 115;
  const shape = [[0, 50], [bar(A1), 58], [bar(A1 + 9), 72], [bar(A1 + 13), 76], [bar(A1 + 15), 58], [bar(A2), 62], [bar(A2 + 9), 80], [bar(A2 + 15), 70], [bar(B), 74], [bar(B + 2), 88], [bar(B + 4), 62], [bar(B + 6), 84], [bar(B + 8), 58], [bar(B + 11), 92], [bar(B + 12), 74], [bar(B + 15), 48], [bar(A3), 52], [bar(A3 + 9), 64], [bar(A3 + 15), 44],
    [bar(TRIO), 46], [bar(TRIO + 10), 56], [bar(TRIO + 15), 44], [bar(TRIO + 16), 52], [bar(TRIO + 25), 80], [bar(TRIO + 28), 66], [bar(TRIO + 31), 42], [bar(A4), 38], [bar(A4 + 4), 52], [bar(A4 + 8), 84], [bar(A4 + 13), 104], [bar(A4 + 15), 92], [bar(CODA), 56], [bar(CODA + 4), 40], [bar(CODA + 8), 30]];
  P.dyn(shape); const { level } = P;
  // oom pah pah: the second beat leans in early, the third waits a little, and a short bar loses its third
  const oom = (b0, text, { v = 0, bass = -4, off = -17, name = 'L', early = 0 } = {}) => text.split(' | ').forEach((x, i) => { const [b, c, c2] = x.split(' '), t = bar(b0 + i), n = bar(b0 + i + 1) - t; keys(b.replace('+', ' ')).forEach((k, j) => note(t - early - j * .01, n > 2 ? 1.9 : 1.4, k, level(t) + v + bass - j * 4 + P.wob(5), name));
    for (let q = 1; q < n; q++) keys((q === 2 && c2 || c).replaceAll('+', ' ')).forEach(k => note(t + q + (q === 1 ? -.07 : .03) + P.wob(.012), q === 1 ? .55 : .42, k, level(t) + v + off - (q === 2 ? 4 : 0) + P.wob(5), name)); });
  const G = 'G2 Bb3+D4', H1 = [G, 'Bb2 G3+D4', 'C3 G3+Eb4', 'D3 F#3+C4', 'B2 G3+D4', 'D3 F3+B3', 'C3 G3+Eb4', 'F2 A3+Eb4', 'Bb2 F3+D4', 'D3 F3+Bb3', 'Eb3 G3+Bb3 G3+Db4', 'D3 F#3+C4', G, 'C3 G3+Eb4', 'D3 F#3+C4', 'G2 Bb3+D4'].join(' | ');
  oom(1, 'G2 Bb3+D4 | D2 Bb3+D4');
  const tune = { v: 14, arch: 7, late: .02 };
  hand('R', bar(A1), `D5:1.5 C#5:.5 D5:1 | Bb5:2 A5:1 | G5 F#5 Eb5 | D5:2=1.7 / | D5:1.5 C#5:.5 D5:1 | B5:2 Ab5:1 | G5 Eb5 C5 | Eb5:2=1.7 / | F5:1.5 E5:.5 F5:1 | D6:2 C6:1 | Bb5 A5 G5 | A5:1 F#5' / | G5:1.5 F#5:.5 G5:1 | Eb6:2 D6:1 | C6 A5 F#5 | G5:2=1.3 |`, tune); oom(A1, H1);
  // again, better dressed, and it goes by way of A flat
  hand('R', bar(A2), `F#4+D5:1.5 C#5:.5 F4+D5:1 | A5*D5+Bb5:2 A5:1 | Eb5+G5 D5+F#5 C5+Eb5 | Bb4+D5:1 r:1 / | D5:.5 Eb5 D5 C#5 D5:1 | Eb5+C6:2 Bb5:1 | C5+Ab5 G5 Eb5 | Db5+F5:1 Eb5' / | D5+F5:1.5 E5:.5 D5+F5:1 | C#6*F5+D6:2 C6:1 | G5+Bb5 F#5+A5 E5+G5 | A5:.5 Bb5 A5 G5 / | Bb4+G5:1.5 F#5:.5 Bb4+G5:1 | D5+Bb5:2 G5:1 | F5 Eb5 C5 | D5+Bb5:1' r:1 |`, { ...tune, inner: 13 });
  oom(A2, [G, 'Bb2 G3+D4', 'C3 G3+Eb4', 'D3 G3+Bb3', 'B2 F3+D4', 'Ab2 Eb3+C4', 'Ab2 Eb3+C4', 'Bb2 G3+Db4', 'Bb2 Ab3+D4', 'D3 Ab3+Bb3', 'Eb3 G3+Bb3 G3+Db4', 'D3 F#3+C4', 'G2 Bb3+D4', 'Eb3 G3+Bb3', 'F2 A3+Eb4', 'Bb2 F3+D4'].join(' | '), { v: 1 });
  // a pencil rolls down the slope and is caught at the edge, three times
  hand('R', bar(B), `F5:.5' G5' A5' Bb5' C6' D6' | Eb6:1> D6 C6 | F6:.5 E6 Eb6 D6 Db6 C6 | B5 Bb5 F5+A5:1'> / | D5:.5' Eb5' F5' G5' A5' Bb5' | C6:1> Bb5 Ab5 | G6:.5 Gb6 F6 E6 Eb6 D6 | Db6 C6 G5+B5:1'> / | C5:.5' D5' Eb5' F5' G5' A5' | Bb5:1> A5 G5 | E6:.5 Eb6 D6 C#6 C6 B5 | Bb5 A5 E5+G#5:1'^ / | A5:1.5 G#5:.5 A5:1 | D6:2 C6:1 | Bb5 A5 F#5 | r:2 |`, { v: 10, arch: 3, lean: .2 });
  oom(B, 'Bb2 F3+D4 | F2 A3+Eb4 | F2 A3+Eb4 | F3 C4+Eb4 | Bb2 F3+D4 | D3 F3+Bb3 | Eb3 G3+Bb3 | G2 F3+B3 | C3 G3+Eb4 | D3 G3+Bb3 | E3 G#3+D4 | E2 G#3+D4 | A2 G3+C#4 | D3 F#3+C4 | D3 F#3+C4 | D2 C4', { v: 2, bass: -2 });
  // the left hand has it, down where a cello would be; the right hand does the hopping
  hand('Lt', bar(A3), `D4:1.5 C#4:.5 D4:1 | Bb4:2 A4:1 | G4 F#4 Eb4 | D4:2=1.7 / | D4:1.5 C#4:.5 D4:1 | B4:2 Ab4:1 | G4 Eb4 C4 | Eb4:2=1.7 /`, { v: 15, arch: 7, late: .02 });
  oom(A3, 'G2 G5+Bb5 | Bb2 D5+G5 | C3 C5+Eb5 | D3 F#4+C5 | G2 G5+B5 | F2 D5+F5 | Eb2 C5+Eb5 | F2 A4+C5', { off: -13, bass: -8, early: .17, name: 'Rh' });
  hand('R', bar(A3 + 8), `F5:1.5 E5:.5 F5:1 | D6:2 C6:1 | Bb5 A5 G5 | A5 F#5' / | G5:1.5 F#5:.5 G5:1 | Bb5:1 G5 Eb5 | D5 Bb4 G4 | F4:2=2.6 |`, tune); oom(A3 + 8, 'Bb2 F3+D4 | D3 F3+Bb3 | Eb3 G3+Bb3 G3+Db4 | D3 F#3+C4 | G2 Bb3+D4 | Eb3 G3+Bb3 | Bb2 F3+D4 | Bb1 Ab3+D4', { v: -2 });
  // level: E flat, long arches, the pedal down
  P.pedal(Array.from({ length: 33 }, (_, i) => bar(TRIO + i)));
  const T = 'Eb2 Bb2 G3 Bb3 G3 Bb2 | G2 Eb3 Bb3 Eb4 Bb3 Eb3 | Ab2 Eb3 C4 D4 C4 Eb3 | A2 Eb3 C4 Gb4 C4 Eb3 | Bb1 F2 Ab3 C4 Ab3 F3 | Bb2 F3 Ab3 D4 Ab3 F3 | Eb2 Bb2 G3 C4 G3 Bb2 | Db3 G3 Bb3 Eb4 Bb3 G3 | C3 Gb3 Bb3 Eb4 Bb3 Gb3 | Cb3 Gb3 Bb3 Eb4 Bb3 Gb3 | B2 F#3 A#3 D#4 A#3 F#3 | Ab2 Eb3 Cb4 Gb4 Cb4 Eb3 | F2 C3 Ab3 Eb4 Ab3 C3 | Bb2 F3 Ab3 C4 Ab3 F3 | Bb1 F2 Ab3 D4 Ab3 F3 | Eb2 Bb2 G3 Bb3 G3 Bb2'.replaceAll('Cb3', 'B2').replaceAll('Cb4', 'B3').replace(/ (?=[A-G])/, ':.5 ');
  const T1 = 'G4:2 F#4:1 | G4 Bb4 Eb5 | D5:2 C5:1 | C5:3 / | F4:2 E4:1 | F4 Ab4 D5 | C5:2 Bb4:1 | Bb4:3 / | Bb4:2 A4:1 | Bb4 Eb5 Gb5 | F5:2 Eb5:1 | Eb5:3 / | D5:2 C5:1 | Ab4 G4 F4 | Ab4:2 D4:1 | Eb4:3 /';
  const T2 = 'Eb5+G5:2 F#5:1 | Eb5+G5 G5+Bb5 Bb5+Eb6 | Ab5+D6:2 C6:1 | Eb5+C6:3 / | Ab4+F5:2 E5:1 | Ab4+F5 D5+Ab5 F5+D6 | Eb5+C6:2 Bb5:1 | Eb5+Bb5:3 / | Eb5+Bb5:2 A5:1 | Eb5+Bb5 Gb5+Eb6 Bb5+Gb6 | A#5+F6:2 D#6:1 | Gb5+Eb6:3 / | F5+D6:2 C6:1 | Eb5+G5 Eb5+F5 C5+Eb5 | C5+D5:2 Eb5:1 | D5:3 |';
  hand('R', bar(TRIO), T1, { v: 15, arch: 7, late: .05 }); hand('L', bar(TRIO), T, { v: -13, ped: true, arch: 4, lean: .1 });
  hand('R', bar(TRIO + 16), T2, { v: 14, arch: 7, late: .05, inner: 12 }); hand('L', bar(TRIO + 16), T.split(' | ').slice(0, 13).join(' | ') + ' | A2 Eb3 G3 C4 G3 Eb3 | D2 A2 F#3 C4 F#3 A2 | D2 A2 F#3 C4 r r', { v: -11, ped: true, arch: 4, lean: .1 });
  // the napkin has gone
  hand('R', bar(A4), `D5:1.5 C#5:.5 D5:1 | Bb5:2 A5:1 | G5 F#5 Eb5 | D5:1' r:1 / | D5:.5 Eb5 D5 C#5 D5:1 | B5:2 Ab5:1 | Eb5+G5 C5+Eb5 G4+C5 | A4+Eb5:1 F5:.5 Gb5 /`, { ...tune, inner: 13 }); oom(A4, H1.split(' | ').slice(0, 8).join(' | '));
  hand('R', bar(A4 + 8), `F5+D6+F6:1.5 E6:.5 F5+D6+F6:1 | D6+F6+D7:2 C6+C7:1 | Bb5+Bb6 A5+A6 G5+G6 | A5+C6+A6:1 F#5+F#6' / | G5+Bb5+G6:1.5 F#6:.5 G5+Bb5+G6:1 | Eb6+G6+Eb7:2> D6+D7:1 | C6+C7 A5+A6 F#5+F#6 | G5+Bb5+G6:1'> r:1 |`, { v: 9, arch: 6, inner: 8 });
  oom(A4 + 8, 'Bb1+Bb2 F3+Bb3+D4 | D2+D3 F3+Bb3+D4 | Eb2+Eb3 G3+Bb3 G3+Db4 | D2+D3 F#3+C4 | G1+G2 G3+Bb3+D4 | C2+C3 G3+C4+Eb4 | D2+D3 F#3+A3+C4 | G1+G2 G3+Bb3+D4', { v: -3, off: -12 });
  // it rocks from foot to foot, faster and softer, the way a thing settles
  hand('R', bar(CODA), `D5:1.5 C#5:.5 D5:1 | D5:.5 C#5 D5:1' / | Bb4:1.5 A4:.5 Bb4:1 | Bb4:.5 A4 Bb4:1' / | D4:.5 C#4 D4:1' | r:1 | r:2 | r:3 |`, { v: 10, arch: 4 }); oom(CODA, 'G2 Bb3+D4 | F#2 A3+D4 | F2 G3+D4 | E2 G3+C#4 | Eb2 G3+Bb3', { v: -2 });
  let t = bar(CODA + 5) + .5, gap = .8, v = 50; for (let i = 0; i < 13; i++) { note(t, .3, i % 2 ? 50 : 38, v, 'L'); t += gap; gap *= .87; v -= 2.1; }
  note(t + 1.7, 5, 31, 34, 'L'); note(t + 1.72, 5, 43, 32, 'L'); for (const [i, k] of [59, 62, 67].entries()) note(t + 1.76 + i * .05, 5, k, 34 + i * 3, 'R');
  return P.done(t + 6, { tempo: [[0, .94], [bar(A1), 1], [bar(A3), .97], [bar(TRIO) - 2, .84], [bar(TRIO), .8], [bar(TRIO + 9), .88], [bar(TRIO + 15), .74], [bar(TRIO + 17), .86], [bar(TRIO + 26), .92], [bar(TRIO + 30), .74], [bar(TRIO + 32), .6], [bar(A4), .84], [bar(A4 + 8), 1.04], [bar(CODA), 1], [bar(CODA + 5), .9], [t, .9]],
    breath: [[bar(A1 + 4), .1], [bar(A1 + 12), .2], [bar(A2), .12], [bar(A2 + 13), .15], [bar(B), .15], [bar(B + 12), .35], [bar(A3), .5], [bar(TRIO), .6], [bar(TRIO + 8), .35], [bar(TRIO + 16), .4], [bar(TRIO + 24), .3], [bar(A4), .8], [bar(A4 + 8), .25], [bar(A4 + 13), .3], [bar(CODA), .9]], lean: [[bar(A1 + 1), .1], [bar(A1 + 13), .25], [bar(A2 + 9), .15], [bar(TRIO + 9) + 2, .3], [bar(TRIO + 25) + 2, .4], [bar(A4 + 13), .4]] });
};
export const { song, BEATS } = piece(write);
