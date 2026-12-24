import { band } from './swing.mjs';
export const MIX = { acoustic: 4 };
export const TITLE = 'Two Drink Minimum', ABOUT = 'Medium swing in B flat for trumpet, trombone, piano, bass and drums: a tune built on two short knocks, two solos, and fours with the drummer.', BPM = 156, BEATS = 644, BAR = 4, WET = 1;
const A = 'Eb^7 | Ab7#11 | Dm7 | G7alt | Cm7 | F7 | Bb6 | Fm7 E7', A2 = 'Eb^7 | Ab7#11 | Dm7 | G7alt | Cm7 | F7 | Bb6 | Bbm7 Eb7b9', B = 'Abm7 | Db7 | Gb^7 | Ebm7 | Dm7r | G7alt | Cm7 F7 | Fm7 E7';
const HEAD = `D5q' D5' rq re F5e> | -q D5e C5 Bb4q' rq | A4q' A4' rq re Eb5e> | -q Db5e B4 Ab4q' re G4e> | -e Bb4e D5 F5 Eb5q' D5e C5 | A4q. C5e Eb5 D5 C5 D5> | -q rq Bb4q' Bb4^`;
const AGAIN = `D5q' D5' rq re F5e> | -q D5e C5 Bb4q' rq | A4q' A4' rq re Eb5e> | -q Db5t Eb5 Db5 B4e Ab4 re G4e> | -e Bb4e D5 F5 G5q' F5e Eb5 | D5q. C5e A4 Bb4 C5 D5> | -q rq Bb4q' Bb4^`, LAST = `D5q' D5' rq re E5* F5e> | -q D5e C5 Bb4q' re A4o | A4q' A4' rq re D5* Eb5e> | -q Db5e B4 Ab4q' re G4e> | -e Bb4e D5 F5 Eb5t F5 Eb5 D5e C5 | A4q. C5e Eb5 D5 C5 D5>`;
const BRIDGE = `Eb5h. Db5e B4 | Bb4h. re Ab4e | Bb4q Db5 F5q. Ab5e | Gb5h F5q Db5 | F5h. E5e C5 | Db5h -e B4e Bb4 Ab4 | G4q. A4e> -q re C5e | -q Ab4e Bb4 C5q' rq`;
const UNDER = `G4q' G4' rq re Gb4e> | -h Eb4q' rq | F4q' F4' rq re F4e> | -h F4q' re Eb4e> | -h. Bb3q | C4q. A3e C4 B3 A3 D4> | -q rq D4q' D4^`, COUNTER = `rq Ab3e B3 Eb4h | F4h -e Eb4 Db4 B3 | Bb3h. rq | rq Bb3e Db4 Gb4h | F4h A3q C4 | B3h. F4q | Eb4q. Eb4e> -h | Eb4h D4q' rq`;

export function song() {
  const S = band(156, BPM, { swing: .635, mix: { upright: .55 } }), { play, walk, comp, kit, ride } = S, chorus = at => { S.changes(at, A); S.changes(at + 8, A2); S.changes(at + 16, B); S.changes(at + 24, A); };
  S.changes(0, 'Bb6 | % | Db7 | % | Cm7 | F7sus | Cm7 | F7alt'); chorus(8); chorus(40); chorus(72); chorus(104); S.changes(136, B); S.changes(144, 'Eb^7 | Ab7#11 | Dm7 | G7alt | Cm7 | F7 | Dm7 | G7alt | Cm7 | F7 | Dm7 | Db7 | Cm7 | B7#11 | Bb6 | % | %');

  // the knocks, with nothing round them, then a pedal note while the band makes up its mind
  play('grand', 0, `D4+G+Bb+D5q^ D4+G+Bb+D5^ R | R | B3+F4+Bb+Eb5q^ B3+F4+Bb+Eb5^ R | R`, 84); walk(0, `Bb1q' Bb1' rh | rh. F2q' | Db2q' Db2' rh | rh F2e D2 B1q | F2q. F2e -q C3 | F2q. F2e -h | F2q. F2e -q C3 | F2q. Eb2e Db2q C2`, 86);
  comp('grand', 4, `..o..x..|...o....|..o..x..|.o....x.`, 58, { aim: 60 }); kit(0, `K.K.....|..T...T.|K.K.....|..T...T.|k...k...|k...k...|k...k...|k..k..k.`); kit(0, `S.S.....|......gg|S.S....g|..g.SsHF`, -8); kit(4, `X.xxX.xx|X.xxX.xx|X.xxX.xx|X.xxX.o.`, -2);

  // the tune: trumpet alone, then with the trombone under it
  play('trumpet', 8, HEAD + ' | R', 82); play('trumpet', 16, AGAIN + ' | R', 84); play('trombone', 16, UNDER + ' | R', 72); play('trumpet', 24, BRIDGE, 80); play('trombone', 24, COUNTER, 68); play('trumpet', 32, HEAD + ' | R', 90); play('trombone', 32, UNDER + ' | R', 78);
  walk(8, `Eb2h Bb2h | Ab2h Eb2q. E2eo | D2h A2h | G2h Db2q B1 | C2h G2q. Gb2e | F2h A1h | Bb1h F2q D2 | F2q. C2e E2q B1
    | Eb2h G2q. Bb2e | Ab2h Gb2q Eb2 | D2h F2q A2 | G2h F2q Db2 | C2h Eb2q E2 | F2h C2q A1 | Bb1h D2q F2 | Bb2q. Bb2eo Eb2q G2
    | Ab2h Eb2h | Db2h Ab2q G2 | Gb2h Db3h | Eb3h Bb2q Eb2 | D2h A2h | G2h Db2h | C2q. C2e F2q A2 | F2q. C2e E2q B1
    | Eb2q' Eb2' rq re Ab2e | -h Gb2q Eb2 | D2q' D2' rq re G2e | -h Db2q B1 | C2q D2 Eb2 E2 | F2 Eb2 C2 A1 | Bb1h Bb1q' Bb1' | F2q G2 Ab2 B2`, 80);
  comp('grand', 8, `....x..o|......x.|....x..o|........|..x.....|..x....o|....X.X.|.x..o...|....x..o|......x.|....x..o|......x.|.....x..|..o....o|....X.X.|..o.o.x.`, 56); comp('grand', 24, `..o.....|...x..x.|..o.....|.....x..|..o...x.|...o....|..o.x...|x..o....`, 52); comp('grand', 32, `X.X....O|......x.|X.X....O|......x.|...o....|..o....O|....X.X.|...x..x.`, 62);
  S.loop(8, 7, ['x.x.x.x.', 'x..xx.x.', 'x.x.x..x'], 6); kit(8, `..t...t.|..t...t.|..t...t.|..t...t.|..t...t.|..t...t.|..t...t.|..T.....`); kit(8, `k...k...|k...k...|k...k...|k...k...|k...k...|k...k...|k...K.K.|........`); kit(15, `..sgS.sS`, -4);
  ride(16, 8, -3); kit(16, `......g.|...g....|......g.|....g..s|........|...s....|....S.S.|.s..s.Mf`, -2); ride(24, 8, 0); kit(24, `c.......|.....g..|...s....|......s.|........|..g..s..|......s.|..sgS.Hf`, -4); ride(32, 8, 3); kit(32, `S.S....S|......s.|S.S....S|......s.|...g....|..s....S|....S.S.|kss!.sSk`, -4);

  // trumpet: the two knocks turn into the ends of its phrases, and come back on top
  play('trumpet', 40, `v72 rq G4e Bb4 D5q' D5' | re C5e Bb4 Ab4 Gb4q' rq | rq F4e A4 C5q' C5' | re B4e Bb4 Ab4 F4 Ab4 B4 Eb5> | -q D5e Eb5 G5 F5 Eb5 D5 | C5e A4 Bb4 B4 C5q Eb5e C#5 | D5q' Bb4' rh | rh Ab4e B4 D5 F#5
    | V80 G5q.> F5e Eb5 D5 Bb4 G4o | Gb4q' re Ab4e C5 Eb5 Gb5 F5> | -q re E5e F5 E5 C5 A4o | B4 D5 F5 Ab5> G5 F5 Eb5 Db5 | C5q^ rq re G4e Bb4 D5 | Eb5q^ re D5e C5 A4 G4o Gb4 | F4q Bb4e> -e rh | rq Db5e F5 E5> Db5 Bb4 G4o
    | v76 Ab4h. B4e Eb5 | F5h re Eb5e Db5 B4 | Bb4h. Db5e F5 | Ab5h re Gb5e F5 Db5 | V92 E5q. F5e A5q G5e F5 | Eb5e F5 G5 Ab5 B5q> Ab5e F5 | G5e Eb5 D5 C5 A4o C5 Eb5 Gb5 | F5e> Eb5 C5 Ab4o B4 D5 F#5 Ab5
    | V98 Bb5q^ Bb5^ re G5e Bb5 C6 | D6q.> C6e Bb5 Ab5 F5 D5 | A5q^ A5^ re E5e F5 A5 | V84 Bb5q. Ab5e G5 F5 Eb5 Db5 | C5q' re Eb5e G5 Bb5 G5 A5> | -q G5e F5 Eb5 C5 A4o Gb4 | V72 F4q. Bb4e> -h | rq Bb4q' Bb4' rq`, 74, { lay: 24 });
  walk(40, `Eb2q F2 G2 Bb2 | Ab2 Gb2 F2 Eb2 | D2 F2 A2e Ab2 Ab2qo | G2q F2 Eb2 Db2 | C2 D2 Eb2 E2 | F2 Eb2 C2 A1 | Bb1 D2 F2 G2 | F2 Ab2 B2 E3
    | Eb3 D3 Bb2 G2 | Ab2 Bb2 C3 Db3 | D3 C3 A2 Ab2 | G2 Ab2 B2 Db3 | C3 Bb2 G2 Gb2 | F2 A2 C3e A2eo A2q | Bb2 F2 D2 C2 | Bb1 Db2 Eb2 G2
    | Ab2 B2 Eb3 D3 | Db3 B2 Ab2 G2 | Gb2 Ab2 Bb2 Db3 | Eb3 Db3 Gb2e Eb2eo Eb2q | D2 E2 F2 F#2 | G2 D2 Eb2 B1 | C2 Eb2 F2 A2 | F2 C3 B2 E2
    | Eb2 G2 Bb2 A2 | Ab2 C3 Gb2 Eb2 | D2 D3 A2e Ab2eo Ab2q | G2 B2 F2 Db2 | C2 G2 Eb2 E2 | F2 A2 C3 B2 | Bb2 G2 F2 D2 | F2 Ab2 E2 B1`, 86);
  comp('grand', 40, `x.......|......x.|x.......|........|..x.....|........|....o..x|.x......|........|..x.....|..x.....|........|..o.....|..x....o|....x..x|x.......|....o...|......x.|....o..x|........|x...o...|.......x|........|...x....|..X.....|....x..o|..X.....|....x...|..x.....|....x...|....o..x|..X.X...`, 54, { n: 3 });
  ride(40, 32, 0); kit(40, `Y.......|......s.|g.......|........|..s.....|.....g..|....s..k|.sg.....|........|..k.....|..s.....|......g.|..s.k...|..s.....|...ks..g|s.......|......g.|.......s|.....g..|.......k|..s.....|....s..k|...s....|.s..s..K`, -3); kit(64, `S.S.....|......sk|S.S.....|...s..k.|..s.....|.....s..|...sg..s|..S.S...`, -2);

  // piano: begins where the trumpet stopped, ends in block chords
  play('grand', 72, `v66 rh D5q^ D5^ | rq re D5e Eb5 D5 C5 Ab4o | A4q' rq A4q^ A4^ | re Ab4e B4 Db5 Eb5 F5 G5 Ab5 | V78 G5q. Eb5e C5 D5 Eb5 C5 | A4 C5 Eb5 G5> F#5 Eb5 C5 A4o | Bb4 F4o G4 Bb4 D5q' rq | re C5e Ab4 C5 B4 D5 Ab5> F#5
    | G5t Bb5 G5 F5e D5 Eb5 C5 Bb4 G4o | Gb4e Bb4 C5 Eb5 D5q> rq | re C5e A4 F4 E4o F4 A4 C5 | Eb5q.> Db5e -q B4e Bb4 | G4 C5 Eb5 G5 Bb5 D6> C6 Bb5 | A5 F5 Eb5 C5 Db5 C5 A4 Gb4o | F4 G4 A4 C5 Bb4q' rq | re Db5+F5e^ rq re Db5+E5e^ rq
    | v74 Eb5e B4 Db5 Eb5 Gb5q. Eb5e | F5 Eb5 B4 Ab4o Bb4q' rq | Db5e Bb4 Ab4 Bb4 F5q. Db5e | Gb5 F5 Db5 Bb4 Ab4q' rq | V88 A5e F5 E5 F5 C6q. A5e | B5> Bb5 Ab5 F5 Eb5 Db5 B4 Ab4o | G4 Bb4 D5 Eb5 A4o C5 Eb5 Gb5 | F5q^ Eb5t F5 Eb5 D5e B4 Ab4 F#4
    | V78 F4+G+Bb+D5q^ F4+G+Bb+D5^ rq re Gb4+Bb+C5+F5e> | -q Gb4+Bb+D5e Gb4+Ab+C5 Gb4+Bb4q' rq | F4+A+C5+E5q^ F4+A+C5+E5^ rq re F4+Ab+B+Eb5e> | -q F4+B+Db5e F4+Ab+B4 F4+Bb4q' rq | v80 G4+G5e Bb4+Bb5 D5+D6 C5+C6 Bb4+Bb5q. G4+G5e | A4+A5 G4+G5 F4+F5 Eb4+Eb5 C5 A4o C5 D5> | V68 -q rq F4+Bb+D5q^ F4+Bb+D5^ | R`, 70, { lay: 14, legato: .02 });
  comp('grand', 72, `..x.....|x.......|..x.....|o.......|.......x|........|....x...|x.......|......x.|......x.|x.......|......x.|x.......|.....x..|....x..x|x..x....|o.......|......x.|o.......|......x.|o.......|........|x.......|........|........|........|........|........|x.......|........|........|..o.....`, 44, { n: 3, lo: 46, hi: 65, aim: 55 });
  walk(72, `Eb2q G2 Bb2 C3 | Ab2 Eb2 C2 Eb2 | D2 E2 F2 A2 | G2 F2 Db2 B1 | C2 Eb2 G2 Gb2 | F2 G2 A2 C3 | D3 Bb2 F2 D2 | F2 C2 E2 D2
    | Eb2 Bb2 G2e Eb2eo Eb2q | Ab2 C3 Bb2 Ab2 | A2 F2 D2 Ab2 | G2 Db2 F2 G2 | C3 G2 Eb2 Db2 | C2 F2 Eb2 C2 | Bb1 C2 D2 F2 | Bb2 Ab2 G2 Eb2
    | Ab2 Gb2 Eb2 D2 | Db2 F2 Ab2 G2 | Gb2 Bb2 Db3 Bb2 | Eb2 F2 Gb2 Eb2 | D2 A2 C3 Ab2 | G2 A2 B2 Db3 | C3 G2 F2 Eb3 | Ab2 F2 E2 D2
    | Eb2 F2 G2 Bb2 | C3 Bb2 Ab2 Eb2 | D2 F2 A2 D3 | Db3 B2 G2 Db2 | C2 Eb2 G2 Bb2 | A2 G2 F2 Eb2 | D2 F2 Bb1q' Bb1' | F2 Ab2 B2 D3`, 84);
  ride(72, 32, -4); kit(72, `......s.|k.......|...s....|......g.|........|......g.|....s...|..g.....|........|......s.|k.......|..g...s.|........|........|....s..k|.s...s..|........|......g.|....g...|......s.|........|.......k|..s.....|...sg.sS`, -4); kit(96, `C.S....S|....s...|S.S....S|....s..k|........|.......S|....S.S.|.s.SsHlK`, -4);

  // fours
  play('trumpet', 104, `rq D5e Eb5 F5 F#5 G5 A5 | Bb5q.> Ab5e F5 D5 C5 Bb4 | A4 C5 E5 F5 E5q^ re C5e | Eb5> Db5 B4 Ab4o G4q' rq`, 88, { lay: 22 });
  play('grand', 112, `D5t Eb5 F5 G5 F5 D5 Bb4e C5 D5 Bb4 | C5t D5 Eb5 F5 Eb5 C5 Ab4e Bb4 C5 Ab4 | A4e F5 E5 C5 A5q^ rq | Ab5e F5 Eb5 B4 Bb4 Ab4 F4> r`, 82, { lay: 12, legato: .02 }); comp('grand', 112, `......x.|......x.|......x.|x.......`, 48, { n: 3, lo: 46, hi: 65, aim: 55 });
  play('trombone', 120, `rq B3e Eb4 Gb4q. F4e | Eb4q Db4e B3 Ab3 Bb3> rq | Db4e Bb3 Db4 F4 Ab4q^ F4^ | Gb4t F4 Eb4 Db4e Bb3 Gb3q' rq`, 88, { lay: 24 });
  play('trumpet', 128, `G5q^ G5^ re F5e D5 Bb4 | C5 Eb5 D5 Bb4o C5q' rq`, 92); play('trombone', 130, `F4q^ F4^ re E4e C4 A3 | B3 Db4 Eb4 F4 Ab4> -e rq`, 92);
  comp('grand', 104, `..x....x|........|..x.....|....x..x`, 56, { n: 3 }); comp('grand', 120, `x.......|......x.|x.......|......x.`, 54, { n: 3 }); comp('grand', 128, `X.X.....|......x.|X.X.....|......X.`, 58, { n: 3 });
  walk(104, `Eb2q F2 G2 Bb2 | Ab2 Gb2 Eb2 C2 | D2 F2 A2 Ab2 | G2q' rq rh`, 86); walk(112, `Eb3q D3 Bb2 G2 | Ab2 C3 Bb2 Eb2 | D2 A2 F2 Ab2 | G2q' rq rh`, 84); walk(120, `Ab2q Eb2 B2 Ab2 | Db3 B2 Ab2 G2 | Gb2 Db2 Bb1 Db2 | Eb2q' rq rh`, 86); walk(128, `Eb2q' Eb2' G2 Bb2 | Ab2 C3 Gb2 Eb2 | D2q' D2' F2 A2 | G2q' rq rh`, 88);
  for (const at of [104, 112, 120, 128]) { ride(at, 3, 2); kit(at + 3, `r.r.....`, 4); } kit(104, `y.......|......s.|..s.....|........`, -2); kit(112, `y.......|......s.|k.......|........`, -4); kit(120, `y.......|......s.|k.....s.|........`, -2); kit(128, `S.S.....|......s.|S.S.....|........`);
  for (const at of [108, 116, 124, 132]) kit(at, `..t...t.|..t...t.|..t...t.|..t...t.`, 4);
  kit(107, `......ss`, -4); kit(108, `S.S....m|M.m.l..S|S.gS.gHhmLlf|F..K..S.....`, 14); kit(108, `k.k.....|......k.|k..k..k..k..|............`, 14);
  kit(116, `H.H....F|..M.m.l.|H.H....F|..SsSs!.`, 14); kit(116, `k.k....k|........|k.k....k|......K.`, 14);
  kit(124, `sgggSgggsggSggSg|gSggsgSggggSs.S.|SgkSgkHmkHmk|LlkLlkF.k!..`, 12); kit(124, `k.......k.......|....k.......k...|............|............`);
  kit(132, `C.......|....S.S.|S.sS.sH.mM.l|SSSHHHLLLFFF`, 14); kit(132, `K.......|....K.K.|k..k..k..k..|K..k..K..k..`, 12);

  // out from the bridge. The last cadence falls by half steps under one high F, and the knocks have the last word
  play('trumpet', 136, BRIDGE, 86); play('trombone', 136, COUNTER, 74); play('trumpet', 144, LAST + ` | -q rq A4q^ A4^ | rh Ab4q^ Ab4^ | rh G4q^ G4^ | re A4e C5 Eb5 G5> F#5 Eb5 C5 | V96 F5q^ F5^ rh | F5q^ F5^ rh | F5q^ F5^ rh | F5q^ F5^ re Bb4e D5 F5 | G5q^ F5^ R | R`, 90);
  play('trombone', 144, UNDER.split(' | ').slice(0, 6).join(' | ') + ` | -q rq F4q^ F4^ | rh F4q^ F4^ | rh Eb4q^ Eb4^ | R | A4q^ A4^ rh | Ab4q^ Ab4^ rh | G4q^ G4^ rh | Gb4q^ Gb4^ rh | D4q^ D4^ R | R`, 80);
  walk(136, `Ab2q B2 Eb3 D3 | Db3 B2 Ab2 G2 | Gb2 Bb2 Db3 Bb2 | Eb3 Db3 Gb2 Eb2 | D2 F2 A2 Ab2 | G2 F2 Eb2 Db2 | C2 G2 F2 A2 | F2 C2 E2 B1 | Eb2q' Eb2' G2 Bb2 | Ab2 Gb2 F2 Eb2 | D2q' D2' F2 A2 | G2 F2 Eb2 Db2 | C2 D2 Eb2 E2 | F2 A2 C3 Eb3 | D3 C3 A2 F2 | G2 B2 Db3 B2 | C3 Bb2 G2 Eb2 | F2 Eb2 C2 Eb2 | D2q' D2' A2 F2 | Db2q' Db2' Ab2 F2 | C2q' C2' G2 Eb2 | B1q' B1' F#2 A2 | Bb1q' Bb1' rh | R | rh D2q' Bb1'`, 86);
  comp('grand', 136, `..o.....|...x..x.|..o.....|.....x..|..o...x.|...o....|..o.x...|x..o....|X.X....O|......x.|X.X....O|......x.|...o....|..o....O|....X.X.|....X.X.|....X.X.|..x.....|X.X..x..|X.X..x..|X.X..x..|X.X.....|X.X.....`, 60);
  play('grand', 160, `rh D4+G+Bb+F5q^ D4+G+Bb+F5^`, 46); ride(136, 22, 2); kit(136, `C.......|.....g..|...s....|......s.|........|..g..s..|......s.|..sgS.Hf|S.S....S|......s.|S.S....S|......s.|...g....|..s....S|....S.S.|....S.S.|....S.S.|..s..sSF|S.S...k.|S.S...k.|S.S...k.|S.S.sSHF|C.!.....|........|....s.s.`, -4); kit(158, `K.K.....|........|....k.k.`);
  return S.done();
}
