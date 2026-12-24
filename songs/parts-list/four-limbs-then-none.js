// One drum solo, played twice: by a person in a room, whose hands drift, lean and never strike alike, and by a machine that has a grid.
import { sheet } from '../../src/score.js';
import { drummer } from '../../src/kit.js';
export const TITLE = 'Four Limbs, Then None', BPM = 104, BEATS = 145, WET = 1;
export const ABOUT = 'The same drum solo on an acoustic kit in a room and then on a drum machine: skins, wires and cymbals as hundreds of fading tones, against a few shaped bursts of noise in strict time.';
// Sixteenths, 1 soft to 9 loud. k kick, s snare, x stick on the rim, h closed hat, o open hat, r ride, b its bell, c crash, C the other crash, then toms from high to low: a e g d f
const KEY = { k: 36, s: 38, x: 37, h: 42, o: 46, r: 51, b: 53, c: 49, C: 57, a: 50, e: 48, g: 47, d: 45, f: 43, F: 41 };
const SOLO = [
  'F6..4..5.|....3...|e...5..4.|......43', 'F6..4..5.|..5.....|d......6.|4.......|k7',                    // the idea: three, three, two
  'F6..4..5.|....3...|e...5..4.|......43|h....4...|....4...', 'F7..5..6.|..6.....|d......7.|5..7.5..|h....4...|....4...|k7|x........|....6...',
  'k8..5..6.|..7.....|s....8.2.|.2..8..2|h6.4.6.4.|6.4.6.4.', 'k8..5..6.|..7..5..|s....8.2.|2.2.8...|h6.4.6.4.|6.4.6...|o........|......6.', 'k8..5..6.|..7.....|s....8.2.|.2..8..2|h6.4.6.4.|6.4.6.4.', 'k8..5..6.|........|s....8.2.|2.4.6.78|e........|..7.....|d........|...7....|f........|.....8..',
  'k6..3..4.|..5.....|x....5...|....5..3|r6.4.5.4.|6.4.5.45', 'k6..3..4.|..5.....|x....5..3|....5...|r5.3.5.3.|5.3.5...|b........|......7.', 'k6..3..4.|..5.....|x....5...|....5..3|b7..6..6.|..6..6..|r..3..3..|3..3..3.', 'k6.......|s23232434|45456577|h....5...|....5...',
  'c9|k9..6..7.|..8..6..|s....9..3|....9.3.|F9..7..8.|..7.....|d......7.|8..8....|o.....6..|..6...6.', 'C8|k9..6..7.|..8..6..|s....9..3|.3..9...|F9..7..8.|........|e......7.|8..8..7.|o.....6..|..6.....',
  'c8|k9..9..9.|..9.9...|s...88..8|8..8..88|a........|........|F9..9..9.|..9.9...', 's7788....|........|a....8877|........|g........|8877....|f........|....9988|k9.......|........', 'c9|k9|r........|....3...', '........|....|r5...4..3|......2.'];
function read(bar) { let who = null; const out = []; let at = 0; for (const part of bar.split('|')) { let p = part; if (/^[a-zA-Z]/.test(p)) { who = p[0]; p = p.slice(1); at = 0; } for (const ch of p) { if (/[1-9]/.test(ch)) out.push([KEY[who], at / 4, +ch]); at++; } } return out; }
export function song() {
  const S = sheet(559), { add, r } = S, feel = drummer(559, BPM);
  SOLO.forEach((b, i) => { for (const [k, t, v] of read(b)) {
    add('acoustic', feel(i * 4 + t, k), .5, k, 14 + v * 11.5 + (r() - .5) * 9, 0);
    const T = 72 + i * 4 + t; add('drums', T, .1, k, v > 5 ? 104 : v > 3 ? 78 : 52, 0); if (k === 38 && v > 7 && t % 2 === 1) add('drums', T, .1, 39, 84, 0);   // two strengths and a ghost, like the buttons on the box
  } });
  add('drums', 144, .1, 36, 108, 0); add('drums', 144, .1, 39, 92, 0); return S.done();
}
