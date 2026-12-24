// Three bass players on one ground: a bow, two fingers, and a sequencer.
import { sheet, rubato, key } from '../../src/score.js';
export const TITLE = 'Bowed, Plucked, Programmed', BPM = 96, BAR = 4, WET = 1.3;
export const ABOUT = 'A bowed double bass, a plucked jazz bass and a synth bass take turns on the same four bars: two wooden boxes and a row of decaying harmonics.';
function write() {
  const S = sheet(558), { add, solo } = S, bow = (t, x, v, o) => solo('bass', t, x, v, o);
  // the ground: E G F# B, C A D B
  bow(0, 'E2:2 G2:2 F#2:2 B1:1.9 / C2:2 A1:2 D2:1 C2:1 B1:1.9', 92);
  // then the bow climbs out of the cellar and sings
  bow(16, 'E3:1.5 F#3:.5 G3:1 B3:1 A3:1.5 G3:.5 F#3:1.8 / G3:1.5 A3:.5 C4:1 E4:1 D4:1.5 C4:.5 B3:1.8', 96); bow(32, 'E4:2 D4:.5 C4:.5 B3:.5 A3:.5 C4:1 B3:.5 A3:.5 G3:1 F#3:.9 / E3:.5 C3:.5 A2:.5 E2:.5 D2:1 F#2:1 E2:1 B1:1 E1:2.8', 104, { to: 84 });
  // two fingers: the ground walks. [beat, length, key, strength]
  const w = 50.5, up = (t, d, k, v) => add('upright', w + t, d, key(k), v, .014), walk = (t, text, v) => text.split(' ').forEach((k, i) => k !== '.' && up(t + i, .92, k, v + (i % 4 === 0 ? 8 : 0) - (i % 2 ? 4 : 0)));
  walk(0, 'E2 G2 B2 G2 F#2 A2 B1 D#2 E2 D2 C2 E2 A1 C2 B1 F#2', 84); for (const [t, k] of [[1.67, 'E2'], [5.67, 'F#2'], [7.67, 'E2'], [11.67, 'G#2'], [13.67, 'C#2']]) up(t, .3, k, 56);
  walk(16, 'E3 D3 B2 G2 F#2 . B2 C#3 D3 B2 G2 E2 A2 . . .', 92); for (const [t, k, v] of [[18.67, 'A2', 58], [21, 'C#3', 74], [21.67, 'A2', 62], [25.67, 'A2', 58], [27.67, 'G#2', 58], [29, 'G3', 90], [29.33, 'E3', 74], [29.67, 'C3', 78], [30, 'A2', 82], [30.33, 'B2', 66], [30.67, 'D3', 78], [31, 'D#3', 88], [31.67, 'B2', 74]]) up(t, .33, k, v);
  up(32, 3.4, 'E2', 96); up(32.02, 3.4, 'B2', 74); up(32.05, 3.4, 'G3', 78); up(35.67, .3, 'B1', 62); up(36, 2, 'E2', 70);
  // the sequencer has no fingers to tire
  const s = 88.5, ROOT = [['E2', 0, 2], ['G2', 2, 2], ['F#2', 4, 2], ['B1', 6, 2], ['C2', 8, 2], ['A1', 10, 2], ['D2', 12, 1], ['C2', 13, 1], ['B1', 14, 2]], STEP = [0, 0, 12, 0, 7, 0, 12, 10];
  ROOT.forEach(([k, t, n]) => { for (let i = 0; i < n * 4; i++) { if (i % 8 === 5) continue; add('synbass', s + t + i * .25, i % 4 === 3 ? .2 : .13, key(k) + STEP[i % 8] + (STEP[i % 8] === 10 && 'GC'.includes(k[0])) - (STEP[i % 8] === 7 && k[1] === '#'), 100 - (i % 4 ? 16 : 0) - (i % 2 ? 6 : 0), 0); } });
  // together at last
  const e = 104.5; bow(e, 'E2:2 G2:2 F#2:2 B1:1.9 / C2:1 B1:1 A1:1 B1:1 E1:4', 104); [['E2', 0], ['G2', 2], ['F#2', 4], ['B1', 6], ['C2', 8], ['B1', 9], ['A1', 10], ['B1', 11]].forEach(([k, t]) => { add('upright', e + t, t < 8 ? 1.6 : .9, key(k) + 12, 96); if (t < 8) add('upright', e + t + 1.67, .3, key(k) + 12, 66); for (let i = 0; i < (t < 8 ? 8 : 4); i++) add('synbass', e + t + i * .25, .15, key(k) + (i % 4 === 2 ? 12 : 0), 92 - (i % 4 ? 16 : 0), 0); });
  add('upright', e + 12, 4, key('E2'), 104); add('synbass', e + 12, 3.8, key('E2'), 100, 0); return S.done();
}
const BENT = [[0, .94], [4, 1], [30, 1], [44, .96], [48, .82], [50.5, 1], [82, 1], [87, .9], [88.5, 1], [122, 1]]; let length = 0;
export const song = () => { const N = write(); length = rubato(N, 121.5, BENT); return N; }; song(); export const BEATS = Math.ceil(length);
