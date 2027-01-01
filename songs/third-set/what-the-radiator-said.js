import { rubato } from '../../src/score.js';
import { band } from './swing.mjs';
export const MIX = { acoustic: 4 };
export const TITLE = 'What the Radiator Said', ABOUT = 'A slow blues in F. The pipes knock, the trombone answers, the piano has its say and a clarinet joins in for the last chorus.', BPM = 60, BAR = 4, WET = 1;
const BLUES = 'F7 | Bb7 | F7 | Cm7 F7alt | Bb7 | Bo7 | F7 | D7alt | Gm7 | C7alt | F7 D7alt | Gm7 C7alt';
let length = 0;
function write() {
  const S = band(58, BPM, { swing: .667, mix: { upright: .6 } }), { play, walk, comp, kit, loop } = S;
  S.changes(0, 'F7 | % | % | C7alt'); for (const at of [4, 16, 28, 40]) S.changes(at, BLUES); S.changes(52, 'Gm7 | C7alt | F7 D7b9 | Gm7r | Gb7#11 | F7 | %');
  /** The pipes: one knock, then two close together. Rim and the bottom of the piano. */
  const knock = (at, beat, add = 0) => { for (const [t, v] of [[0, 78], [1.667, 56], [2, 84]]) { S.hit(at * 4 + beat + t, 37, v + add, true); S.put('grand', at * 4 + beat + t, .16, 29, v * .62 + add); S.put('grand', at * 4 + beat + t, .12, 41, v * .5 + add); } };

  knock(0, 0, 6); knock(1, 2, -8); knock(2, 2, 2); kit(1, `..t...t.|..t...t.|..t...t.`, -4); play('trombone', 2, `v58 C4T D4t F4h rq | rh rT C4t Eb4T E4t`, 60, { lay: 30 }); walk(3, `rh. rT C2t`, 74); comp('grand', 3, `....o...`, 40);

  // first chorus: it says a thing, the pipes knock, it says it again a shade bluer, and then gets to the point
  play('trombone', 4, `v78 rT C4t F4T G4t Ab4* A4q> F4T D4t | F4h rh | rT C4t F4T G4t Ab4* A4q> C5T A4t | Bb4T G4t Eb4q rh | rT C4t F4T G4t Ab4q> F4T D4t | F4h rh
    | V88 rT A4t C5T D5t C5q> A4T F4t | F#4T Eb4t C4q rT D4t Eb4T F4t | V84 F4T G4t Bb4q A4T G4t F4T D4t | Db4T E4t Ab4q G4T E4t C4q | V72 Eb4* F4h rh | rh rT C4t Eb4T E4t`, 78, { lay: 34 });
  for (const at of [5, 7, 9]) knock(at, 2, at === 9 ? -4 : -10); knock(14, 2, -12);
  walk(4, `F2h A2h | Bb2h F2T F2to D2q | F2h C3h | C3h F2h | Bb2h Ab2q F2 | B2h Ab2q F2 | F2h A2q C3 | D3h F#2q A2 | G2h Bb2q D3 | C3h E2q Bb2 | A2h F#2h | G2h C2T C2to E2q`, 78, { long: .97 });
  comp('grand', 4, `o.......|...o....|o.......|o...o...|o.......|...o....|o.....o.|..o.....|o.......|o.....o.|o...o...|..o.o...`, 46, { n: 3, aim: 58 });
  loop(4, 12, [`r..R.rr..R.r`, `r..R.rr..R..`], 0); loop(4, 12, [`...t.....t..`]); loop(4, 12, [`...g.gg..s..`, `g..s....gg.g`], 6); loop(4, 12, [`k.....k.....`]);

  // second chorus: one note worried at, then let go
  play('trombone', 16, `v80 F4T F4t^ rT F4t^ Ab4* A4T F4t^ rT D4t | F4T D4t F4T Ab4t> -q rq | rT C5t^ rT C5t^ C5T A4t C5T D5t / | C5T Bb4t G4T Eb4t A4T Ab4t Gb4T Eb4t | V92 D4T F4t Ab4T C5t> -T Bb4t Ab4T F4t / | Ab4T F4t D4T B3t D4T F4t Ab4q^
    | re C5e>  -h -T A4t | F4T D4t C4T Ab3t F#3q rq | V84 Bb3T D4t F4T A4t Bb4T> A4t F4T D4t | E4T Ab4t Bb4T Db5t C5q rq | V66 A4T F4t D4T C4t F4q rq | R`, 80, { lay: 34 });
  walk(16, `F2q A2 C3 A2 | Bb2 D3 F2 E2 | F2 G2 A2 B2 | C3 G2 F2T F2to A2q | Bb2 Ab2 F2 D2 | B1 D2 F2 Ab2 | A2 C3 A2T F2to E2q | D2 F#2 A2 C3 | G2 A2 Bb2 D3 | C3 Bb2 E2 G2 | F2 A2 D3 C3 | Bb2 G2 E2T C2to C2q`, 82);
  comp('grand', 16, `..o..x..|...x..o.|..x..x..|o...o...|..o...x.|..o.....|x.....o.|..o...x.|o.....x.|..o...x.|..o.o...|o...o...`, 48, { n: 3, aim: 58 });
  loop(16, 12, [`R..R.rR..R.r`, `R..R.rR..R..`, `R.rR.rR..R.r`], 2); loop(16, 12, [`...T.....T..`], -4); loop(16, 12, [`...s.g...s..`, `g..s.....s.g`, `...s....gs..`], 9); loop(16, 12, [`k.....k.....`, `k.....k.k...`]); kit(27, `......S.sS.H`, -10);

  // the piano's say: crushed thirds, then twice as fast, then back
  play('grand', 28, `v72 rq Ab4* A4+C5T F5t Ab4* A4+C5T F5t D5T C5t | D5T Db5t Bb4T Ab4t F4q rq | F5t D5 C5 Ab4* A4t> C5 A4 F4T D4t F4q | Eb4t G4 Bb4 D5t> C5 Bb4 A4t Db5 Eb5 Ab5T> Gb5t
    | V86 D5+Ab5T D5+Ab5t^ rT D5+Ab5t^ C#5* D5+F5T> Bb4t Ab4T F4t | Ab4t B4 D5 F5t> D5 B4 Ab5q rq | A4s C5 Eb5 G5 F5s D5 C5 Ab4 A4q^ rq | F#4s Bb4 C5 Eb5 F5s> Eb5 C5 Bb4 Ab4q rq
    | V88 G4t Bb4 D5 F5t A5> G5 F5T D5t Bb4T A4t | E5t> Eb5 Db5 Bb4t Ab4 F#4 E4q rq | V74 Ab4* A4+C5T F5t D5T C5t F#4+C5+F5h | F4+Bb4+D5q. re E4+Bb4+Eb5q^ rq`, 74, { lay: 26, legato: .06 });
  comp('grand', 28, `o.......|o.......|o.......|o...o...|x..x..x.|o.......|o.......|o.......|o.......|o.....x.|o...o...|........`, 46, { n: 3, lo: 46, hi: 64, aim: 54 });
  walk(28, `F2q C3 A2 F2 | Bb2 F2 D2 E2 | F2 A2 C3 Db3 | C3 Bb2 A2 F2 | Bb2 D3 F3 D3 | B2 Ab2 F2 Ab2 | A2 G2 F2T F2to E2q | D2 A2 C3 Ab2 | G2 Bb2 D3 Db3 | C3 G2 E2 C2 | F2 A2 D2T D2to F#2q | G2 Bb2 C3 E2`, 80);
  loop(28, 12, [`r..R.rr..R.r`, `r..R.rr..R..`], 0); loop(28, 12, [`...T.....T..`], -6); loop(28, 12, [`...g.....s..`, `...s.g...g..`], 7); loop(28, 12, [`k.....k.....`]); kit(39, `......S..S.g`, -4); kit(39, `.........H.L`, -14);

  // last chorus: the first one again, stood up, with a clarinet running round the gaps
  play('trombone', 40, `v96 rT C4t F4T G4t Ab4* A4q> F4T D4t | F4q. re rh | rT C4t F4T G4t Ab4* A4q> C5T D5t | Bb4T G4t Eb4q rh | rT C4t F4T G4t Ab4q> F4T D4t | F4q. re rh | V102 rT A4t C5T D5t C5q> A4T F4t | F#4T Eb4t C4q rh | V94 F4T G4t Bb4q> A4T G4t F4T D4t | Db4T E4t Ab4q G4T E4t C4q | F4T F4t^ rT F4t^ F4q rq | R`, 96, { lay: 30 });
  play('clarinet', 40, `v76 R | rq F5t Ab5 Bb5 D6t> C6 Bb5 Ab5T F5t | rh rh | rh A5t C#6 Eb6> A5T Gb5t | F5h rh | rh D6t> B5 Ab5 F5t D5 B4 | V92 rT F5t A5T C6t D6q> C6T A5t | rh F#5t Bb5 C6 Eb6T> D6t | Bb5h> A5T G5t F5q | rq E5t Ab5 Bb5 Db6T> C6t Ab5T E5t | F5h F#5t A5 C6 D6q | D6T> Bb5t G5T F5t E5t Ab5 Bb5 Db6q`, 80, { lay: 20 });
  walk(40, `F2q G2 A2 C3 | Bb2 Ab2 F2 D2 | F2 A2 C3 Db3 | C3 Eb3 F2T F2to A2q | Bb2 F2 Ab2 A2 | B2 D3 B2 Ab2 | A2 C3 D3T C3to A2q | D3 C3 A2 F#2 | G2 Bb2 D3 G2 | C3 Bb2 E2 G2 | F2 A2 D2 F#2 | G2 Bb2 C2 E2`, 90);
  comp('grand', 40, `X..x..X.|x..x..o.|X..x..X.|x...o...|X..x..X.|x..o....|X..x..X.|o.....x.|X..x..x.|x..x..x.|x.x.o...|o...o...`, 60, { n: 4, aim: 60 });
  loop(40, 12, [`R..R.rR..R.r`, `R.rR.rR..R.r`], 0); loop(40, 12, [`...S.g...S..`, `g..S....gS.g`], 8); loop(40, 12, [`...T.....T..`]); loop(40, 12, [`K.....K..k..`, `K....kK.....`], -8); kit(40, `C...........`); kit(46, `Y...........`, -6); kit(51, `......S.HM.L`, -4);

  // one more time round the last line, quieter each time, and the pipes have the last word
  play('trombone', 52, `v84 F4T G4t Bb4q A4T G4t F4T D4t | Db4T E4t Ab4q G4T E4t C4q | F4h rh | v66 F4T G4t Bb4q> A4T G4t F4T D4t | Bb3T C4t Eb4T Gb4t> -q rq | F4w | R`, 84, { lay: 36 }); play('clarinet', 52, `v66 D5h -q rq | E5q. Bb5e Ab5T> E5t C5q | rT A4t C5T D5t> F#5h | Bb4h. rq | Bb4q Ab4e Bb4 C5h | A4w | R`, 66, { lay: 24 });
  walk(52, `G2q Bb2 D3 G2 | C3 G2 E2 C2 | F2 A2 D2 F#2 | G2h D3h | Gb2h -q rq | F2w | R`, 80); comp('grand', 52, `o.....x.|o.....x.|o...o...|o.......|o.......|........|........`, 46, { n: 4, aim: 58 });
  loop(52, 3, [`r..R.rr..R.r`], -6); loop(52, 3, [`...s.....s.g`], 0); loop(52, 4, [`...T.....T..`], -6); kit(56, `......g.gg.s`, 0); [41, 51, 57, 60, 63, 67].forEach((k, i) => S.put('grand', 57 * 4 + .1 + i * .07, 3.6, k, 46 + i)); kit(57, `c...`, -14); knock(58, 0, -14);
  length = rubato(S.N, 59 * 4, [[0, 1], [218, 1], [222, .9], [227, .7], [232, .82], [240, .82]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
