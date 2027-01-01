import { rubato } from '../../src/score.js';
import { band } from './swing.mjs';
export const MIX = { acoustic: 4 };
export const TITLE = 'Seven Stairs to the Street', ABOUT = 'An up-tempo closer in seven, with everybody in. The bass climbs one stair a beat, the middle section climbs a whole step at a time, and the drummer is let in one stair fewer in every bar.', BPM = 212, BAR = 7, WET = 1;
const A = 'Gm7 | % | Eb^7 | % | Cm7 | F7 | Am7b5:4 D7b9:3 | Gm7', B = 'Abm7:4 Db7:3 | Gb^7 | Bbm7:4 Eb7:3 | Ab^7 | Cm7:4 F7:3 | Bb^7 | Am7b5:4 D7alt:3 | D7alt';
const TUNE = `re D5e F5q G5q. F5e D5q C5e Bb4 rq | C5q. D5e> -h rq rh | re D5e F5q G5q. Bb5e A5q G5e F5 rq | G5q. D5e> -h rq rh | re G4e Bb4q D5q. C5e Bb4q G4e F4 rq | A4q. C5e> -h rq rh | Eb5q D5e C5 A4q G4 F#4 A4 C5 | G4q^ rh. rh.`;
const ABOVE = `re F5e A5q Bb5q. A5e F5q E5e D5 rq | E5q. F5e> -h rq rh | re F5e A5q Bb5q. D6e C6q Bb5e A5 rq | Bb5q. F5e> -h rq rh | re Bb4e D5q F5q. Eb5e D5q Bb4e A4 rq | C5q. Eb5e> -h rq rh | G5q F5e Eb5 C5q A4 C5 Eb5 F#5 | D5q^ rh. rh.`;
const FLOOR = `D4w. -q | F4w. rq | G4w. -q | D4w. rq | Eb4w. -q | C4w. rq | Eb4w F#4h. | G4q^ rh. rh.`;
const CLIMB1 = `Eb5q. Db5e B4q Ab4 Bb4q. F5e> -q | -h. rq rh.`, CLIMB2 = `F5q. Eb5e Db5q Bb4 C5q. G5e> -q | -h. rq rh.`, CLIMB3 = `G5q. F5e Eb5q C5 D5q. A5e> -q | -h. rq rh.`, TOP = `C6q. Bb5e A5q G5 F#5q. Bb5e> -q | Ab5q. F5e Eb5q C5 Bb4 Ab4 F#4`;
const STAIRS = `G2q A2 Bb2 C3 D3 F3 G3 | G2 A2 Bb2 C3 D3 C3 D2 | Eb2 F2 G2 Bb2 C3 D3 Eb3 | Eb2 F2 G2 Bb2 C3 Bb2 B1 | C2 D2 Eb2 G2 A2 Bb2 C3 | F2 G2 A2 C3 D3 Eb3 F3 | A2 C3 Eb3 G3 F#3 D3 C3 | G2q' rh. rh.`;
const FLIGHT = `Ab2q B2 Eb3 D3 Db3 B2 G2 | Gb2 Ab2 Bb2 Db3 Bb2 Gb2 A2 | Bb2 Db3 F3 E3 Eb3 Db3 A2 | Ab2 Bb2 C3 Eb3 C3 Ab2 B2 | C3 Eb3 G3 F#3 F3 Eb3 B2 | Bb2 C3 D3 F3 D3 Bb2 G#2 | A2 C3 Eb3 E3 D3 C3 Ab2 | D2 F#2 Ab2 Bb2 C3 Eb3 F#3`;
let length = 0;
function write() {
  const S = band(77, BPM, { bar: 7, swing: .56, mix: { upright: .6, vibes: .85 } }), { play, walk, comp, kit, loop, changes } = S, light = [`R.rrR.r.R.rrR.`, `R.rrR.rrR.r.R.`, `R.rrR.r.R.rrRr`];
  /** time: ride, foot on every other beat, a kick that says four and three */
  const time = (at, bars, add = 0) => { loop(at, bars, light, add); loop(at, bars, [`..T...T...T...`], add); loop(at, bars, [`k.....k.k.....`, `k..k....k...k.`], add); };
  changes(0, 'Gm7 | % | % | % | Gm7 | % | Eb^7 | D7alt'); changes(8, A); changes(16, A); changes(24, B); changes(32, A); changes(40, B); changes(48, A); changes(56, B); changes(64, 'Gm7 | % | % | % | % | % | % | D7alt'); changes(72, A); changes(80, A); changes(88, 'Gm7 | %');

  // the bass finds the stairs in the dark, the hat finds the bass
  walk(0, `G2q A2 Bb2 C3 D3 F3 G3 | G2 A2 Bb2 C3 D3 F3 G3 | G2 A2 Bb2 C3 D3 F3 G3 | G2 A2 Bb2 C3 D3e D3eo F3q G3 | G2 A2 Bb2 C3 D3 F3 G3 | G2 A2 Bb2 C3 D3 C3 D2 | Eb2 F2 G2 Bb2 C3 Bb2 Eb2 | D2 F#2 Ab2 Bb2 C3 Eb3 F#3`, 86); kit(2, `..t...t...t...|..t...t...t.g.|..T...T...T...|..T...T...T.gg`); loop(4, 4, [`X.xxX.x.X.xxX.`]); comp('grand', 4, `x..x....x..x..|.......x......|x..x....x..x..|x..x....o.....`, 54); kit(6, `k.......k.....|k.....S.sSHMLF`, -2);

  // the tune: vibraphone and clarinet, then the brass, then up three flights
  play('vibes', 8, TUNE, 82, { legato: .1, lay: 10 }); play('clarinet', 8, TUNE, 74, { lay: 12 }); play('trumpet', 16, TUNE, 82, { lay: 12 }); play('clarinet', 16, ABOVE, 72, { lay: 14 }); play('trombone', 16, FLOOR, 70, { lay: 14 });
  play('trumpet', 24, CLIMB1, 82); play('clarinet', 26, CLIMB2, 82); play('trumpet', 28, CLIMB3, 88); play('trumpet', 30, TOP, 92); play('clarinet', 30, `G5q. F5e Eb5q C5 C5q. F#5e> -q | F5q. C5e Bb4q Ab4 F#4 F4 Eb4`, 80); play('trombone', 24, `Gb4w F4h. | F4w. rq | Ab4w G4h. | G4w. rq | Bb4w A4h. | A4w. rq | G4w Ab4h. | C4w D4h.`, 72); play('vibes', 25, `rh re Bb4e Db5 F5 Ab5 Bb5 rq r | R | rh re C5e Eb5 G5 Bb5 C6 rq r | R | rh re D5e F5 A5 C6 D6 rq r`, 78, { legato: .3 });
  walk(8, STAIRS, 88); walk(16, STAIRS, 88); walk(24, FLIGHT, 88);
  comp('grand', 8, `x..x....x..x..|.......x....x.|x..x....x..x..|.......x......|x..x....x..x..|.......x....x.|x..x....x.....|x.............`, 52, { aim: 57 }); comp('grand', 16, `x..x....x..x..|......x.....x.|x..x....x..x..|......x.......|x..x....x..x..|......x.....x.|x..x....x.....|X.............`, 58, { aim: 57 }); comp('grand', 24, `o.......o.....|...o....x.....|o.......o.....|...o....x.....|o.......o.....|...o....x.....|x..x....x..x..|o.......x.x.x.`, 56, { aim: 58 });
  time(8, 7, -2); time(16, 7, 2); time(24, 8, 2); kit(8, `............g.|......s.......|..........g...|......s....g..|..............|......s.....g.|....s....g..s.|K...s.S.ssH.L.`); kit(16, `c...........g.|......S.......|......g...g...|......S....g..|..........s...|......S.....g.|....s....s..S.|K..SsS..HhMmLF`); kit(24, `Y.........s...|..s...S.....g.|..........s...|..s...S.....g.|......s...s...|..s...S...s.s.|S..S....S..S..|S...S...S.S.S.`);

  // vibraphone, one flight and then the climb
  play('vibes', 32, `v78 rq D5e F5 G5 Bb5> A5 F5 G5q D5e F5 rq | re C5e D5 Bb4 C5 A4 Bb4 G4o F4q' rh | rq D5e F5 G5 Bb5 C6> Bb5 A5q G5e D5 rq | re F5e G5 Eb5 F5 D5 C5 Bb4o D5q' rh | Eb5e G5 Bb5 D6> C6 Bb5 G5 Eb5 F5 G5 Eb5 D5 C5 Bb4o | A4 C5 Eb5 G5> F#5 Eb5 C5 A4o Bb4 C5 Db5 Eb5 F5q | G5e Eb5 C5 A4o G4 A4 C5 Eb5 F#5 Ab5 Bb5 C6> Bb5 Ab5 | G5q^ rq D5^ rq Bb4^ rh
    | V92 Eb5e Gb5 Bb5> Ab5 Gb5 Eb5 B4 Ab4o Bb4 B4 Db5 Eb5 F5 Ab5 | Bb5q.> F5e -q Db5e F5 Bb4q rh | F5e Ab5 C6> Bb5 Ab5 F5 Db5 Bb4o C5 Db5 Eb5 F5 G5 Bb5 | C6q.> G5e -q Eb5e G5 C5q rh | G5e Bb5 D6> C6 Bb5 G5 Eb5 C5o D5 Eb5 F5 G5 A5 C6 | D6q.> A5e -q F5e A5 D5q rh | C6e Eb6> C6 A5 G5 Eb5 C5 A4o F#5q^ Bb5^ C6^ | V80 Eb6q.> C6e Bb5 Ab5 F#5 F5 Eb5 C5 Bb4 Ab4 F#4q`, 80, { legato: .1, lay: 12 });
  walk(32, `G2q A2 Bb2 C3 D3 F3 G3 | F3 D3 C3 Bb2 A2 G2 F2 | Eb2 F2 G2 Bb2 C3 D3 Eb3 | D3 C3 Bb2 G2 F2 Eb2 Db2 | C2 Eb2 G2 Bb2 C3 Bb2 G2 | F2 A2 C3 Eb3 D3 C3 Bb2 | A2 G2 Eb2 C2 D2 F#2 Ab2 | G2 Bb2 D3 G3 F3 D3 A2 | ${FLIGHT}`, 86);
  comp('grand', 32, `x.............|............x.|x.......x.....|............x.|x.......x.....|...x..........|x.......x.....|x...x...x.....|o.......o.....|...........x..|o.......o.....|...........x..|o.......o.....|...........x..|x.......x.x.x.|O.............`, 50, { n: 3, aim: 56 });
  time(32, 16, 0); kit(32, `......g.......|..........s...|..............|...........ss.|......s.......|........s.....|......s...s...|..S...S...S.sS|..s...........|........s.s.sS|......s.......|........s.s.sS|..s.....s.....|........ssS.sS|......s.S.S.S.|K...s..SsS.sHL`);

  // trumpet: takes the stairs first, then two at a time
  play('trumpet', 48, `v84 G4q A4 Bb4 C5 D5 F5 G5 | A5q.> G5e F5 D5 C5 Bb4 C5q^ rh | F4q G4 Bb4 C5 D5 Eb5 F5 | G5q.> F5e D5 Bb4 A4 G4o A4q^ rh | re G4e C5 Eb5 G5 Bb5 D6q> C6e Bb5 G5 Eb5 C5 Bb4o | A4 Bb4 B4 C5 Eb5> D5 C5 A4o G4 A4 C5 Eb5 G5> F#5 | G5 Eb5 C5 A4o Bb4 C5 Eb5 G5> F#5 Eb5 C5 Bb4 Ab4 F#4o | G4q. D5e> -q rq rh.
    | V100 Eb5h -e Db5e B4 Ab4 Bb4q. F5e> -q | -q Db5e F5 Ab5> F5 Db5 Bb4 Ab4q^ rh | F5h -e Eb5e Db5 Bb4 C5q. G5e> -q | -q Eb5e G5 Bb5> G5 Eb5 C5 Bb4q^ rh | G5h -e F5e Eb5 C5 D5q. A5e> -q | -q F5e A5 C6> A5 F5 D5 C5q^ rh | C6q.> Bb5e A5 G5 Eb5 C5 F#5q^ Ab5^ Bb5^ | D6w> -q rh`, 84, { lay: 16 });
  walk(48, `G2q A2 Bb2 C3 D3 F3 G3 | G3 F3 D3 C3 Bb2 A2 F#2 | Eb2 F2 G2 Bb2 C3 D3 Eb3 | Eb3 D3 Bb2 G2 F2 D2 Db2 | C2 G2 C3 D3 Eb3 D3 C3 | F2 C3 Eb3 F3 Eb3 C3 Bb2 | A2 Eb3 C3 A2 F#2 Ab2 C3 | G2 D3 Bb2 G2 F2 G2 A2 | ${FLIGHT}`, 90);
  comp('grand', 48, `..............|.......x....x.|..............|.......x....x.|x..........x..|.....x........|x.......x.....|...x..x...x...|o.......o.....|..........x.x.|o.......o.....|..........x.x.|o.......o.....|..........x.x.|X..X....X.X.X.|O.............`, 56, { n: 4, aim: 57 });
  time(48, 16, 4); kit(48, `c.............|........S...ss|......s.......|........S...ss|..s.....s.....|......s...s...|..s...s...S...|...S..S...S.sS|y.....s...s...|..s.......S.S.|......s...s...|..s.......S.S.|..s...s...s...|..s.......S.SS|S..S....S.S.S.|K..SsS.HhH.MLF`, 2);

  // one stair for the band, six for the drummer; two and five; and so on up
  const high = 'G4 A4 Bb4 C5 D5 F5 G5'.split(' '), under = 'G3 A3 Bb3 C4 D4 F4 G4'.split(' '), low = [43, 45, 46, 48, 50, 53, 55], stack = [[62, 65, 70, 74], [60, 64, 67, 76], [62, 65, 70, 77], [63, 67, 70, 79], [65, 69, 72, 81], [69, 72, 74, 84], [70, 74, 77, 86]];
  for (let n = 1; n <= 7; n++) { const climb = list => list.map((k, i) => i < n ? k + 'q^' : 'rq').join(' '), at = 63 + n; play('trumpet', at, climb(high), 84 + n * 2, { shape: .3 }); play('trombone', at, climb(under), 80 + n * 2, { shape: .3 });
    for (let i = 0; i < n; i++) { const t = at * 7 + i, last = i === n - 1; stack[i].forEach(k => S.put('grand', t + S.r() * .02, .3, k, 58 + n * 2)); S.put('upright', t - .01, .5, low[i], 92); S.hit(t, 36, 78); S.hit(t, last ? 49 : 38, last ? 70 : 66); } }
  kit(64, `...sgSsgS.HhM.|....S.sSHhMmLl|......SsgSH.L.|........HhMmLF|..........SsSH|............SF|..............|S.sSS.HHM.MLLF`, 8); kit(64, `....k.....k.k.|......k.....k.|........k...k.|........k.k.k.|..............|..............|..............|K...K...K.K.K.`); loop(64, 5, [`......T...T...`]);

  // all of it, up into the street
  play('trumpet', 72, TUNE, 100, { lay: 10 }); play('clarinet', 72, ABOVE, 92, { lay: 12 }); play('trombone', 72, FLOOR, 88, { lay: 12 }); play('vibes', 72, TUNE, 88, { legato: .1, lay: 8 }); walk(72, STAIRS, 94); time(72, 7, 6);
  comp('grand', 72, `X..x....X..x..|......X.....x.|X..x....X..x..|......X.......|X..x....X..x..|......X.....x.|X..x....X.....|X.............`, 66, { aim: 58 }); kit(72, `C...........s.|......S.....s.|..s...S...s...|......S....sS.|..s...S...s...|......S.....s.|S...S...S.S.S.|K.............`, 4);
  // and out, one player at a time; the last one shuts the door
  play('trumpet', 80, `re D5e F5q G5q. F5e D5q C5e Bb4 rq | C5q. D5e> -h rq rh`, 82); play('clarinet', 82, `re D5e F5q G5q. Bb5e A5q G5e F5 rq | G5q. D5e> -h rq rh`, 74); play('vibes', 84, `re G4e Bb4q D5q. C5e Bb4q G4e F4 rq | A4q. C5e> -h rq rh`, 72, { legato: .2 }); play('trombone', 80, FLOOR.split(' | ').slice(0, 2).join(' | '), 66);
  walk(80, STAIRS.split(' | ').slice(0, 7).join(' | '), 84); comp('grand', 80, `x..x....x..x..|......x.....x.|x..x....x..x..|......x.......|x..x....x.....|......x.......|x.......x.....`, 50, { aim: 57 }); time(80, 5, -2); loop(85, 2, [`..T...T...T...`]);
  walk(87, `G2q A2 Bb2 C3 D3 F3 G3 | G2q' rh. rh.`, 80); [31, 43, 55, 58, 62, 64, 69].forEach(k => S.put('grand', 88 * 7, .5, k, 84)); play('trumpet', 88, `D5q^ rh. rh.`, 88); play('trombone', 88, `Bb3q^ rh. rh.`, 86); play('clarinet', 88, `A5q^ rh. rh.`, 80); kit(88, `K.............`); kit(88, `!.............`); kit(88, `F.............`, 8);
  length = rubato(S.N, 89 * 7, [[0, 1], [606, 1], [613, .82], [616, .56], [620, .9]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
