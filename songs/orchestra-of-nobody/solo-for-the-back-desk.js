// E flat major, slow. The motif holds a note, turns, and reaches up: a fourth, a tritone, a sixth. Only in the last bar does it dare an octave.
import { sheet, rubato, keys } from '../../src/score.js';
export const TITLE = 'Solo for the Back Desk', ABOUT = 'The cellist who always sits furthest from the audience has the tune for once. It starts inside the harmony, comes out, and goes back in.', BPM = 54, BAR = 4, WET = 1.9;
const TUNE = ['G3:2 F3:.5 G3:.5 C4:1', 'Bb3:2.5 Ab3:.5 G3:1', 'Ab3:2 G3:.5 Ab3:.5 D4:1', 'C4:2.5 Bb3:.5 Ab3:1', 'Bb3:2 Ab3:.5 Bb3:.5 G4:1', 'F4:1.5 Eb4:.5 D4:1 C4:1', 'Bb3:1.5 C4:.5 Ab3:1 F3:1', 'G3:3 r:1'];
const FIRST = ['Eb5:4', 'D5:2 C5:2', 'C5:2 B4:2', 'C5:4', 'Eb5:4', 'Eb5:4', 'G5:2 F5:2', 'Eb5:4'], SECOND = ['Bb4:2 Ab4:2', 'Bb4:4', 'Ab4:2 G4:2', 'G4:2 Ab4:2', 'G4:4', 'Ab4:2 G4:1 F4:1', 'Bb4:4', 'Bb4:4'];
const VIOLA = ['Eb4:4', 'F4:2 G4:2', 'F4:2 D4:2', 'Eb4:2 F4:2', 'Eb4:4', 'C4:4', 'Eb4:2 D4:2', 'Eb4:4'], LOW = ['Eb3:2 C3:2', 'D3:2 E3:2', 'F3:4', 'Eb3:2 D3:2', 'Db3:4', 'C3:2 A2:2', 'Bb2:4', 'Eb3:4'];
// a new bow every two bars. The first violins and the basses change on the odd ones, so that the sound never stops all at once
const breathe = (bars, from = 0, to = 8, odd = 0) => bars.slice(from, to).map((b, i) => (i && i % 2 === odd ? '/ ' : '') + b).join(' | '), beating = s => s.split(' ').map(w => { const [n, d] = w.split(':'); return `${n}:.5 `.repeat(d * 2); }).join('');
const plain = s => s.replaceAll('|', ' ');
let length = 0;
export function song() {
  const S = sheet(54), { add, solo, section } = S, P = {};
  for (const [name, ch, seat, desks, wide] of [['v1', 'violin', -.55, 3, .3], ['v2', 'violin', -.25, 2, .2], ['va', 'viola', .1, 2, .2], ['vc', 'cello', .42, 2, .24], ['cb', 'bass', .6, 1, .1]]) P[name] = (bar, text, vel, o) => section(ch, bar * 4, plain(text), vel, { seat, desks, wide, ...o });
  const { v1, v2, va, vc, cb } = P, me = (bar, text, vel, o) => solo('cello', bar * 4, plain(text), vel, o), harp = (bar, beat, list, vel, gap = .25, d = 4) => keys(list).forEach((k, i) => add('harp', bar * 4 + beat + i * gap, d, k, vel - (i % 3 ? 5 : 0)));

  // 0: the end of the tune, as a hymn. The cellos have it, in the middle, where nobody looks
  v1(0, breathe(FIRST, 4, 8, 1), 58, { to: 52 }); v2(0, breathe(SECOND, 4), 56, { to: 50 }); va(0, breathe(VIOLA, 4), 56, { to: 50 }); vc(0, breathe(TUNE, 4), 66, { to: 58 }); cb(0, breathe(LOW, 4, 8, 1), 62, { up: -12, to: 56 });
  // 4: one of them goes on alone
  me(4, breathe(TUNE), 88, { to: 96 }); v2(4, breathe(SECOND, 0, 7) + ' | Bb4:2 G4:2', 46, { to: 54 }); va(4, breathe(VIOLA, 0, 7) + ' | Eb4:2 D4:2', 48, { to: 56 }); cb(4, breathe(LOW, 0, 7, 1) + ' / | Eb3:2 B2:2', 54, { up: -12, to: 60 }); v1(8, 'Eb5:4 / | Eb5:4 | G5:2 F5:2 / | Eb5:2 F5:2', 44, { to: 56 });
  // 12: C minor, a pulse underneath, and every two bars it sinks a tone
  me(12, 'C4:2 B3:.5 C4:.5 G4:1 | F4:1.5 Eb4:.5 Db4:1 C4:1 / | Db4:2 C4:.5 Db4:.5 Ab4:1 | Gb4:1.5 F4:.5 Eb4:1 Db4:1 | Eb4:2 r:2', 98, { to: 90 }); v1(12, 'G5:3 Eb5:1 | F5:2 / Eb5:2 | F5:3 Db5:1 / | Db5:2 Fb5:2', 62, { to: 50 });
  va(12, beating('G3:4 Ab3:2 F3:2') + '/ ' + beating('F3:4 Bb3:4'), 60, { to: 48 }); vc(12, beating('Eb3:4 Db3:2 C3:2') + '/ ' + beating('Db3:8'), 60, { to: 48 }); cb(12, 'C2:4 / | Db2:2 A1:2 | Bb1:3 F2:1 / | Gb2:2 Gb1:2', 66, { to: 54 });
  // 16: C flat, as far from the audience as it gets. The violins remember how the tune began
  v1(16, 'Eb5:2 Db5:.5 Eb5:.5 Ab5:1 | Gb5:2.5 Fb5:.5 Eb5:1 / | D5:4 | D5:1 C5:.5 D5:.5 Ab5:2', 54, { to: 88 }); v2(16, 'Cb5:4 / | Db5:2 Ab4:2 | Bb4:4 / | Bb4:1 Ab4:.5 Bb4:.5 F4:2', 48, { to: 82 }); va(16, 'Gb4:2 Fb4:2 | Db4:2 Eb4:2 / | F4:4 | F4:2 D4:2', 48, { to: 80 }); vc(16, 'Cb3:2 Ab2:2 | Bb2:2 Cb3:2 / | Bb2:4 | Bb2:4', 52, { to: 84 }); cb(16, 'Cb2:2 Ab1:2 / | Bb1:2 Cb2:2 | Bb1:4 / | Bb1:4', 54, { to: 84 });
  harp(16, 0, 'Cb3 Gb3 Cb4 Eb4 Gb4 Cb5 Eb5', 52); harp(17, 0, 'Bb2 Gb3 Db4 Gb4 Db5 Gb5', 48); me(18, 'Ab3:2 G3:.5 Ab3:.5 D4:1 | Bb3:1 Ab3:.5 Bb3:.5 F4:1 Ab4:1', 88, { to: 106 }); harp(19, 1, 'Bb2 F3 Ab3 Bb3 D4 F4 Ab4 Bb4 D5 F5 Ab5 Bb5', 58, .25);
  // 20: everyone has it, except the soloist, who runs beneath
  v1(20, breathe(TUNE, 0, 7), 106, { up: 24, to: 98 }); v2(20, breathe(TUNE, 0, 7), 98, { up: 12, to: 88 }); va(20, breathe(FIRST, 0, 7, 1), 92, { up: -12, to: 84 }); vc(20, breathe(LOW, 0, 7), 96, { to: 84 }); cb(20, breathe(LOW, 0, 7, 1), 94, { up: -12, to: 84 });
  me(20, 'Bb3:.5 Eb4:.5 G4:1 Ab4:1 Eb4:1 | F4:1 D4:1 G4:1 Bb4:1 / | Ab4:1.5 F4:.5 G4:1 F4:1 | Eb4:1 G4:1 F4:1 Ab4:1 / | G4:1 Eb4:1 G4:1 Bb4:1 | Ab4:1.5 G4:.5 F4:1 Eb4:1 / | Eb4:2 D4:2', 112, { to: 96 });
  for (const [b, list] of [[20, 'Eb2 Bb2 Eb3 G3 Bb3 Eb4 G4 Bb4'], [22, 'F2 C3 F3 Ab3 C4 F4 Ab4 C5'], [24, 'Db3 G3 Bb3 Eb4 G4 Bb4 Eb5 G5']]) harp(b, 0, list, 78, .25);
  // 27: the cadence goes elsewhere, and one cello is left talking
  for (const [k, v] of [['Cb3', 66], ['Gb3', 60], ['Cb4', 58], ['Eb4', 60], ['Gb4', 62], ['Eb5', 54]]) add('strings', 108, 7.5, keys(k)[0], v, .016, [0, -16]); add('harp', 108, 5, keys('Cb2')[0], 62); me(27, 'r:1 Eb4:1 Db4:.5 Eb4:.5 Bb4:1 | Ab4:1.5 Gb4:.5 F4:.5 Eb4:.5 D4:1 / | Cb4:1.5 Ab3:.5 F3:1 D3:1', 92, { to: 68 }); add('pizz', 118, 1, keys('Bb2')[0], 48);
  // 30: the hymn again, with the tune back in the middle and one violin above it
  me(30, breathe([...TUNE.slice(0, 4), 'Bb3:2 Ab3:.5 Bb3:.5 Bb4:1', 'Ab4:1.5 G4:.5 F4:1 Eb4:1', TUNE[6], 'G3:4']), 78, { to: 74 }); solo('violin', 120, plain(breathe(FIRST, 0, 8, 1)), 43, { to: 47 }); v2(30, breathe(SECOND), 44, { to: 46 }); va(30, breathe(VIOLA), 46, { to: 46 }); cb(30, breathe(LOW, 0, 8, 1), 52, { up: -12, to: 52 });
  // 38: a long E flat, two more tries, and the octave
  me(38, 'G3:2 F3:.5 G3:.5 C4:1 | Bb3:3 r:1 | G3:2 F3:.5 G3:.5 Cb4:1 | Bb3:3 r:1 | G3:1 F3:.5 G3:.5 G4:6', 74, { to: 60 }); cb(38, 'Eb2:4 / Eb2:8 / Eb2:8 / Eb2:3', 50, { to: 40 }); v2(38, 'Bb4:2 Ab4:2 | G4:4 / | Bb4:2 Ab4:2 | G4:4 / | Bb4:7', 42, { to: 36 }); va(38, 'Eb4:6 / Eb4:8 / | Eb4:9', 42, { to: 36 }); vc(42, 'r:2 G3:5', 42);
  solo('violin', 152, 'Eb5:7 / Eb5:9 / G5:7', 44, { to: 34 }); harp(39, 0, 'Eb3 Bb3 Eb4 G4 Bb4', 44); harp(41, 0, 'Eb3 Bb3 Eb4 G4 Bb4', 42); harp(42, 2, 'Eb2 Bb2 Eb3 G3 Bb3 Eb4 G4 Bb4 Eb5 G5', 44, .22, 6);
  length = rubato(S.N, 176, [[0, .92], [14, .96], [16, .86], [18, 1], [44, 1], [47, .9], [49, 1.1], [62, 1.02], [68, .92], [72, .96], [79, 1.08], [80, .98], [96, 1], [100, .9], [104, .96], [108, .84], [118, .74], [120, .9], [146, .94], [150, .82], [154, .92], [168, .8], [176, .68]]);
  return S.done();
}
song(); export const BEATS = Math.ceil(length);
