import { rubato } from '../../src/score.js';
import { band } from './swing.mjs';
export const MIX = { acoustic: 4 };
export const TITLE = 'Umbrella Stand', ABOUT = 'A jazz waltz for vibraphone and trio. The same three notes fall twice, and the harmony changes the weather under them.', BPM = 152, BAR = 3, WET = 1.15;
const A = 'Eb6 | Eb^7 | B^7 | % | Gm7 | C7b9 | Fm7 | Bb7sus', B = 'Ab^7 | G7alt | Cm7 | F7 | Abm7 | Db7 | Gb^7 | Bb7alt', C = A + ' | Eb^7 | E^7#11';
// falling drops, two to a bar of three
const FIRST = `Bb5q. Eb5q. | F5h. | Bb5q. Eb5q. | F#5h. | G5q F5 D5 | E5q. Db5q. | C5h Ab4q | G4h.`, SECOND = `C5q Eb5 G5 | Ab5q. Eb5q. | D5h. | rq D5e Eb5 D5 C5 | Bb5q. Eb5q. | F5h. | Bb5q. F5q. | Gb5h.`, THIRD = `Bb5q. Eb5q. | F5h. | Bb5q. Eb5q. | F#5h. | G5q Bb5 D6 | Db6q. Bb5q. | Ab5q. G5q. | Eb5h. | F5q. D5q. | Eb5h.`;
let length = 0;
function write() {
  const S = band(34, BPM, { bar: 3, swing: .625, mix: { upright: .56, vibes: .82, grand: .92 } }), { play, walk, comp, kit, ride, loop } = S;
  S.changes(0, 'Eb^7 | % | B^7 | % | Eb^7 | % | Fm7 | Bb7alt'); for (const at of [8, 34, 60, 86]) { S.changes(at, A); S.changes(at + 8, B); S.changes(at + 16, C); } S.changes(112, 'Eb6 | Eb^7 | B^7 | % | Eb6 | Eb^7 | B^7 | % | Eb^7 | E^7#11 | Eb^7 | % | %');

  // the first drops on a pedal note, before the tune
  play('vibes', 0, `v62 Bb5q. F5q. | rh. | Bb5q. F#5q. | rq. C#5q. | Bb5q. F5q. | rq. G5q. | V76 Ab5q. Eb5q. | F#5q. D5q.`, 62, { legato: .7, lay: 8 }); walk(2, `rh Bb1q | Bb1h. | Bb1h F2q | Bb1h. | Bb1h F2q | Bb1h A1q`, 74); comp('grand', 4, `......|..o...|...o..|..o...`, 46, { aim: 62 }); kit(4, `t.gg.g|..s.gg|t.gg.g|..s.gg`);

  // the tune, vibraphone over a bass that plays one long note a bar
  play('vibes', 8, FIRST, 86, { legato: .5, lay: 14 }); play('vibes', 16, SECOND, 84, { legato: .5, lay: 14 }); play('vibes', 24, `Bb5q. Eb5q. | Bb4+F5h. | Bb5q. Eb5q. | A#4+F#5h. | G5q Bb5 D6 | Db6q. Bb5q. | Ab5q. G5q. | Ab4+Eb5h. | F5q. D5q. | G#4+Eb5h.`, 90, { legato: .5, lay: 14 });
  walk(8, `Eb2h Bb2q | Eb2h. | B1h F#2q | B1h C#2q | G2h D2q | C2h G2q | F2h C2q | Bb1h F2q | Ab2h Eb2q | G2h Db2q | C2h G2q | F2h C2q | Ab2h Eb2q | Db2h Ab2q | Gb2h Db2q | Bb1h D2q | Eb2h Bb2q | Eb2h C2q | B1h F#2q | B2h Ab2q | G2h D2q | C2h E2q | F2h Ab2q | Bb2h F2q | Eb2h Bb2q | E2h B2q`, 80);
  comp('grand', 8, `o.....|...o..|o.....|..o..o|......|o.....|...o..|o..x..|o.....|...x..|o..o..|o.....|o.....|..o...|o.....|..o..o|......|..o...|o.....|...o..|o.....|..x...|o.....|o..o..|o.....|..o...`, 50, { aim: 57 });
  loop(8, 16, [`g.s.gg`, `g.s.g.`, `g.sgg.`, `..s.gg`]); loop(8, 16, [`..t...`]); loop(8, 16, [`k.....`, `......`]); loop(24, 9, [`g.s.gg`, `g.s..g`], -2); ride(24, 10, -5); kit(33, `s.gs.S`);

  // vibraphone solo: the drops become lines, then chords
  play('vibes', 34, `v80 rq Bb5e G5 Eb5 F5 | D5q. Bb4e> -q | rq Bb5e F#5 D#5 C#5 | A#4q. F#4e> -q | re G4e Bb4 D5 F5 A5> | G5 E5 Db5 Bb4o C5 Db5 | C5 Eb5 G5 F5 Eb5 C5 | Ab4q' F4e Ab4 Bb4 C5
    | Eb5q. G5q. | F5e> Eb5 Db5 B4 Bb4 Ab4o | G4q Eb5t D5 C5 D5q | re A4e C5 Eb5 G5> F#5 | V94 Eb5 F5 Gb5 Ab5 Bb5 B5> | Ab5q. F5q Eb5e | Db5 F5 Ab5 Bb5 C6> Bb5 | Ab5 F#5 E5 D5 C#5 B4o
    | v94 Bb4+G5q.> C5+F5q. | D5+Bb5q.> Bb4+G5q. | A#4+F#5q.> C#5+G#5q. | D#5+A#5q.> F#5+C#6q. | D6q^ Bb5e G5 F5 D5 | E5t G5 Bb5 Db6q> Bb5e G5 | V80 Ab5 G5 F5 C5 Eb5 C5 | Bb4q. C5e Eb5 F5 | G5q. F5e Eb5q' | B4e D#5 F#5 A#5q.`, 80, { legato: .16, lay: 18 });
  walk(34, `Eb2q G2 Bb2 | D3 C3 Bb2 | B2 F#2 D#2 | C#2 D#2 F#2 | G2 A2 Bb2 | C3 Bb2 G2 | F2 Ab2 C3 | Bb2 C3 Bb2 | Ab2 C3 Eb3 | G2 B2 Db3 | C3 G2 Eb2 | F2 G2 A2 | Ab2 B2 Eb3 | Db3 B2 Ab2 | Gb2 Bb2 Db3 | Bb2 Ab2 E2
    | Eb2 F2 G2 | Bb2 G2e Eb2eo Eb2q | B1 D#2 F#2 | B2 A#2 G#2 | G2 F2 D2 | C2 E2 G2 | F2 G2 Ab2 | Bb2 F2 D2 | Eb2 Bb2 G2 | E2 B2 F#2`, 84);
  comp('grand', 34, `x.....|......|x..x..|......|x.....|...x..|......|...x.x|..o...|......|x.....|..x...|......|..x..x|......|..x...|x..x..|x..x..|x..x..|x..x..|x.....|...x..|......|..o...|...x..|x.....`, 52, { n: 3, aim: 57 });
  ride(34, 26, 3); kit(34, `...gg.|......|..g..g|....s.|......|...g..|..s...|....gs|......|..g...|....s.|.g....|...s..|g....g|..s...|...sgs|S..S..|.g....|S..S..|.gS..g|K.....|....s.|..g...|g.s...|....s.|..s.sS`, 0);

  // the piano takes it lower and turns it inwards
  play('grand', 60, `v62 rq G4e Bb4 D5 F5 | -q Eb5e D5 Bb4 G4o | A#4q. C#5e D#5 F#5 | G#5q F#5e D#5 C#5 A#4o | D5h F5e A5 | G5 F5 E5 Db5 Bb4 G4o | Ab4 C5 Eb5 G5 Bb5> Ab5 | G5 F5 C5 Eb5q re
    | V76 re C5e Eb5 G5 Bb5 C6 | B5> Bb5 Ab5 F5 Eb5 Db5 | D5q. Eb5e G5q | A5t G5 F5 Eb5e C5 A4 G4o | B4+Eb5+Gb5q. B4+Eb5+Ab5q. | B4+F5+Bb5q. B4+Eb5+Ab5q. | Bb4+F5+Ab5q. Bb4+Db5+F5q. | Ab4+D5+Gb5q. rq re
    | v84 G5t Bb5 D6 F6q> Eb6e D6 | Bb5 G5 F5 D5 Eb5 F5 | F#5t A#5 C#6 D#6q> C#6e A#5 | G#5 F#5 D#5 C#5 D#5 F#5 | V60 G5q. F5e D5 Bb4 | Db5 E5 G5 Bb5> Ab5 G5 | F5q. Eb5e C5 Ab4 | Bb4 C5 Eb5 F5q. | D5q. Bb4q. | B4+D#5h.`, 70, { lay: 16, legato: .05 });
  comp('grand', 60, `o.....|......|o.....|......|x.....|......|...o..|......|o.....|......|x..o..|......|o.....|......|o.....|......|o.....|...x..|o.....|......|x..o..|......|o.....|...o..|o.....|o.....`, 46, { n: 3, lo: 46, hi: 64, aim: 54 });
  walk(60, `Eb2q Bb2 D3 | C3 Bb2 G2 | F#2 B2 D#3 | C#3 B2 G#2 | G2 Bb2 D3 | C3 Bb2 G2 | F2 C3 Ab2 | Bb2 F2 G2 | Ab2 Eb2 C2 | G2 F2 Db2 | C2 Eb2 G2 | F2 C2 A1 | Ab1 B1 Eb2 | Db2 F2 Ab2 | Gb2 Db2 Bb1 | Bb1 C2 D2 | Eb2 G2 Bb2 | Eb3 D3 Bb2 | B2 A#2 F#2 | D#2 F#2 G#2 | G2 D3 Bb2 | C3 G2 E2 | F2 G2 Ab2 | Bb2h. | Eb2h. | E2h B1q`, 82);
  ride(60, 24, -2); kit(60, `......|....g.|......|..g..g|......|....s.|......|...g.g|......|..s...|......|....g.|s..s..|g..s..|s..s..|s...gs|......|..s...|......|..s..g|......|....g.|......|..g...`);

  // a chorus for the bass, two thirds of it
  play('upright', 86, `rq Bb2e D3 G3q | F3q. Eb3e D3 Bb2 | rq B2e D#3 A#3q | G#3q. F#3e D#3q | D3e F3 G3 Bb3> A3 F3 | E3q. Db3e Bb2q | Ab2e C3 Eb3 G3 F3 Eb3 | C3q Bb2 rq | G3t Ab3 G3 Eb3q C3 | B2q. Eb3e Db3 B2 | G3q. Bb3q.> | A3e G3 Eb3 C3 A2q | Eb3q. B3q.> | Bb3q. Ab3e F3q | Bb2e Db3 F3 Ab3> Gb3 F3 | D3q. Db3e B2 Ab2`, 116, { lay: 10, legato: .03 });
  comp('grand', 86, `x.....|......|x.....|......|...x..|......|x.....|...x.x|x.....|......|...x..|......|x.....|......|x.....|..x...`, 42, { n: 3, aim: 62 }); loop(86, 16, [`..t...`]); kit(86, `......|.....g|......|...g.g|......|......|....g.|..g..g|......|.....g|......|..g...|......|...g.g|......|g.gg.s`);

  // and the last third of the tune again, all together, until the rain thins out
  play('vibes', 102, `D5+Bb5q. Eb5q. | Bb4+F5h. | D#5+A#5q. D#5q. | A#4+F#5q. G#5q. | G5q Bb5 D6 | Db6q.> Bb5q. | Ab5q. G5q. | Ab4+Eb5h. | F5q. D5q. | G#4+D#5h. | v84 Bb5q. Eb5q. | F5h. | Bb5q. Eb5q. | F#5h. | V64 Bb5q. Eb5q. | F5h. | Bb5q. Eb5q. | rq. F#5q. | rq. Bb5q. | V46 rq. Bb5q. | rh. | rh F6q | -h.`, 92, { legato: .6, lay: 12 });
  walk(102, `Eb2h Bb2q | Eb2h G2q | B2h F#2q | B1h Ab2q | G2h D2q | C2h E2q | F2h Ab2q | Bb2h F2q | Eb2h Bb2q | E2h B2q | v78 Eb2h Bb2q | Eb2h. | B1h F#2q | B1h. | v70 Eb2h Bb2q | Eb2h. | B1h. | B1h. | Eb2h. | E2h. | Eb2h. | R2`, 84);
  comp('grand', 102, `o.....|..o..o|o.....|...o..|o.....|..x..o|......|o..o..|o.....|o.....|..o...|......|..o...|...o..|..o...|......|..o...|......|o.....|o.....|o.....`, 52, { aim: 58, hi: 67 }); ride(102, 14, 1); kit(102, `C.....|..s..g|......|...s..|..g...|....s.|......|..s..s|......|g.gs.s|c.....|....g.|......|..g..g|t.gg..|..g..g|..t...|....g.|..t...|......|......`, -2);
  S.kit(122, `c.....`, -12); length = rubato(S.N, 125 * 3, [[0, 1], [342, 1], [354, .9], [366, .66], [380, .6]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
