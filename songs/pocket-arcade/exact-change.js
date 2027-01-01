// The shop. An owl sells lamp oil to moths and will not be hurried. F major with a limp, then the price goes up half a step.
import { console_ } from './console.mjs';
export const TITLE = 'Exact Change', ABOUT = 'The shop, kept by an owl: the five notes go for a stroll, somebody hoots a price, somebody squeaks a lower one, and they settle half a step higher.', BPM = 132, BAR = 4, BEATS = 160, WET = .9;
const A = 'A4:.5 r:.5 Bb4:.5 A4:1 F5:1 E5:.5 | r:.5 D5:.5 r:.5 C5:.5 A4:1 F#4:1 | Bb4:.5 r:.5 C5:.5 Bb4:1 G5:1 F5:.5 | r:.5 E5:.5 r:.5 D5:.5 C5:1 Bb4:1 | A4:.5 r:.5 Bb4:.5 A4:1 F5:1 Eb5:.5 | r:.5 D5:.5 r:.5 F5:.5 ^B5:1 Ab5:1 | A5:.5 G5:.5 F5:1 C5:.5 D5:.5 F#5:1 | ', ON = 'G5:.5 F5:.5 E5:1 D5:.5 E5:.5 G5:1', DONE = 'G5:.5 F5:.5 E5:1 F5:.5 r:1.5';
const CA = 'F6 | D7b9/D | Gm7 | C7 | F7/A | Bb6 Bdim | F/C D7 | Gm7 C7', CD = 'F6 | D7b9/D | Gm7 | C7 | F7/A | Bb6 Bdim | F/C D7 | Gm7 C7 F6 F6';
const WA = 'F2:1 A2:1 C3:1 D3:1 | D3:1 C3:1 A2:1 F#2:1 | G2:1 Bb2:1 D3:1 G2:1 | C3:1 Bb2:1 G2:1 E2:1 | A2:1 G2:1 F2:1 A2:1 | Bb2:1 D3:1 B2:1 D3:1 | C3:1 A2:1 D3:1 C3:1 | ', WO = 'G2:1 D3:1 C3:1 E2:1', WD = 'G2:1 C3:1 F2:1 r:1';
const TWO = 'C5:3.5 C5:.5 | r:1 Eb4:1 D4:2 | D5:3.5 D5:.5 | r:1 G4:1 E4:2 | C5:3.5 C5:.5 | r:1 Bb4:1 F5:1 F5:1 | F5:1 A4:1 A4:1 C5:1 | D5:.5 D5:.5 Bb4:1 A4:.5 r:1.5';
export function song() {
  const G = console_(4, { swing: .64 }), { lead, arp, bass, beat, hit, blip, chart, on } = G, walk = (t, text, v, up = 0) => lead(t, text, v, { ch: 'synbass', seat: 0, echo: 0, up, gate: .8 });
  /** Chords on the off beats, each strummed too fast to notice */
  const comp = (t, text, v, up = 0, lo = 65) => chart(text, t).forEach(([c, b, d]) => { const ks = []; for (let k = lo; ks.length < 3; k++) if (c.tones.includes(k % 12)) ks.push(k + up); for (let q = .5; q < d; q++) ks.forEach((k, i) => on('square', b + q + i * .045, .2, k, v - (q % 2 > 1 ? 0 : 6), .4)); });
  const shuffle = (t, bars, v = 0, more = []) => beat(t, bars, ['k...k...', '..r...r.', 'h.hhh.hh', ...more], { v: v + 9, grid: 2 });
  // the door has a bell
  blip(0, 'coin', 83, 74); walk(0, 'r:3 C3:1 | A2:1 G2:1 C3:1 E2:1', 88); beat(4, 1, ['....r.r.'], { grid: 2 });
  lead(8, A + ON, 98, { echo: 0, gate: .8 }); comp(8, CA, 58); walk(8, WA + WO, 90); shuffle(8, 8);
  lead(40, A + DONE, 100, { echo: 0, gate: .8 }); lead(40, TWO, 78, { seat: .3, echo: 0, gate: .7 }); comp(40, CD, 56, 0, 69); walk(40, WA + WD, 92); shuffle(40, 7, 0, ['.......j']); beat(68, 1, ['k.k.k...', '..r.....'], { grid: 2 });
  // the owl names a price. The moth is shocked. The owl names another
  const OWL = 'D4~:1 r:.5 D4~:.5 F4:1 Ab4:1 | r:4 | C4~:1 r:.5 C4~:.5 Eb4:1 A4:1 | r:4 | B3~:1 r:.5 B3~:.5 D4:1 F4:1 | r:4 | E4:.5 E4:.5 G4:.5 G4:.5 Bb4:1 r:1 | r:4', MOTH = 'r:4 | r:1 Bb5:.5 C6:.5 Bb5:.5 Ab5:.5 F5:.5 r:.5 | r:4 | r:1 A5:.5 Bb5:.5 A5:.5 F5:.5 Eb5:.5 r:.5 | r:4 | r:1 B5:.5 C6:.5 B5:.5 G5:.5 F5:.5 r:.5 | Bb5:.5 Bb5:.5 A5:.5 A5:.5 G5:1 r:1 | r:4', CB = 'Bb7 | Bb7 | F7 | F7 | G7 | G7 | C7';
  lead(72, OWL, 106, { seat: .4, echo: 0, gate: .8, trill: 1 }); lead(72, MOTH, 92, { seat: -.4, echo: .5, gate: .6 }); comp(72, CB, 50, 0, 67); walk(72, 'Bb2:1 r:1 Ab2:1 r:1 | Bb2:1 D3:1 F3:1 D3:1 | A2:1 r:1 F2:1 r:1 | A2:1 C3:1 Eb3:1 C3:1 | B2:1 r:1 G2:1 r:1 | B2:1 D3:1 F3:1 D3:1 | C3:1 G2:1 C3:1 r:1 | r:4', 92); beat(72, 6, ['k.....k.', '..r...r.', 'h...h...']); beat(96, 1, ['s.sss...'], { grid: 2, v: -6 }); 
  blip(101, 'coin', 84, 78); hit(103, 'r'); hit(103.5, 'r', 6);                                                                          // a pause, and the sound of paying
  // agreed. Both of them hum the tune, and it costs half a step more than before
  lead(104, A + ON, 104, { up: 1, echo: 0, gate: .8 }); lead(104, TWO.replace(/\| D5:\.5 D5:\.5 Bb4:1 A4:\.5 r:1\.5$/, '| Bb4:1 G4:1 F4:1 Bb4:1'), 88, { up: 1, seat: .3, echo: 0, gate: .7 }); comp(104, CA, 60, 1, 69); walk(104, WA + WO, 96, 1); shuffle(104, 8, 4, ['.......j', '......s.']); hit(104, 'x', -10);
  // three goodbyes, because of the draught
  const BYE = 'A5:.5 G5:.5 F5:1 C5:.5 D5:.5 F#5:1 | '; lead(136, BYE + 'G5:.5 F5:.5 E5:1 D5:.5 E5:.5 A5:1', 100, { up: 1, echo: 0, gate: .8 }); lead(144, BYE + 'G5:.5 F5:.5 E5:1 r:2', 90, { up: 1, echo: 0, gate: .8 }); comp(136, 'F/C D7 | Gm7 C7 | F/C D7 | Gm7 C7', 56, 1); walk(136, 'C3:1 A2:1 D3:1 C3:1 | G2:1 D3:1 C3:1 E2:1 | C3:1 A2:1 D3:1 C3:1 | G2:1 C3:1 r:2', 92, 1); shuffle(136, 3, 0); beat(148, 1, ['k.k.....'], { grid: 2 });
  lead(152, 'A4:.5 r:.5 Bb4:.5 A4:1 F5:1 E5:.5', 84, { up: 1, echo: 0, gate: .8 }); lead(156, 'D4~:1', 92, { up: 1, seat: .4, echo: 0, trill: 1, len: 99 }); bass(156, 'F6', 90, [[0, .5, 0]], { up: 1 }); blip(157, 'coin', 84, 62);
  return G.done();
}
