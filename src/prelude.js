// Bach, Prelude in C major (BWV 846, 1722), for the acoustic piano alone. Open arpeggios with the pedal down hide nothing.
import { rng, clamp } from './dsp.js';
export const WET = 1.3, BPM = 66;
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, key = s => STEP[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12 * (+s.at(-1) + 1);
// One chord per bar, played as two rising waves: two notes for the left hand, three for the right.
const BARS = `C4 E4 G4 C5 E5|C4 D4 A4 D5 F5|B3 D4 G4 D5 F5|C4 E4 G4 C5 E5|C4 E4 A4 E5 A5|C4 D4 F#4 A4 D5|B3 D4 G4 D5 G5|B3 C4 E4 G4 C5|A3 C4 E4 G4 C5|D3 A3 D4 F#4 C5|G3 B3 D4 G4 B4|G3 Bb3 E4 G4 C#5
F3 A3 D4 A4 D5|F3 Ab3 D4 F4 B4|E3 G3 C4 G4 C5|E3 F3 A3 C4 F4|D3 F3 A3 C4 F4|G2 D3 G3 B3 F4|C3 E3 G3 C4 E4|C3 G3 Bb3 C4 E4|F2 F3 A3 C4 E4|F#2 C3 A3 C4 Eb4|Ab2 F3 B3 C4 D4|G2 F3 G3 B3 D4
G2 E3 G3 C4 E4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|G2 Eb3 A3 C4 F#4|G2 E3 G3 C4 G4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|C2 C3 G3 Bb3 E4`.split(/[|\n]/).map(b => b.split(' ').map(key));
const CLOSE = ['C2 C3 F3 A3 C4 F4 C4 A3 C4 A3 F3 A3 F3 D3 F3 D3', 'C2 B2 G4 B4 D5 F5 D5 B4 D5 B4 G4 B4 D4 F4 E4 D4'].map(b => b.split(' ').map(key)), LAST = 'C2 C3 E4 G4 C5'.split(' ').map(key);
// How loud each bar is, 0 to 1. It follows the harmony: up to the bright bars, down with the falling bass, and highest over the long low G.
const ARCH = [.3, .34, .38, .32, .46, .44, .5, .4, .36, .42, .4, .46, .4, .42, .34, .32, .34, .38, .3, .36, .42, .5, .54, .46, .5, .56, .6, .72, .78, .64, .54, .5, .44, .4, .3];
function notes() {
  const N = [], r = rng(846); let at = 0;
  const bar = (list, i, hold) => {
    // time breathes: a little longer on the first note, and slower towards the end
    const slow = 1 + (i > 30 ? (i - 30) ** 2 * .022 : 0) + (i % 4 === 3 ? .012 : 0), step = .25 * slow, t0 = at, len = list.length * step;
    list.forEach((k, s) => { const wave = s % 8, first = s === 0, v = 40 + 62 * ARCH[i] + (first ? 9 : 0) + (k === Math.max(...list) ? 6 : 0) - (s >= 8 ? 4 : 0) - (wave === 1 ? 5 : 0) + (r() - .5) * 6;
      const t = t0 + s * step + (first ? 0 : .012) + (r() - .5) * .02; N.push({ ch: 'grand', t: Math.max(0, t), d: hold ?? t0 + len + .06 - t, key: k, vel: Math.round(clamp(v, 25, 120)) }); }); at = t0 + len;
  };
  BARS.forEach(([a, b, c, d, e], i) => bar([a, b, c, d, e, c, d, e, a, b, c, d, e, c, d, e], i)); CLOSE.forEach((b, i) => bar(b, 32 + i));
  LAST.forEach((k, s) => N.push({ ch: 'grand', t: at + .1 + s * .11, d: 7, key: k, vel: s < 2 ? 56 : 50 }));
  N.sort((a, b) => a.t - b.t); const next = {}; for (const n of [...N].reverse()) { if (next[n.key]) n.d = Math.min(n.d, next[n.key] - n.t); next[n.key] = n.t; } return N;   // a string struck again stops its old note
}
export const song = notes, BEATS = Math.ceil(notes().at(-1).t + 8);
