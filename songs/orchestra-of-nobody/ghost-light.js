// D flat major, a nocturne for horn, harp and strings. Counted in eighths, twelve to a bar. A solo violin holds one A flat (G sharp when the harmony goes to E),
// and every chord has to make sense of it. It goes out once, at bar 21, when the full strings slip to C major and the note no longer fits.
import { sheet, rubato, keys } from '../../src/score.js';
export const TITLE = 'Ghost Light', ABOUT = 'A nocturne for horn, harp and strings. Theatres leave one lamp burning on the empty stage; here it is a single high note, and the harmony walks around it.', BPM = 134, BAR = 12, WET = 2.1;
const TUNE = ['r:3 Ab3:3 Db4:5 C4:1', 'Eb4:8 Db4:1 Bb3:3', 'r:3 Bb3:3 F4:5 Eb4:1', 'Ab4:11 r:1', 'Gb4:5 F4:1 Eb4:3 Db4:3', 'F4:5 Eb4:1 C4:3 Ab3:3', 'Bb3:5 C4:1 Db4:3 Eb4:3', 'Db4:9 r:3'];
// chords of the tune: [half bars, bass, three voices], the voices moving by step and nearly always keeping the A flat
const HARMONY = [['Db3', 'Ab3 Db4 F4', 2], ['C3', 'Ab3 C4 Eb4'], ['Bb2', 'Ab3 Db4 F4'], ['Gb2', 'Bb3 Db4 F4', 2], ['F2', 'Ab3 C4 Eb4'], ['E2', 'G#3 B3 E4'], ['Eb2', 'Gb3 Bb3 Db4', 2], ['D2', 'Ab3 C4 F4', 2], ['Db2', 'Bb3 Db4 Gb4'], ['Ab2', 'Ab3 Db4 Gb4', .5], ['Ab2', 'Ab3 C4 Gb4', .5], ['Db2', 'Ab3 Db4 F4', 2]];
const MIDDLE = [['E2', 'G#3 B3 E4', 2], ['C#2', 'G#3 B3 E4', 2], ['A2', 'G#3 C#4 E4', 2], ['G#2', 'G#3 B3 E4', 2], ['C#2', 'G#3 B3 E4', 2], ['A1', 'G#3 C#4 E4', 2], ['F#2', 'A3 C#4 E4', 2], ['B1', 'G#3 B3 E4'], ['B1', 'A3 B3 D#4']];
const plain = s => s.replaceAll('|', ' '), pairs = bars => bars.map((b, i) => (i && i % 2 === 0 ? '/ ' : '') + b).join(' | ');
let length = 0;
export function song() {
  const S = sheet(12), { add, solo, section, roll } = S, P = {};
  for (const [name, ch, seat, desks, wide] of [['v1', 'violin', -.55, 4, .32], ['v2', 'violin', -.24, 3, .24], ['va', 'viola', .1, 2, .2], ['vc', 'cello', .4, 3, .24], ['cb', 'bass', .58, 2, .16]]) P[name] = (bar, text, vel, o) => section(ch, bar * 12, plain(text), vel, { seat, desks, wide, ...o });
  const { v1, v2, va, vc, cb } = P, horn = (bar, text, vel, o) => solo('horn', bar * 12, plain(text), vel, o);
  // the lamp: two players who overlap, so that it never blinks. from and to in eighths
  const lamp = (from, to, vel) => { for (let t = from, i = 0; t < to; t += 22, i++) section('violin', t, `Ab5:${Math.min(24, to - t)}`, vel, { desks: 1, seat: i % 2 ? -.08 : .04 }); };
  const pads = (bar, list, vel) => { let t = bar * 12, i = 0; for (const [, c, n = 1] of list) { const d = n * 6; keys(c).forEach((k, j) => add('strings', t, d + .3, k, vel - (j === 1 ? 4 : 0), .03, i % 2 ? [.4, -3] : [-3, .4])); t += d; i++; } };
  const floor = (list, from = 0) => { let t = 0, out = ''; for (const [b, , n = 1] of list) { out += (t && t % 24 === 0 ? '/ ' : '') + `${b}:${n * 6} `; t += n * 6; } return out; };
  // the harp: each chord rises through an octave and a half and, if there is time, comes back
  const ripple = (bar, list, vel, fall) => { const order = fall ? [0, 7, 6, 5, 4, 3, 2, 3, 4, 5, 4, 3] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; let t = bar * 12; for (const [b, c, n = 1] of list) { const [x] = keys(b), low = x > 44 ? x - 12 : x, k = keys(c), up = [low, low + (k.some(q => (q - low) % 12 === 7) ? 7 : 12), k[0], k[1], k[2], k[0] + 12, k[1] + 12, k[2] + 12, k[1] + 12, k[0] + 12, k[2], k[1]]; for (let s = 0; s < n * 6; s++) add('harp', t + s, 5, up[order[s]], vel - (s % 3 ? 7 : 0) + (s === 0 ? 5 : 0) + (s > 5 ? 2 : 0), .05); t += n * 6; } };

  // 0: the lamp, and a harp finding the room by touch
  lamp(0, 252, 58); for (const [t, k, v] of [[5, 'Db2', 56], [11, 'Ab2', 48], [14, 'F3', 46], [17, 'Db2', 54], [20, 'Ab2', 46], [23, 'Db3', 46], [24, 'F3', 48], [26, 'Ab3', 46], [29, 'Db2', 54], [31, 'Ab2', 46], [32, 'F3', 46], [33, 'Ab3', 46], [34, 'Db4', 48], [35, 'F4', 48]]) add('harp', t, 6, keys(k)[0], v);
  for (const k of keys('Ab3 Db4')) add('strings', 24, 12.3, k, 34, .03, [-9, 0]);
  // 3: the horn, on the floor below it. In bar 6 it reaches the lamp's note, an octave under, and the harmony turns blue
  horn(3, pairs(TUNE), 92, { to: 96 }); pads(3, HARMONY, 44); ripple(3, HARMONY, 45); cb(3, floor(HARMONY), 50);
  // 11: the cellos have it, the horn underneath
  vc(11, pairs(TUNE.slice(0, 4)), 84, { to: 92 }); horn(11, 'Db4:6 F3:6 | r:3 Ab3:3 F3:3 Db4:3 / | Bb3:3 Db4:6 Bb3:3 | C4:6 B3:6', 58); pads(11, HARMONY.slice(0, 6), 46); ripple(11, HARMONY.slice(0, 6), 46); cb(11, floor(HARMONY.slice(0, 6)), 54); v2(13, 'r:6 Bb4:6 | C5:6 B4:6', 48);
  // 15: E major. The same note is now its third. Cellos and horn in canon, then the violins leave the lamp behind
  pads(15, MIDDLE, 48); cb(15, floor(MIDDLE), 56, { to: 76 }); ripple(15, MIDDLE.slice(0, 5), 47); ripple(20, MIDDLE.slice(5), 60);
  va(15, ['E4 B3 G#3 B3', 'E4 B3 G#3 B3', 'E4 C#4 G#3 C#4', 'E4 B3 G#3 B3', 'E4 B3 G#3 B3', 'E4 C#4 G#3 C#4', 'E4 C#4 A3 C#4'].map((c, i) => (i && i % 2 === 0 ? '/ ' : '') + Array(3).fill(c.split(' ').map(n => n + ':1').join(' ')).join(' ')).join(' | ') + ' | B3:1 E4:1 B3:1 G#3:1 B3:1 E4:1 B3:1 D#4:1 B3:1 A3:1 B3:1 D#4:1', 50, { to: 76 });
  vc(15, 'E4:5 D#4:1 C#4:3 B3:3 | C#4:5 D#4:1 E4:3 G#4:3 / | F#4:5 E4:1 C#4:6 | E4:6 B3:5 r:1 / | G#3:6 B3:6 | C#4:6 E4:6 / | C#4:3 E4:3 F#4:6 | E4:6 F#4:6', 88, { to: 100 }); horn(16, 'r:9 B3:3 | r:6 E4:3 C#4:3 / | E4:5 D#4:1 C#4:3 B3:3 | C#4:5 D#4:1 E4:3 G#4:3 / | C#4:5 B3:1 C#4:3 E4:3 | C#4:5 E4:1 F#4:6 / | E4:3 G#4:3 F#4:6', 72, { to: 98 });
  v1(19, 'E5:5 D#5:1 C#5:3 E5:3 | G#5:5 F#5:1 E5:3 C#5:3 / | A5:5 G#5:1 F#5:3 A5:3 | G#5:3 B5:3 C#6:3 D#6:3', 78, { to: 108 }); v2(19, 'G#4:6 B4:6 | C#5:6 G#4:6 / | C#5:6 E5:6 | E5:6 B4:3 F#5:3', 64, { to: 100 }); roll('timpani', 266, 10, 47, 22, 78, 4);
  // 23: all the strings at once, and in the next bar the light goes out
  const top = 'E6:9 D#6:1 C#6:1 B5:1 | C6:6 E6:3 D6:3 / | C6:5 B5:1 A5:6 | F5:5 E5:1 D5:6'; v1(23, top, 114, { to: 72 }); v2(23, top, 106, { up: -12, to: 62 }); va(23, 'G#4:6 B4:6 | G4:12 / | A4:6 F4:6 | D4:6 B3:6', 100, { to: 58 }); vc(23, 'B3:5 A3:1 G#3:6 | E4:6 G3:6 / | C4:6 A3:6 | B3:6 F3:6', 104, { to: 60 }); cb(23, 'E2:12 | C2:12 / | F2:6 D2:6 | G2:12', 100, { to: 58 }); horn(23, 'B4:5 A4:1 G#4:6 | G4:9 E4:3 / | F4:6 D4:6 | D4:6 G3:6', 104, { to: 60 });
  ripple(23, [['E2', 'G#3 B3 E4', 2], ['C2', 'G3 C4 E4', 2]], 84); ripple(25, [['F2', 'A3 C4 F4'], ['D2', 'A3 D4 F4'], ['G2', 'F3 B3 D4', 2]], 60); add('timpani', 276, 8, 40, 80); add('timpani', 288, 8, 48, 66);
  // 27: somebody puts it back on. It is still the same note
  lamp(320, 450, 58); add('harp', 324, 8, 36, 50); add('harp', 330, 8, 48, 44); add('harp', 333, 8, 53, 42); for (const k of keys('Ab3 C4 F4')) add('strings', 324, 12.3, k, 34, .03, [-10, -2]);
  // 28: the horn again, further off, with one viola for company
  horn(28, pairs(TUNE), 78, { to: 82 }); pads(28, HARMONY, 38); ripple(28, HARMONY, 40, true); cb(28, floor(HARMONY), 46);
  solo('viola', 336, plain('F4:9 Eb4:3 | r:3 Ab4:3 F4:6 / | Db5:9 Bb4:3 | C5:6 B4:5 r:1 / | Bb4:9 Bb4:3 | Ab4:6 F4:6 / | Gb4:6 Ab4:3 Gb4:3 | F4:9 r:3'), 56);
  // 36: up to it one last time, and the blue chord once more; then everyone goes, and it is left on
  horn(36, 'r:3 Ab3:3 Db4:5 C4:1 | Ab4:12 / | Ab4:9 r:3', 66, { to: 54 }); const LAST = [['Db2', 'Ab3 Db4 F4', 2], ['E2', 'G#3 B3 E4', 2], ['Db2', 'Ab3 Db4 F4', 2]]; pads(36, LAST, 38); ripple(36, LAST.slice(0, 2), 38); cb(36, 'Db2:12 | E2:12 / | Db2:12', 44); vc(38, 'Ab2:11', 40);
  for (const [t, k, v] of [[456, 'Db2', 50], [459, 'Ab2', 42], [462, 'F3', 42], [465, 'Ab3', 42], [468, 'Db4', 42], [474, 'Ab4', 40]]) add('harp', t, 8, keys(k)[0], v); lamp(450, 484, 56);
  length = rubato(S.N, 484, [[0, .9], [36, .94], [60, 1], [84, .92], [96, 1], [126, .9], [134, 1], [178, .98], [180, 1.05], [228, 1.1], [264, 1.08], [274, .84], [278, 1], [300, .92], [318, .78], [336, .92], [384, .96], [420, .88], [432, .9], [455, .84], [484, .8]]);
  return S.done();
}
song(); export const BEATS = Math.ceil(length);
