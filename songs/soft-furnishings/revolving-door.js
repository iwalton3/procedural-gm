// F, A flat, B, D and F again: a minor third apart, because one diminished chord (G B flat D flat E) is the way into all four. The door is that chord, and it is written once.
// The bass of the tune climbs by half steps for six bars. The slow tune of bar 48 was made to go against the quick one, and does at bar 66.
import { orchestra } from './ceiling.mjs';
export const TITLE = 'Revolving Door', ABOUT = 'A brisk piece for woodwind and plucked strings. A diminished chord has four ways out: the tune keeps going round in the same one, and each time it steps out into another key.', BPM = 152, BAR = 4, WET = 1.2, MIX = { acoustic: 10, pizz: -6, flute: 2, harp: -2 };
const HEAD = `F5q' F5q' E5e F5 G5 F5 | A5q. G5e F#5q D5e E5 | G5q' G5q' F5e G5 A5 G5 | Bb5q. A5e G#5q E5e F#5 | A5q' A5q' G5e A5 Bb5 A5 |`, ONE = HEAD + `D6q. C6e A5q F5 | G5e A5 Bb5 G5 E5q' C5q' | F5h rq C5e D5`, TWO = HEAD + `D6q. C6e Db6q. Bb5e | A5q. F5e G5q. E5e | F5q' C5q' F5q' rq`;
const SLOW = `C5h. A4q | D5h C5h | Bb4h. D5q | E5h D5h | C5h. E5q | F5h D5h | C5q. D5e E5q G5 | F5h. rq`, UNDER = `A3w | A3 | Bb3 | Bb3h B3 | C4w | D4w | C4h Bb3 | A3h. rq`;
const HARM1 = 'F6 | F6 D7/F# | Gm7 | C7 E7/G# | Am7 | Bb^7 Bm7b5 | F6/C C9 | F6', HARM2 = 'F6 | F6 D7/F# | Gm7 | C7 E7/G# | Am7 | Bb^7 Bbm6 | F6/C C9 | F6';
const BASS1 = `F2q' r C3' r | F2' r F#2' r | G2' r D3' r | C3' r G#2' r | A2' r E3' r | Bb2' r B2' r | C3' r C2' r | F2' r C2' r`, BASS2 = BASS1.replace(`Bb2' r B2' r | C3' r C2' r | F2' r C2' r`, `Bb2' r Db3' r | C3' r C2' r | F2' C2' F2' r`);
function write() {
  const O = orchestra(152, BPM), { line, pluck, chart, voices, bowed, comp, loop, kit, at, put, roll } = O;
  const v1 = (b, t, v, o) => line('violin', b, t, v, { desks: 4, seat: -.55, ...o }), v2 = (b, t, v, o) => line('violin', b, t, v, { desks: 3, seat: -.2, wide: .24, ...o }), va = (b, t, v, o) => line('viola', b, t, v, { desks: 2, seat: .14, wide: .2, ...o }), vc = (b, t, v, o) => line('cello', b, t, v, { desks: 2, seat: .4, wide: .2, ...o });
  // plucked strings under sixteen bars of the tune
  const under = (b, up, vel, { bars = 16, low = up, grid = '..x...x.' } = {}) => { pluck('pizz', b, BASS1, vel + 6, { up: low }); comp('pizz', voices(chart(b, HARM1, up), { lo: 55, hi: 74, aim: 64, top: ONE, from: b, up: up > 6 ? up - 12 : up }), b, Array(8).fill(grid).join('|'), vel - 6, { stab: 130, roll: 3, push: false }); if (bars > 8) { pluck('pizz', b + 8, BASS2, vel + 6, { up: low }); comp('pizz', voices(chart(b + 8, HARM2, up), { lo: 55, hi: 74, aim: 64, top: TWO, from: b + 8, up: up > 6 ? up - 12 : up }), b + 8, Array(7).fill(grid).join('|') + `|x...x...`, vel - 4, { stab: 130, roll: 3, push: false }); } };
  // the door: always these notes. out: the bass note that decides where it lets you out
  const door = (b, first, second, vel, out) => { line(first[0], b, `G5e Bb5 Db6 E6 Db6 Bb5 G5 E5 | G5q' rh.`, vel, { up: first[1] }); line(second[0], b + 1, `re E5e Db5 Bb4 G4 Bb4 rq`, vel - 2, { up: second[1] }); pluck('pizz', b, `G2q' rh. | G2q' r ${out}' r`, vel - 6); pluck('pizz', b, `G3+Db4+E4q' r r G3+Bb3+E4' | r Bb3+Db4+G4' r r`, vel - 16); };

  // 0: in off the street
  door(0, ['flute', 0], ['clarinet', 0], 74, 'C3'); pluck('pizz', 2, `F2q' r C3' r | F2' r C2' r`, 68); pluck('pizz', 2, `r A3+D4+F4' r A3+C4+F4' | r A3+D4+F4' r A3+C4+F4'`, 56);
  // 4: F major. Flute, then flute and clarinet in sixths and thirds, and the violins look round the corner
  line('flute', 3, `rh. C5e D5 | ` + ONE, 84); under(4, 0, 64); line('flute', 12, TWO, 86);
  line('clarinet', 12, `A4q' A4' G4e A4 Bb4 A4 | C5q. Bb4e A4q F#4e G4 | Bb4q' Bb4' A4e Bb4 C5 Bb4 | E5q. C5e B4q G#4e A4 | C5q' C5' B4e C5 D5 C5 | F5q. A5e F5q. Db5e | C5q. A4e Bb4q. G4e | A4q' A4' A4' r`, 74);
  v1(4, `R3 | R | R | R | rh re E6e C6 G5 | A5q' rh.`, 74); v1(12, `R | rh re D5e F#5 A5 | Bb5q' rh. | rh re E5e G#5 B5 | C6q' rh. | R | R | rq A5' F5' r`, 70); line('bassoon', 11, `rq C3e D3 E3 F3 G3 Bb3 | A3q' rh.`, 78);
  loop(4, 8, ['........|'.slice(0, 8)]); loop(12, 7, ['x...x...', 'x...x.x.']); loop(12, 7, ['..g...g.', '..g...gg']); kit(19, `k.k.k...`, 6);
  // 20: round once, and out into A flat, where the strings are
  door(20, ['clarinet', 0], ['bassoon', -12], 80, 'Eb3'); v1(21, `rh. C5e D5 | ` + ONE, 98, { up: 3 }); v2(21, `rh. C5e D5 | ` + ONE, 88, { up: -9 }); v1(30, TWO, 100, { up: 3 }); v2(30, TWO, 90, { up: -9 }); under(22, 3, 72, { low: 3 });
  line('horn', 22, UNDER.replace(' | C4h Bb3 | A3h. rq', ' / | C4h Bb3 | A3h. rq') , 58, { up: 3 }); line('horn', 30, `C4w | D4h D4 | D4w | E4h D4 | E4w / | F4h Db4 | C4h Bb3 | A3q' A3' A3' r`, 66, { up: 3 });
  line('flute', 22, `R | rh re A5e D6 F#6 | G6q' rh. | rh re G#6e E6 B5 | C6q' rh. | R | R | rq C6e D6 E6 F6 G6 E6`, 74, { up: 3 }); line('oboe', 30, TWO, 76, { up: 3 }); line('flute', 30, `F6q' rh. | rh re A5e D6 F#6 | G6q' rh. | rh re G#6e E6 B5 | C6q' rh. | F6w | A5q. F5e G5q. E5e | F6q' C6' F6' r`, 78, { up: 3 });
  loop(22, 15, ['..s...s.', '..s...sg', '..s...s.', '..s..gs.']); loop(22, 16, ['x...x...']); loop(22, 15, ['k...k...']); kit(37, `k.k.k...`, 6); kit(37, `s.s.S...`, 2);
  // 38: round again. B major is where they keep the bassoon
  door(38, ['flute', 0], ['clarinet', 0], 80, 'F#2'); under(40, 6, 64, { bars: 8, low: 6 - 12 }); line('bassoon', 39, `rh. C5e D5 | ` + ONE.replace(`F5h rq C5e D5`, `F5q' C5q' F5q' rq`), 98, { up: -18 }); pluck('marimba', 40, `rq C5e' A4' rh | rh re C5e A4 F#4 | rq D5e' Bb4' rh | rh re B4e G#4 E4 | rq E5e' C5' rh | R | rh rq Bb4e G4 | A4q' r C5' r`, 78, { up: 6 }); pluck('glock', 40, `R | rh rq A5q' | R | rh rq B5q' | R | R | rh. E5q' | F5q' r r r`, 58, { up: 18 });
  loop(40, 8, ['p...p.p.', '..p...p.'], -4);
  // 48: a slow tune on the same harmony. Cellos and a horn, then the violins take it round three corners
  const slow = chart(48, HARM1, 6), turn = 'G#m9 | C#13 | F#m9 | B13 | E^9 | A13 | D#m7 G#7b9 | C#m9 F#7b9', far = chart(56, turn); vc(48, SLOW, 100, { up: -18 }); line('horn', 48, SLOW, 62, { up: -18 });
  bowed(voices(slow, { n: 3, lo: 54, hi: 78, aim: 66 }), [['viola', .14, 2, 58], ['violin', -.2, 3, 58], ['violin', -.55, 3, 56]], { every: 16 }); pluck('pizz', 48, BASS1, 66, { up: -6 }); comp('harp', voices(slow, { n: 4, lo: 54, hi: 80, aim: 66 }), 48, Array(8).fill('..x...x.').join('|'), 50, { stab: 400, roll: 14, push: false }); line('flute', 54, `rh. F#6e E6 | D#6q. B5e G#5q F#5`, 60);
  const CORNERS = `D#5h. E5e D#5 | C#5q. B4e A#4h | C#5h. D5e C#5 | B4q. A4e G#4h / | B4h. C#5e D#5 | E5h F#5 | F#5q. E5e D#5q C5 | D#5h C#5q A#4`; v1(56, CORNERS, 92, { up: 12 }); v2(56, CORNERS, 86); bowed(voices(far, { n: 2, lo: 48, hi: 66, aim: 58, top: CORNERS, from: 56 }), [['cello', .4, 2, 66], ['viola', .14, 2, 64]], { every: 16 });
  pluck('pizz', 56, `G#2q' r D#3' r | C#3' r G#2' r | F#2' r C#3' r | B2' r F#2' r | E2' r B2' r | A2' r E2' r | D#2' r G#2' r | C#3' r F#2' r`, 68); line('clarinet', 56, `R | re A#4e C#5 F5 G#5q' r | R | re G#4e B4 D#5 F#5q' r | R | re F#4e A4 C#5 E5q' r | R | R`, 68); comp('harp', voices(far, { n: 4, lo: 54, hi: 80, aim: 66 }), 56, Array(8).fill('..x...x.').join('|'), 50, { stab: 400, roll: 14, push: false });
  loop(48, 8, ['..g...g.']); loop(56, 8, ['..s...s.', '..s...sg'], -4); loop(48, 16, ['x...x...'], -4);
  // 64: a longer push, and out into D major with everyone behind it
  door(64, ['flute', 0], ['clarinet', 0], 88, 'A2'); roll('timpani', at(64) + 4, 4, 45, 30, 78, 7); v1(65, `rh. C5e D5 | ` + ONE, 104, { up: -3 }); v2(65, `rh. C5e D5 | ` + ONE, 98, { up: -3 }); line('trumpet', 66, `F5q' rh. | A5q. G5e F#5q' r | G5q' rh. | Bb5q. A5e G#5q' r | A5q' A5' r A5' | D6q. C6e A5q F5 | r G5e' G5' G5q' G5' | F5q' r C5' r`, 88, { up: -3 });
  v1(74, TWO, 110, { up: 9 }); v2(74, TWO, 102, { up: -3 }); line('trumpet', 74, TWO, 96, { up: -3 }); line('flute', 74, TWO, 88, { up: 9 }); line('oboe', 66, ONE, 84, { up: -3 }); line('clarinet', 66, ONE, 76, { up: -3 });
  const SLOW2 = SLOW.replace('F5h D5h', 'F5h Db5h').replace('F5h. rq', `F5q' F5' F5' r`); for (const [b, tune, more] of [[66, SLOW, 0], [74, SLOW2, 8]]) { vc(b, tune, 104 + more, { up: -15 }); line('horn', b, tune, 96 + more, { up: -15 }); }
  under(66, 9, 78, { low: -3 }); pluck('upright', 66, BASS1 + '|' + BASS2, 78, { up: -3 }); va(66, UNDER, 76, { up: 9 }); va(74, `C4w | D4h D4 | D4w | E4h D4 | E4w | F4h Db4 | C4h Bb3 | A3q' A3' A3' r`, 80, { up: 9 });
  line('trombone', 74, `R | rh A3h | Bb3h. rq | Bb3h B3 | C4h. rq | D4h Db4 | C4h Bb3 | A3q' A3' A3' r`, 78, { up: -3 }); for (const [b, k, v] of [[66, 50, 80], [68, 40, 70], [70, 42, 70], [72, 45, 74], [74, 50, 86], [76, 40, 74], [78, 42, 74], [80, 45, 80], [81, 50, 82], [81.25, 45, 76], [81.5, 50, 88]]) put('timpani', at(b), 1.2, k, v);
  loop(66, 15, ['..S...S.', '..S...Sg', '..S...S.', '..S.ggS.']); loop(66, 15, ['X...X...', 'X...X.X.']); loop(66, 15, ['K...K...']); loop(74, 7, ['..J...J.']); kit(66, 'Z.......', -10); kit(74, 'Z.......'); kit(81, `K.K.K...`, 2); kit(81, `S.S.S...`); pluck('glock', 74, `F5q' rh. | A5h rh | G5q' rh. | Bb5h rh | A5q' rh. | D6h Db6 | A5h G5 | F5q' C5' F5' r`, 70, { up: 9 });
  // 82: it sticks, then lets go. The same pavement, the same flute
  door(82, ['oboe', 0], ['clarinet', 0], 76, 'G2'); line('bassoon', 84, `G3e E3 Db3 Bb2 G2q' r | r r r r`, 72); pluck('pizz', 85, `rh C3q' r`, 60);
  line('flute', 85, `rh. C5e D5 | ` + ONE.replace(`F5h rq C5e D5`, `F5h rh`), 82); under(86, 0, 60, { bars: 8 }); line('clarinet', 86, UNDER, 54, { up: 0 }); v1(92, `rh re Bb5e G5 E5 | A5q' rh.`, 62); loop(86, 8, ['..g...g.'], -4);
  // 94: one more person, going the other way
  line('clarinet', 93, `rh. C5e D5 | F5q' F5' E5e F5 G5 F5 | D5q' rh.`, 72, { up: -12 }); line('bassoon', 95, `rh. C4e D4 | F4q' F4' E4e F4 G4 F4 | Db4q' rh.`, 74, { up: -12 }); pluck('pizz', 94, `F2q' r C3' r | Bb2' r r r | F2' r C3' r | Db3' r r r`, 60); pluck('pizz', 94, `r A3+C4+F4' r A3+C4' | r Bb3+D4+F4' r r | r A3+C4+F4' r A3+C4' | r Bb3+Db4+F4' r r`, 48);
  line('flute', 98, `G5e Bb5 Db6 E6 Db6 Bb5 G5 E5 | F5q' rh.`, 60); pluck('pizz', 98, `C3q' rh. | rh F2+F3+C4+A4q' r`, 66); pluck('glock', 99, `rh F6q' r`, 48);
  return O.finish(100, [[0, .97], [4, 1], [47, 1], [48, .95], [56, .97], [64, 1], [66, 1.02], [81, 1.02], [83, .96], [85, .86], [86, .98], [94, .97], [98, .94], [99, .84], [100, .8]]);
}
export const song = () => write()[0], BEATS = write()[1];
