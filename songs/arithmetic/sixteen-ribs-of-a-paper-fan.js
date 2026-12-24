// A cellular automaton, Rule 90, read as a harp part. 32 cells in a ring, one of them alive. In each new row a cell lives if exactly one of its two neighbours did.
// Drawn on paper that is a triangle made of triangles. Row by row the harp plays it as a fan: a cell's distance from the middle is both when it sounds and how far up or down.
// After sixteen rows the two edges meet on the far side of the ring, cancel, and nothing is left. The silences in this piece are that seventeenth row.
import { sheet, rubato, keys } from '../../src/score.js';
export const TITLE = 'Sixteen Ribs of a Paper Fan', ABOUT = 'The harp opens a fan from one note in the middle, a little wider and in a new pattern each time, until its two edges meet and it folds into silence; it does so three times.', BPM = 72, BAR = 4, WET = 1.9;
const RING = 32, rows = [Array.from({ length: RING }, (_, i) => +(i === 16))]; while (rows.length < 17) { const r = rows.at(-1); rows.push(r.map((_, i) => r[(i + 31) % RING] ^ r[(i + 1) % RING])); }
const RIBS = rows.map(r => r.flatMap((on, i) => on && i >= 16 ? [i - 16] : []));                                 // the triangle is its own mirror image: one half is enough
const WHITE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, NOTES = 'DEFGABC';
/** The harp string `step` strings away from D4, with the pedals set as in 'Bb F#'. On the white keys the scale looks the same up and down from D. */
const string = (step, pedals = '') => { const n = NOTES[((step % 7) + 7) % 7], p = pedals.split(' ').find(x => x[0] === n), oct = 4 + Math.floor((step + 1) / 7); return WHITE[n] + (p ? p[1] === '#' ? 1 : -1 : 0) + 12 * (oct + 1); };
let length = 0;
function write() {
  const S = sheet(90), { add, solo, section, roll } = S; let up = 0;
  const cell = (t, step, pedals, vel, d = 3) => { add('harp', t, d, string(step, pedals) + up, vel, .014); if (step) { const k = string(-step, pedals) + up; add('harp', t + .012, k < 50 ? 1.2 : d, k, vel - 5, .014); } };          // low strings are damped, or they would run into each other
  /** One row, opening from the middle or closing towards it. step: beats per string. */
  const fan = (row, t, vel, pedals, { close = false, step = .25, span = row } = {}) => RIBS[row].forEach(x => cell(t + (close ? span - x : x) * step, x, pedals, vel + (x === RIBS[row].at(-1) ? 8 : 0) - (x % 2 ? 0 : 2)));
  const floor = (t, d, list, vel, lean = [-4, -1]) => keys(list).forEach((k, i) => add('strings', t, d + .15, k + up, vel - (i ? 4 : 0), .02, lean)), hinge = (t, vel, k = 74) => add('vibes', t, 3, k + up, vel, .014);

  // first fan: the harp alone but for its hinge, and a floor that sinks step by step. Odd rows open, even rows close
  const SINK = ['D3 A3', 'C3 G3', 'B2 G3', 'A2 E3', 'G2 D3', 'F2 C3', 'F2 C3', 'D2 A2', 'C3 G3', 'B2 D3', 'A2 E3', 'G2 D3', 'F2 C3', 'C2 G2', 'F2 C3', 'G2 D3']; let t = 0;
  for (let r = 0; r < 16; r++) { const d = r < 12 ? 3 : 4; fan(r, t, 56 + r * 1.3, '', { close: r % 2 === 0 && r > 0 }); if (r % 2 === 0) hinge(t, 46 + r); if (r > 3) floor(t, d, SINK[r], 38 + r, r % 2 ? [0, -4] : [-4, 0]); t += d; }
  t += 3;                                                                                                            // the row with nothing in it

  // second: the flute draws the same figure as a tune. Every leap is one step wider than the last, then narrower again
  const PASS2 = [['', 'D3 A3'], ['Bb', 'Bb2 F3'], ['', 'G2 D3'], ['F#', 'F#2 A2'], ['', 'E2 B2'], ['', 'F2 C3'], ['C# Bb', 'A2 G3'], ['F# C#', 'D2 A2'], ['', 'C3 G3'], ['Bb', 'Bb2 F3'], ['', 'A2 E3'], ['Bb', 'G2 D3'], ['Bb Eb', 'Eb2 Bb2'], ['Bb', 'C2 G2'], ['Bb C#', 'G2 E3'], ['F# C#', 'A2 E3']], two = t;
  PASS2.forEach(([p, low], r) => { const b = two + r * 4, v = 48 + r * 1.1; if (r < 8) { fan(r, b, v, p); if (r) fan(r, b + 2, v - 7, p, { close: true }); } else fan(r, b, v + 4, p, { close: r % 2 === 1 && r < 15 }); floor(b, 4, low, r < 8 ? 44 : 50, r % 2 ? [0, -4] : [-5, 0]); if (r > 7 && r % 2 === 0) hinge(b, 48); });
  solo('flute', two, 'D5:3 E5:1 C5:3 F5:1 / B4:3 G5:1 A4:1.5 A5:2.4 / G5:3.1 B4:1 F5:3 C5:1 / E5:2.5 F5:.5 C#5:1 D5:4', 108);
  solo('flute', two + 32, 'G5:3 A5:1 F5:3 Bb5:1 / E5:3 C6:1 D5:1.5 D6:2.4 / C6:3.1 Eb5:1 Bb5:3 F5:1 / A5:2 G5:1 F5:1 E5:3.5', 112, { to: 102 });
  solo('cello', two + 32, 'E3:4 D3:4 / C3:3 E3:1 Bb2:4 / G3:4 A3:3 C4:1 / Bb3:3 A3:1 A2:3', 94); t = two + 68;

  // third: flute and cello face each other, one the mirror image of the other, and everyone leans in
  up = 3; const three = t, PASS3 = [['', 'D3 A3'], ['', 'A2 E3'], ['', 'G2 D3'], ['', 'F2 C3'], ['', 'A2 E3'], ['', 'G2 D3'], ['', 'C3 G3'], ['F#', 'D2 A2 D3'], ['', 'C3 G3'], ['Bb', 'Bb2 F3'], ['', 'A2 E3'], ['Bb', 'G2 D3 Bb3'], ['Bb Eb', 'Eb2 Bb2 G3'], ['Bb', 'C2 G2 D3'], ['Bb', 'G2 D3'], ['F# C#', 'A2 E3']];
  PASS3.forEach(([p, low], r) => { const b = three + r * 4, v = 50 + r * 2; if (r < 8) { fan(r, b, v, p); fan(r, b + 2, v - 6, p, { close: true }); } else { fan(r, b, v, p, { close: r % 2 === 1 && r < 15 }); if (r === 12 || r > 13) RIBS[r].forEach(x => x > 6 && add('vibes', b + x * .25, 1.5, Math.min(89, string(x - 7, p) + 12 + up), 54 + r)); } floor(b, 4, low, 54 + r * 1.6, r % 2 ? [0, -3] : [-4, 0]); if (r % 4 === 0) hinge(b, 56); });
  const facing = 'D5:3 E5:1 C5:3 F5:1 / B4:3 G5:1 A4:1.5 A5:2.4 / G5:3.1 B4:1 F5:3 C5:1 / E5:3 D5:1 D5:3.6', steps = (n, oct) => NOTES.indexOf(n) + 7 * (oct - 4 - (n === 'C')), name = s => NOTES[((s % 7) + 7) % 7] + (4 + Math.floor((s + 1) / 7)), mirror = facing.replace(/([A-G])(\d)/g, (_, n, oct) => name(-steps(n, oct)));   // D5 becomes D3, E5 becomes C3
  solo('flute', three, facing, 114, { up }); solo('cello', three, mirror, 110, { up }); section('violin', three + 32, 'G5:3 A5:1 F5:3 Bb5:1 / E5:3 C6:1 D5:1.5 D6:2.4 / C6:3.1 Eb5:1 Bb5:3 F5:1 / D6:3 Bb5:1 A5:3.7', 104, { up, to: 118, desks: 5, seat: -.35 }); solo('flute', three + 32, 'r:4 r:2 F6:2 r:4 r:2 Bb5:1 D6:1 / G6:3 Eb6:1 F6:3 C6:1 / G6:3 D6:1 E6:3.7', 104, { up, to: 114 });
  solo('cello', three + 32, 'E3:3 G3:1 D3:3 F3:1 / C3:2 E3:2 Bb2:2 D3:2 / G3:2 Bb3:2 A3:2 C4:2 / Bb3:2 D4:2 C#4:3.7', 108, { up, to: 118 }); solo('horn', three + 32, 'r:4 r:4 E4:4 D4:4 / Eb4:4 F4:4 / G4:4 E4:3.7', 80, { up, to: 100 });
  roll('timpani', three + 56, 8, 48, 26, 84); t = three + 64;
  // the seventeenth row, and then the one live cell it all came from
  t += 4; cell(t, 0, '', 82, 6); hinge(t, 58); add('strings', t, 8, 41, 56, .02, [-5, -14]); cell(t + 3, 7, '', 66, 5); cell(t + 5, 14, '', 58, 5);
  length = rubato(S.N, t + 9, [[0, .9], [16, 1], [44, 1.04], [51, .9], [55, 1], [83, 1.04], [87, .95], [110, 1.05], [118, .9], [123, 1], [150, 1.06], [155, .95], [170, 1.05], [180, .98], [186, .84], [190, 1], [202, .85]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
