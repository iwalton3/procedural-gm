// Solo violin. The question is low and loud, the answer high and soft; they interrupt each other, run, and finally say the same thing.
import { sheet, rubato } from '../../src/score.js';
export const TITLE = 'Argument with One Bow', BPM = 76, BAR = 4, WET = 1.6;
export const ABOUT = 'One violin, alone, from its lowest string to the top of its highest: every harmonic is drawn by itself and passes through the resonances of a wooden body as the vibrato moves it.';
let length = 0;
function write() {
  const S = sheet(551), v = (t, text, vel, o) => S.solo('violin', t, text, vel, o);
  v(0, 'D4:.75 A3:.25 D4:.5 E4:.5 F4:1.5 E4:.5 / D4:.75 A3:.25 D4:.5 F4:.5 A4:1.9', 104);
  v(8, 'D6:1 C#6:.5 D6:.5 A5:1.7 r:.3 / Bb5:.5 A5:.5 G5:.5 F5:.5 E5:1.7', 58);
  v(16, 'Bb3:.75 F4:.25 Bb4:.5 C5:.5 D5:1.5 C5:.5 / Bb4:.75 G4:.25 C#5:.5 E5:.5 G5:1.9', 109);
  v(24, 'F6:1 E6:.5 F6:.5 C#6:1.7 r:.3 / D6:.5 C6:.5 Bb5:.5 A5:.5 G#5:1.6', 62);
  // now they interrupt
  v(32, 'A3:.5 E4:.5 A4:.9', 112); v(34, 'A6:.5 G6:.5 F6:.9', 64); v(36, 'Bb3:.5 F4:.5 Bb4:.9', 114); v(38, 'Bb6:.5 A6:.5 G6:.7', 70);
  // and both run at once: a low line and a high line on one bow
  const wave = (t, vel, groups) => groups.forEach((g, i) => v(t + i * 2, g.split(' ').map(k => k + ':.25').join(' '), vel + i * 2, { late: .008 }));
  wave(40, 66, ['D4 A4 F5 A4 D4 A4 F5 A4', 'D4 A4 E5 A4 D4 A4 F5 A4', 'D4 Bb4 G5 Bb4 D4 Bb4 G5 Bb4', 'D4 Bb4 F5 Bb4 D4 Bb4 G5 Bb4']);
  wave(48, 74, ['C#4 A4 G5 A4 C#4 A4 G5 A4', 'C#4 A4 F5 A4 C#4 A4 E5 A4', 'C4 A4 F5 A4 C4 A4 F5 A4', 'C4 A4 A5 A4 C4 A4 F5 A4']);
  wave(56, 82, ['Bb3 F4 D5 F4 Bb3 F4 F5 F4', 'Bb3 F4 Bb5 F4 Bb3 F4 F5 F4', 'G3 Eb4 Bb4 Eb4 G4 Bb4 Eb5 G5', 'Bb5 G5 Eb5 G5 Bb5 Eb6 G6 Eb6']);
  wave(64, 94, ['A3 E4 G4 C#5 E5 G5 A5 G5', 'E5 G5 A5 C#6 E6 C#6 A5 G5', 'A5 Bb5 C#6 D6 E6 D6 C#6 Bb5', 'A5 C#6 E6 F6 G6 E6 F6 G#6']);
  v(72, 'A6:2.5 G6:.5 F6:.5 E6:.5 D6:1 / Bb6:1.5 A6:.5 G6:.5 F6:.5 E6:1.9', 118); v(82, 'C#6:.5 A5:.5 G5:.5 E5:.5 C#5:.5 A4:.5 G4:.5 E4:.5', 100, { to: 62 });
  // the question again, not asking any more; the answer; and the question climbing until it stands where the answer stood
  v(87, 'D4:.75 A3:.25 D4:.5 E4:.5 F4:2', 62); v(91.5, 'D6:1 C#6:.5 D6:.5 A5:1.8', 48); v(95.8, 'D4:.75 A4:.25 D5:.5 F#5:.5 A5:1 D6:4.2', 60, { to: 42 });
  length = rubato(S.N, 103, [[0, 1], [6, 1], [8, .92], [15, .9], [16, 1.02], [23, 1], [24, .9], [31, .88], [32, 1.06], [40, 1], [48, 1.04], [64, 1.1], [70, 1.06], [71.8, .8], [74, .86], [82, .94], [86, .72], [92, .78], [98, .7], [103, .62]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
