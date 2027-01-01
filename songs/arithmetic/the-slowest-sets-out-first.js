// A canon in which nobody plays at the same speed: one tune at 1 : 2 : 3, timed so that every voice reaches its last note at the same moment.
// Counted back from the end, the quick voice is at step n while the others are at n/2 and n/3, so each note of the tune has to agree with two notes nearer its own end.
// A search built the tune backwards under that rule, twelve thousand candidates at a time; the choice between the survivors, one last correction and the orchestra around it were made by hand.
import { sheet, rubato, keys } from '../../src/score.js';
export const TITLE = 'The Slowest Sets Out First', ABOUT = 'Three players share one tune at three speeds, one to two to three; the slowest sets out first, the quickest last, and they all step onto the final note together.', BPM = 88, BAR = 3, WET = 1.9;
const TUNE = 'G5:3 E5:2 D5:1 | C5:3 B4:3 | C5:2 E5:1 G5:2 B5:1 | A5:5 F5:1 | E5:3 A5:2 C6:1 | D6:2 A5:1 B5:3 | A5:1 G5:1 F5:1 C6:3 | A5:5 B5:1 | C6:2 A5:1 G5:2 E5:1 | F5:1 A5:1 C6:1 E6:1 D6:1 B5:1 | A5:3 F5:2 E5:1 | F5:3 D5:3'.split(' | ').map(b => b.split(' ').map(n => n.split(':')));
const LENGTH = 72 * .5, NAMES = 'CDEFGAB', shift = (n, steps) => { const i = NAMES.indexOf(n[0]) + 7 * n[1] + steps; return NAMES[i % 7] + Math.floor(i / 7); };   // the tune lasts 36 beats at speed 1. steps: up the scale, not in half steps
/** The tune `slow` times slower, up or down the scale by `steps`, a breath after the bars in `breaths`, then the note everyone is heading for. from: leave out so many bars. */
const voice = (slow, steps, breaths, last, from = 0) => TUNE.slice(from).map((b, i) => b.map(([n, d]) => `${shift(n, steps)}:${d * .5 * slow}`).join(' ') + (breaths.includes(i + 1) ? ' /' : '')).join(' ') + (last ? ` ${shift('C5', steps)}:${last}` : '');
const TRIAD = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9 }, tones = (c, lo) => { const r = TRIAD[c[0]], minor = 'DEA'.includes(c[0]), out = []; for (let k = lo; out.length < 5; k++) if ([0, minor ? 3 : 4, 7].includes((k - r + 120) % 12)) out.push(k); return out; };
let length = 0;
function write() {
  const S = sheet(123), { add, solo, section, roll } = S;
  // chords are two to a bar, found the same way: whatever all three voices agree on
  const chart = (text, t, fn) => text.split('|').forEach((b, i) => { const c = b.trim().split(' '); [c[0], c[1] || c[0]].forEach((n, j) => fn(n, t + i * 3 + j * 1.5, i, j)); });
  const FIRST = 'C A | A E | C | F D | A | G | A | D | F C | F | D | G', SECOND = 'C | C E | A G | F | C F | G | F | A G | C | F | F | D | E | C G | A C | D | A E | G | F C | F | C | F A | F | D G | C A | A E | C | F D | A | G | A | D | F C | F | D | G';

  // first time, in Bb, three strings and nothing to hide behind. A bass and a cushion arrive only when all three are walking
  let up = -2, t = 0, end = 3 * LENGTH; const pair = [2, 4, 6, 8, 10, 11];
  solo('cello', t, voice(3, -14, pair, 4.5), 92, { up, to: 104 }); solo('viola', end - 2 * LENGTH, voice(2, -5, [3, 6, 9, 11], 4.5), 88, { up, to: 104 }); solo('violin', end - LENGTH, voice(1, 0, [4, 8], 4.5), 92, { up, to: 110 });
  chart(FIRST, end - LENGTH, (c, b, i, j) => { const [r, ...hi] = [TRIAD[c] + (TRIAD[c] > 5 ? 24 : 36), ...tones(c, 55)]; if (j === 0 || FIRST.split('|')[i].trim().includes(' ')) add('pizz', b, 1.2, r + up, 74 + i * 2); const last = i === 11; hi.slice(0, 3).forEach(k => add('strings', b, 1.6, (last ? [53, 57, 60][hi.indexOf(k)] : k) + up, 38 + i * 1.6, .02, j ? [0, -2] : [-2, 0])); });
  for (const k of keys('C2 G2 E3 G3 C4')) add('strings', end, 5, k + up, 56, .02, [0, -9]); keys('C3 G3 C4 E4 G4 C5').forEach((k, i) => add('harp', end + i * .07, 5, k + up, 66)); add('pizz', end, 2, 36 + up, 88);

  // second time, in D. The horn takes the slow road, a clarinet the middle one, and the quick tune is danced three times over while the horn sings it once
  up = 2; t = end + 6; end = t + 3 * LENGTH; const quick = [0, 1, 2].map(i => t + i * LENGTH);
  solo('horn', t, voice(3, -14, pair, 6), 84, { up, to: 112 }); solo('clarinet', end - 2 * LENGTH, voice(2, -5, [3, 6, 9, 11], 6), 86, { up, to: 112 });
  solo('oboe', quick[0], voice(1, 0, [4, 8], 0), 88, { up }); solo('bassoon', quick[1], voice(1, -14, [4, 8], 0), 100, { up }); solo('cello', quick[1], voice(1, -14, [4, 8], 0), 92, { up });
  section('violin', quick[2], voice(1, 0, [4, 8], 6), 104, { up, to: 118, desks: 6, seat: -.4 }); solo('flute', quick[2], voice(1, 0, [4, 8], 6), 98, { up, to: 110 }); solo('trumpet', quick[2], voice(2, -5, [3, 5], 6, 6), 92, { up, to: 110 });
  solo('trombone', quick[2], voice(3, -14, [2, 3], 6, 8), 84, { up, to: 108 });
  chart(SECOND, t, (c, b, i, j) => { const third = i >= 24, v = [58, 62, 76][i / 12 | 0] + (i % 12) * (third ? 1.6 : .4), r = TRIAD[c] + (TRIAD[c] > 5 ? 24 : 36), hi = i === 35 ? [53, 57, 60, 65, 69] : tones(c, i < 12 ? 55 : 60);
    if (i < 12 || third) add('pizz', b, 1, r + (third ? 0 : 12) + up, v + 16); if (j === 0 && i >= 12) add('pizz', b, 1.4, r + up, v + 12);
    add('harp', b, 1.4, r + 12 + up, v + 4); [hi[0], hi[2]].forEach((k, x) => add('harp', b + .5 + x * .5, 1, k + (third ? 12 : 0) + up, v - 6)); if (third) add('harp', b + 1.25, .8, hi[1] + 24 + up, v - 8);
    if (i >= 12) hi.slice(0, 3).forEach(k => add('strings', b, 1.6, k + up, (third ? 54 : 42) + (i % 12) * 1.4, .02, j ? [0, -2] : [-2, 0])); });
  for (const [b, v] of [[0, 78], [9, 70], [18, 80], [27, 92]]) add('timpani', quick[2] + b, 2, [38, 45, 38, 43][b / 9], v); roll('timpani', end - 3, 3, 45, 48, 104);
  for (const k of keys('C2 G2 C3 G3 E4 G4 C5')) add('strings', end, 8, k + up, 78, .02, [0, -16]); for (const k of keys('G3 C4 E4 G4')) add('choir', end, 8, k + up, 66, .02, [0, -16]); keys('C2 C3 G3 C4 E4 G4 C5 E5 G5 C6').forEach((k, i) => add('harp', end + i * .06, 6, k + up, 88 - i)); add('timpani', end, 5, 38, 112); add('acoustic', end, 1, 49, 76);

  // afterwards, the first bar once more, which turns out to have been the way home all along
  t = end + 9; solo('cello', t, 'G3:2.5 E3:1.5 D3:1.5 C3:6', 72, { up, to: 60 }); for (const [n, b, d] of [['G2', 0, 2.4], ['A2', 2.5, 1.4], ['G2', 4, 1.4]]) add('strings', t + b, d + .2, keys(n)[0] + up, 44, .02, [-3, 0]); for (const k of keys('F3 B3')) add('strings', t + 4, 1.6, k + up, 40, .02, [-2, -2]); for (const k of keys('E3 C4')) add('strings', t, 4, k + up, 40, .02, [-3, -1]);
  for (const k of keys('C2 G2 E3 C4')) add('strings', t + 5.5, 6.5, k + up, 44, .02, [0, -12]); keys('C3 G3 E4 C5 G5').forEach((k, i) => add('harp', t + 5.6 + i * .22, 6, k + up, 60 - i * 3));
  length = rubato(S.N, t + 13, [[0, .95], [30, 1], [end - 3 * LENGTH - 12, 1.02], [end - 3 * LENGTH - 8, .84], [end - 3 * LENGTH - 6, .8], [end - 3 * LENGTH - 1, .86], [end - 3 * LENGTH, 1.02], [end - 40, 1.04], [end - 9, 1.05], [end - 1, .84], [end + 1, .8], [t - 1, .85], [t + 13, .72]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
