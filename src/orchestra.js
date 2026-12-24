// "An Orchestra of Nobody": one tune, handed from player to player. D major, an original.
import { sheet, rubato, keys } from './score.js';
export const WET = 2, BPM = 84;
const C = Object.fromEntries(Object.entries({ D: 'D2 A3 D4 F#4', Bm: 'B2 A3 D4 F#4', G: 'G2 B3 D4 G4', A: 'A2 A3 C#4 E4', 'D/F#': 'F#2 A3 D4 F#4', Em: 'E2 G3 B3 D4', A7: 'A2 G3 C#4 E4', 'F#m': 'F#2 A3 C#4 F#4', 'Bm/D': 'D2 B3 D4 F#4', Cmaj: 'C2 G3 C4 E4', Asus: 'A2 A3 D4 E4', 'Bm/A': 'A2 B3 D4 F#4', 'G/A': 'A2 B3 D4 G4', Gm: 'G2 Bb3 D4 G4', 'D/A': 'A2 A3 D4 F#4', 'Em/A': 'A2 G3 B3 E4' }).map(([k, v]) => [k, keys(v)]));
const A = ['D', 'Bm', 'G', 'A', 'D/F#', 'G', 'Em A7', 'D'], B = ['Bm', 'F#m', 'G', 'D', 'Em', 'Bm/D', 'Cmaj', 'Asus A7'], RISE = ['Asus', 'Bm/A', 'G/A', 'A7'], END = ['G', 'D/A', 'Gm', 'D/A', 'Em/A', 'D', 'D'];
const THEME = 'F#5:1.5 E5:.5 D5:1 A4:1 B4:1.5 C#5:.5 D5:2 / G5:1.5 F#5:.5 E5:1 D5:1 E5:3 / F#5:.5 G5:.5 A5:1.5 G5:.5 F#5:1 D5:1 B4:1 D5:1 G5:2 / F#5:1 E5:.5 D5:.5 E5:1 C#5:1 D5:3';
const DARK = 'B3:1.5 C#4:.5 D4:1 F#4:1 E4:1.5 D4:.5 C#4:2 / D4:1 B3:1 G3:1 B3:1 A3:2.5 / B3:.5 C#4:.5 D4:.5 E4:1.5 F#4:.5 G4:1 B4:1 A4:1 F#4:1 D4:2 / E4:1.5 D4:.5 C4:1 E4:1 D4:2 C#4:2';
let length = 0;
function write() {
  const S = sheet(84), { add, solo, roll, chord } = S;
  const each = (list, bar, fn) => list.forEach((names, i) => { const parts = names.split(' '); parts.forEach((n, j) => fn(C[n], (bar + i) * 4 + j * 4 / parts.length, 4 / parts.length, i)); });
  // a section leans into one bar and out of the next
  const strings = (list, bar, vel, up = 0) => each(list, bar, ([bass, ...c], t, d, i) => { const lean = i % 2 ? [.6, -3] : [-3, .6]; add('strings', t, d + .1, bass + (bass < 38 ? 12 : 0), vel - 4, .016, lean); c.forEach(k => add('strings', t, d + .1, k + up, vel, .016, lean)); });
  const harp = (list, bar, vel) => each(list, bar, ([bass, a, b, c], t, d) => { const up = [bass, a - 12, a, b, c, a + 12, b + 12, c + 12, b + 12, a + 12, c, b, a, b, c, a + 12]; for (let s = 0; s < d * 2; s++) add('harp', t + s * .5, 2.5, up[s], vel - (s % 4 ? 9 : 0) + (s === 0 ? 8 : 0)); });
  const pluck = (list, bar, vel) => each(list, bar, ([bass, ...c], t, d, i) => { add('pizz', t, .5, bass, vel + 6); for (let s = 1; s < d; s++) { add('pizz', t + s, .4, c[(s + i) % 3], vel - 12); if (s === 2) add('pizz', t + s, .5, bass + 12, vel - 6); } });

  harp(['D', 'G/A'], 0, 66); strings(['D', 'G/A'], 0, 38);
  // the flute has it first, over harp and plucked strings
  harp(A, 2, 58); pluck(A, 2, 62); solo('flute', 8, THEME, 84);
  // then the oboe, with the clarinet answering in the gaps
  strings(A, 10, 50); pluck(A, 10, 66); solo('oboe', 40, THEME, 86);
  solo('clarinet', 40, 'r:4 r:4 r:4 r:1 A4:.5 B4:.5 C#5:1 A4:1 / F#4:2 A4:2 G4:2 B4:2 / B4:1 G4:1 G4:2 F#4:1 A4:.5 D5:.5 F#5:1.5', 74);
  solo('horn', 40, 'r:4 r:4 B3:4 C#4:4 D4:4 D4:4 / G3:2 A3:2 A3:3.5', 56);
  // the cello turns it dark
  strings(B, 18, 46); harp(B, 18, 48); solo('cello', 72, DARK, 96); solo('horn', 72, 'r:4 r:4 r:4 F#4:1.5 E4:.5 D4:2 / r:4 r:4 G4:4 E4:4', 62); solo('flute', 72, 'r:4 r:2 A5:1 F#5:1 r:4 r:4 r:4 F#5:2 A5:2 G5:3 r:1 r:4', 58);
  // the violin climbs out of it
  strings(RISE, 26, 58); solo('violin', 104, 'A4:1 B4:.5 C#5:.5 D5:1 E5:1 F#5:1.5 E5:.5 F#5:1 A5:1 / B5:1 A5:.5 G5:.5 A5:1 B5:1 C#6:2 E6:2', 92, { to: 120 }); roll('timpani', 108, 12, 45, 30, 88); solo('horn', 104, 'r:4 r:4 D4:2 G4:2 A4:2 G4:2', 60, { to: 86 }); solo('trumpet', 104, 'r:4 r:4 r:4 A4:1.5 A4:.5 C#5:1 E5:1', 84, { to: 104 });
  // everyone
  strings(A, 30, 72, 12); strings(A, 30, 62); harp(A, 30, 84); solo('trumpet', 120, THEME, 104); solo('violin', 120, THEME, 104, { up: 12, late: .03 });
  solo('horn', 120, 'D4:2 F#4:2 B3:2 D4:2 / G4:3 F#4:1 E4:4 / F#4:2 A4:2 G4:2 B4:2 / G4:2 G4:1 E4:1 F#4:3', 88); solo('cello', 120, 'D3:2 A3:2 B2:2 F#3:2 / G3:3 B3:1 A3:3 / G3:1 F#3:2 A3:2 G3:2 D4:2 / E3:2 A3:2 D3:3', 88);
  solo('flute', 120, 'r:4 r:2 F#6:1 A6:1 r:4 r:1 C#6:.5 E6:.5 A6:2 / r:4 r:2 D6:1 G6:1 r:4 r:1 F#6:.5 A6:.5 D6:1', 84); solo('oboe', 120, 'r:4 r:4 B4:2 D5:2 C#5:4 / D5:4 D5:4 / D5:2 C#5:2 D5:3', 84); chord('timpani', 120, 3, [38], 112);
  for (const [t, k, v] of [[4, 47, 84], [8, 43, 92], [12, 45, 98], [14, 45, 72], [15, 45, 84], [16, 42, 90], [20, 43, 92], [24, 40, 88], [26, 45, 98], [28, 38, 112], [30, 38, 70], [31, 45, 74]]) add('timpani', 120 + t, 3, k, v);
  for (const [t, k] of [[0, 78], [4, 71 + 12], [8, 79], [12, 76], [16, 81], [20, 83], [22, 79], [24, 78], [26, 76], [28, 74 + 12]]) add('glock', 120 + t, 2, k, 78); add('acoustic', 120, 1, 49, 88); add('acoustic', 136, 1, 57, 70);
  // and they go home one by one
  strings(END, 38, 44); harp(END.slice(0, 6), 38, 50);
  solo('horn', 152, 'B4:1.5 A4:.5 G4:1.9', 68); solo('clarinet', 156, 'F#5:1.5 E5:.5 D5:1.9', 66); solo('oboe', 160, 'Bb4:1.5 A4:.5 G4:1.9', 62); solo('cello', 164, 'F#4:1.5 E4:.5 D4:1.9', 66); solo('flute', 168, 'G5:1.5 F#5:.5 E5:1.9', 58); solo('violin', 172, 'D5:1 A5:1 D6:5.5', 58);
  keys('D3 A3 D4 F#4 A4 D5 F#5 A5 D6 F#6 A6').forEach((k, i) => add('harp', 176 + i * .16, 5, k, 54 + i)); add('glock', 178, 4, 86, 46); add('glock', 178.5, 4, 90, 38); add('timpani', 176, 4, 38, 44);
  length = rubato(S.N, 182, [[0, .96], [8, 1], [70, 1], [72, .93], [100, .95], [104, .98], [116, 1.06], [119, .88], [121, 1], [148, 1], [152, .9], [170, .84], [178, .7], [200, .7]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
