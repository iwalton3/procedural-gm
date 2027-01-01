// A concert harp has forty-seven strings and nothing to stop them; a guitar has six and four fingers. The harp ends on one note, and the guitar takes it from there.
import { sheet, rubato, keys, key } from '../../src/score.js';
export const TITLE = 'Forty-Seven Strings, Then Six', BPM = 76, BAR = 4, WET = 1.4;
export const ABOUT = 'A harp, then a nylon guitar, with the same tune: plucked strings worked out string by string, where the harp leaves every other string free to hum along.';
let length = 0;
function write() {
  const S = sheet(555), { add } = S, run = (ch, t, step, text, vel, hold, grow = 0) => text.split(' ').forEach((k, i, a) => { if (k !== '.') add(ch, t + i * step, hold, key(k), vel + grow * i / a.length + (i % 4 ? -4 : 0), .02); });
  const sing = (ch, t, text, vel, up = 0) => { let q = t; for (const w of text.split(' ')) { const [k, d] = w.split(':'); if (k !== 'r') add(ch, q, +d + (ch === 'harp' ? 2 : .4), key(k) + up, vel + (+d > 1 ? 5 : 0), .02); q += +d; } };
  const roll = (ch, t, text, vel, gap = .045, hold = 5) => keys(text).forEach((k, i) => add(ch, t + i * gap, hold, k, vel + i, .008));
  // harp: the tune over open arpeggios
  const TUNE = ['A5:1 F#5:.5 E5:.5 B5:2', 'A5:1 E5:.5 D5:.5 F#5:2', 'G5:1 E5:.5 D5:.5 A5:2', 'C#6:1 B5:.5 A5:.5 E5:1.5 r:.5'], LEFT = ['D2 A2 D3 F#3 A3 F#3 D3 A2', 'B1 F#2 B2 D3 F#3 D3 B2 F#2', 'G1 D2 G2 B2 E3 B2 G2 D2', 'A1 E2 A2 C#3 E3 C#3 A2 E2'];
  TUNE.forEach((b, i) => { sing('harp', i * 4, b, 74); run('harp', i * 4, .5, LEFT[i], 54, 2.4); });
  // again, an octave up, with sixteenths falling between the notes
  const LEAF = ['A6 F#6 D6 A5 F#5 D5 A4 F#4 B6 G6 D6 B5 A5 F#5 D5 A4', 'A6 E6 D6 B5 F#5 D5 B4 F#4 F#6 D6 B5 A5 F#5 D5 B4 A4', 'G6 E6 D6 B5 G5 E5 D5 B4 A6 G6 D6 B5 A5 G5 D5 B4', 'C#7 B6 A6 E6 C#6 B5 A5 E5 G6 E6 C#6 A5 G5 E5 C#5 A4'];
  LEAF.forEach((b, i) => { run('harp', 16 + i * 4, .25, b, 60 + i * 5, 1.6); keys([['D1 D2 A2', 'G2 D3 B3'], ['B1 F#2 D3', 'B1 D3 F#3'], ['E1 B1 G2', 'G1 D2 B2'], ['A1 E2 C#3', 'A1 E2 G2']][i][0]).forEach((k, j) => add('harp', 16 + i * 4 + j * .04, 3, k, 72 + i * 5)); keys([['D1 D2 A2', 'G2 D3 B3'], ['B1 F#2 D3', 'B1 D3 F#3'], ['E1 B1 G2', 'G1 D2 B2'], ['A1 E2 C#3', 'A1 E2 G2']][i][1]).forEach((k, j) => add('harp', 18 + i * 4 + j * .04, 3, k, 66 + i * 5)); });
  // the tune goes to the bass, and one sweep over all the strings
  sing('harp', 32, 'A2:1 F#2:.5 E2:.5 B2:2', 104); sing('harp', 32, 'A1:1 F#1:.5 E1:.5 B1:2', 96); roll('harp', 32, 'D4 F#4 A4 D5 F#5', 84); roll('harp', 34, 'D4 G4 B4 D5 G5', 88);
  const scale = []; for (let o = 1; o < 7; o++) for (const n of 'C D E F# G A B'.split(' ')) scale.push(key(n + o)); roll('harp', 36, 'C1 C2 G2', 108); scale.filter(k => k >= 36).forEach((k, i) => add('harp', 36.5 + 2.1 * (i / 34) ** .9, 3, k, 58 + i * 1.2, .004)); add('harp', 38.75, 5, key('C7'), 108); roll('harp', 39, 'C4 E4 G4 B4 F#5', 78);
  // it thins out to one note
  roll('harp', 41.5, 'A1 E2 G3 B3 D4 E4', 64, .09); sing('harp', 43, 'C#6:1 B5:.5 A5:.5 E5:2', 58); roll('harp', 47, 'A1 A2 E3 G3 C#4', 50, .1); sing('harp', 48, 'A4:1 A4:1 A4:1.5', 52);
  // guitar: the same A, and the same tune lower down
  const g = (t, vel, bass, inner, top) => { keys(bass).forEach((k, i) => add('guitar', t + i * 2, 2.6, k, vel + 6)); run('guitar', t, .25, inner, vel - 16, 1.3); sing('guitar', t, top, vel + 8); };
  sing('guitar', 51.6, 'A4:1.4', 58); 
  g(53, 72, 'D2 G2', '. D3 F#3 A3 D4 A3 F#3 D3 . D3 G3 B3 D4 B3 G3 D3', 'A4:1 F#4:.5 E4:.5 B4:2'); g(57, 72, 'B2 F#2', '. F#3 B3 D4 F#3 B3 D4 F#3 . C#3 F#3 A3 C#4 A3 F#3 C#3', 'A4:1 E4:.5 D4:.5 F#4:2');
  g(61, 78, 'E2 G2', '. B2 E3 G3 B3 G3 E3 B2 . D3 G3 B3 D4 B3 G3 D3', 'G4:1 E4:.5 D4:.5 A4:2'); g(65, 86, 'A2 A2', '. E3 G3 C#4 E4 C#4 G3 E3 . E3 A3 C#4 G4 E4 C#4 A3', 'C#5:1 B4:.5 A4:.5 E5:2');
  g(69, 98, 'Bb2 G2', '. F3 Bb3 D4 F4 D4 Bb3 F3 . D3 Bb3 D4 E4 D4 Bb3 D3', 'F5:1 D5:.5 C5:.5 G5:2'); g(73, 84, 'A2 A2', '. D3 F#3 A3 D4 A3 F#3 D3 . E3 G3 C#4 E4 C#4 G3 E3', 'F#5:1 D5:.5 A4:.5 E5:1 C#5:1');
  g(77, 64, 'G2 G2', '. D3 G3 B3 D4 B3 G3 D3 . D3 G3 Bb3 D4 Bb3 G3 D3', 'D5:1 B4:.5 A4:.5 Bb4:1 G4:1'); sing('guitar', 81, 'A4:1 F#4:.5 E4:.5', 60); add('guitar', 81, 3, key('D2'), 62); add('guitar', 81.5, 3, key('A2'), 46); add('guitar', 82, 3, key('D3'), 44); add('guitar', 82.5, 3, key('F#3'), 42);
  roll('guitar', 83.6, 'D2 A2 D3 F#3 A3 D4', 58, .07, 6); add('guitar', 85.4, 4, key('D5'), 60); add('harp', 86.4, 4, key('D6'), 58);
  length = rubato(S.N, 88.5, [[0, .92], [2, 1], [15, .94], [17, 1.04], [31, 1], [32, .86], [36, .9], [39, .82], [42, .8], [47, .84], [51, .78], [53, .88], [57, .98], [66, 1.04], [69, .9], [73, .96], [79, .84], [83, .7], [91, .66]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
