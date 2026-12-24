// Viola and cello. The viola says C minor, the cello says C major. Once, by accident, both are right (E flat major). At the end they leave the third out.
import { sheet, rubato } from '../../src/score.js';
export const TITLE = 'The Cello Disagrees Politely', BPM = 88, BAR = 3, WET = 1.6;
export const ABOUT = 'A viola says minor and a cello says major until they agree to leave out the note in question: two bows, two wooden bodies, and nothing in them but formulas.';
let length = 0;
function write() {
  const S = sheet(552), va = (t, text, vel, o) => S.solo('viola', t, text, vel, o), vc = (t, text, vel, o) => S.solo('cello', t, text, vel, o);
  va(0, 'C4:1.5 D4:.5 Eb4:1 G4:2 F4:.5 Eb4:.5 / F4:1.5 Eb4:.5 D4:1 G3:2.8 / Ab3:1.5 Bb3:.5 C4:1 F4:2 Eb4:1 / D4:1 C4:1 B3:1 C4:2.7', 86);
  vc(24, 'C3:1.5 D3:.5 E3:1 G3:2 A3:.5 G3:.5 / F3:1.5 G3:.5 A3:1 D4:2.8 / C4:1.5 B3:.5 A3:1 E4:2 D4:1 / G3:1 A3:1 B3:1 C4:2.8', 88);
  va(33, 'r:1 F4:.5 Eb4:.5 D4:.5 B3:.4', 60); va(45, 'r:.5 Eb4:.5 C4:.5 G3:.5 Eb4:.9', 72);
  // the dispute
  vc(48, 'C3:.5 E3:.5 G3:.5 C4:.5 E4:.9', 92); va(51, 'C4:.5 Eb4:.5 G4:.5 C5:.5 Eb5:.9', 94); vc(54, 'F2:.5 A2:.5 C3:.5 F3:.5 A3:.9', 98); va(57, 'F4:.5 Ab4:.5 C5:.5 F5:.5 Ab5:.9', 100);
  vc(60, 'Bb2:.5 D3:.5 F3:.5 Ab3:.5 D4:1 / Eb3:.5 G3:.5 Bb3:.5 Eb4:.5 G4:1 / Ab2:.5 C3:.5 Eb3:.5 Ab3:.5 C4:1 / G2:2.8', 104); va(60, 'r:1 F5:.5 D5:.5 Bb4:.5 Ab4:.5 / G4:.5 Bb4:.5 Eb5:.5 G5:.5 Bb5:1 / C6:1.5 Bb5:.5 Ab5:1 G5:1 F5:.5 D5:.5 B4:.9', 106);
  // the viola's tune over the cello's bass
  va(72, 'C5:1.5 D5:.5 Eb5:1 G5:2 F5:.5 Eb5:.5 / F5:1.5 Eb5:.5 D5:1 G4:2 B4:1 / C5:1.5 Bb4:.5 Ab4:1 F5:2 Eb5:1 / D5:1 C5:1 B4:1 C5:2.8', 108, { to: 84 });
  vc(72, 'C2:1 G2:1 C3:1 Bb2:1 Eb3:1 G3:1 / Ab2:1 C3:1 F3:1 G2:1 D3:1 F3:1 / Eb3:1.5 D3:.5 C3:1 F2:1 Ab2:1 C3:1 / G2:1.5 F2:.5 G2:1 Ab2:2.8', 100, { to: 80 });
  // one word each
  va(97, 'C5:1 G4:1 Eb4:1.4', 62); vc(100.5, 'C4:1 G3:1 E3:1.4', 60); va(104, 'Eb4:1.5 D4:2.2', 54); vc(106, 'E3:1.5 D3:2', 52);
  va(109.8, 'G3:1 C4:1 G4:5', 58, { to: 46 }); vc(109.8, 'G2:1 G2:1 C2:5', 62, { to: 52 });
  length = rubato(S.N, 117, [[0, .9], [3, 1], [21, .98], [24, .92], [27, 1], [46, .96], [48, 1.08], [68, 1.1], [71, .86], [74, .98], [90, .96], [95, .8], [97, .82], [108, .76], [117, .68]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
