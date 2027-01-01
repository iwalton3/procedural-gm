import { band } from './swing.mjs';
export const MIX = { acoustic: 4 };
export const TITLE = 'Lemon, No Ice', ABOUT = 'A bossa nova for flute and nylon guitar. The tune keeps squeezing one sour note, a half step under where it should be, and the last one is held on purpose.', BPM = 132, BEATS = 404, BAR = 4, WET = 1.1;
const A1 = 'D^7 | % | Gm6 | % | F#m7 | Fo7 | Em7r | A7b9', A2 = 'D^7 | D7#11 | G^7 | Gm6 | F#m7 | B7alt | Em7 A13b9 | D^7', B = 'F^7 | % | Fm7r | Bb7 | Eb^7 | % | Em7b5 | A7alt', A3 = 'D^7 | D7#11 | G^7 | Gm6 | F#m7 | F7#11 | Em7 Eb7#11 | D^7';
const TUNE1 = `F#5q. F5e F#5q. A5e | -h re E5e F#5 E5 | E5q. Eb5e E5q. G5e | -h re D5e E5 D5 | C#5q. C5e C#5q. E5e | -q D5q B4 Ab4 | G4q. B4e D5q. F#5e | -q E5e C#5 Bb4q rq`;
const TUNE2 = `F#5q. F5e F#5q. A5e | -q. G#5e A5q. C6e / | B5q. A#5e B5q. D6e | -q Bb5q. A5e G5 E5 | A5h re G#5e A5 E5 | G5q. D#5e -q C5e D#5 | F#5q. G5e F#5 E5 C#5 B4 | C#5h. rq`;
const TUNE3 = `rq C5e E5 G5q. A5e | -h. G5e E5 | Ab5w | -q G5q. F5e D5 C5 | rq Bb4e D5 F5q. G5e | -h. F5e D5 | G5h. rq | rq F5q. Eb5e C#5 Bb4`;
const TUNE4 = `F#5q. F5e F#5q. A5e | -q. G#5e A5q. C6e / | B5q. A#5e B5q. D6e | -q. C#6e D6 Bb5 A5 G5 / | A5h. re E5e | G5q. A5e -q D5q | F#5q. B5e A5q. F5e | E5h. rq`;

export function song() {
  const S = band(132, BPM, { swing: .5, mix: { upright: .56, guitar: .72 } }), { play, walk, comp, kit, loop } = S, even = { even: true };
  S.changes(0, 'D^7 | Eb^7#11 | D^7 | Eb^7#11 | D^7 | Eb^7#11 | D^7 | A7b9'); S.changes(8, A1); S.changes(16, A2); S.changes(24, B); S.changes(32, A3); S.changes(40, A1); S.changes(48, A2); S.changes(56, B); S.changes(64, A3); S.changes(72, B); S.changes(80, A3); S.changes(88, 'D^7 | Eb^7#11 | D^7 | Eb^7#11 | D^7 | Eb^7#11 | D^7 | Eb^7#11 | D^7 | Eb^7#11 | D^7 | % | %');

  // guitar alone, then bass, then the stick
  const G = (at, bars, list, vel, o) => comp('guitar', at, Array.from({ length: bars }, (_, i) => list[i % list.length]).join('|'), vel * .85, { aim: 61, lo: 52, hi: 71, lay: 0, roll: 7, long: .92, ...o }), sway = [`o..o..o.`, `.o..o.xo`, `o..o..o.`, `.o.x..o.`];
  G(0, 8, sway, 84); walk(2, `D2q. D2e -h | Eb2q. Bb2e -h | D2q. A2e -q A2 | Eb2q. Bb2e -h | D2q. A2e -q D2 | A1q. E2e -q G2`, 78, { ahead: 2 }); loop(4, 4, [`P..P..P.`, `..P..P..`], -10);
  // the flute has the tune
  play('flute', 8, TUNE1, 78, { lay: 14 }); play('flute', 16, TUNE2, 82, { lay: 14 }); play('flute', 24, TUNE3, 74, { lay: 14 }); play('flute', 32, TUNE4, 84, { lay: 14 });
  G(8, 16, sway, 76); G(24, 8, [`o...o...`, `.o..o...`, `o..o..o.`, `.o..x.o.`], 70); G(32, 8, sway, 78);
  walk(8, `D2q. A2e -q A2e D2 | D2q. A2e -h | G2q. D3e -q D3e G2 | G2q. D2e -h | F#2q. C#3e -q C#3 | F2q. B2e -q B2 | E2q. B2e -q B2e E2 | A2q. E2e -q Bb1
    | D2q. A2e -q A2e D2 | D2q. A2e -q F#2 | G2q. D3e -q B2 | G2q. D2e -q E2 | F#2q. C#3e -q F#2 | B1q. F2e -q B1e D#2 | E2q. B2e A2q. A2e | D2q. A2e -q E2
    | F2q. C3e -q C3e F2 | F2q. C3e -q A2 | F2q. C3e -q C3 | Bb2q. F2e -q D2 | Eb2q. Bb2e -q Bb2e Eb2 | Eb2q. Bb2e -q G2 | E2q. Bb2e -q E2 | A2q. Eb2e -q C#2
    | D2q. A2e -q A2e D2 | D2q. A2e -q F#2 | G2q. D3e -q D3 | G2q. D2e -q E2 | F#2q. C#3e -q F#2 | F2q. C3e -q F2 | E2q. B2e Eb2q. Eb2e | D2q. A2e -q A1`, 80, { ahead: 2 });
  loop(8, 32, [`P..P..P.`, `..P..P..`], -6); loop(8, 32, [`XxxxXxxx`, `XxxxXxxo`, `XxxxXxxx`, `XxxxXxXx`], 0, even); loop(8, 32, [`k..kk..k`], 2); kit(39, `......gs`, 4);

  // the guitar takes it apart, with an electric piano holding the door
  play('guitar', 40, `v84 re A4e C#5 D5 E5q. C#5e | -q A4q. F#4e A4 B4 | Bb4q. A4e Bb4 D5 E5q | -e D5e Bb4 G4 E4q rq | re E4e F#4 A4 C#5q. E5e | D5 B4 Ab4 F4 Ab4 B4 D5 F5 | E5q. D5e B4 G4 F#4 G4 | C#5> Bb4 G4 E4 C#4q rq
    | V94 A4+F#5q. G#4+F5e A4+F#5q. C#5+A5e | -q. B4+G#5e C5+A5q. E5+C6e | D5+B5q. C#5+A#5e D5+B5q rq | re E5e G5 Bb5> A5 G5 E5 D5 | C#5 E5 A5 G#5 F#5q. E5e | D#5 F5 G5 C6> B5q. A5e | G5 F#5 D5 B4 C#5 E5 Bb5 A5 | F#5h. rq
    | v80 C5q. E5e -q G5q | A5q. G5e E5 C5 D5 E5 | Eb5q. C5e Ab4 G4 Ab4 C5 | D5q. Eb5e F5 D5 C5 Ab4 | Bb4q. D5e -q F5q | G5q. F5e D5 Bb4 C5 D5 | V98 Bb4 D5 E5 G5 Bb5q> A5e G5 | F5 Eb5 C#5 Bb4 G4 F4 C#5q
    | v96 re D5e F#5 A5 C#6q.> B5e | A5 G#5 F#5 E5 C5 E5 G#5 A5 | B5q B5e> A5 F#5 D5 B4 A4 | Bb4 D5 E5 A5 G5q. E5e | V80 E5 C#5 A4 F#4 G#4 A4 C#5 E5 | G5q D5e B4 A4 G4 Eb4q' | F#4e G4 B4 D5 Db5 A4 G4 F4 | F#4h. rq`, 84, { lay: 16, legato: .1 });
  comp('epiano', 40, `..o.....|.....o..|..o.....|........|..o.....|...o....|..o...o.|....o...|......o.|...o..o.|......o.|o.......|..o...o.|...o....|o...o...|..o..o..|o.......|......x.|o.......|......x.|o.......|......x.|o.......|..o.....|..x..x..|x..x....|..x..x..|x..x....|..o...o.|...o....|o...o...|..o.....`, 58, { n: 3, aim: 57, lay: 2 });
  walk(40, `D2q. A2e -q A2e D2 | D2q. F#2e -q A2 | G2q. D3e -q G2 | G2q. D2e -q G2 | F#2q. C#3e -q A2 | F2q. B2e -q F2 | E2q. B2e -q G2 | A2q. E2e -q C#2
    | D2q. A2e -q D3 | C3q. A2e -q F#2 | G2q. D3e -q B2 | Bb2q. G2e -q D2 | F#2q. C#3e -q F#2 | B1q. F2e -q D#2 | E2q. B2e A2q. A1e | D2q. A2e -q E2
    | F2q. C3e -q A2 | F2q. C3e -q F2 | Ab2q. C3e -q F2 | Bb2q. F2e -q D2 | Eb2q. Bb2e -q G2 | Eb2q. Bb2e -q D3 | E2q. Bb2e -q G2 | A2q. Eb2e -q C#2
    | D2q. A2e -q A2e D2 | D2q. A2e -q C3 | B2q. G2e -q D2 | G2q. D2e -q E2 | F#2q. C#3e -q F#2 | F2q. C3e -q B2 | E2q. B2e Eb2q. Bb1e | D2q. A2e -q E2`, 82, { ahead: 2 });
  loop(40, 24, [`p..P..p.`, `..P..P..`], -4); loop(40, 24, [`Xxxxxxxx`, `XxxxxxXx`], -3, even); loop(40, 32, [`k..kk..k`], 2); loop(64, 8, [`R.rRr.Rr`, `R.rRr.rR`], 0, even); loop(64, 8, [`P..P..P.`, `..P..P..`], 0); loop(64, 8, [`..T...T.`], 0); kit(55, `.....g.s`, 4); kit(63, `....ssSS`, 2); kit(71, `......s.`, 6);

  // the flute again from the bridge, the guitar answering
  play('flute', 72, TUNE3.replace('Ab5w', 'Ab5h. Bb5e Ab5'), 80, { lay: 14 }); play('flute', 80, TUNE4.replace('A5h. re E5e', 'A5q. B5e C#6q. E5e'), 90, { lay: 14 }); G(72, 8, [`o...o...`, `.o..o...`, `o..o..o.`, `.o..x.o.`], 72); G(80, 8, sway, 82); comp('epiano', 72, `o.......|........|o.......|........|o.......|........|o.......|o.......|..x..x..|x..x....|..x..x..|x..x....|......o.|......o.|o...o...|..o.....`, 52, { n: 3, aim: 55 });
  walk(72, `F2q. C3e -q C3e F2 | F2q. C3e -q A2 | F2q. C3e -q Ab2 | Bb2q. F2e -q D2 | Eb2q. Bb2e -q Bb2e Eb2 | Eb2q. Bb2e -q G2 | E2q. Bb2e -q E2 | A2q. Eb2e -q C#2 | D2q. A2e -q A2e D2 | D2q. A2e -q F#2 | G2q. D3e -q D3 | G2q. D2e -q E2 | F#2q. C#3e -q F#2 | F2q. C3e -q F2 | E2q. B2e Eb2q. Eb2e | D2q. A2e -q A2`, 82, { ahead: 2 });
  loop(72, 16, [`P..P..P.`, `..P..P..`], -4); loop(72, 8, [`XxxxXxxx`], 0, even); loop(80, 8, [`R.rRr.Rr`, `R.rRr.rR`], 0, even); loop(80, 8, [`..T...T.`], 0); loop(72, 16, [`k..kk..k`], 3); kit(79, `....gsSS`, 2); kit(80, `c.......`, -4);

  // two chords a half step apart, and the sour note left hanging
  play('flute', 88, `v78 R | re Bb5e A5 G5 F5q' rq | R | re D6e C6 A5 G5q' rq | v72 F#5q. F5e F#5q. A5e | -h rh | F#5q. F5e F#5q rq | rh F5q. G5e | V62 F#5q. F5e F#5q rq | R | v64 F5w | F#5w | -h rh`, 78, { lay: 18 });
  play('epiano', 88, `v58 rh re A5e F#5 E5 | R | rh re C#6e A5 F#5 | R2 | re Bb4e D5 F5 A5q' rq | R | re D5e F5 A5 Bb5q' rq | R2 | R3`, 66, { lay: 12, legato: .1 }); play('guitar', 98, `A3+C#4+E4+F#4w | A3+D4+F#4+C#5w | -h rh`, 60, { legato: .3 });
  G(88, 10, sway, 76); walk(88, `D2q. A2e -q D2 | Eb2q. Bb2e -q Eb2 | D2q. A2e -q D2 | Eb2q. Bb2e -h | D2q. A2e -q D2 | Eb2q. Bb2e -q Eb2 | D2q. A2e -h | Eb2q. Bb2e -h | D2q. A2e -h | Eb2w | rw | D2w | -h rh`, 80, { ahead: 2 });
  loop(88, 9, [`P..P..P.`, `..P..P..`], -8); loop(88, 8, [`XxxxXxxx`], -5, even); loop(88, 9, [`k..kk..k`], 0); kit(98, `..p..p..`, -14); kit(99, `.c..`, -20);
  return S.done();
}
