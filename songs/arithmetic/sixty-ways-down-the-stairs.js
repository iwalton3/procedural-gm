// Change ringing. A bell weighs too much to do more than swap with its neighbour, so each row differs from the last by swaps of adjacent bells.
// This is Plain Bob Minor, rung since the 1600s: every other change all pairs swap, in between the outer two stand still, and each twelfth change it is 1 and 2 that stand. After 60 rows, no two alike, the scale returns.
import { sheet, rubato, keys } from '../../src/score.js';
export const TITLE = 'Sixty Ways Down the Stairs', ABOUT = 'Six bells ring down the scale, then keep swapping places with their neighbours by an old English rule, sixty different orders and never the same one twice, until the plain scale comes back.', BPM = 124, BAR = 6.5, WET = 2;
const ROUNDS = [1, 2, 3, 4, 5, 6], BELL = [0, ...keys('A5 G5 F5 E5 D5 C5')];                                // bell 1 is the smallest and highest
const swap = (row, still) => { const o = [...row]; for (let i = 0; i < 6;) if (still.includes(i + 1) || i === 5) i++; else { [o[i], o[i + 1]] = [o[i + 1], o[i]]; i += 2; } return o; };
const course = [ROUNDS]; for (let n = 1; n <= 60; n++) course.push(swap(course.at(-1), n % 2 ? [] : n % 12 ? [1, 6] : [1, 2]));
const rows = [ROUNDS, ROUNDS, ROUNDS, ...course, ROUNDS, ROUNDS, ROUNDS, ROUNDS], LEAD = [0, 1, 2, 3, 4, 5].map(n => 4 + n * 12);   // rows; the first row of each lead, when bell 1 is back in front (one row after)
const at = r => Math.floor(r / 2) * 6.5 + (r % 2) * 3;                                                          // half a beat a blow, and ringers leave one blow empty after every second row
let length = 0;
function write() {
  const S = sheet(60), { add, solo, section, roll } = S, ends = at(rows.length);
  rows.forEach((row, r) => row.forEach((bell, i) => { const k = BELL[bell], t = at(r) + i * .5, n = LEAD.findLastIndex(x => r >= x), hush = n === 2 && r % 2, v = [r < 4 ? 76 : 72, 58, 50, 74, 58, 76][Math.max(0, n)] + (i ? 0 : 5) + (bell === 1 ? 5 : 0);
    // each bell has a hum an octave under it. In the third lead every other row is rung half muffled, an echo of the row before
    add('vibes', t, 2, k, hush ? v - 22 : v, .02); add('vibes', t, 1.6, k - 12, v - (hush ? 32 : 24), .02); if (!hush) add('glock', t, 1.2, k, v - 14, .02); if (n === 3) { add('harp', t, 1.5, k - 12, 66, .02); if (bell === 1) add('glock', t, 3, k + 12, 70, .02); } }));
  const bars = (n, list, ch, v, lean = true) => list.split('|').forEach((c, i) => keys(c.trim()).forEach((k, j) => add(ch, at(LEAD[n]) + i * 6.5, 6.6, k, v - (j ? 0 : 3), .02, lean ? i % 2 ? [0, -4] : [-5, 0] : [0, 0]))), tune = (ch, n, text, v, o) => solo(ch, at(LEAD[n]), text, v, o), low = (n, list, v) => list.split(' ').forEach((k, i) => add('pizz', at(LEAD[n]) + i * 6.5, 2, keys(k)[0], v));
  const bourdon = (r, v) => { add('grand', at(r), 7, 36, v); add('grand', at(r), 7, 24, v - 8); };

  // rounds, then the first lead: bells and one low note
  bourdon(3, 58); add('strings', at(6), at(10) + 1, 36, 40, .02, [-14, 0]); add('strings', at(6), at(10) + 1, 43, 38, .02, [-14, 0]);
  // second lead: a hymn for the horn
  bourdon(LEAD[1], 54); bars(1, 'C3 G3 E4 | E3 G3 C4 | F3 A3 D4 | A2 E3 C4 | D3 A3 C4 | G2 D3 A3', 'strings', 64); tune('horn', 1, 'E4:2 G4:1 C5:3 r:.5 B4:2 A4:1 G4:3 / r:.5 A4:2 F4:1 D4:3 r:.5 E4:2 F4:1 G4:3 / r:.5 A4:2 C5:1 D5:3 r:.5 B4:3 G4:3', 108); low(1, 'C2 E2 F2 A2 D2 G2', 92);
  // third: the hymn upside down, for a cello, with every second row muffled
  bars(2, 'A2 E3 C4 | F2 C3 A3 | D3 A3 F4 | Bb2 F3 D4 | G2 D3 Bb3 | C3 G3 E4', 'strings', 48); tune('cello', 2, 'C4:2 A3:1 E3:3 r:.5 F3:2 G3:1 A3:3 / r:.5 A3:2 D4:1 F4:3 r:.5 F4:2 E4:1 D4:3 / r:.5 Bb3:2 D4:1 G4:3 r:.5 F4:3 E4:3', 104); tune('oboe', 2, 'r:3 r:3 r:.5 r:3 C5:1.5 A4:1.5 / r:.5 r:3 r:3 r:.5 r:3 F5:1.5 D5:1.5 / r:.5 r:3 Bb4:1.5 D5:1.5 r:.5 C5:6', 82);
  roll('timpani', at(LEAD[3]) - 6, 6, 48, 26, 96);
  // fourth: the same six bells turn out to fit another key. Everybody
  bourdon(LEAD[3], 86); const FULL = 'F2 C3 A3 F4 | A2 E3 C4 G4 | Bb2 F3 D4 G4 | D3 A3 F4 A4 | G2 D3 Bb3 F4 | C3 G3 C4 E4'; bars(3, FULL, 'strings', 78); bars(3, 'F3 A3 C4 | E3 G3 C4 | D3 G3 Bb3 | F3 A3 D4 | F3 Bb3 D4 | E3 G3 C4', 'choir', 72);
  const high = 'A4:2 C5:1 F5:3 r:.5 E5:2 D5:1 C5:3 / r:.5 D5:2 Bb4:1 G4:3 r:.5 A4:2 Bb4:1 C5:3 / r:.5 D5:2 F5:1 G5:3 r:.5 E5:3 C5:3'; tune('trumpet', 3, high, 116, { to: 122 }); section('violin', at(LEAD[3]), high, 114, { up: 12, desks: 5, seat: -.35 });
  tune('horn', 3, 'F4:3 A4:3 r:.5 G4:3 E4:3 / r:.5 F4:3 D4:3 r:.5 F4:3 A4:3 / r:.5 Bb4:3 D5:3 r:.5 C5:3 G4:3', 104); tune('trombone', 3, 'F3:3 C4:3 r:.5 A3:3 E3:3 / r:.5 Bb3:3 G3:3 r:.5 D3:3 F3:3 / r:.5 G3:3 Bb3:3 r:.5 C4:3 C3:3', 104); low(3, 'F2 A2 Bb2 D2 G2 C2', 100);
  [[0, 41, 108], [6.5, 45, 88], [13, 46, 92], [19.5, 50, 88], [26, 43, 98], [32.5, 48, 104]].forEach(([t, k, v]) => add('timpani', at(LEAD[3]) + t, 3, k, v)); add('acoustic', at(LEAD[3]), 1, 49, 80);
  // fifth: home again in a low voice, over a dominant that the last row will answer
  bars(4, 'C3 G3 E4 | E3 G3 C4 | F3 A3 D4 | A2 E3 C4 | D3 A3 F4 | G2 D3 F4', 'strings', 62); bars(4, 'E3 G3 C4 | E3 G3 C4 | F3 A3 D4 | E3 A3 C4 | F3 A3 C4 | D3 G3 C4', 'choir', 62); tune('horn', 4, 'E4:2 G4:1 C5:3 r:.5 B4:2 A4:1 G4:3 / r:.5 A4:2 F4:1 D4:3 r:.5 E4:2 F4:1 G4:3', 108, { to: 100 }); tune('flute', 4, 'r:26 A5:2 C6:1 D6:3 r:.5 C6:3 B5:3', 104); low(4, 'C2 E2 F2 A2 D2 G2', 88);
  // the last change puts the staircase back
  const home = at(LEAD[5] - 1); bourdon(LEAD[5] - 1, 80); add('timpani', home, 4, 48, 76); for (const [k, d] of [['C3', 13.2], ['G3', 13.2], ['E4', 13.2], ['C5', 13.2]]) add('strings', home, d, keys(k)[0], 60, .02, [0, -5]); for (const k of keys('C3 G3 E4 G4')) add('choir', home, 13, k, 60, .02, [0, -6]);
  tune('horn', 5, 'r:.5 r:3 E4:2 G4:1 C5:5', 96); BELL.slice(1).forEach((k, i) => { const t = ends + i * .62 + (i === 5 ? .5 : 0), d = i === 5 ? 8 : 4; add('vibes', t, d, k, 70 - i * 2); add('vibes', t, d, k - 12, 50); add('glock', t, d, k, 56 - i * 2); }); add('grand', ends + 3.6, 8, 36, 52); add('strings', ends - .4, 10, 48, 42, .02, [0, -14]); add('strings', ends - .4, 10, 55, 40, .02, [0, -14]);
  length = rubato(S.N, ends + 10, [[0, .96], [13, 1], [at(LEAD[2]), 1], [at(LEAD[2]) + 6, .95], [at(LEAD[3]) - 6, .97], [at(LEAD[3]) - .5, .9], [at(LEAD[3]) + 3, 1], [at(LEAD[4]), .99], [home - 3, .95], [home, .93], [home + 6, .98], [ends - 6, .92], [ends + 3, .66], [ends + 14, .66]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
