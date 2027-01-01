// The frozen level, in three. The five notes are upside down here, as in a reflection: C B C E F.
import { console_ } from './console.mjs';
export const TITLE = 'The Reservoir Talks in Its Sleep', ABOUT = 'Level two, on and under the ice: the album\'s five notes upside down like a reflection, a voice from the deep, and one round hole to breathe through.', BPM = 92, BAR = 3, BEATS = 138, WET = 1.6;
const A = 'C6:.5 B5:.5 C6:1 E5:1 | F5:3 | B5:.5 A5:.5 B5:1 D5:1 | E5:3 | ', ONE = 'A5:.5 G5:.5 A5:1 C5:1 | D5:1 F5:1 A5:1 | D6:1.5 C6:.5 A5:1 | G5:3', TWO = 'A5:.5 G#5:.5 A5:1 ^F6:1 | F6:1 Eb6:1 C6:1 | Bb5:1.5 Ab5:.5 F5:1 | E5:3';
const CA = 'Fmaj7 | Fmaj7 | Em7 | Em7 | Dm9 | Dm7 | Bbmaj7 | C9', CB = 'Fmaj7 | Fmaj7 | Em7 | Em7 | Dm9 | Dbmaj7 | Gbmaj7 | C7', DEEP = [[0, 2.6, 0], [2, .8, 7, 14]], ICE = { rate: 4, lo: 74, span: 6, shape: [0, 2, 4, 1, 3, 5, 2, 4, 3, 5, 1, 3], gate: 1.8, accent: 8, len: 3 };
export function song() {
  const G = console_(3, { bar: 3 }), { lead, arp, bass, beat, hit, blip } = G, tick = (t, bars, v = -4, rows = ['r...........', '....h...h...', '..........h.']) => beat(t, bars, rows, { v });
  // light through ice
  arp(0, 'Fmaj7 | Fmaj7 | Em7 | Em7', 46, ICE); lead(3, 'r:1 C7:.5 r:1.5 | r:3 | r:1.5 B6:.5 r:1', 56, { seat: -.4 }); tick(6, 2, -18);
  lead(12, A + ONE, 96); arp(12, CA, 44, ICE); bass(12, CA, 98, DEEP); tick(12, 8);
  // again, and now something in the water repeats the end of every sentence, a little lower
  lead(36, A + TWO, 98); lead(36, 'r:3 | C5:.5 B4:.5 C5:1 E4:1 | G4:3 | B4:.5 A4:.5 B4:1 D4:1 | E4:2 C5:1 | Ab4:3 | Db5:2 Bb4:1 | G4:1 Bb4:1 C5:1', 82, { seat: .35, echo: 0 }); arp(36, CB, 44, ICE); bass(36, CB, 100, DEEP); tick(36, 8, 0, ['k.......r...', '....h...h...', '..h.......h.']);
  // the deep voice: the right way up, very low, with small lights far above it
  const LOW = 'A2:.5 Bb2:.5 A2:1 F3:1 | E3:3 | G2:.5 A2:.5 G2:1 E3:1 | D3:3 | F2:.5 G2:.5 F2:1 D3:1 | C3:1.5 Bb2:.5 A2:1 | Bb2:1 D3:1 F3:1 | E3:3', CL = 'Dm | Am | C | G | Bb | F | Gm7 | A7';
  lead(60, LOW, 104, { ch: 'synbass', seat: 0, echo: 1.5, wet: .5 }); lead(60, LOW, 62, { up: 12, seat: .2, echo: 0 }); arp(60, CL, 38, { ...ICE, lo: 69, rate: 2, gate: 2.4 }); lead(60, 'r:3 | r:1.5 C7:.5 A6:.5 E6:.5 | r:3 | r:1.5 B6:.5 G6:.5 D6:.5 | r:3 | r:1.5 A6:.5 F6:.5 C6:.5 | r:3 | r:.5 C#6:.5 E6:.5 G6:.5 Bb6:.5 C#7:.5', 66, { seat: -.4 }); beat(60, 8, ['k...........', '........r...'], { v: -8 });
  // the hole in the ice: hold still, look up, breathe
  hit(84, 'x', -34); lead(84, 'D7:1 r:2 | r:1.5 D7:.5 r:1 | r:2 Bb6:1', 58, { echo: 1.5, seat: -.4 }); arp(90, 'Eb7sus', 34, { ...ICE, up: 0 }); bass(90, 'Eb7sus', 70, [[0, 2.8, 0]]);
  // back on top, a minor third higher, in the sun
  const up = 3; lead(93, A + ONE, 102, { up }); lead(93, 'E5:3 | C5:.5 B4:.5 C5:1 E4:1 | G4:3 | B4:.5 A4:.5 B4:1 D4:1 | F4:2 E4:1 | A4:2 C5:1 | F5:1.5 E5:.5 D5:1 | E5:2 C5:1', 84, { up, seat: .35, echo: 0 }); arp(93, CA, 50, { ...ICE, up }); bass(93, CA, 102, [[0, 1.8, 0], [1.5, .4, 12, 14], [2, .9, 7, 8]], { up }); tick(93, 8, 2, ['k.....k.....', '....r...r...', 'h.h.h.h.h.h.']); hit(93, 'x', -14);
  // the reflection says it once more, slower, and closes over
  lead(117, 'C6:1 B5:1 C6:1 | E5:3 | F5:3', 86, { up }); arp(117, 'Fmaj7 | Bbmaj7 | Fmaj7 | Fmaj7', 38, { ...ICE, up }); bass(117, 'F/C | Bb | F | F', 84, [[0, 2.8, 0]], { up }); arp(129, 'Fmaj7', 30, { ...ICE, up, rate: 2 }); lead(132, 'E7:.5 C7:2', 50, { up, len: 99, echo: 1.5, seat: -.3 }); hit(132, 'r', -16);
  return G.done();
}
