import { rubato } from '../../src/score.js';
import { band } from './swing.mjs';
export const MIX = { acoustic: 4 };
export const TITLE = 'Chairs on Tables', ABOUT = 'A closing-time ballad for clarinet and trio. Every phrase lifts a sixth and sets it down again, while the bass sinks a half step a bar underneath.', BPM = 63, BAR = 4, WET = 1.3, UP = -4;
// written in F, played in D flat, where the clarinet is warmest
const SINK = 'Bb^7#11 | Am7 | Ab^7 | Gm7 | Gb^7#11 | F^7', A1 = SINK + ' | Em7b5 | A7alt', A2 = SINK + ' | Ebm7 | Ab7', A3 = SINK + ' | Dm7 G7 | Cm7 F7b9', B = 'Db^7 | Bbm7 | Ebm7r Ab7 | Db^7 | Dm7r G7 | C^7 A7alt | Dm7 G7#11 | Cm7 F7b9', END = SINK + ' | Em7b5 A7alt | Dm7 G7 | Gm7r Gb^7#11 | F^7 | % | % | %';
let length = 0;
function write() {
  const S = band(63, BPM, { swing: .56, up: UP, mix: { upright: .56 } }), { play, walk, comp, kit, loop } = S, C = { lo: 54, hi: 75, aim: 62, roll: 16, lay: 8 }, LOW = { ...C, n: 3, lo: 51, hi: 68, aim: 57 };
  S.changes(0, 'Em7b5 | A7alt | Dm7 G7 | Cm7 F7b9'); S.changes(4, A1); S.changes(12, A2); S.changes(20, B); S.changes(28, A3); S.changes(36, A2); S.changes(44, B); S.changes(52, END);

  // piano alone, looking for the tune
  play('grand', 0, `v58 rq D4q Bb4q. G4e | F4q. Eb4e C#4h | rq A4q F5q. D5e | D5q. Bb4e A4q Gb4`, 58, { lay: 0, legato: .25 }); play('grand', 0, `E2+Bb2h. G3q | A2+G3h. Bb2q | D3+F3+C4h G2+F3+B3 | C3+Eb3+Bb3h F2+Eb3`, 46, { lay: 0, legato: .2, shape: .3 });

  // the tune, low
  play('clarinet', 4, `v68 rq E4q C5q.> A4e | B4h. G4q | rq Eb4q C5q.> G4e | A4h. F4q | rq Db4q Bb4q.> F4e | G4h. E4q | rq D4q Bb4q.> G4e | F4q. Eb4e C#4h`, 68, { lay: 38 });
  play('clarinet', 12, `v72 rq E4q C5q.> A4e | B4q. C5e B4q G4 | rq Eb4q C5e D5 C5 G4 | A4h. F4q | rq Db4q Bb4q.> F4e | C5h. A4q | rq Gb4q Eb5q.> Bb4e | C5h rh`, 74, { lay: 38 });
  walk(4, `Bb2h F2h | A2h E2T E2to E2q | Ab2h Eb2h | G2h D2q G2 | Gb2h Db2h | F2h C3h | E2h Bb2h | A2h Eb2q A1 | Bb2h F2q Bb2 | A2h E2h | Ab2h Eb2q Ab2 | G2h D2T D2to D2q | Gb2h Db3h | F2h A2q F2 | Eb2h Bb2h | Ab2h C3q Eb3`, 74);
  comp('grand', 4, `o.......|o.......|o.......|o.......|o.......|o.......|o.......|o.......|o.......|..o.....|o.......|..o.....|o.......|..o.....|o.......|o.......`, 50, LOW);
  play('grand', 19, `rh Eb5t Gb5 Bb5 C6q`, 52, { legato: .3 });
  loop(4, 16, [`g.gg.gg.gg.g`, `g.gg.gg..g.g`, `g.gg.gg.gg..`, `g..g.gg.gg.g`], 8); loop(4, 16, [`...t.....t..`], 4); loop(4, 16, [`k...........`]);

  // the middle turns the sixth upside down and climbs; the last eight go down below the stairs
  play('clarinet', 20, `v76 F5h> -q Ab4e Bb4 | C5q Db5e F5 Ab5h / | Gb5h> Bb4q. C5e | Eb5h. rq | V92 F5h> A4q. B4e | E5q G5 Bb5q.> A5e / | V76 A5q. F5e E5q C#5 | D5q. Bb4e A4q Gb4 / | v66 rq E4q C5q.> A4e | B4h. G4q | rq Eb4q C5q.> G4e | A4h F4q D4 | rq Db4q F4q. C4e | A3w | R2`, 74, { lay: 38 });
  walk(20, `Db2h Ab2h | Bb2h F2h | Eb2h Ab2h | Db2h Ab2q Eb3 | D3h G2h | C3h A2h | D3h G2h | C3h F2q A2 | Bb2h F2h | A2h E2h | Ab2h Eb2h | G2h D2h | Gb2h Db2h | F2h C3h | D3h G2q B2 | C3h F2q A2`, 78);
  comp('grand', 20, `o...o...|..o...o.|o...o...|..o.....|o...o.o.|o...o...|..o.o...|o...o...`, 50, C); comp('grand', 28, `o.......|o.......|o.......|o.......|........|........|o...o...|o...o...`, 46, LOW);
  play('grand', 23, `rh re F5e Ab5 C6`, 54, { legato: .3 }); play('grand', 32, `F4+Bb4+C5w | rq E4+A4+C5q G5q. E5e`, 48, { legato: .2 });   // chords above a clarinet that has gone below them
  play('grand', 34, `rq F5e E5 B4q. A4e | G4e Bb4 D5 Eb5 A5q.> Gb5e`, 56, { legato: .2 });
  loop(20, 8, [`r..R.rr..R.r`, `r..R.rr..R..`], -14); loop(20, 8, [`g..s.g...s..`, `g..s.....s.g`], 4); loop(20, 16, [`...T.....T..`], -10); loop(20, 16, [`k.....k.....`]); loop(28, 8, [`g.gg.gg.gg.g`, `g.gg.gg..g.g`], 8);

  // eight bars of piano, thinking in double time
  play('grand', 36, `v66 re A4e C5 E5 F5q.> E5e | G5s E5 C5 B4 G4q. A4e C5 E5 | Eb5q.> D5e G4s Bb4 C5 Eb5 G5q | F5e> D5 Bb4 A4 G4s Bb4 D5 F5 A5q | V82 Ab5e F5 Db5 Bb4 C5q. Db5e | E5s G5 A5 C6 D6q C6e> A5 G5 E5 | Gb5q. F5e Db5 Bb4 Ab4 Gb4 | V64 C5e Eb5 F5 Gb5 C6q> Bb5e Ab5`, 66, { lay: 26, legato: .14, even: true });
  comp('grand', 36, `o.......|o.......|o.......|o.......|o.......|o.......|o.......|o.......`, 46, { ...C, n: 3, lo: 46, hi: 66, aim: 55 });
  walk(36, `Bb2h F2q Bb2 | A2h E2T E2to C2q | Ab2h Eb2q Ab2 | G2h Bb2q D3 | Gb2q Bb2 Db3 Bb2 | F2q A2 C3 F2 | Eb2q Gb2 Bb2 Eb3 | Ab2q C3 Eb3 D3`, 80);
  loop(36, 8, [`r..R.rr..R.r`, `r..R.rr..R..`], -10); loop(36, 8, [`...g.....s.g`, `...g.g...s..`], 5); loop(36, 8, [`...T.....T..`], -6); loop(36, 8, [`k.....k.....`]);

  // the middle again, higher, then home
  play('clarinet', 44, `v82 F5h> -e Eb5e Bb4 Ab4 | C5e Db5 F5 Ab5 Bb5q. Ab5e / | Gb5h> -e F5e Eb5 C5 | Eb5h. rq | V104 F5h> -e E5e B4 D5 | G5q. B5e C6q.> Bb5e / | V78 A5q. F5e E5q C#5 | D5q. Bb4e A4q Gb4 / | v68 rq E4q C5q.> A4e | B4h. G4q | rq Eb4q C5q.> G4e | A4q. Bb4e A4q F4 | rq Db4q Bb4q.> F4e | G4h. E4q / | D5q. Bb4e C#5q F4 | E5q. C5e B4q A4 / | v58 Bb4w`, 82, { lay: 36 });
  walk(44, `Db2q Ab2 Db3 Ab2 | Bb2q F2 Bb2 F2 | Eb2q Bb2 Ab2 Eb2 | Db2q F2 Ab2 Eb3 | D3q A2 G2 D3 | C3q G2 A2 Eb3 | D3q A2 G2 Db3 | C3h F2h | Bb2h F2h | A2h E2h | Ab2h Eb2h | G2h D2h | Gb2h Db2h | F2h C3h | E3h A2h | D3h G2h | G2h Gb2h | R4`, 80);
  comp('grand', 44, `o..o..o.|o..o..o.|o...o.o.|..o...o.|o...o...|O...O...|o...o...|o...o...`, 54, C); comp('grand', 52, `o.......|..o.....|o.......|..o.....|o.......|..o.....|o...o...|o...o...|o...o...`, 48, LOW); play('grand', 47, `rh re Ab5e C6 F6`, 58, { legato: .3 }); play('grand', 60, `rh F5t Bb5 C6 F6q`, 46, { legato: .5 });
  loop(44, 8, [`R..R.rR..R.r`, `R..R.rr..R..`], -8); loop(44, 8, [`g..s.g...S..`, `g..s.....S.g`], 4); loop(44, 8, [`...T.....T..`], -4); loop(44, 8, [`k.....k.....`], 4); kit(49, `c...`, -8); loop(52, 8, [`g.gg.gg.gg.g`, `g.gg.gg..g.g`], 7); loop(52, 8, [`...t.....t..`], 4); kit(60, `g...`, 4);

  // everyone stops; the clarinet lifts the last chair by itself, and this time sets it down
  play('clarinet', 61, `v60 C4t F4 A4 C5 E5 G5 A5q> -e G5e / | E5t D5 C5 A4 G4 F4 E4h / | C5h. A4q | G4w`, 60, { lay: 0 });
  [41, 48, 57, 62, 64, 67].forEach((k, i) => S.put('grand', 63 * 4 + .06 + i * .11, 7, k, 44 + i)); walk(63, `F2w | -w`, 60); kit(63, `y...`, -20);
  length = rubato(S.N, 65 * 4, [[0, .8], [3, .95], [11, .9], [15, .72], [17, 1], [142, 1], [144, .94], [204, 1], [232, 1], [240, .86], [244, .8], [252, .72], [256, .62], [262, .62]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
