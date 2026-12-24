import { pianist, piece } from './hands.mjs';
export const TITLE = 'Three People in an Elevator', BPM = 92, BAR = 4, WET = 1.1,
  ABOUT = 'A fugue for three voices on the sound of an elevator bell. It climbs, sticks between floors, opens on the wrong one, and goes down with the tune upside down.';
const write = () => {
  const P = pianist(1853, 2), { hand } = P, crisp = d => d >= 1.4 ? .97 : d >= 1 ? .84 : d > .4 ? .72 : 1.02;
  P.dyn([[0, 58], [10, 60], [20, 64], [28, 70], [36, 72], [44, 62], [50, 66], [58, 68], [65, 104], [66, 108], [67, 50], [70, 34], [76, 36], [83, 34], [84, 60], [86, 50], [94, 56], [102, 64], [110, 68], [118, 88], [122, 104], [130, 106], [134, 112], [135.5, 60], [137, 36], [146, 36]]);
  const part = (name, list) => { for (const [t, v, text, more] of list) hand(name, t, text, { v, arch: 4, lean: .25, legato: crisp, inner: 7, loose: .012, ...more }); };
  const T = 11, C = 1, F = -5;                                     // the subject, what runs against it, and the voice that only listens
  part('Ra', [
    [0, T, 'C#5:1 A4 r:.5 E4 F#4 G#4 | A4 F#4 B4 G#4 C#5:.75 D5:.25 B4:.5 G#4 |'], [8, C, 'A4:.5 B4:.25 A4 G#4:.5 F#4 / E4:.25 D#4 E4 F#4 G#4:.5 B4 | A4:2 G#4:1.5 F#4:.5 | E4 C#4 D#4 F#4 G#4:1 F#4:.5 G#4 |'],
    [20, F, 'E4:2 G#4:.5 E4 B4:1 | A4 F#4:.5 D4 E4:.75 D4:.25 E4:.5 D4 | C#4:1 E4:.75 F#4:.25 F#4:1 A4:.75 G#4:.25 | F#4:1 D4:.75 F#4:.25 E#4:1.5 G#4:.5 |'.replaceAll('E#4', 'F4')],
    [36, F, 'F#4:1 C#5 G#4:.5 F4 G#4:1 | A4 B4 A4:.5 F#4 B4 C#5 | A4 F#4 A4:1 E4 C#4 | D4 G4:.5 E4'], [50, C, 'D4:.25 C#4 D4 E4 F#4:.5 A4 | G4:2 F#4:1.5 E4:.5 | D4 B3 C#4 E4'], [58, F + 2, 'A3:1 C4 | E4 G#4 A4 C#5 | D5 F5'],
    [86, C, 'C#5:.25 D5 C#5 B4 A4:.5 F#4 | G#4:2 A4:1.5 B4:.5 | C#5 E5 D5 B4'], [94, T, 'E4:1 G#4 | r:.5 C#5 B4 A4 G#4 B4 F#4 A4 | E4:.75 D#4:.25 F#4:.5 A4 G#4:1 F#4:.5 G#4'.replace(' G#4:1 F#4:.5 G#4', '')],
    [102, F, 'E4:2 | B3 E4:1 F#4:.5 G#4 | E4:1 G#4 / '], [112, T - 1, 'C#4:1 A3:.5 r | r E3 F#3 G#3 A3 F#3 B3 G#3 | C#4:.75 D4:.25 E4:.5 D4 E4:1 G#4']]);
  part('Rs', [
    [10, T, 'G#5:1 E5 | r:.5 B4 C#5 D#5 E5 C#5 F#5 D#5 | G#5:.75 A5:.25 F#5:.5 D#5'], [18, C, 'E5:.5 F#5:.25 E5 D5:.5 B4 | A4:.25 G#4 A4 B4 C#5:.5 E5 D5:2 | C#5:1.5 B4:.5 A4 F#4 G#4 B4 | C#5:.75 D5:.25 C#5:.5 A4 C#5:.75 E5:.25 D5:.5 C#5 | B4:.75 C#5:.25 B4:.5 G#4 B4:.75 D5:.25 C#5:.5 B4 |'],
    [36, T, 'A5:1 F#5 r:.5 C#5 D#5 F5 | F#5 D5 G#5 F5 A5:.75 B5:.25 G#5:.5 F5 |'], [44, C, 'F#5:.5 D5 E5 C#5 D5 B4 C#5 A4 | B4 G4 E5 C#5'], [50, F + 2, 'A5:1 F#5 | E5:.5 C#5 E5:1 D5 C#5:.5 A4 | A4 B4 G4:1'],
    [58, 6, 'F#4:.5 D4 A4 F#4 | B4 G#4 D5 B4 F#5 C#5 G5 E5 | B5 G#5 D6 B5'],
    [86, T, 'A5:1 C#6 | r:.5 F#6 E6 D6 C#6 E6 B5 D6 | A5:.75 G#5:.25 B5:.5 D6'], [94, C, 'G#5:.25 A5 G#5 F#5 E5:.5 C#5 | D#5:2 E5:1.5 F#5:.5 | G#5 B5 A5 F#5'], [102, C, 'C#5:.25 D5 C#5 B4 A4:.5 F#4 | G#4:2 A4:1.5 B4:.5 | C#5 E5 D5 B4'],
    [110, T, 'C#5:1 A4 | r:.5 E4 F#4 G#4 A4 F#4 B4 G#4 | C#5:.75 D5:.25 F#5:.5 E5 A5:1 G#5:.5 B5 | A5 C#6 D6 B5']]);
  part('L', [
    [20, T, 'C#3:1 A2 r:.5 E2 F#2 G#2 | A2 F#2 B2 G#2 C#3:.75 D3:.25 B2:.5 G#2 |'], [28, C, 'A2:.5 F#3 G#3 E3 F#3 D3 E3 C#3 | D3 B2 G#2 B2 C#3 F3 G#3 F3 |'], [36, C, 'F#3:.25 F3 F#3 G#3 A3:.5 C#4 B3:2 | A3:1.5 G#3:.5 F#3 D3 F3 G#3 |'], [44, F, 'F#3:.5 B2 C#3:1 G#2 A2 | G2 A2'],
    [50, T, 'F#3:1 D3 | r:.5 A2 B2 C#3 D3 B2 E3 C#3 | F#3:.75 G3:.25 E3:.5 C#3'], [58, 6, 'D3:1 D#3 | E3 F3 F#3 G3 | G#3 B3'],
    [94, F, "E3:.5' r G#3' r | B2' r r B2' E3' r D#3' r | C#3' r B2' B1' "], [102, T, 'A2:1 C#3 | r:.5 F#3 E3 D3 C#3 E3 B2 D3 | A2:.75 G#2:.25 B2:.5 D3 |'], [110, F, 'C#3:1 F#2:1 | E2:2=1.6'], [114, T, 'C#3:1 A2:.5 r | r E2 F#2 G#2 A2 F#2 B2 G#2 | C#3:.75 D3:.25 B2:.5 G#2']]);
  // stuck. Somebody coughs. The doors open on F major, which is not where anyone was going
  hand('R', 66, "F5+B5+F6:.5'^", { v: 0, arch: 0 }); hand('L', 66, "B2+G#3+D4:.5'^", { v: 0, arch: 0 }); hand('L', 70.6, "F2:.5'", { v: 6 }); hand('L', 71.35, "F2:.5'", { v: 0 });
  hand('R', 73, 'A5:1=3 F5:2=2', { v: 14, arch: 0 }); hand('R', 76, 'C5+F5+A5:2 A4+D5+F5:1 Bb4+D5+G5 | D5+F5+Bb5 C5+F5+A5 Bb4+D5+G5 B4+D5+G#5', { v: 14, arch: 5, inner: 11, legato: 1.05 }); hand('L', 76, 'F2+C3+A3:2~ D3+F3+A3:1 G2+D3+Bb3 | Bb2+F3 C3+F3 D3+G3 E3+G#3', { v: 4, arch: 2, inner: 3, legato: 1.05, spread: .06 });
  hand('L', 84, "E2+E3:.5'> r", { v: 2 }); hand('R', 84, "D4+G#4+B4:.5'> r", { v: 0 });
  // up and down at once: the subject above, its mirror below
  hand('R', 122, 'C#5+E5+C#6:1 A4+C#5+A5 | r:.5 E4+E5 F#4+F#5 G#4+G#5 A4+C#5+A5 F#4+F#5 B4+D5+B5 G#4+G#5 | C#5+E5+C#6:.75 D5+D6:.25 B4+E5+B5:.5 G#4+D5+G#5 A4+C#5+A5 F#4+F#5 B4+D5+B5 G#4+G#5 | C#5+E5+C#6:2 G#4+D5+E5+B5:1 G#4+D5+E5+G#5:.5', { v: 3, arch: 2, legato: crisp, inner: 9 });
  hand('L', 122, 'A1+A2:1 C#2+C#3 | r:.5 F#2+F#3 E2+E3 D2+D3 C#2+C#3 E2+E3 B1+B2 D2+D3 | A1+A2:.75 G#1+G#2:.25 B1+B2:.5 D2+D3 C#2+C#3 A1+A2 D2+D3 B1+B2 | E2+A2+E3:2 E1+E2:1.5', { v: -1, arch: 2, legato: crisp, inner: 5 });
  // the bell; and out they go, one, two, three
  hand('R', 137, 'C#6:1=4 A5:2=3', { v: 16, arch: 0 }); hand('L', 138, 'A2+E3+C#4:3~', { v: 2, spread: .08, inner: 2 }); hand('R', 141.5, "E5:.5'", { v: 14 }); hand('R', 142.5, "C#4:.5'", { v: 10 }); hand('L', 143.5, 'A1:3', { v: 8 });
  return P.done(147, { tempo: [[0, .97], [28, 1], [58, 1], [66, 1.08], [67, .9], [76, .72], [83, .66], [84, .9], [86, .97], [110, 1], [122, .98], [130, .95], [133.5, .8], [136, .85], [147, .8]], breath: [[10, .03], [36, .08], [50, .08], [66, .06], [76, .35], [84, .2], [86, .25], [110, .1], [122, .25], [132, .1], [141.5, .15]], lean: [[82, .15], [132, .25]] });
};
export const { song, BEATS } = piece(write);
