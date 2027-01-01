import { pianist, piece } from './hands.mjs';
import { key, keys } from '../../src/score.js';
export const TITLE = 'The 4:43 Does Not Stop Here', BPM = 140, BAR = 3.5, WET = 1.1,
  ABOUT = 'A toccata counted four, four, three, three. The train comes up the line, sounds its horn for the crossing, passes, and drops in pitch as it goes.';
const write = () => {
  const P = pianist(443, 3.5), { hand, note, level, wob } = P, B = 3.5;
  const A = 4 * B, A2 = 20 * B, MID = 32 * B, UP = 52 * B, TOP = UP + 30.5, HORN = TOP + 8 * B, GONE = HORN + 7 * B, END = GONE + 13 * B;
  P.dyn([[0, 24], [A, 44], [A + 8 * B, 58], [A + 15 * B, 72], [A2, 60], [A2 + 6 * B, 78], [A2 + 11 * B, 100], [A2 + 11.9 * B, 92], [MID, 36], [MID + 12 * B, 44], [MID + 16 * B, 52], [UP, 44], [UP + 14, 66], [TOP - 1, 104], [TOP, 98], [HORN, 110], [GONE - .3, 112], [GONE, 88], [GONE + 3 * B, 66], [GONE + 7 * B, 44], [GONE + 11 * B, 28], [END, 22]]);
  /** One stretch of wheels. tune: a note on the first sixteenth of each group; joint: the key hammered in between, by both hands in turn. */
  const wheels = (t0, tune, joint, { groups = [4, 4, 3, 3], bass, octave = 0, low = 0, ring = .7, v = 0, thin = 0 } = {}) => {
    let t = t0, s = 0; const J = keys(joint); tune.split(' ').forEach((w, g) => {
      const n = groups[g % groups.length]; for (let i = 0; i < n; i++, s++, t += .25) {
        const base = level(t) + v; if (i === 0 && w !== '.') { const k = key(w); note(t + wob(.008), ring, k, base + 13 + (g ? 0 : 4) + wob(4), 'R'); if (octave) note(t + wob(.008), ring, k + octave, base + 8 + wob(4), 'R'); if (low) note(t + wob(.008), .3, k + low, base + 4 + wob(4), 'L'); }
        else if (!(thin && (s * 5) % 7 < thin)) note(t + wob(.008), .2, J[(s + (i > 1 ? 1 : 0)) % J.length], base - 9 + (i === n - 1 ? 3 : 0) - (i === 1 ? 2 : 0) + wob(6), s % 2 ? 'L' : 'Rj'); } });
    const span = Math.min(2.6, t - t0 - .05); if (bass) bass.split(' ').forEach((w, q, list) => { if (w === '.') return; const at = t0 + (list.length === 2 ? [0, 2][q] : 0); keys(w.replaceAll('+', ' ')).forEach((k, j) => note(at + wob(.006), list.length === 2 ? 1.4 : span, k, level(at) + v + 7 - j * 3 + wob(4), 'Lb')); });
    return t;
  };
  // far down the line: one key, then two
  for (let b = 0; b < 4; b++) wheels(b * B, b < 2 ? '. . . .' : 'D4 D4 D4 D4', 'D4', { v: b < 2 ? 4 : 2, ring: .25 });
  const T = ['D5 F5 E5 A4', 'D5 F5 E5 C5', 'D5 F5 G5 E5', 'F5 E5 C5 A4', 'D5 F5 A5 G5', 'F5 A5 G5 E5', 'Bb5 A5 F5 D5', 'E5 G5 C#5 A4'], BASS = ['D2', '.', 'Bb1', 'C2 A1', 'D2', 'F2 E2', 'G2 Bb1', 'A1'], J = ['D4', 'D4', 'D4', 'C4', 'D4', 'D4', 'D4', 'E4'];
  T.forEach((x, i) => wheels(A + i * B, x, J[i], { bass: i < 2 ? undefined : BASS[i] }));
  const T2 = [...T.slice(0, 5), 'F5 A5 C6 A5', 'Bb5 D6 A5 F5', 'E5 Bb5 A5 G5'], BASS2 = ['D2+D1', '.', 'Bb1', 'C2 A1', 'D2+D1', 'F2 A2', 'G2 Bb1', 'Gb1+Gb2']; T2.forEach((x, i) => wheels(A + (8 + i) * B, x, ['D3 D4', 'D3 D4', 'D3 D4', 'C3 C4', 'D3 D4', 'C4 F4', 'D4 F4', 'Bb3 Db4'][i], { bass: BASS2[i], octave: i > 4 ? 12 : 0 }));
  // the points change: one common key, and everything else is on another track
  [['Bb4 Db5 C5 Gb5', 'F4', 'Bb1'], ['F5 Db5 C5 Bb4', 'F4', 'Gb1'], ['B4 D5 C#5 G5', 'F#4', 'B1'], ['F#5 D5 C#5 B4', 'F#4', 'G1'], ['C5 Eb5 D5 Ab5', 'G4', 'C2'], ['G5 Eb5 D5 C5', 'G4', 'Ab1'], ['C#5 E5 D#5 A5', 'G#4', 'C#2'], ['D5 F5 E5 Bb5', 'A4', 'D2'], ['Eb5 Gb5 F5 B5', 'Bb4', 'Eb2'], ['E5 G5 F#5 C6', 'B4', 'E2'], ['F5 Ab5 G5 Db6', 'C4 C5', 'F1+F2']]
    .forEach(([x, j, b], i) => wheels(A2 + i * B, x, j, { bass: b, octave: i > 5 ? 12 : 0 }));
  wheels(A2 + 11 * B, 'E6 G6 Bb6 G6', 'C5 E5', { bass: 'C1+C2', octave: -12, ring: .4 });

  // the crossing, from a long way off: long, long, short, long
  const rock = (b0, list, v = -8) => list.split(' | ').forEach((x, i) => { const c = keys(x), t0 = b0 + i * B; [0, 1, 2, 1, 0, 1, 2, 1, 0, 1, 2, 0, 1, 2].forEach((w, s) => { const at = t0 + s / 4; note(at + wob(.01), Math.min(w ? .5 : 1.2, B - s / 4), c[w], level(at) + v + (w ? -4 : 3) + wob(5), 'L'); }); });
  const horn = (t, chord, v, k = 1) => { for (const [q, d] of [[0, 3], [3.5, 3], [7, .8], [8.25, 5]]) keys(chord).forEach((n, i) => note(t + q * k + wob(.02), d * k, n, level(t) + v + (i === 3 ? 4 : 0) + wob(4), 'R')); };
  rock(MID, 'E2 B2 E3 | E2 B2 E3 | E2 B2 E3 | E2 B2 E3 | E2 B2 G#3 | A2 E3 A3 | F#2 D#3 A3 | C#2 G#2 E3 | C2 G2 E3 | D2 A2 F3 | C2 G2 E3 | F2 C3 A3 | Eb2 Bb2 G3 | Eb2 Bb2 G3 | Eb2 Bb2 G3 | Eb2 Bb2 G3 | Ab2 Eb3 C4 | G2 D3 B3 | Gb2 Db3 Bb3 | F2 C3 A3'); horn(MID, 'D#5 F#5 G#5 B5', 2);
  hand('R', MID + 4 * B, 'G#4:2 B4:1.5 | A4:2 E5:1.5 | D#5:3.5 | C#5:2 B4:1.5 / | G4:2 B4:1.5 | A4:2 F5:1.5 | E5:3.5 | D5:2 C5:1.5 |', { v: 20, arch: 7, late: .03, legato: 1.05 }); horn(MID + 12 * B, 'D5 F5 G5 Bb5', 6);
  hand('R', MID + 16 * B, 'C5:2 Eb5:1.5 | D5:2 Ab5:1.5 | Db5:2 Gb5:1.5 | C5:2 F5:1.5 |', { v: 20, arch: 5, legato: 1.05 });

  // closer: the groups shrink, sevens to fives to threes to twos
  let t = UP; for (const [x, j, g, b] of [['E4 G4 F4 Bb3', 'E3 A3', [4, 4, 3, 3], 'A1'], ['F4 A4 G4 C#4', 'E3 A3', [4, 4, 3, 3], 'A1'], ['G4 Bb4 A4', 'A3 E4', [4, 3, 3], 'A1'], ['A4 C5 Bb4', 'A3 E4', [4, 3, 3], 'Bb1'], ['Bb4 C#5 E5', 'A4 E4', [4, 3, 3], 'A1'], ['C#5 E5', 'A4 G4', [3, 3], 'G1'], ['D5 F5', 'A4 G#4', [3, 3], 'F1'], ['E5 G5', 'A4 C#5', [3, 3], 'E1'], ['F5 Ab5', 'B4 D5', [3, 3], 'D1+D2'], ['G5 Bb5 A5 C#6', 'C#5 E5', [2, 2, 2, 2], 'C#1+C#2'], ['Bb5 D6 C#6 E6', 'E5 G5', [2, 2, 2, 2], 'Bb0+Bb1'], ['D6 F6 E6 G6', 'G5 A5', [2, 2, 2, 2], 'A0+A1'], ['A6 G6 E6 C#6', 'A5 E5', [2, 2, 2, 2], 'A0+A1'], ['Bb5 G5 E5 C#5', 'E4 A4', [2, 2, 2, 2], '.']])
    t = wheels(t, x, j, { groups: g, bass: b, octave: t > UP + 18 ? -12 : 0, ring: .5 });
  // here
  ['D2+D1', 'D2+D1 C2+C1', 'Bb1+Bb0', 'C2+C1 A1+A0', 'D2+D1', 'F2+F1 E2+E1', 'G2+G1 Bb1+Bb0', 'A1+A0'].forEach((b, i) => { wheels(t + i * B, T[i].replace(/\d/g, d => +d + 1), ['A4 D5', 'A4 D5', 'F4 Bb4', 'E4 A4', 'A4 D5', 'A4 C5', 'Bb4 D5', 'G4 C#5'][i], { bass: b, octave: -12, ring: .8 }); });
  t += 8 * B; const H = t;
  // the horn, right overhead, the wheels under it
  for (const [q, d, c] of [[0, 3, 'F5 A5 C6 D6 F6'], [3.5, 3, 'F5 A5 C6 D6 F6'], [7, 1, 'F5 A5 C6 D6 F6'], [8.75, 5.2, 'F5 A5 C6 D6 F6'], [14, 3, 'F5 Ab5 Bb5 Db6 F6'], [17.5, 3, 'E5 G5 Bb5 C#6 E6'], [21, 3.4, 'F5 A5 C6 D6 F6']]) keys(c).forEach((k, i) => note(H + q + wob(.012), d, k, level(H + q) + (i === 4 ? 4 : -4) + wob(4), 'R'));
  ['D2 A2 D3 F3', 'D2 A2 D3 F3', 'Bb1 F2 D3 F3', 'Bb1 F2 D3 F3', 'Gb1 Db2 Bb2 Db3', 'A1 E2 C#3 G3', 'D1 D2 A2 D3'].forEach((x, i) => { const c = keys(x); [0, 2, 1, 2, 0, 3, 1, 3, 0, 2, 3, 0, 2, 3].forEach((w, s) => { const at = H + i * B + s / 4; note(at + wob(.008), w ? .4 : 1, c[w], level(at) + (w ? -19 : -5) + wob(5), 'L'); }); note(H + i * B, 2.6, c[0] - (c[0] > 32 ? 12 : 0), level(H + i * B) - 6, 'Lb'); });
  t = H + 7 * B;
  // and past. The same horn, the same wheels, a whole step down, going away
  keys('Eb5 G5 Bb5 C6 Eb6').forEach((k, i) => note(t + wob(.01), 4.5, k, level(t) + (i === 4 ? 12 : 4), 'R'));
  const down = k => k.replace(/[A-G][#b]?\d/g, n => { const x = key(n) - 2; return ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'][x % 12] + (Math.floor(x / 12) - 1); });
  ['. . . .', '. . . .', ...T.slice(0, 8), 'C#5 . E5 .', '. . . .', '. . . .'].forEach((x, i) => { if (i < 11) wheels(t + i * B, i > 1 && i < 10 ? down(x) : i === 10 ? 'C5 . Eb5 .' : x, down(['D3 D4', 'D3 D4', 'D4', 'D4', 'D4', 'C4', 'D4', 'D4', 'D4', 'E4', 'D4'][i]), { bass: i < 7 && BASS[i % 8] !== '.' ? down(BASS[i % 8]) : i === 9 ? 'G1' : undefined, thin: [0, 0, 0, 0, 0, 0, 1, 1, 2, 3, 4][i], v: i > 6 ? 2 : 0 }); });
  t += 11 * B; [0, .5, 1.75, 2.75, 5].forEach((q, i) => note(t + q, .25, 60, 26 - i * 1.2, 'R')); note(t + 7.6, 5, 36, 30, 'L'); note(t + 7.6, 5, 24, 26, 'L');
  return P.done(t + 13, { tempo: [[0, .97], [A, 1], [MID, 1], [UP, 1], [TOP, 1.03], [H + 7 * B, 1.02], [t, .98]], breath: [[MID, .5], [TOP, .06], [H, .08]] });
};
export const { song, BEATS } = piece(write);
