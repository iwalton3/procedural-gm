// Bassoon, clarinet, oboe and flute, entering in that order with one joke of a tune. The flute is the exception.
import { sheet, rubato } from '../../src/score.js';
export const TITLE = 'Three Reeds and an Exception', BPM = 100, BAR = 4, WET = 1.5;
export const ABOUT = 'Bassoon, clarinet, oboe and flute hand a tune up the family, one at a time and then all at once: three kinds of reed and one edge of air, each a stack of harmonics plus a little breath.';
let length = 0;
function write() {
  const S = sheet(553), bn = (t, x, v, o) => S.solo('bassoon', t, x, v, o), cl = (t, x, v, o) => S.solo('clarinet', t, x, v, o), ob = (t, x, v, o) => S.solo('oboe', t, x, v, o), fl = (t, x, v, o) => S.solo('flute', t, x, v, o);
  const two = k => `${k}:.22 r:.28 ${k}:.22 r:.28 `;                                                       // two dry notes, the whole of the joke
  bn(0, two('F3') + 'C4:1 Bb3:.5 A3:.5 G3:.5 F3:.5 / D3:.5 E3:.5 F3:.5 G3:.5 C3:.9', 92);
  cl(8, two('C4') + 'G4:1 F4:.5 E4:.5 D4:.5 C4:.5 / A3:.5 B3:.5 C4:.5 D4:.5 G3:.9', 92); bn(8, 'E3:1 C3:1 D3:.5 E3:.5 F3:.5 E3:.5 / F3:1 E3:.5 F#3:.5 G3:1 G2:.9', 78);
  cl(16, 'E4:.5 D4:.5 C4:.5 Bb3:.5 C4:1.8', 80); bn(16, 'C3:1 Bb2:1 A2:1 C3:.9', 78);
  ob(20, two('F4') + 'C5:1 Bb4:.5 A4:.5 G4:.5 F4:.5 / D4:.5 E4:.5 F4:.5 G4:.5 C4:.9', 92); cl(20, 'A3:1 F3:1 G3:.5 A3:.5 Bb3:.5 A3:.5 / Bb3:1 A3:.5 B3:.5 C4:1 C4:.9', 76); bn(20, 'F2:2 C3:2 / Bb2:1 A2:.5 G2:.5 C3:1.8', 76);
  fl(28, two('C5') + 'G5:1 F5:.5 E5:.5 D5:.5 C5:.5 / A4:.5 B4:.5 C5:.5 D5:.5 G4:.9', 96); ob(28, 'E4:1 C4:1 D4:.5 E4:.5 F4:.5 E4:.5 / F4:1 E4:.5 F#4:.5 G4:1 G4:.9', 76); cl(28, 'G3:2 B3:2 / A3:.5 G3:.5 G3:.5 A3:.5 B3:1.8', 72); bn(28, 'C3:2 G2:2 / F2:1 E2:.5 D2:.5 G2:1.8', 76);
  // the tail of the tune goes round the table
  ob(36, 'A4:.5 B4:.5 C5:.5 D5:.5 G4:1 A4:1 Bb4:2 C#5:1.8', 88); cl(36, 'C4:1.9 / D4:.5 E4:.5 F4:.5 G4:.5 C4:1 D4:1 E4:1.8', 88); bn(36, 'C3:2 A2:1.9 / G2:.5 A2:.5 Bb2:.5 C3:.5 F2:1 G2:.9', 90); fl(36, 'E5:2 F5:2 D5:1.9 / F#5:.5 G#5:.5 A5:.5 B5:.5 E5:.9', 86);
  // a slower thought in D minor, the same tune at half speed
  cl(45, 'D4:2 A4:2 G4:1 F4:1 E4:1 D4:1 / Bb3:1 C4:1 D4:1 E4:1 A3:2.8', 70); bn(45, 'D3:2 F3:2 Bb2:2 C#3:1 D3:1 / G2:2 Bb2:1 G2:1 A2:2.8', 56); ob(49, 'D5:2 C#5:1 A4:1 / D5:2 Bb4:1 A4:1 C#5:2.8', 50);
  fl(61, 'F5:2 C6:2 Bb5:1 A5:1 G5:1 F5:1', 68, { to: 88 }); ob(61, 'A4:4 D5:1 C5:1 Bb4:1 A4:.9', 52, { to: 76 }); cl(61, 'A3:2 F4:2 D4:1 F4:1 E4:1 C4:.9', 52, { to: 76 }); bn(61, 'F2:2 A2:2 Bb2:1 D3:1 C3:2', 56, { to: 80 });
  // everyone comes in too early
  fl(69, two('F5') + 'C6:1 Bb5:.5 A5:.5 G5:.5 F5:.5 / D5:.5 E5:.5 F5:.5 G5:.5 C5:.9', 100); cl(71, two('C4') + 'G4:1 F4:.5 E4:.5 D4:.5 C4:.5 / C4:.5 Bb3:.5 C4:.5 D4:.5 G3:.9', 100);
  ob(73, two('F4') + 'C5:1 Bb4:.5 A4:.5 G4:.5 F4:.5 / D4:.5 E4:.5 F4:.5 G4:.5 C4:.9', 98); bn(75, two('C3') + 'G3:1 F3:.5 E3:.5 D3:.5 C3:.5 / A2:.5 Bb2:.5 C3:.5 D3:.5 G2:2 C3:1.9', 102);
  fl(76.5, 'E5:.5 G5:1 C6:1 A5:.5 G5:.5 F5:.5 E5:.5 / D5:1 F5:1 E5:1.9', 92); cl(80, 'A3:.5 C4:.5 D4:.5 F4:.5 A4:1 G4:1.9', 86); ob(81, 'A4:.5 Bb4:.5 D5:.5 C5:.5 Bb4:1.9', 86);
  // and out
  bn(86, two('F2'), 96); cl(87, two('A3'), 88); ob(88, two('C5'), 82); fl(89, two('F5'), 80);
  fl(90, 'C6:1 Bb5:.5 A5:.5 G5:.5 F5:.9', 104); ob(90, 'C5:1 Bb4:.5 A4:.5 G4:.5 F4:.9', 100); cl(90, 'C4:1 Bb3:.5 A3:.5 G3:.5 F3:.9', 100); bn(90, 'C3:1 Bb2:.5 A2:.5 G2:.5 F2:.9', 104);
  bn(95, 'F2:.35', 104); cl(95, 'A3:.35', 96); ob(95, 'C5:.35', 92); fl(95, 'F6:.35', 92);
  length = rubato(S.N, 97, [[0, 1], [42, 1], [44.5, .84], [45, .78], [53, .8], [60, .76], [66, .82], [68.6, .88], [69, 1.06], [84, 1.06], [86, .94], [90, 1.04], [93, .98], [97, 1]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
