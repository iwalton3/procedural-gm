// The first level: along the roofs with something behind you. E minor, then F sharp minor after the gap.
import { console_ } from './console.mjs';
export const TITLE = 'Gutter Run', ABOUT = 'Level one: a sprint along the rain gutters, a climb that gets steeper with every bar, one bar of empty air, and a landing a whole step higher.', BPM = 172, BAR = 4, BEATS = 254, WET = .9;
const A = 'r:.5 B4:.5 C5:.5 B4:.5 ^G5:1 F#5:.5 E5:.5 | F#5:.5 G5:.5 B5:1.5 A5:.5 G5:1 | r:.5 G4:.5 A4:.5 G4:.5 ^E5:1 D5:.5 C5:.5 | D5:.5 E5:.5 F#5:1 A5:1 F#5:.5 D5:.5 | r:.5 B4:.5 C5:.5 B4:.5 ^G5:1 F#5:.5 G5:.5 | B5:1.5 A5:.5 G5:1 D5:1 | ', TURN = 'C6:1 B5:.5 A5:.5 G5:.5 F#5:.5 E5:1 | D#5:1 F#5:.5 A5:.5 B5:2', HOME = 'C6:1 B5:.5 A5:.5 G5:1 F#5:1 | E5:1.5 B4:.5 E5:2';
const CA = 'Em | Em | C | D | Em | G | Am | B7', CH = 'Em | Em | C | D | Em | G | Am B7 | Em';
const PAIR = 'r:2 E5:1 D5:.5 B4:.5 | D5:1 E5:1.5 F#5:.5 E5:1 | r:2 C5:1 B4:.5 G4:.5 | A4:1 D5:1 F#5:1 D5:1 | r:2 E5:1 D5:.5 E5:.5 | G5:1.5 F#5:.5 D5:1 B4:1 | ';
const B = 'D5:1 G5:1 ^B5:1.5 A5:.5 | A5:1.5 F#5:.5 D5:2 | E5:1 G5:1 ^C6:1.5 B5:.5 | G5:1.5 E5:.5 C5:2 | C5:.5 D5:.5 E5:1 A5:1.5 G5:.5 | F#5:.5 G5:.5 F#5:.5 ^D6:1.5 C6:1 | B5:1.5 G5:.5 E5:1 G5:1 | F#5:1 B5:1 A5:1 D#5:1', CB = 'G | D/F# | C/E | C | Am | D7 | Em | B7sus B7', LOW = 'B4:4 | A4:2 F#4:2 | G4:4 | E4:2 G4:2 | C5:2 E5:2 | A4:2 F#5:2 | G5:2 E5:1 B4:1 | E5:2 F#5:1 B4:1';
const RUN = [[0, .4, 0], [.5, .2, 0, 10], [.75, .2, 0, 6], [1, .4, 12, 4], [1.5, .4, 0, 8], [2, .4, 0], [2.5, .2, 0, 10], [2.75, .2, 0, 6], [3, .4, 12, 4], [3.5, .4, 7, 8]], LEAP = [[0, .9, 0], [1, .4, 7, 8], [1.5, .4, 12, 4], [2, .9, 0], [3, .4, 12, 6], [3.5, .4, 7, 8]];
const FEET = ['k.....k.k..k....', '....s.......s...', 'h.h.H.h.h.h.H.hh'], WIDE = ['k.....k.k.......', '....s.......s..k', 'o.h.o.h.o.h.o.h.'];
export function song() {
  const G = console_(2), { lead, arp, bass, beat, hit, blip } = G, fill = t => [0, .25, .5, .75, 1, 1.25, 1.5, 1.75].forEach((q, i) => hit(t + q, 'ssttmmll'[i], i * 2 - 10));
  // feet first
  beat(0, 4, ['k.....k.k..k....', '............s...']); beat(8, 2, ['h.h.H.h.h.h.H.hh']); bass(0, 'Em | Em | Em | Em', 92, RUN); arp(8, 'Em | Em', 40, { rate: 6 }); lead(12, 'r:2 E5:.25 F#5:.25 G5:.25 A5:.25 B5:.5 D6:.5', 88); fill(14);
  lead(16, A + TURN, 100); arp(16, CA, 42, { rate: 6 }); bass(16, CA, 98, RUN); beat(16, 8, FEET); hit(16, 'x', -8);
  lead(48, A + HOME, 102); lead(48, PAIR + 'E5:1 D5:.5 C5:.5 B4:1 D#5:1 | B4:1.5 G4:.5 B4:2', 84, { seat: .3, echo: 0 }); arp(48, CH, 40, { rate: 6, lo: 71 }); bass(48, CH, 98, RUN); beat(48, 8, FEET); fill(78);
  // the street opens up on the left and there is a view
  lead(80, B, 102); lead(80, LOW, 80, { seat: .3, echo: 0 }); arp(80, CB, 46, { rate: 6, lo: 67, span: 5, shape: [0, 2, 1, 3, 2, 4] }); bass(80, CB, 98, LEAP); beat(80, 8, WIDE); hit(80, 'x', -6);
  // the drainpipe: the five notes again and again, each time a minor third higher, over a bass that climbs with them
  lead(112, 'E5:.5 F5:.5 E5:.5 ^C6:1.5 B5:1 | G5:.5 Ab5:.5 G5:.5 ^Eb6:1.5 D6:1 | Bb5:.5 B5:.5 Bb5:.5 ^F#6:1.5 F6:1 | C#6:.5 D6:.5 C#6:.5 ^A6:1.5 G#6:1 | G#6:1.5 F#6:.5 F6:1 C#6:1 | B5:.5 G#5:.5 F5:.5 G#5:.5 B5:.5 C#6:.5 D6:.5 F6:.5', 98); const CLIMB = 'Am/E | Cm/G | Ebm/Bb | F#m/C# | C#7 | C#7b9/C#';
  arp(112, CLIMB, 44, { rate: 6, lo: 64, span: 4 }); bass(112, CLIMB, 96, [[0, .4, 0], [1.5, .4, 0, 4], [2, .4, 0, 8], [3, .4, 0], [3.5, .4, 0, 6]]); beat(112, 4, ['k.......s.......', 'h...h...h...h...']); beat(128, 2, ['k.k.k.k.k.k.k.k.', 's...s...s.s.s.ss', 'h.h.h.h.h.h.h.h.'], { v: -4 });
  // one bar of air
  hit(136, 'k', 6); blip(136, 'jump', 78, 74); 
  // and the roof on the other side is a whole step higher
  const up = 2; hit(140, 'x', 4); lead(140, A + TURN, 106, { up }); lead(140, PAIR + 'E5:1 D5:.5 C5:.5 E5:1 C5:1 | B4:1 D#5:1 F#5:2', 88, { up, seat: .3, echo: 0 }); arp(140, CA, 44, { up, rate: 6, lo: 71 }); bass(140, CA, 102, RUN, { up }); beat(140, 8, FEET, { v: 4 }); fill(170);
  hit(172, 'x', 2); lead(172, B, 106, { up }); lead(172, LOW, 84, { up, seat: .3, echo: 0 }); arp(172, CB, 48, { up, rate: 6, lo: 67, span: 5, shape: [0, 2, 1, 3, 2, 4] }); bass(172, CB, 102, LEAP, { up }); beat(172, 8, WIDE, { v: 4 }); fill(202);
  // the last straight: the tune in the low lead, and the high one flying over it
  hit(204, 'x', 4); lead(204, A + HOME, 98, { up: up - 12, seat: .25 }); lead(204, 'B5:3 G5:1 | F#5:2 G5:2 | E6:3 D6:1 | D6:2 F#6:2 | B5:2 ^G6:1.5 F#6:.5 | D6:2 B5:2 | C6:1 E6:1 D#6:1 F#6:1 | E6:1.5 B5:.5 E6:2', 102, { up }); arp(204, CH, 44, { up, rate: 6 }); bass(204, CH, 104, RUN, { up }); beat(204, 8, ['k.k...k.k..k..k.', '....s..s....s...', 'h.hhH.h.h.hhH.hh'], { v: 4 });
  // the edge. The five notes, a stop, the five notes, and off
  hit(236, 'x', 4); bass(236, 'C | D | Em', 100, [[0, .4, 0], [.5, .4, 0], [1.5, .9, 0]], { up }); arp(236, 'C | D | Em9', 46, { up, rate: 6, span: 5 }); beat(236, 2, ['k.k...k.........', '......s.........']); lead(236, 'B5:.5 C6:.5 B5:.5 ^G6:2.5 | B5:.5 C6:.5 B5:.5 ^F#6:2.5 | B4:.25 E5:.25 G5:.25 B5:.25 E6:.25 G6:.25 B6:.5 E6:2', 104, { up }); hit(244, 'k', 8); hit(244, 'x', 0); blip(246.5, 'jump', 86, 62);
  return G.done();
}
