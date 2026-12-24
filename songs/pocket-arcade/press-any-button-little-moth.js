// The title screen. A small moth, a dark street, and a word that blinks. C major, then E flat.
import { console_ } from './console.mjs';
export const TITLE = 'Press Any Button, Little Moth', ABOUT = 'The title screen of a game that does not exist: five notes flutter, leap for something bright, and fall one half step short.', BPM = 112, BAR = 4, BEATS = 172, WET = 1;
const A = 'E5:.5 F5:.5 E5:.5 ^C6:1.5 B5:1 | G5:1.5 A5:.5 B5:2 | C5:.5 D5:.5 C5:.5 ^A5:1.5 G5:1 | E5:1.5 F5:.5 D5:2 | E5:.5 F5:.5 E5:.5 ^C6:1.5 B5:1 | A5:.5 B5:.5 C#6:1 E6:1.5 D6:.5 | D6:.5 C6:.5 A5:1 F5:1 A5:1', HALF = ' | G5:1.5 F5:.5 D5:1 B4:1', FULL = ' | G5:1 B5:1 C6:2';
const CHORDS = 'C | Em/B | Am | F G | C/E | A7/C# | Dm7 | G7', CLOSE = 'C | Em/B | Am | F G | C/E | A7/C# | Dm7 G7 | C';
const UNDER = 'G4:3 G4:1 | E4:2 G4:2 | A4:3 E4:1 | C5:2 B4:2 | G4:3 G4:1 | G5:2 E5:2 | F5:2 D5:2';
const B = 'A5:1.5 C6:.5 A5:1 F5:1 | Ab5:1.5 C6:.5 Ab5:2 | G5:.5 A5:.5 B5:1 D6:1 B5:1 | C#6:1.5 B5:.5 A5:2 | F5:.5 G5:.5 F5:.5 ^D6:1.5 C6:1 | B5:.5 C6:.5 B5:.5 ^F6:1.5 E6:1 | E6:1 D6:1 C6:1 G5:1 | C6:1 Eb6:1 D6:1 F6:1', BC = 'F | Fm | Em7 | A7 | Dm7 | G7 | C Am7 | Ab Bb';
const WALK = [[0, .9, 0], [1.5, .4, 0, 8], [2, .9, 7, 4], [3, .4, 12, 6], [3.5, .4, 7, 8]], CALM = [[0, 1.8, 0], [2, 1.4, 7, 6], [3.5, .4, 12, 10]];
export function song() {
  const G = console_(1), { lead, arp, bass, beat, hit, blip } = G;
  // the screen lights up. The five notes by themselves, twice, and somebody blinks
  blip(0, 'power', 60, 62); lead(3, 'E5:.5 F5:.5 E5:.5 C6:1.5 B5:3', 84, { len: 99 }); arp(4, 'Cmaj7 | Am7 | F G7sus', 40, { lo: 67, span: 5 }); lead(9, 'E5:.5 F5:.5 E5:.5 C6:1.5 B5:2', 90, { len: 99 }); bass(8, 'Am7 | F G', 84, CALM); beat(8, 2, ['h...h...h...h.h.', '..............k.']); hit(15, 's', -14); hit(15.5, 's', -8);
  // the tune, then with company
  lead(16, A + HALF, 100); arp(16, CHORDS, 46); bass(16, CHORDS, 96, WALK); beat(16, 8, ['k.....k.k.......', '....s.......s...', 'h.h.h.h.h.h.h.h.']); hit(16, 'x', -10);
  lead(48, A + FULL, 102); lead(48, UNDER + ' | F5:1 D5:1 E5:2', 84, { seat: .3, echo: 0 }); arp(48, CLOSE, 40, { lo: 72 }); bass(48, CLOSE, 98, WALK); beat(48, 8, ['k.....k.k.....k.', '....s.......s...', 'h.hhh.h.h.hhh.o.']); [0, .25, .5, .75].forEach((q, i) => hit(79 + q, 'mmll'[i], i * 3 - 8));
  // a dimmer street: two leads talk, and the chords turn grey and come back
  lead(80, B, 98); lead(80, 'r:2 F5:1 A5:1 | r:2 F5:1 C5:1 | B4:2 E5:2 | E5:2 C#5:2 | A4:3 F5:1 | D5:3 G5:1 | G5:1 F5:1 E5:1 E5:1 | Eb5:1 Ab5:1 F5:1 Bb5:1', 80, { seat: .3, echo: 0 }); arp(80, BC, 44, { lo: 60, span: 5 }); bass(80, BC, 94, CALM); beat(80, 7, ['k.......k.......', '....r.......r...', 'h...h...h...h...']); beat(108, 1, ['kskskskskskskkss'], { v: -12 });
  // up a minor third, wings and all
  const up = 3; lead(112, A + FULL, 106, { up }); lead(112, UNDER + ' | F5:1 D5:1 E5:2', 90, { up, seat: .3, echo: 0 }); arp(112, CLOSE, 50, { up, lo: 72 }); bass(112, CLOSE, 100, WALK, { up }); beat(112, 8, ['k.k...k.k.k...k.', '....s.......s..s', 'h.hhh.h.h.hhh.o.']); hit(112, 'x');
  // nobody has pressed anything. The five notes blink, further and further apart
  arp(144, 'Ab6 | Bb6 | Ab6 | Bb6 | Eb6', 38, { lo: 67, span: 5 }); bass(144, 'Ab | Bb | Ab | Bb', 86, CALM); beat(144, 4, ['h...h...h...h.h.', 'k.........k.....'], { v: -8 }); lead(144, 'G5:.5 Ab5:.5 G5:.5 ^Eb6:1.5 D6:1 | r:4 | G5:.5 Ab5:.5 G5:.5 ^Eb6:1.5 D6:1 | r:4', 94); lead(148, 'Bb4:.5 C5:.5 Bb4:.5 G5:1.5 F5:1', 78, { seat: .3 }); bass(160, 'Eb/G', 80, [[0, 3, 0]]); lead(161, 'G5:.5 Ab5:.5 G5:.5 Eb6:1.5 D6:4', 82, { len: 99 }); lead(168, 'D7:.12 D7:.6', 58, { len: 99, seat: .3 });
  return G.done();
}
