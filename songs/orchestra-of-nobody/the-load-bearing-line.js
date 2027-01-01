// A passacaglia in F minor. The ground is the bass of the album's title tune, in the minor and alone. Eight bars of three, fourteen times: it goes to the middle
// (bar 48), to the top (64), away (72), and comes back in the major (80), when we hear what it had been carrying.
import { sheet, rubato, keys } from '../../src/score.js';
export const TITLE = 'The Load-Bearing Line', ABOUT = 'A passacaglia: one bass line, played alone, holds up more and more of the orchestra until it turns out which tune it was built for.', BPM = 76, BAR = 3, WET = 2;
const GROUND = ['F3:2 Eb3:1', 'Db3:2 C3:1', 'Bb2:2 Db3:1', 'C3:3', 'Ab2:2 C3:1', 'Bb2:2 Ab2:1', 'G2:2 C3:1', 'F2:3'];
// Three lines that fit over it and over each other. SIGH is a chain of suspensions, and works underneath as well
const SIGH = ['r:1 C4:2', 'C4:1 Bb3:1 Ab3:1', 'Ab3:1 G3:1 F3:1', 'F3:1 E3:1 G3:1', 'C4:1.5 Bb3:.5 Ab3:1', 'Db4:2 C4:1', 'C4:1 Bb3:2', 'Ab3:3'];
const WALK = ['Ab3:1 F3:.5 G3:.5 Ab3:.5 C4:.5', 'Ab3:1 F3:.5 Bb3:.5 C4:.5 Eb4:.5', 'Db4:2 Bb3:1', 'C4:1 G3:.5 Ab3:.5 Bb3:.5 C4:.5', 'Eb4:1 C4:.5 Db4:.5 Eb4:.5 F4:.5', 'F4:1 Bb3:.5 Db4:.5 Eb4:1', 'Eb4:1 Db4:1 C4:1', 'C4:3'];
const CROWN = ['Ab5:3', 'F5:3', 'F5:2 Bb5:1', 'Ab5:1 G5:2', 'Ab5:1.5 Eb5:.5 Ab5:1', 'Bb5:1.5 Ab5:.5 F5:1', 'G5:2 E5:1', 'F5:3'];
const TUNE = ['A4:1 G4:.5 F4:.5 C4:1', 'D4:1.5 E4:.5 F4:1', 'Bb4:1 A4:.5 G4:.5 F4:1', 'G4:2 A4:.5 Bb4:.5', 'C5:1 Bb4:.5 A4:.5 F4:1', 'D4:.5 F4:.5 Bb4:2', 'A4:1 G4:.5 F4:.5 G4:.5 E4:.5', 'F4:3'];
const bright = bars => bars.map(b => b.replaceAll('Ab', 'A').replaceAll('Db', 'D').replaceAll('Eb', 'E'));
const SIGH2 = ['r:1 C4:2', 'C4:1 Bb3:1 A3:1', 'A3:1 G3:2', 'E3:2 G3:1', 'F3:2 A3:1', 'D4:3', 'D4:1 Bb3:2', 'A3:3'], WALK2 = ['A3:1 F3:.5 G3:.5 A3:.5 G3:.5', 'F3:1 D3:.5 G3:.5 C4:1', 'D4:2 Bb3:1', 'G3:1 C4:2', 'C4:1 C4:.5 D4:.5 E4:.5 F4:.5', 'F4:1 D4:2', 'F4:1 D4:1 C4:1', 'C4:3'];
// where a line breathes: not everybody at the same bar
const line = (bars, at = 4) => bars.map((b, i) => (i === at ? '/ ' : '') + b).join(' | '), plain = s => s.replaceAll('|', ' ');
let length = 0;
export function song() {
  const S = sheet(76), { add, solo, section, roll } = S, P = {};
  for (const [name, ch, seat, desks, wide] of [['v1', 'violin', -.55, 4, .32], ['v2', 'violin', -.24, 3, .26], ['va', 'viola', .12, 2, .22], ['vc', 'cello', .4, 3, .24], ['cb', 'bass', .58, 2, .16]]) P[name] = (bar, text, vel, o) => section(ch, bar * 3, plain(text), vel, { seat, desks, wide, ...o });
  for (const ch of ['flute', 'oboe', 'clarinet', 'bassoon', 'horn', 'trumpet', 'trombone']) P[ch] = (bar, text, vel, o) => solo(ch, bar * 3, plain(text), vel, o);
  const { v1, v2, va, vc, cb, flute, oboe, clarinet, bassoon, horn, trumpet, trombone } = P, drum = (bar, beat, k, v) => add('timpani', bar * 3 + beat, 2, k, v);
  const pluck = (bar, bars, vel, up = 0) => bars.forEach((b, i) => { let t = (bar + i) * 3; for (const w of b.split(' ')) { const [n, d] = w.split(':'); add('pizz', t, 1, keys(n)[0] + up, vel - (d === '1' ? 8 : 0)); t += +d; } });

  // 0: the line, alone. 8: the violas lean on it. 16: a third voice. 24: a fourth
  vc(0, line(GROUND), 70); cb(4, GROUND.slice(4).join(' | '), 62, { up: -12 });
  vc(8, line(GROUND), 56, { to: 60 }); cb(8, line(GROUND), 52, { up: -12, to: 56 }); va(8, line(SIGH, 5), 70);
  vc(16, line(GROUND), 58, { to: 64 }); cb(16, line(GROUND), 54, { up: -12, to: 60 }); v2(16, line(SIGH, 5), 72, { up: 12, to: 76 }); va(16, line(WALK, 3), 64, { to: 70 });
  vc(24, line(GROUND), 66, { to: 72 }); cb(24, line(GROUND), 62, { up: -12, to: 66 }); v1(24, line(CROWN), 72, { to: 84 }); v2(24, line(SIGH, 5), 66, { up: 12, to: 72 }); va(24, line(WALK, 3), 64, { to: 70 });

  // 32: an oboe has something to say about it. The bassoon agrees in the second half
  pluck(32, GROUND, 60); va(32, line(SIGH, 5), 48); oboe(32, 'r:1 C5:.5 Db5:.5 C5:.5 Ab5:.5 | F5:1.5 Eb5:.5 Db5:.5 C5:.5 | Db5:1 Bb4:.5 C5:.5 Db5:.5 F5:.5 | C5:1 E5:.5 F5:.5 G5:.5 Bb5:.5 / | Ab5:1.5 G5:.5 F5:.5 Eb5:.5 | F5:1 Db5:.5 Bb4:.5 C5:.5 Eb5:.5 | Eb5:1 Db5:.5 Bb4:.5 C5:.5 E4:.5 | F4:3', 102); bassoon(36, 'r:1 C4:1 F4:1 | Db4:1 Bb3:1 C4:1 | G3:1 Bb3:1 G3:1 | Ab3:3', 66);
  // 40: water over it: flute and clarinet by turns, and a harp
  const s = t => t.split(' ').map(w => w === '/' || w.includes(':') ? w : w + ':.25').join(' ');
  flute(40, s('F5 Ab5 C6 Ab5 F5 C5 Ab5 F5 Eb5:.9 / r:2.1 C6 Ab5 Eb5 Ab5 Db6 Bb5 F5 Bb5 Bb5 G5 Db5 G5 F5:.9 / r:2.1 E5 G5 Bb5 G5 C6 Ab5 Eb5 Ab5 C6 Bb5 Ab5 Eb5 F5:.9 / r:2.1 Eb6 C6 Ab5 C6 Eb6 C6 G5 C6 Db6 Bb5 F5 Bb5 G5 E5 Bb5 G5 Ab5:3'), 82);
  clarinet(40, s('r:2 C5 Ab4 Eb4 Ab4 Db5 Ab4 F4 Ab4 Bb4 F4 Db4 F4 Eb4:.9 / r:2.1 Bb4 F4 Db4 F4 C5 F4 C4 F4 G4 E4 C4 E4 G4:.9 / r:2.1 C5 Ab4 F4 Ab4 Db5 Bb4 F4 Bb4 Db5 F5 Db5 Bb4 C5:.9 / r:.1 G4:1 F4:1 E4:1 F4:3'), 78);
  GROUND.forEach((b, i) => { const t = (40 + i) * 3, k = keys(b.split(':')[0])[0]; add('harp', t, 3, k - 12, 58); add('harp', t + .03, 3, k, 50); if (b.includes(' ')) add('harp', t + 2, 2, keys(b.split(' ')[1].split(':')[0])[0], 46); }); va(40, line(SIGH, 5), 50); vc(44, GROUND.slice(4).join(' | '), 48, { to: 56 });

  // 48: the line moves inside, to the horn. New ground under it, and the violins hurry
  const inside = line(GROUND); horn(48, inside, 84, { up: 12, to: 98 }); va(48, inside, 74, { up: 12, to: 94 }); const under = 'Db3:2 C3:1 | Bb2:2 Ab2:1 | G2:2 E2:1 | F2:1 E2:2 / | F2:3 | Gb2:2 F2:1 | E2:2 C2:1 | Db2:2 C2:1'; vc(48, under, 74, { to: 98 }); cb(48, 'Db2:2 C2:1 | Bb1:2 Ab1:1 | G1:2 E1:1 | F1:1 E1:2 / | F1:3 | Gb1:2 F1:1 | E1:2 C1:1 | Db1:2 C1:1', 70, { to: 94 });
  const SETS = 'C5,F5,Ab5 C5,F5,Ab5 C5,Eb5,G5 Bb4,Db5,F5 Db5,F5,Bb5 C5,Eb5,Ab5 Db5,F5,Bb5 Db5,G5,Bb5 Db5,E5,G5 C5,F5,Ab5 C5,E5,G5 E5,G5,Bb5 F5,Ab5,C6 F5,Ab5,C6 F5,A5,C6 Gb5,Bb5,Db6 Gb5,Bb5,Db6 F5,Ab5,C6 E5,G5,Bb5 G5,Bb5,C6 G5,Bb5,Db6 F5,Ab5,Db6 Ab5,Db6,F6 G5,C6,F6'.split(' ').map(c => c.split(',')), weave = (from, to) => SETS.slice(from, to).map(([a, b, c]) => `${c}:.25 ${b}:.25 ${a}:.25 ${b}:.25`).join(' ');
  for (let h = 0; h < 4; h++) { v1(48 + h * 2, weave(h * 6, h * 6 + 6), 72 + h * 9, { to: 80 + h * 9 }); v2(48 + h * 2, SETS.slice(h * 6, h * 6 + 6).map(([, b, c]) => `r:.5 ${b}:.25 ${c}:.25`).join(' '), 70 + h * 8, { up: -12, to: 78 + h * 8 }); }
  bassoon(48, under, 74, { to: 90 }); clarinet(52, 'C5:2 A4:1 | Bb4:2 Ab4:1 | Bb4:2 Db5:1 | Ab4:2 G4:1', 72, { to: 88 }); oboe(52, 'F5:2 Eb5:1 | Db5:2 C5:1 | G5:2 E5:1 | F5:3', 78, { to: 92 }); roll('timpani', 162, 6, 48, 28, 92);

  // 56: the four voices of bar 24, in brass, and the strings sweep up to every bar line
  trumpet(56, line(CROWN), 98, { up: -12, to: 106 }); trumpet(56, line(CROWN), 92, { to: 100 }); horn(56, line(SIGH, 5), 100, { up: 12, to: 106 }); horn(56, line(WALK, 3), 94, { to: 100 }); trombone(56, line(GROUND), 102, { to: 108 }); cb(56, line(GROUND), 96, { up: -12, to: 104 }); vc(56, line(GROUND), 92, { to: 100 }); bassoon(56, line(GROUND), 86);
  const SWEEPS = [['Ab5', 'Eb5 F5 G5 Ab5'], ['Db6', 'Eb5 F5 G5 Ab5'], ['Bb5', 'F5 G5 Ab5 Bb5'], ['C6', 'E5 F5 G5 Bb5'], ['Ab5', 'F5 G5 Ab5 C6'], ['Db6', 'Eb5 F5 G5 Ab5'], ['Bb5', 'G5 Ab5 Bb5 C6'], ['Ab5', 'C5 Eb5 F5 Ab5']]; SWEEPS.forEach(([hit, run], i) => { v1(56 + i, `${hit}:1 r:1 ${s(run)}`, 96 + i); v2(56 + i, `${hit}:1 r:1 ${s(run)}`, 90 + i, { up: -12 }); });
  for (const [b, t, k, v] of [[56, 0, 41, 106], [57, 0, 49, 88], [58, 0, 46, 92], [59, 0, 48, 100], [59, 1, 48, 78], [59, 2, 48, 88], [60, 0, 44, 92], [61, 0, 46, 92], [62, 0, 43, 94], [62, 2, 48, 100], [63, 0, 41, 104]]) drum(b, t, k, v); roll('timpani', 190, 2, 41, 40, 90);

  // 64: and now it is on top, with the sighs underneath
  v1(64, line(GROUND), 116, { up: 36 }); flute(64, line(GROUND), 94, { up: 36 }); oboe(64, line(GROUND), 96, { up: 24 }); v2(64, line(GROUND), 104, { up: 24 }); trumpet(64, line(GROUND), 104, { up: 24 });
  const below = ['F3:1 Ab3:1 C4:1', ...SIGH.slice(1)]; vc(64, line(below), 108, { up: -12 }); cb(64, line(below), 102, { up: -24 }); trombone(64, line(below), 104); bassoon(64, line(below), 92, { up: -12 }); horn(64, line(WALK, 3), 100); va(64, line(WALK, 3), 96); clarinet(64, line(WALK, 3), 88, { up: 12 }); horn(64, 'F4:3 | F4:2 Eb4:1 | Db4:2 F4:1 | C4:3 / | Eb4:2 F4:1 | Db4:2 C4:1 | Eb4:1 Db4:1 E4:1 | F4:3', 92);
  add('acoustic', 192, 1, 49, 86); add('acoustic', 204, 1, 57, 66); for (const [b, t, k, v] of [[64, 0, 41, 114], [65, 0, 48, 96], [66, 0, 44, 92], [67, 1, 40, 98], [68, 0, 48, 96], [69, 0, 49, 96], [70, 0, 48, 98], [70, 2, 46, 92], [71, 0, 44, 88]]) drum(b, t, k, v);

  // 72: it is gone. The upper voices go on without a floor
  v1(72, 'r:1 C6:2 | C6:1 Bb5:1 Ab5:1 | Ab5:1 G5:1 F5:1 | F5:1 E5:1 G5:1 / | C6:1.5 Bb5:.5 Ab5:1 | Db6:2 C6:1 | C6:1 Bb5:2 / | A5:5', 84, { to: 66, desks: 2 }); v2(72, line(WALK.slice(0, 7)) + ' | r:3', 72, { up: 12, to: 56, desks: 2 }); [['F6', 0], ['Db6', 1], ['Bb5', 2], ['C6', 3], ['Ab5', 4]].forEach(([k, i]) => add('harp', (72 + i) * 3, 3, keys(k)[0], 46 - i * 2));
  // 80: it comes back, in the major, and the horn knows what goes on it
  const G2 = bright(GROUND); vc(80, line(G2), 58); cb(80, line(G2), 54, { up: -12 }); horn(80, line(TUNE), 92);
  // 88: the violins
  vc(88, line(G2), 68, { to: 86 }); cb(88, line(G2), 64, { up: -12, to: 82 }); v1(88, line(TUNE), 82, { up: 12, to: 100 }); va(88, line(WALK2, 3), 64, { to: 82 }); v2(88, line(SIGH2, 5), 66, { up: 12, to: 84 }); horn(88, 'C4:3 | A3:2 C4:1 | D4:3 | C4:3 / | F4:3 | F4:3 | D4:2 E4:1 | F4:3', 60, { to: 82 }); clarinet(92, 'A4:1 C5:1 A4:1 | F4:1 Bb4:2 | Bb4:2 Bb4:1 | A4:3', 66, { to: 84 }); flute(92, 'r:2 C6:.5 D6:.5 | F6:3 | D6:2 E6:1 | F6:1 r:2', 74, { to: 88 }); roll('timpani', 285, 3, 41, 30, 100);
  // 96: everyone, on one line
  v1(96, line(TUNE), 114, { up: 24 }); v2(96, line(TUNE), 106, { up: 12 }); trumpet(96, line(TUNE), 114, { up: 12 }); flute(96, line(TUNE), 90, { up: 24 }); oboe(96, line(TUNE), 92, { up: 12 }); horn(96, line(SIGH2, 5), 104, { up: 12 }); horn(96, line(WALK2, 3), 98); va(96, line(WALK2, 3), 96); clarinet(96, line(SIGH2, 5), 88, { up: 12 }); trombone(96, line(G2), 106); vc(96, line(G2), 106); cb(96, line(G2), 104, { up: -12 }); bassoon(96, line(G2), 92);
  const arp = (bar, list, vel) => list.split(' | ').forEach((c, i) => { const k = keys(c), up = [...k, ...k.slice(1, -1).reverse()]; for (let j = 0; j < 6; j++) add('harp', (bar + i) * 3 + j * .5, 2.5, up[j], vel - (j ? 8 : 0)); }); arp(96, 'F2 C3 A3 C4 F4 A4 | D3 A3 D4 F4 A4 D5 | Bb2 F3 Bb3 D4 F4 Bb4 | C3 G3 C4 E4 G4 C5 | A2 F3 A3 C4 F4 A4 | Bb2 F3 Bb3 D4 F4 Bb4 | G2 D3 Bb3 D4 G4 Bb4 | F2 C3 A3 C4 F4 A4', 84);
  add('acoustic', 288, 1, 49, 92); for (const [b, t, k, v] of [[96, 0, 41, 114], [97, 0, 50, 92], [98, 0, 46, 96], [99, 0, 48, 104], [99, 2, 48, 84], [100, 0, 45, 94], [101, 0, 46, 96], [102, 0, 43, 96], [102, 2, 48, 104], [103, 0, 41, 108]]) drum(b, t, k, v); [[0, 'A5'], [3, 'D5'], [6, 'Bb5'], [9, 'G5'], [12, 'C6'], [16, 'Bb5'], [21, 'F5']].forEach(([t, k]) => add('glock', 288 + t, 3, keys(k)[0] + 12, 70));

  // 104: one voice after another puts it down
  const rest = ['F3:2 E3:1', 'D3:2 C3:1', 'Bb2:2 Db3:1', 'C3:3', 'A2:2 C3:1', 'Bb2:2 A2:1 /', 'G2:2 C3:1', 'F2:6']; vc(104, line(rest), 72, { to: 46 }); cb(104, line(rest), 68, { up: -12, to: 44 }); v2(104, 'r:1 C5:2 | C5:1 Bb4:1 A4:1 | Ab4:1 G4:1 F4:1 | F4:1 E4:2', 62, { to: 44 }); va(104, 'A3:1 F3:1 C4:1 | F4:1 D4:1 F4:1 | Db4:2 Bb3:1 | A3:1 G3:2', 58, { to: 42 }); clarinet(104, 'r:2 C5:1 | A4:1.5 G4:.5 F4:1 | F4:1 E4:.5 F4:.5 Bb4:1 | A4:1 G4:2', 74, { to: 60 }); oboe(108, 'C5:1 Bb4:.5 A4:.5 F4:1 | D4:.5 F4:.5 Bb4:2'.replace('D4:.5 F4:.5', 'D5:.5 F5:.5').replace('Bb4:2', 'Bb5:2') + ' | A5:1 G5:.5 F5:.5 G5:.5 E5:.5', 66, { to: 52 });
  v1(111, 'r:2 A5:6', 42, { desks: 2, to: 30 }); add('harp', 333, 6, 41, 46);
  length = rubato(S.N, 340, [[0, .96], [20, 1], [90, 1], [96, .96], [120, 1.02], [140, 1.03], [165, 1.06], [167, .92], [169, 1], [189, .98], [192, .95], [212, .92], [215, .8], [218, .94], [234, .8], [239, .7], [241, .92], [262, .96], [284, 1], [287, .84], [289, .94], [308, .9], [312, .9], [328, .8], [334, .66], [340, .66]]);
  return S.done();
}
song(); export const BEATS = Math.ceil(length);
