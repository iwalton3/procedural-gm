// The boss is a streetlamp. The five notes fit a bar of seven eighths exactly, and down there, with an F leaning on the E, they turn into a riff.
import { console_ } from './console.mjs';
export const TITLE = 'That Is Not the Moon', ABOUT = 'The boss is a streetlamp: the five notes become a riff in seven, the moth answers in four, the bulb flickers, and in the end both of them are playing the same tune.', BPM = 152, BAR = 3.5, BEATS = 204, WET = 1;
const RIFF = 'E2:.5 F2:.5 E2:.5 C3:1 B2:1', SEVEN = { len: 3.5, echo: 0 };
const A = 'B5~:2 G5:.5 E5:1 | F5:1 E5:.5 D5:1 B4:1 | C6~:2 Ab5:.5 F5:1 | G5:1 F5:.5 E5:2 | E6~:2 C6:.5 A5:1 | Bb5:1 A5:.5 G5:1 E5:1 | F5:.5 G5:.5 Ab5:.5 ^C6:1 F6:1 | D#6:1.5 B5:2', CA = 'Em | Em | Fm | Em | Am | A7b9 | Fm | B7', ROOTS = [0, 0, 1, 0, 5, 5, 1, 7];
const SHADOW = 'E5:1.5 B4:.5 G4:1.5 | D5:1 B4:.5 F4:1 G4:1 | F5:1.5 C5:.5 Ab4:1.5 | E5:1 D5:.5 B4:2 | C5:1.5 A4:.5 E5:1.5 | G5:1 E5:.5 C#5:1 Bb4:1 | C5:1.5 F5:1 Ab5:1 | F#5:1.5 D#5:2';
const B = 'E5:.5 F5:.5 E5:.5 ^C6:1.5 B5:1 | D5:.5 E5:.5 D5:.5 ^B5:1.5 A5:1 | C5:.5 D5:.5 C5:.5 ^A5:1.5 G5:1 | A5:1 C6:1 F6:2 | E6:1.5 D6:.5 C6:1 G5:1 | A5:1 C6:1 F6:1.5 E6:.5 | D6:1 F5:1 A5:1 D6:1 | C6:2 B5:2', CB = 'C | G/B | Am | F | C/E | F | Dm7 | G7sus G7', DB = 'G4:2 E5:2 | B4:2 D5:2 | E4:2 C5:2 | F5:2 A5:2 | G5:2 E5:2 | F5:2 A5:2 | A5:1 D5:1 F5:1 A5:1 | F5:2 D5:2';
const LAST = 'E5:.5 F5:.5 E5:.5 ^C6:1 B5:1 | A5:1.5 C6:1 F6:1 | G5:.5 A5:.5 G5:.5 ^E6:1 D6:1 | B5:1.5 G5:1 D6:1 | E5:.5 F5:.5 E5:.5 ^C6:1 E6:1 | F6:1.5 E6:1 C6:1 | A5:.5 B5:.5 A5:.5 ^F6:1 E6:1 | D6:1.5 B5:1 G#5:1', CL = 'Am | F | C | G | Am | F | Dm | E7';
export function song() {
  const G = console_(5, { bar: 3.5 }), { lead, arp, bass, beat, hit, blip } = G;
  /** The riff on any root. Drawn on the bass and, an octave or two up, on a dry square */
  const riff = (t, up, v = 96, top = 74, text = RIFF, low = text) => { lead(t, low, v * .92, { ...SEVEN, ch: 'synbass', seat: 0, up: up > 6 ? up - 12 : up, gate: .85 }); if (top) lead(t, text, top, { ...SEVEN, up: (up > 6 ? up - 12 : up) + 12, seat: .35, gate: .5 }); };
  const seven = (t, bars, v = 0, rows = ['k.....s...k.s.', 'h.h.h.h.h.h.h.']) => beat(t, bars, rows, { v, len: 3.5 });
  // it hums before it lights up
  [0, 1, 2, 3].forEach(i => riff(i * 3.5, 0, 92 + i * 2, i > 1 ? 70 : 0)); seven(0, 2, -8, ['k.............']); seven(7, 1); seven(10.5, 1, 2, ['k.....s...s.ss', 'h.h.h.h.h.h.h.']); arp(7, 'Em | Fm', 40, { lo: 67 });
  // the lamp
  lead(14, A, 98, { trill: 1 }); ROOTS.forEach((r, i) => riff(14 + i * 3.5, r)); arp(14, CA, 38, { lo: 69, rate: 6 }); seven(14, 8); hit(14, 'x');
  lead(42, A, 102, { trill: 1 }); lead(42, SHADOW, 82, { ...SEVEN, seat: .3 }); ROOTS.forEach((r, i) => riff(42 + i * 3.5, r, 98, 0)); arp(42, CA, 42, { lo: 71, rate: 6 }); seven(42, 7, 4, ['k...k.s...k.s.', 'h.hhh.h.h.hhh.']); beat(66.5, 1, ['s.sss.ssttmmll', 'k...k...k...k.'], { len: 3.5 }); hit(42, 'x'); 
  // the moth, in four, in C, remembering what the real one looked like
  const four = { len: 4 }; lead(70, B, 104, four); lead(70, DB, 80, { ...four, seat: .3, echo: 0 }); arp(70, CB, 46, { ...four, lo: 67, span: 5 }); bass(70, CB, 100, [[0, .4, 0], [.5, .4, 0, 8], [1, .4, 12, 4], [1.5, .4, 0, 8], [2, .4, 0], [2.5, .4, 7, 6], [3, .4, 12, 4], [3.5, .4, 7, 6]], four); beat(70, 7, ['k.....k.k.....k.', '....s.......s...', 'o.h.o.h.o.h.o.h.'], four); beat(98, 1, ['k.k.k.k.s.s.ssss', 'o.h.o.h.........'], four); hit(70, 'x');
  // the bulb flickers: a bar of riff, a bar of buzzing dark, and every time it comes back higher
  [[0, 0], [7, 3], [14, 6]].forEach(([q, r], i) => { const t = 102 + q; hit(t, 'x', i * 4 - 4); riff(t, r, 100, 88); lead(t, RIFF, 84, { ...SEVEN, up: r + 36, gate: .5 }); seven(t, 1, 4, ['k.k...s...k.s.', 'h.h.h.h.h.h.h.']); lead(t + 3.5, ['E4~:1.5 r:2', 'r:1 G4~:1 r:1.5', 'r:.5 Bb4~:.5 r:.5 Bb4~:.5 r:1.5'][i], 62, { ...SEVEN, seat: -.5, trill: 1 }); });
  bass(123, 'E7b9/E | E7b9/E', 100, [[0, .4, 0], [.5, .4, 0], [1, .4, 0], [1.5, .9, 0], [2.5, .9, 0]]); arp(123, 'E7b9 | E7b9', 50, { lo: 62, span: 7, rate: 8 }); lead(123, 'B4:.5 D5:.5 F5:.5 G#5:1 B5:1 | D6:.5 F6:.5 G#6:.5 B6:2', 92, SEVEN); seven(123, 1, 0, ['k.k.k.k...k...', 's...s.s...s...']); beat(126.5, 1, ['s.s.s.ssssssss', 'k.k.k.k.k.k.k.'], { len: 3.5, v: -2 });
  // both at once. Same five notes, seven to the bar, and now the bass puts a root under each of them
  const LOWS = ['E2:.5 F2:.5 E2:.5 C3:1 B2:1', 'C2:.5 D2:.5 C2:.5 A2:1 G2:1', 'G2:.5 A2:.5 G2:.5 E3:1 D3:1', 'D2:.5 E2:.5 D2:.5 B2:1 A2:1', 'E2:.5 F2:.5 E2:.5 C3:1 B2:1', 'C2:.5 D2:.5 C2:.5 A2:1 G2:1', 'A2:.5 B2:.5 A2:.5 F3:1 E3:1', 'E2:.5 F2:.5 E2:.5 D3:1 B2:1'], ROOTED = ['A2', 'F2', 'C3', 'G2', 'A2', 'F2', 'D3', 'E2'].map((r, i) => r + LOWS[i].slice(2)), up = 2;
  for (const [t, v] of [[130, 0], [158, 6]]) { hit(t, 'x', 2); lead(t, LAST, 102 + v / 2, { up, len: 3.5 }); LOWS.forEach((l, i) => riff(t + i * 3.5, up, 98 + v / 2, v ? 0 : 72, l, ROOTED[i])); arp(t, CL, 44 + v / 2, { up, lo: 69, rate: 6, span: 4 }); if (v) lead(t, 'C5:1.5 E5:1 G5:1 | F5:1.5 A5:1 C6:1 | E5:1.5 C6:1 B5:1 | D5:1.5 B4:1 G5:1 | C5:1.5 E5:1 C6:1 | A5:1.5 C6:1 A5:1 | F5:1.5 D6:1 C6:1 | B5:1.5 G#5:1 E5:1', 86, { ...SEVEN, up, seat: .3 }); seven(t, 7, 4, ['k...k.s...k.s.', 'h.hho.h.h.hho.']); beat(t + 24.5, 1, ['k.k.k.s.ssttll'], { len: 3.5, v: 4 }); }
  // the glass goes
  hit(186, 'x', 14); hit(186, 'k', 10); lead(186, 'A5:.25 E5:.25 C5:.25 A4:.25 E4:.5', 100, { ...SEVEN, up, len: 99 }); bass(186, 'Am', 104, [[0, 1.4, 0]], { up }); blip(187, 'fall', 96, 66); [0, .3, .7, 1.2].forEach((q, i) => hit(188.6 + q, 'j', -8 - i * 8));
  // dark street. High up, very small: the five notes, and the thing itself
  lead(193.5, 'E5:.5 F5:.5 E5:.5 C6:1.5 B5:4', 78, { up, len: 99 }); arp(196, 'Fmaj7', 30, { up, len: 5, lo: 72, span: 5, rate: 4, gate: 1.6 });
  return G.done();
}
