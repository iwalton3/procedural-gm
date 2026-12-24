// Two high voices and one vowel, nothing else. The second voice answers, then follows, then moves against the first.
import { key } from '../../src/score.js';
export const TITLE = 'One Vowel, Two Throats', BPM = 63, BEATS = 54, BAR = 3, WET = 2, VOICE = 'natural', VOX = .9;
export const ABOUT = 'Two sung lines on the vowel "a": every opening of the vocal folds is one drawn pulse, shaped by a throat of a certain length, with breath and a wandering pitch on top.';
/** 'key:beats', r is a rest. Written an octave below what is heard. */
export const vowel = (parts, vel) => parts.flatMap(([t0, text], line) => { let t = t0; return text.split(' ').flatMap(w => { const [k, d] = w.split(':'), at = t; t += +d; return k === 'r' ? [] : [{ text: 'a', ph: 'a', key: key(k), t: at, d: +d, vel: vel(at), line }]; }); });
const swell = t => .66 + .28 * Math.exp(-(((t - 37) / 11) ** 2)) + .06 * Math.exp(-(((t - 6) / 5) ** 2));
export const lyrics = () => vowel([[0, 'D4:1.5 E4:.5 F4:1 A4:2.4'], [6, 'G4:1 F4:.5 E4:.5 F4:1 D4:2.4'], [12, 'A4:3 G4:1.5 A4:.5 C5:1 B4:1 A4:.5 G4:.5 A4:1 E4:2.4'],
  [24, 'F4:1.5 G4:.5 A4:1 D5:2 C5:.5'], [30, 'Bb4:1 A4:.5 G4:.5 C5:1 A4:2.4'], [36, 'D5:1.5 C5:.5 Bb4:1 A4:1 G4:.5 F4:.5 E4:.5'], [42, 'D4:1.5 E4:.5 F#4:1 A4:5.5']], swell);
export const harmony = () => vowel([[12, 'A3:1.5 B3:.5 C4:1 E4:2.4'], [18, 'D4:1 C4:.5 B3:.5 C4:1 A3:2.4'], [24, 'D4:1.5 E4:.5 F4:1 Bb3:2 C4:.5'], [30, 'G3:1 A3:.5 Bb3:.5 A3:1 F4:2.4'],
  [36, 'Bb3:1.5 C4:.5 D4:1 C#4:1 E4:.5 D4:.5 C#4:.5'], [42, 'A3:1.5 G3:.5 A3:1 D4:5.5']], t => swell(t) * .95);
export const song = () => [];
