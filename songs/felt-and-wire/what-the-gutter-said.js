import { pianist, piece } from './hands.mjs';
import { key, keys } from '../../src/score.js';
export const TITLE = 'What the Gutter Said', BPM = 90, BAR = 4, WET = 1.3,
  ABOUT = 'A study in sixteenths with a tune hidden in the running water. When the rain stops, only the tune is left.';
const PC = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
// bass, fifth and tenth for the left hand; then the notes the water may run over
const H = { E: ['E2 B2 G#3', 'E G# B F#'], 'F#/E': ['E2 C#3 A#3', 'F# A# C# E'], A: ['A1 E2 C#3', 'A C# E B'], Am: ['A1 E2 C3', 'A C E F#'], 'E/G#': ['G#1 E2 B2', 'E G# B'], 'C#m': ['C#2 G#2 E3', 'C# E G# B'], 'F#m': ['F#1 C#2 A2', 'F# A C# E'], C: ['C2 G2 E3', 'C E G B'], Bs: ['B1 F#2 E3', 'B E F# A'], B7: ['B1 F#2 D#3', 'B D# F# A'],
  'G#m/B': ['B1 G#2 D#3', 'G# B D#'], D: ['D2 A2 F#3', 'D F# A C#'], 'G#s': ['G#1 D#2 C#3', 'G# C# D# F#'], 'G#7': ['G#1 D#2 C3', 'G# C D# F#'], 'D/C': ['C2 A2 F#3', 'D F# A C'], 'Em/B': ['B1 G2 E3', 'E G B'], 'A#o': ['A#1 E2 C#3', 'A# C# E G'], 'A/B': ['B1 A2 C#3', 'A C# E B'], 'E/B': ['B1 G#2 E3', 'E G# B'], 'C#7': ['C#2 G#2 F3', 'C# F G# B'], 'G/B': ['B1 G2 D3', 'G B D F#'] };
const set = h => new Set(H[h][1].split(' ').map(p => PC[p]));
const write = () => {
  const P = pianist(9041), { bar, hand, note, wob, level } = P;
  P.dyn([[0, 38], [bar(2), 44], [bar(5), 50], [bar(6), 44], [bar(8), 54], [bar(10), 50], [bar(16), 60], [bar(18), 46], [bar(22), 54], [bar(26), 42], [bar(30), 58], [bar(34), 88], [bar(36), 92], [bar(38), 80], [bar(40), 98], [bar(41), 84], [bar(42), 42], [bar(46), 38], [bar(52), 34], [bar(58), 36]]);
  P.pedal(Array.from({ length: 60 }, (_, i) => bar(i + 1)).flatMap(b => [b, b + 2]));
  const tones = (h, from, to) => { const s = set(h), o = []; for (let k = from; k <= to; k++) if (s.has(k % 12)) o.push(k); return o; };
  const drop = (t, k, v, name = 'Rw', d = .8) => note(t + wob(.012), d, k, level(t) + v + wob(7), name);
  const chordAt = (list, i, t) => { const hs = list[i].split(' '); return hs[hs.length > 1 && t >= 2 ? 1 : 0]; };
  const read = text => { let t = 0, d = 1; return text.split(' ').filter(w => w !== '|').map(w => { const [p, q] = w.split(':'); if (q) d = +q; const n = { t, d, k: p === 'r' ? 0 : key(p) }; t += d; return n; }); };
  /** The tune with water filling every sixteenth it leaves free: above it when the thumb sings, below it when the little finger does. */
  const run = (b0, chords, text, { side = 1, tune = 13, water = -11, thin = () => true, up = 0 } = {}) => {
    const list = chords.split(' | '); hand('R', bar(b0), text, { v: tune, arch: 7, late: .012, up, legato: d => 1 + Math.min(.35, .15 / d) });
    read(text).forEach((n, j) => { const n0 = Math.round(n.d * 4), k = n.k + up, i = n.t / 4 | 0; for (let s = n.k ? 1 : 0; s < n0; s++) { const t = n.t + s / 4, h = chordAt(list, t / 4 | 0, t % 4), base = n.k ? k : key('E5');
      const c = side > 0 ? tones(h, base + 3, base + 15) : tones(h, base - 13, base - 3).reverse(), way = n0 === 3 ? (j % 2 ? [0, 2, 1] : [0, 1, 2]) : n0 === 2 ? [0, 1 + j % 2] : [0, 1, 3, 2, 1, 2, 0, 1]; if (c.length && thin(t)) drop(bar(b0) + t, c[Math.min(way[s % way.length], c.length - 1)], water + (s === 1 ? -2 : 0)); } });
  };
  const bass = (b0, chords, way = [0, 1, 2, 1, 2, 1, 2, 1], v = -9, thin = () => true) => chords.split(' | ').forEach((_, i, list) => { for (let s = 0; s < 8; s++) { const t = i * 4 + s / 2, two = list[i].includes(' '), c = keys(H[chordAt(list, i, s / 2)][0]), w = two ? [0, 1, 2, 1][s % 4] : way[s]; if (thin(t)) note(bar(b0) + t + wob(.014) - (w ? 0 : .02), (two ? 2 : 4) - (two ? t % 2 : t % 4) + .05, c[w], level(bar(b0) + t) + v + (w ? -5 : 5) + wob(5), 'L'); } });
  /** Free water over the top while the tune is somewhere else. */
  const spray = (b0, chords, lo, v = -14) => chords.split(' | ').forEach((_, i, list) => { for (let s = 0; s < 16; s++) { const c = tones(chordAt(list, i, s / 4), key(lo), key(lo) + 23), w = i % 2 ? [0, 2, 1, 3, 2, 4, 3, 5, 6, 4, 5, 3, 4, 2, 3, 1] : [6, 4, 5, 3, 4, 2, 3, 1, 0, 2, 1, 3, 2, 4, 3, 5]; drop(bar(b0) + i * 4 + s / 4, c[Math.min(w[s], c.length - 1)], v + (s % 8 ? 0 : 3)); } });

  const A = 'E | F#/E | A Am | E/G# | C#m | F#m | C | Bs B7', TUNE = 'B4:.75 A#4 G#4:.5 B4:1 E5 | C#5:.75 B4 A#4:.5 C#5:1 F#5 | E5:.75 C#5 A4:.5 C5:1 B4 | G#4:3 F#4:1 | G#4:.75 F#4 E4:.5 G#4:1 C#5 | A4:.75 G#4 F#4:.5 A4:1 E5 | E5:.75 D5 C5:.5 E5:1 G5 | F#5:1.5 E5:.5 D#5:1 C#5';
  spray(1, 'E', 'B4', -8); bass(1, 'E', [0, 1, 2, 1, 2, 1, 2, 1], -12);
  run(2, A, TUNE); bass(2, A);
  // second verse: it finds another way down, through G and C sharp minor, and the little finger has the tune
  const A2 = 'E | F#/E | G/B | A#o | A | E/G# | F#m Am | Bs B7', TUNE2 = 'E5:.75 D#5 C#5:.5 B4:1 G#5 | F#5:.75 E5 C#5:.5 F#5:1 A#5 | B5:.75 A5 G5:.5 F#5:1 D5 | E5:3 G5:1 | F#5:.75 E5 C#5:.5 E5:1 A5 | G#5:.75 F#5 E5:.5 B4:2 | C#5:.75 E5 A5:.5 G5:1 F#5 | E5:2 D#5:1 F#5';
  run(10, A2, TUNE2, { side: -1, tune: 12, water: -12 }); bass(10, A2, [0, 1, 2, 1, 0, 1, 2, 1], -10);
  // the tune upside down, in the left hand's thumb, with the water far above
  const B = 'C#m | G#m/B | A | E/G# | F#m | D | G#s | G#7 | C | D/C | Em/B | B7';
  spray(18, B, 'G#4'); hand('Lt', bar(18), 'G#3:.75 A3 B3:.5 C#4:2 | D#4:.75 C#4 B3:.5 G#3:2 | C#4:.75 D#4 E4:.5 F#4:1 E4 | E4:.75 D#4 B3:.5 G#3:2 / | A3:.75 B3 C#4:.5 A3:1 F#3 | F#3:.75 G#3 A3:.5 C#4:2 | D#4:.75 C#4 F#3:.5 C#4:2 | C4:3 r:1 / | G3:.75 F#3 E3:.5 G3:1 C4 | A3:.75 G3 F#3:.5 A3:1 D4 | B3:.75 A3 G3:.5 B3:1 E4 | F#4:.75 E4 D#4:.5 A3:2', { v: 15, arch: 7, late: .02, legato: d => 1 + Math.min(.2, .15 / d) });
  B.split(' | ').forEach((h, i) => { const c = keys(H[h][0]); note(bar(18 + i) - .13, 4.1, c[0], level(bar(18 + i)) + 2, 'L'); if (i !== 7) note(bar(18 + i) + 2.5, 1.55, c[1], level(bar(18 + i)) - 9, 'L'); });
  // three notes of it, over a low B that will not move
  const W = 'E/B | G/B | A/B | B7'; run(30, W, 'B4:.75 A#4 G#4:.5 E5:.75 D#5 B4:.5 | D5:.75 C#5 B4:.5 G5:.75 F#5 D5:.5 | E5:.75 D#5 C#5:.5 A5:.75 G#5 E5:.5 | F#5:.75 E5 D#5:.5 A5:.75 G#5 F#5:.5', { tune: 9, water: -12, side: -1 }); bass(30, W, [0, 1, 2, 1, 0, 1, 2, 1], -6);
  // the downpour: tune in octaves, water between them, the left hand wide
  const C = 'E | F#/E | A Am | E/G# C#7 | F#m | A#o | C | C'; run(34, C, 'B5:.75 A#5 G#5:.5 B5:1 E6 | C#6:.75 B5 A#5:.5 C#6:1 F#6 | E6:.75 C#6 A5:.5 C6:1 B5 | G#5:2 B5:1 G#5 | A5:.75 G#5 F#5:.5 A5:1 C#6 | C#6:.75 B5 A#5:.5 E6:1 G6 | G6:.75 F#6 E6:.5 G6:1 C7 | B6:.75 A6 G6:.5 E6:1 C6', { side: -1, tune: 9, water: -16 });
  hand('R', bar(34), 'B4:1.5 r:.5 B4:1 E5 | C#5:1.5 r:.5 C#5:1 F#5 | E5:1.5 r:.5 C5:1 B4 | G#4:2 B4:1 G#4 | A4:1.5 r:.5 A4:1 C#5 | C#5:1.5 r:.5 E5:1 G5 | G5:1.5 r:.5 G5:1 C6 | B5:1.5 r:.5 E5:1 C5', { v: -2 });
  C.split(' | ').forEach((x, i, list) => { for (let s = 0; s < 16; s++) { const c = keys(H[chordAt(list, i, s / 4)][0]), w = [c[0], c[1], c[2], c[0] + 24, c[2], c[1], c[2], c[1]][s % 8], t = bar(34 + i) + s / 4, half = x.includes(' '); if (s === 8 && !half) note(t, 2, c[0] + 12, level(t) - 9, 'L'); else note(t + wob(.012), (half ? 2 - s % 8 / 4 : 4 - s / 4) + .05, w, level(t) + (s % 8 ? -18 : -1) + wob(5), 'L'); } });
  // suddenly far off, and thinning out: two drops in three, then one in two, then hardly any
  const D = 'Bs B7 | E | F#/E | A Am | E/G# | C#m', gaps = t => t < 4 ? true : t < 8 ? Math.round(t * 4) % 5 !== 2 : t < 12 ? Math.round(t * 4) % 3 === 1 : t < 16 ? Math.round(t * 4) % 4 === 1 : t < 18 ? Math.round(t * 4) % 8 === 5 : t === 21.5;
  run(42, D, 'F#5:1.5 E5:.5 D#5:1 C#5 | B4:.75 A#4 G#4:.5 B4:1 E5 | C#5:.75 B4 A#4:.5 C#5:1 F#5 | E5:.75 C#5 A4:.5 C5:1 B4 | G#4:3 F#4:1 | G#4:.75 F#4 E4:.5 G#4:2', { thin: gaps, tune: 12, water: -9 }); bass(42, D, undefined, -9, t => t < 8 || (t < 16 ? t % 1 === 0 : t % 2 === 0));
  // the tune by itself
  hand('R', bar(48), 'B4:.75 A#4 G#4:.5 B4:1 E5 / | C#5:.75 B4 A#4:.5 C#5:2=2.6', { v: 10, arch: 4 }); hand('R', bar(50), 'C5:1.5 B4:.5 G#4:2=8', { v: 6, arch: 0 }); hand('L', bar(50), 'A1+E2:2=2~ E1+B1:2=8~', { v: 0, inner: 0, spread: .1 }); note(bar(51) + 1.5, 6, key('G#5'), 30, 'Rw'); note(bar(51) + 3.6, 5, key('B5'), 26, 'Rw');
  return P.done(bar(53), { tempo: [[0, .9], [bar(2), 1], [bar(9) + 2, .98], [bar(17), .95], [bar(18), .98], [bar(25), .9], [bar(26), 1], [bar(30), 1.04], [bar(34), 1.02], [bar(40), 1.02], [bar(41), .9], [bar(42), .92], [bar(43), .96], [bar(46), .88], [bar(48), .72], [bar(51), .6]],
    breath: [[bar(2), .12], [bar(10), .15], [bar(18), .3], [bar(26), .25], [bar(34), .35], [bar(42), .7], [bar(48), .5], [bar(50), .3]], lean: [[bar(8) + 3, .15], [bar(40) + 3, .5]] });
};
export const { song, BEATS } = piece(write);
