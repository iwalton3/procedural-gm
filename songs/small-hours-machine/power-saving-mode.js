// The last piece starts with everything switched on and ends with one lamp. After each round of the tune a falling three-note chime says that something has
// gone off, and it has: the organ first, much later the pads and the sixteenths, then the drums, then the bass. Half way there the machine dreams four bars of While You Slept.
import { rubato } from '../../src/score.js';
import { machine, voicings, bars, keys } from './machine.mjs';
export const TITLE = 'Power Saving Mode', ABOUT = 'Everything is on, and then one machine after another switches itself off. Somebody at an acoustic piano plays the last line for them.', BPM = 104, BAR = 4, WET = 1.1;
const V = voicings({ Ab9: 'Ab2 Bb3 C4 Eb4', 'F7/A': 'A2 F3 C4 Eb4', Bbm7: 'Bb2 F3 Ab3 Db4', Eb9s: 'Eb3 F3 Ab3 Db4', Eb7: 'Eb3 G3 Bb3 Db4', Fm7: 'F2 Ab3 C4 Eb4', Dbj: 'Db3 F3 Ab3 C4', Db: 'Db3 F3 Ab3 Db4', Dbm6: 'Db3 E3 Ab3 Bb3', 'Ab/Eb': 'Eb3 Ab3 C4 Eb4', Ab: 'Ab2 Ab3 C4 Eb4',
  'Eb/Db': 'Db3 G3 Bb3 Eb4', Cm7: 'C3 G3 Bb3 Eb4', F7: 'F2 A3 C4 Eb4', Do: 'D3 F3 Ab3 B3', Bb: 'Bb2 F3 Bb3 D4', Gm: 'G2 G3 Bb3 D4', Cm: 'C3 G3 C4 Eb4', Bb7: 'Bb2 F3 Ab3 D4' });
const HOME = 'Ab9 F7/A Bbm7 Eb9s+Eb7 Fm7 Db+Dbm6 Ab/Eb+Eb7 Ab', TUNE = 'C5:1.5 Db5:.5 Eb5:1 Ab4:1 F5:2 Eb5:2 Db5:1.5 Eb5:.5 F5:1 Bb4:1 Eb5:3 r:1 C5:1.5 Db5:.5 Eb5:1 C6:1 Bb5:2 Ab5:2', LAST = ' Eb5:1 C5:1 Db5:1 G4:1 Ab4:3 r:1';
const AGAIN = 'C5:1 Db5:.5 Eb5:1 Eb5:.5 Ab4:1 F5:1 G5:.5 F5:.5 Eb5:2 Db5:1 Eb5:.5 F5:1 F5:.5 Bb4:1 Eb5:1.5 F5:.5 G5:1 Bb5:1 C6:1.5 Bb5:.5 Ab5:1 Eb5:1 F5:1 Ab5:1 E5:2' + LAST;
const FEET = 'Ab2:1 r:.5 Ab2:.5 Eb3:1 C3:1 A2:1 r:.5 A2:.5 F3:1 C3:1 Bb2:1 r:.5 Bb2:.5 F3:1 Db3:1 Eb3:1 r:.5 Eb3:.5 Bb2:1 G2:1 F2:1 r:.5 F2:.5 C3:1 Eb3:1 Db3:1 r:.5 Db3:.5 Ab2:1 E3:1 Eb3:1 r:.5 C3:.5 Eb3:1 G2:1 Ab2:1 r:.5 Ab2:.5 Eb3:.5 Db3:.5 C3:.5 Bb2:.5';
let length = 0;
function write() {
  const S = machine(300), { on, line, beat, pad, add } = S, b = n => n * 4, tide = h => h.i % 2 ? [0, -4] : [-4, 0], HOOK = bars(V, HOME);
  const busy = (ch, at, list, vel, { up = 12, rate = .25, shape = [0, 1, 2, 3, 1, 2, 3, 2] } = {}) => list.forEach(h => { const c = [...h.c, h.c[0] + 12]; for (let s = 0; s < h.d / rate; s++) on(ch, at + h.t + s * rate, rate * .7, c[shape[s % shape.length]] + up, vel - (s % 4 ? 9 : 0) - (s % 2 ? 5 : 0), { seat: [-.5, .2, .5, -.2][s % 4] }); });
  const stabs = (at, list, vel, up = 12) => list.forEach(h => [.5, 1.5, 2.5, 3.5].forEach(q => { if (q < h.d) h.c.forEach(k => on('organ', at + h.t + q, .2, k + up, vel)); }));
  const chime = (t, notes, vel, gap = .25) => keys(notes).forEach((k, i) => { on('square', t + i * gap, gap * 1.4, k, vel - i * 5); on('glock', t + i * gap, .5, k + 12 < 72 ? k + 24 : k + 12, vel - 26 - i * 5); });
  const DAY = { 36: 'X... ..x. ..x. ....', 38: '.... X... .-.. X...', 39: '.... x... .... x...', 42: 'x.oo x.oo x.oo x.oo', 46: '..x. ..x. ..x. ..x.', 54: '..o. ..o. ..o. ..o.' }, DUSK = { 36: 'X... ..x. ..x. ...o', 38: '.... X..- .-.. X...', 42: 'x.oo x.o- x.oo x.o-' }, NOON = { 36: 'X..x ..x. X.x. ..x.', 38: '.... X..- .-.. X..-', 39: '.... x... .... x...', 42: 'x.oo x.oo x.oo x.oo', 46: '..x. ..x. ..x. ..x.', 54: 'o.o. x.o. o.o. x.o.' };

  // everything is on
  const I = bars(V, 'Ab9 F7/A Bbm7 Eb9s+Eb7'); beat(0, 3, DAY); beat(b(3), 1, { ...DAY, 38: '.... X... ..x. x.xX', 46: '..x. ..x. .... ....' }); line('synbass', 0, FEET.split(' ').slice(0, 20).join(' '), 94, { gate: .8 }); pad('supersaw', 0, I, 48, { swell: tide }); busy('square', 0, I, 50); busy('marimba', b(2), I.slice(2).map(h => ({ ...h, t: h.t - 8 })), 62, { shape: [3, 2, 1, 2, 0, 1, 2, 1] }); stabs(0, I, 46);
  on('drums', b(4), .1, 49, 92); beat(b(4), 7, DAY); beat(b(11), 1, { ...DAY, 36: 'X... ..x. X... ....', 38: '.... X... .... ....', 39: '.... x... .... ....', 46: '..x. ..x. ..x. ....', 42: 'x.oo x.oo x.oo ....', 54: '' }); line('synbass', b(4), FEET, 97, { gate: .8 }); pad('supersaw', b(4), HOOK, 52, { swell: tide }); busy('marimba', b(4), HOOK, 60, { shape: [3, 2, 1, 2, 0, 1, 2, 1] }); busy('square', b(4), HOOK, 40, { up: 24 }); stabs(b(4), HOOK, 50); line('square', b(4), TUNE + LAST, 96); line('epiano', b(4), TUNE + LAST, 80, { up: -12 });
  chime(b(12) - 1, 'Eb6 C6 Ab5', 78);

  // the organ and the bright cymbals have gone
  const A = bars(V, 'Dbj Eb/Db Cm7 F7 Bbm7 Do Ab/Eb Eb7'); beat(b(12), 7, DUSK); beat(b(19), 1, { ...DUSK, 38: '.... X... ..o. x.xx' }); pad('supersaw', b(12), A, 46, { swell: tide }); busy('marimba', b(12), A, 58); line('epiano', b(12), 'r:1 F5:.5 Ab5:.5 F5:1 Eb5:1 G5:1.5 F5:.5 Eb5:2 r:1 Eb5:.5 G5:.5 Eb5:1 C5:1 A4:1.5 C5:.5 Eb5:2 r:1 Db5:.5 F5:.5 Ab5:1.5 F5:.5 F5:1 D5:1 B4:1 Ab4:1 C5:2 Eb5:1 Ab5:1 G5:1.5 F5:.5 Db5:1 Bb4:1', 98);
  A.forEach(h => { for (const [q, d, up] of [[0, .9, 0], [1.5, .4, 0], [2, .4, h.b > 50 ? 0 : 12], [2.75, .2, 0], [3, .8, h.n === 'Do' ? 0 : h.b > 50 ? -5 : 7]]) on('synbass', b(12) + h.t + q, d, h.b + up, 95 - (up ? 7 : 0)); });
  on('drums', b(20), .1, 57, 84); beat(b(20), 7, { ...DUSK, 39: '.... x... .... x...' }); beat(b(27), 1, { 36: 'X... ..x. X... ....', 38: '.... X... .... ....', 42: 'x.oo x.oo x... ....' }); line('synbass', b(20), FEET, 97, { gate: .8 }); pad('supersaw', b(20), HOOK, 52, { swell: tide }); pad('choir', b(20), HOOK, 40, { up: 12, swell: tide }); busy('marimba', b(20), HOOK, 58); line('square', b(20), AGAIN, 92); line('epiano', b(20), AGAIN, 88, { up: -12 }); chime(b(28) - 1, 'Eb6 C6 Ab5', 70);

  // it nods off, and dreams of the first song on the record
  const N = bars(V, 'Ab Bb Gm Cm Fm7 Gm Ab Bb7'), W = 'C5:.5 D5:.5 Eb5:1 G5:1.5 F5:.5 r:.5 Eb5:.5 D5:1 Bb4:2 D5:.5 Eb5:.5 F5:1 Bb5:1.5 G5:.5 r:1 G5:1 Eb5:1 C5:1'; pad('choir', b(28), N, 48, { swell: tide }); pad('supersaw', b(28), N, 36, { up: 12, swell: tide }); N.forEach(h => on('synbass', b(28) + h.t, 3.7, h.b, 74));
  line('glock', b(28), W, 62, { up: 12 }); line('grand', b(28), W, 78); [['Ab2', 0], ['Eb3', 1.5], ['Bb2', 4], ['F3', 5.5], ['G2', 8], ['D3', 9.5], ['C3', 12], ['G3', 13.5]].forEach(([k, t]) => add('grand', b(28) + t, 2.4, keys(k)[0], 60)); [2, 6, 10, 14].forEach(t => on('drums', b(28) + t, .1, 37, 52));
  line('epiano', b(32), 'Ab4:1.5 Bb4:.5 C5:1 F4:1 Bb4:1.5 C5:.5 D5:1 G4:1 C5:1.5 D5:.5 Eb5:1 Ab4:1 F5:1.5 D5:.5 F5:1 Bb5:1', 80, { to: 100 }); line('square', b(34), 'C5:1.5 D5:.5 Eb5:1 Ab4:1 F5:1.5 D5:.5 F5:1 Bb5:1', 64, { to: 90 }); beat(b(32), 2, { 36: 'x... .... x... ....', 42: '..o. ..o. ..o. ..o.' }); beat(b(34), 1, { 36: 'x... x... x... x...', 42: 'o.o. o.o. o.oo o.oo', 38: '.... .... -.-. -.-.' }); beat(b(35), 1, { 36: 'X... X... X... ....', 38: 'o.o. o.o. xxxx xxXX' });

  // wide awake, all of it at once, in E flat
  const M = b(36); on('drums', M, .1, 49, 104); on('drums', M + 16, .1, 57, 96); beat(M, 3, NOON); beat(M + 12, 1, { ...NOON, 38: '.... X... x.x. X.xx' }); beat(M + 16, 3, NOON); beat(M + 28, 1, { 36: 'X..x ..x. X... ....', 38: '.... X... X... ....', 42: 'x.oo x.oo x... ....' }); line('synbass', M, FEET, 101, { up: 7, gate: .8 }); pad('supersaw', M, HOOK, 60, { up: -5, swell: tide }); pad('choir', M, HOOK, 56, { up: 7, swell: tide }); busy('marimba', M, HOOK, 66, { up: 19, shape: [3, 2, 1, 2, 0, 1, 2, 1] }); stabs(M, HOOK, 54, 7);
  const TOP = TUNE + LAST; line('square', M, TOP, 97, { up: 7 }); line('square', M, TOP, 88, { up: -5 }); line('supersaw', M, TOP, 72, { up: -5 }); line('epiano', M, TOP, 86, { up: -5 }); chime(M + 31, 'Bb5 G5 Eb5', 74);

  // and off: no pads, no sixteenths, half a drum machine
  const H = b(44); beat(H, 7, { 36: 'X... .... ..x. ....', 37: '.... .... X... ....', 42: 'x... o... x... o...' }); beat(H + 28, 1, { 36: 'X... .... .... ....', 42: 'o... o... o... ....' }, { vel: .9 }); on('drums', H, .1, 57, 74); busy('epiano', H, HOOK, 52, { up: 0, rate: .5 }); pad('supersaw', H, HOOK.slice(0, 5), 38, { swell: h => [0, -3 * (h.i > 2)] }); HOOK.forEach(h => { on('synbass', H + h.t, Math.min(2.6, h.d * .9), h.b, 90); if (h.d === 4) on('synbass', H + h.t + 3, .8, h.b > 50 ? h.b - 5 : h.b + 7, 78); }); line('piano', H, TOP, 106); chime(H + 31, 'Eb5 C5 Ab4', 62);

  // the drums. Then the bass. The clock is running down, and it never gets to the end of the tune
  const Q = b(52), T = HOOK.slice(0, 8); T.forEach(h => { h.c.forEach(k => on('epiano', Q + h.t, h.d * .9, k, 58 - h.i * 2)); if (h.i < 4) on('synbass', Q + h.t, h.d * .85, h.b, 78 - h.i * 5); }); for (let i = 0; i < 14; i++) on('drums', Q + i * (i < 8 ? 1 : 2) - (i < 8 ? 0 : 8), .1, 42, i < 8 ? 42 : 34); line('piano', Q, TUNE, 98, { to: 74 }); chime(Q + 24.5, 'E5 Db5 Ab4', 50, .6);
  // so somebody finishes it by hand
  const F = Q + 28.5; [['Eb2', 0, 48], ['Bb2', .06, 38], ['Eb5', 0, 62], ['Ab3', .5, 36], ['C4', 1, 38], ['C5', 1, 58], ['Eb3', 2, 42], ['G3', 2.03, 36], ['Db4', 2.06, 36], ['Db5', 2, 58], ['Bb3', 2.5, 34], ['G4', 3.05, 50], ['Ab1', 4.35, 46], ['Eb2', 4.4, 40], ['C3', 4.45, 42], ['Ab3', 4.5, 40], ['C4', 4.55, 42], ['Ab4', 4.6, 56], ['Eb4', 5.6, 36], ['Bb4', 6.6, 36], ['Eb5', 7.6, 34]].forEach(([k, t, v]) => add('grand', F + t, t < 2 ? 1.95 - t : t < 4 ? 4.1 - t : 13 - t, keys(k)[0], v * 1.36));
  length = rubato(S.N, F + 12, [[0, 1], [b(54), 1], [Q + 24, .56], [Q + 27, .55], [F, .62], [F + 3, .56], [F + 5, .6], [F + 40, .6]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
