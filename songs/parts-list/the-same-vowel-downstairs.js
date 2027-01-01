// The low voice and its double on the same vowel: a chant over a line that hardly moves.
import { vowel } from './one-vowel-two-throats.js';
export const TITLE = 'The Same Vowel, Downstairs', BPM = 69, BEATS = 53, BAR = 4, WET = 2, VOICE = 'low', VOX = .95;
export const ABOUT = 'A low voice and its double on the same vowel, made the other way round: a plain buzz sent through the resonances of a longer throat.';
const rise = t => .64 + .3 * Math.exp(-(((t - 27) / 12) ** 2));
export const lyrics = () => vowel([[0, 'D3:1 E3:.5 F3:.5 G3:1 F3:.5 E3:.5 D3:2.4'], [7.5, 'D3:1 F3:.5 G3:.5 A3:2 C4:.5 Bb3:.5 A3:2.4'], [16, 'A3:1 Bb3:.5 C4:.5 D4:2 C4:.5 A3:.5 G3:2.4'], [24.5, 'D4:1.5 E4:.5 F4:2 E4:.5 D4:.5 C4:1 D4:2.4'], [34, 'C4:1 Bb3:.5 A3:.5 G3:1 F3:.5 E3:.5 F3:2.4'], [41, 'F3:1 G3:.5 F3:.5 E3:1 C3:1 D3:6']], rise);
export const harmony = () => vowel([[7.5, 'D3:4 F3:1 D3:2.4'], [16, 'F3:2 Bb2:2 C3:1 G3:2.4'], [24.5, 'Bb2:2 A2:2 C3:1 G2:1 D3:2.4'.replace('G2', 'A2')], [34, 'F3:2 E3:1 D3:.5 C3:.5 A2:2.4'], [41, 'Bb2:2 C3:1 A2:1 A2:6']], t => rise(t) * .9);
export const song = () => [];
