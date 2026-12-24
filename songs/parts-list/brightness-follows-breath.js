// Two horns, two trombones, two trumpets. The same three rising notes from a whisper to as loud as brass gets, and back.
import { sheet, rubato } from '../../src/score.js';
export const TITLE = 'Brightness Follows Breath', BPM = 74, BAR = 4, WET = 2;
export const ABOUT = 'Horns, trombones and trumpets grow from a whisper to a blaze and back: nothing is turned up, the formula just lets more of the high harmonics through the harder they blow.';
let length = 0;
function write() {
  const S = sheet(554);
  /** Chords as [beats, 'low ... high'], one voice per player; '/' is a breath for everybody. */
  const lay = (who, t, vel, list, o = {}) => who.forEach((n, i) => { const from = S.N.length; S.solo(n, t, list.map(c => c === '/' ? '/' : `${c[1].split(' ')[i]}:${c[0]}`).join(' '), vel - (i === who.length - 1 ? 0 : 7), { ...o, late: .01 + i * .012, ...(o.to && { to: o.to - (i === who.length - 1 ? 0 : 7) }) }); for (let j = from; j < S.N.length; j++) S.N[j].seed = 100 * (i + 1) + j; });
  const LOW = ['trombone', 'trombone', 'horn', 'horn'], ALL = [...LOW, 'trumpet', 'trumpet'];
  lay(LOW, 0, 42, [[1.5, 'F2 C3 A3 C4'], [.5, 'F2 D3 Bb3 D4'], [1, 'A2 C3 A3 F4'], [1, 'D3 F3 A3 F4'], [1, 'Bb2 D3 G3 G4'], [.5, 'Bb2 D3 Bb3 F4'], [.5, 'C3 G3 Bb3 E4'], [1, 'D3 F3 A3 D4'], [.9, 'A2 E3 A3 C4'], '/',
    [1.5, 'Bb2 F3 Bb3 D4'], [.5, 'Bb2 F3 Bb3 F4'], [2, 'G2 G3 B3 F4'], [2, 'C3 G3 C4 E4'], [1.9, 'C3 F3 A3 F4']], { to: 58 });
  lay(LOW, 16.1, 50, [[1.5, 'Db3 F3 Ab3 F4'], [.5, 'Db3 F3 Ab3 Gb4'], [2, 'Db3 F3 Bb3 Ab4'], [1, 'Gb2 Db3 Bb3 Bb4'], [1, 'Gb2 Db3 Bb3 Ab4'], [2.3, 'C3 E3 G3 G4']], { to: 40 });
  // the three notes become a call
  S.solo('trumpet', 25, 'C5:.5 C5:.25 D5:.25 F5:1.9 r:1.1 / C5:.5 C5:.25 D5:.25 G5:1.9 r:1.1 / C5:.5 D5:.5 F5:.5 G5:.5 A5:1 G5:.5 F5:.5 / E5:.5 F5:.5 G5:2.7', 62, { to: 104 });
  S.solo('trumpet', 25, 'r:2 A4:.5 A4:.25 Bb4:.25 C5:.9 / r:2.1 Bb4:.5 Bb4:.25 C5:.25 E5:.9 / A4:1 C5:1 F5:1 D5:1 / C5:1 E5:2.7', 56, { to: 98 });
  lay(LOW, 25, 48, [[4, 'C3 F3 C4 F4'], [4, 'C3 E3 C4 G4'], [1, 'D3 F3 F4 A4'], [1, 'C3 F3 F4 A4'], [1, 'Bb2 F3 F4 C5'], [1, 'G2 G3 F4 B4'], [3.8, 'C3 Bb3 G4 C5']], { to: 100 });
  // and the call is the tune
  lay(ALL, 41, 108, [[1.5, 'F2 C3 F3 A3 A4 C5'], [.5, 'F2 D3 F3 Bb3 Bb4 D5'], [1, 'A2 C3 F3 C4 C5 F5'], [1, 'D3 F3 A3 D4 D5 F5'], [1, 'Bb2 D3 G3 D4 Bb4 G5'], [.5, 'Bb2 D3 Bb3 D4 Bb4 F5'], [.5, 'C3 E3 G3 Bb3 C5 E5'], [1, 'D3 F3 A3 D4 A4 D5'], [.9, 'A2 E3 A3 C4 G4 C5'], '/',
    [1.5, 'Bb2 F3 Bb3 D4 F4 D5'], [.5, 'Bb2 F3 Bb3 D4 Bb4 F5'], [2, 'A2 F3 C4 F4 C5 A5'], [1, 'G2 G3 Bb3 F4 D5 Bb5'], [.5, 'C3 G3 Bb3 E4 C5 A5'], [.5, 'C3 G3 Bb3 E4 Bb4 G5'], [1.9, 'Db3 Ab3 Db4 F4 Ab4 F5'], '/',
    [2, 'Gb2 Gb3 Bb3 Db4 Bb4 Gb5'], [2, 'C3 G3 Bb3 E4 C5 G5'], [3.8, 'F2 C3 A3 F4 C5 A5']], { to: 122 });
  // the breath runs out
  S.solo('horn', 66, 'C4:1.5 D4:.5 F4:2.4', 66, { to: 54 }); lay(['trombone', 'trombone', 'horn'], 70.6, 40, [[2, 'Db3 F3 Ab3'], [1.8, 'C3 E3 G3']]);
  S.solo('trumpet', 74.6, 'C5:1.5 D5:.5 F5:4', 36); lay(LOW, 76.6, 36, [[4.4, 'F2 C3 A3 C4']]);
  length = rubato(S.N, 82, [[0, .94], [7, .98], [15, .88], [17, .98], [22, .84], [25, .96], [36, 1.08], [39, 1.02], [40.8, .8], [42, .94], [56, .96], [61, .84], [65, .8], [70, .8], [82, .72]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
