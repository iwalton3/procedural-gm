// Everyone in the house steps over the fifth stair. Every bar of five has four steps down and a creak, until somebody learns to leave the creak out and
// the same tune turns out to have been in four all along.
import { machine, voicings, bars } from './machine.mjs';
export const TITLE = 'The Fifth Stair', ABOUT = 'Going downstairs in the dark in 5/4, because the fifth stair creaks. Then learning to step over it.', BPM = 120, BAR = 5, BEATS = 300, WET = 1.1;
const V = voicings({ Dm9: 'D2 F3 A3 C4 E4', Bbj: 'Bb1 F3 A3 D4', Gm9: 'G1 F3 Bb3 D4', A7s: 'A1 G3 D4 E4', A7: 'A1 G3 C#4 E4', 'Dm/C': 'C2 F3 A3 D4', Bh: 'B1 F3 A3 D4', A7b9: 'A1 G3 Bb3 E4',
  F: 'F2 F3 A3 C4', 'C/E': 'E2 G3 C4 E4', Eb6: 'Eb2 G3 Bb3 C4', 'Bb/D': 'D2 F3 Bb3 D4', 'Bbm/Db': 'Db2 F3 Bb3 Db4', 'F/C': 'C2 F3 A3 C4', Ebj: 'Eb2 G3 Bb3 D4', Eh: 'E2 G3 Bb3 D4', C: 'C2 G3 C4 E4', Am7: 'A1 G3 C4 E4', Dm: 'D2 F3 A3 D4' });
const DOWN = 'Dm9 Bbj Gm9 A7s+A7 Dm/C Bh Bbj A7b9', LIGHT = 'F C/E Eb6 Bb/D Bbm/Db F/C Bh Bbj+A7';                                  // the bass of LIGHT goes down nine stairs, one at a time
const TUNE = ['A4:1.5 G4:.5 F4:1 E4:1', 'F4:1.5 E4:.5 D4:1 A4:1', 'Bb4:1.5 A4:.5 G4:1 F4:1', 'E4:1.5 F4:.5 G4:1 C#5:1', 'D5:1.5 C5:.5 A4:1 F4:1', 'F4:1.5 A4:.5 D5:1 B4:1', 'G4:1.5 Bb4:.5 D5:1 C5:1', 'Bb4:1.5 A4:.5 G4:1 E4:1'];
const AGAIN = [TUNE[0], 'F4:.5 E4:1 D4:.5 A4:2', TUNE[2], 'r:.5 E4:.5 F4:.5 G4:.5 Bb4:.5 C#5:1.5', TUNE[4], 'F4:.5 A4:1 D5:.5 F5:1 D5:1', 'D5:1.5 F5:.5 D5:1 C5:1', 'Bb4:1.5 A4:.5 C#5:1 E5:1'];
const THIRD = [TUNE[0], AGAIN[1], 'Bb4:1 A4:.5 Bb4:.5 G4:1 F4:1', AGAIN[3], 'D5:1.5 C5:.5 D5:.5 C5:.5 A4:1', 'F4:.5 A4:.5 B4:.5 D5:.5 F5:2', 'G5:1.5 F5:.5 D5:1 C5:1', 'A4:.5 Bb4:.5 C#5:.5 E5:.5 G5:1 E5:1'];
const UP = ['D5:1.5 E5:.5 F5:1 A5:1', 'G5:3 E5:1', 'E5:1.5 F5:.5 G5:1 C6:1', 'A5:3 F5:1', 'Bb5:1.5 A5:.5 G5:1 F5:1', 'G5:1.5 F5:.5 D5:1 Bb4:1', 'r:.5 E5:.5 F5:.5 G5:.5 A5:.5 Bb5:.5 C#6:1', 'D6:1.5'];
const FLOAT = 'A4:2 C5:1 F5:2 | E5:3 D5:1 C5:1 | D5:2 Eb5:1 G5:2 | F5:3 D5:2 | Db5:2 F5:1 Bb5:2 | A5:3 G5:1 F5:1 | F5:2 A5:1 D6:2 | D6:1 C6:.5 A5:1 G5:1 E5:.5 C#5:1';
// up while the tune goes down; the last half beat leans on the next stair
const WALK = ['D2:1.5 D2:.5 F2:1 A2:1 r:.5 C2:.5', 'Bb1:1.5 Bb1:.5 D2:1 F2:1 r:.5 A1:.5', 'G1:1.5 G1:.5 Bb1:1 D2:1 r:.5 G#1:.5', 'A1:1.5 A1:.5 E2:1 G2:1 r:.5 C#2:.5', 'C2:1.5 C2:.5 A2:1 F2:1 r:.5 C2:.5', 'B1:1.5 B1:.5 F2:1 D2:1 r:.5 B1:.5', 'Bb1:1.5 Bb1:.5 F2:1 D2:1 r:.5 Bb1:.5', 'A1:1.5 A1:.5 E2:1 C#2:1 r:.5 C#2:.5'];
export function song() {
  const S = machine(505), { on, line, beat, pad, solo } = S, FIVE = bars(V, DOWN, 5), B = n => n * 5;
  const creak = (t, v = 1) => { on('drums', t, .1, 37, 62 * v); on('drums', t + .11, .1, 37, 34 * v); on('marimba', t, .2, 50, 61 * v); on('marimba', t + .06, .25, 51, 54 * v); };
  const steps = (list, at, len, ch, vel, o) => list.forEach((s, i) => line(ch, at + i * len, s, vel, o));
  const walk = (at, vel, up = 12) => steps(WALK, at, 5, 'synbass', vel, { up, gate: .8 });
  const stabs = (list, at, when, vel, ch = 'organ', up = 12) => list.forEach(h => when.forEach(q => { if (q < h.d) h.c.forEach(k => on(ch, at + h.t + q, .2, k + up, vel)); }));

  // bare feet at the top of the stairs
  pad('supersaw', 0, bars(V, 'Dm9 Dm9 Bbj A7s+A7', 5), 40, { swell: h => h.i % 2 ? [0, -4] : [-9, 0] });
  beat(0, 4, { 36: 'x... .... x... .... ....' }, { vel: .75 }); for (let i = 0; i < 4; i++) creak(B(i) + 4, .7 + i * .08); line('synbass', B(2), WALK[1], 78, { up: 12, gate: .8 }); line('synbass', B(3), WALK[3], 82, { up: 12, gate: .8 });
  beat(B(2), 2, { 42: 'o... o... o... o... ....' });

  // four down, one creak
  steps(TUNE, B(4), 5, 'epiano', 96); pad('supersaw', B(4), FIVE, 42); walk(B(4), 88);
  beat(B(4), 7, { 36: 'X... ..x. .... x... ....', 42: 'x.-. o.-. x.-. o.-. ..-.', 38: '.... .... o... .... ....' }); beat(B(11), 1, { 36: 'X... ..x. .... x... ....', 42: 'x.-. o.-. x.-. o.-. ....', 38: '.... .... o..- -.-o ....' });
  for (let i = 4; i < 12; i++) creak(B(i) + 4);
  steps(AGAIN, B(12), 5, 'square', 90); steps(AGAIN, B(12), 5, 'epiano', 76, { up: -12 }); pad('supersaw', B(12), FIVE, 48); walk(B(12), 94); stabs(FIVE, B(12), [1, 2.5], 50);
  beat(B(12), 3, { 36: 'X... ..x. ...o x... ....', 42: 'x.-o x.-. x.-o x.-. x.-.', 38: '.... .... X... .-.. ....', 46: '.... .... .... ..x. ....' }); beat(B(15), 1, { 36: 'X... ..x. ...o x... ....', 42: 'x.-o x.-. x.-o x.-. ....', 38: '.... .... X... .-.o ....' });
  beat(B(16), 3, { 36: 'X... ..x. ...o x... ....', 42: 'x.-o x.-. x.-o x.-. x.-.', 38: '.... .... X... .-.. ....', 46: '.... .... .... ..x. ....' }); beat(B(19), 1, { 36: 'X... ..x. .... X... ....', 42: 'x.-o x.-. x.-o .... ....', 38: '.... .... X... .... ....', 48: '.... .... .... x.x. ....', 45: '.... .... .... .x.x ....', 41: '.... .... .... .... ..xX' });
  for (let i = 12; i < 20; i++) creak(B(i) + 4, i === 19 ? .7 : 1);

  // a light under a door: F major. The tune holds on over the fifth beat, and nothing creaks
  const lit = bars(V, LIGHT, 5); line('square', B(20), FLOAT, 90); line('epiano', B(20), FLOAT, 70, { up: -12 }); pad('supersaw', B(20), lit, 54); pad('choir', B(20), lit, 48, { up: 12, swell: h => h.i % 2 ? [0, -4] : [-5, 0] });
  lit.forEach(h => { const t = B(20) + h.t, k = h.b + 12; if (h.d < 4) { on('synbass', t, 1.4, k, 94); on('synbass', t + 1.5, .8, k + 12, 84); return; } const oct = k > 52 ? 0 : 12; for (const [q, d, up] of [[0, 1.4, 0], [1.5, .4, 0], [2, .8, oct], [3, .9, 0], [4, .4, 0], [4.5, .4, oct]]) on('synbass', t + q, d, k + up, 94 - (up ? 8 : 0)); });
  beat(B(20), 7, { 36: 'X... ..x. .... X... ..x.', 42: 'x.oo x.oo x.oo x.oo x.oo', 38: '.... .... X... .... X...', 39: '.... .... x... .... x...' }); beat(B(27), 1, { 36: 'X... ..x. ..x. X... ....', 42: 'x.oo x.oo x.oo .... ....', 38: '.... .... X... x.x. xxxX' }); on('drums', B(20), .1, 49, 84); on('drums', B(24), .1, 57, 62);

  // the landing. Somebody else is awake
  const land = bars(V, 'Dm9 Bbj Gm9 Ebj Eh A7s+A7', 5); pad('supersaw', B(28), land, 46, { swell: h => h.i % 2 ? [0, -5] : [-5, 0] }); pad('choir', B(28), land, 36, { up: 12, swell: h => h.i % 2 ? [0, -6] : [-6, 0] }); land.forEach(h => on('synbass', B(28) + h.t, h.d * .9, h.b + 12, 72));
  solo('clarinet', B(28), 'r:1 A3:1 D4:.5 E4:.5 F4:2 / E4:1 F4:1 A4:3 / r:1 Bb4:1 A4:.5 F4:.5 D4:2 / r:1 G4:1 F4:1 D4:2 / Bb3:1 D4:1 G4:3 / F4:1 E4:1.5 C#4:2.3', 78); creak(B(30) + 4, .62); creak(B(33) + 4, .8); on('drums', B(33) + 4.75, .1, 38, 60);

  // down again, with the kick on the other foot
  steps(THIRD, B(34), 5, 'square', 93); steps(THIRD, B(34), 5, 'marimba', 80, { up: 12 }); steps(THIRD, B(34), 5, 'epiano', 78, { up: -12 }); pad('supersaw', B(34), FIVE, 54); walk(B(34), 98); stabs(FIVE, B(34), [.5, 1, 2.5, 3.5], 50);
  beat(B(34), 3, { 36: 'X..x ..x. .... X.x. ....', 42: 'x.oo x.o- x.oo x.o- x.o.', 38: '.... .... X..- .... ....', 39: '.... .... x... .... ....', 46: '.... ..x. .... ..x. ....' }); beat(B(37), 1, { 36: 'X..x ..x. .... X.x. ....', 42: 'x.oo x.o- x.oo x.o- ....', 38: '.... .... X..- .-.x ..x.' });
  beat(B(38), 3, { 36: 'X..x ..x. .... X.x. ....', 42: 'x.oo x.o- x.oo x.o- x.o.', 38: '.... .... X..- .... ....', 39: '.... .... x... .... ....', 46: '.... ..x. .... ..x. ....' }); beat(B(41), 1, { 36: 'X..x ..x. .... X... ....', 42: 'x.oo x.o- x.oo .... ....', 38: '.... .... X..- x.xx ....' });
  for (let i = 34; i < 42; i++) creak(B(i) + 4, i === 41 ? .8 : 1.05); on('drums', B(34), .1, 49, 88);

  // and now without it: the same four steps, and no fifth
  const D = 210, four = bars(V, DOWN), climb = bars(V, 'Bbj C Am7 Dm9 Gm9 Ebj A7s+A7'), both = [...four, ...climb.map(h => ({ ...h, t: h.t + 32 }))]; on('drums', D, .1, 49, 100); on('drums', D + 32, .1, 57, 92);
  steps(TUNE, D, 4, 'square', 94); steps(TUNE, D, 4, 'supersaw', 62, { up: 12 }); steps(TUNE, D, 4, 'epiano', 84, { up: -12 }); steps(UP, D + 32, 4, 'square', 95); steps(UP, D + 32, 4, 'supersaw', 66); steps(UP, D + 32, 4, 'marimba', 80, { up: 12 });
  pad('supersaw', D, both, 57); pad('choir', D + 32, climb, 52, { up: 12 }); stabs(both, D, [.5, 1.5, 2.5, 3.5], 53);
  both.forEach(h => { for (const [q, d, up] of [[0, .4, 0], [.5, .4, 12], [1, .4, 0], [1.75, .2, 0], [2, .4, 0], [2.5, .4, 12], [3, .4, 0], [3.5, .2, 12], [3.75, .2, 0]]) if (q < h.d) on('synbass', D + h.t + q, d, h.b + 12 + up, 98 - (up ? 8 : 0)); });
  const run = { 36: 'X... X... X... X...', 42: 'x.oo x.oo x.oo x.oo', 46: '..x. ..x. ..x. ..x.', 38: '.... X..- .... X.-.', 39: '.... x... .... x...' }; beat(D, 7, run); beat(D + 28, 1, { ...run, 38: '.... X... x.x. xxxX' }); beat(D + 32, 6, { ...run, 36: 'X... X..x X... X.x.' }); beat(D + 56, 1, { ...run, 36: 'X... X... X... ....', 46: '..x. ..x. .... ....', 48: '.... .... xx.. ....', 45: '.... .... ..xx ....', 41: '.... .... .... xxxX' });
  on('drums', D + 60, .1, 36, 106); on('drums', D + 60, .1, 49, 96); on('synbass', D + 60, .9, 50, 100); V.Dm.slice(1).forEach(k => on('epiano', D + 60, .9, k, 84));

  // the hall floor. Quiet now, four more
  const E = D + 64; pad('supersaw', E, bars(V, 'Dm9 Bbj', 5), 40, { swell: [0, -6] }); line('epiano', E, 'A4:1.5 G4:.5 F4:1 E4:1 r:1 F4:1.5 E4:.5 D4:1 A4:1', 80); line('synbass', E, 'D3:4 r:1 Bb2:4', 74);
  line('epiano', E + 10, 'A4:1 G4:1 F4:1 E4:1', 66); line('epiano', E + 10, 'F3:4', 54); beat(E, 2, { 36: 'x... .... x... .... ....' }, { vel: .75 }); beat(E + 10, 1, { 36: 'x... x... x... x...' }, { vel: .7 });
  creak(E + 17.5, .95);
  for (const [k, q] of [[38, 0], [53, .04], [57, .08], [59, .12], [64, .16], [69, .2]]) on('epiano', E + 19.5 + q, 5, k, 58); on('synbass', E + 19.5, 4, 38, 66);
  return S.done();
}
