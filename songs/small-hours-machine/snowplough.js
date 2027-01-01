// Half-time drums at 72, an engine that goes by, and an amber lamp that turns once every three beats whatever the bar line says.
// The tune is in F minor until the snow stops; then the same steps in F major.
import { machine, voicings, bars, keys } from './machine.mjs';
export const TITLE = 'Snowplough, 4 a.m.', ABOUT = 'Slow half-time drums and long pads behind an amber lamp, with a cello that takes the tune over when the road is clear.', BPM = 72, BAR = 4, BEATS = 238, WET = 1.3;
const V = voicings({ Fm9: 'F2 Ab3 C4 Eb4 G4', Dbj: 'Db2 Ab3 C4 F4', C7s: 'C2 G3 Bb3 F4', C7: 'C2 G3 Bb3 E4', Ab: 'Ab1 Ab3 C4 Eb4', Gb: 'Gb2 Bb3 Db4 F4', Cm7: 'C2 G3 Bb3 Eb4', Bbm7: 'Bb1 F3 Ab3 Db4', 'Ab/C': 'C2 Ab3 C4 Eb4', 'F7/A': 'A1 F3 C4 Eb4',
  Aj: 'A1 G#3 C#4 E4', 'E/G#': 'G#1 G#3 B3 E4', 'F#m7': 'F#1 A3 C#4 E4', Bs: 'B1 F#3 B3 E4', 'C#m7': 'C#2 G#3 B3 E4',
  F: 'F2 A3 C4 G4', Dm7: 'D2 A3 C4 F4', 'Fj/A': 'A1 A3 C4 E4', F7: 'F2 A3 C4 Eb4', Bbj: 'Bb1 D4 F4 A4', Am7: 'A1 G3 C4 E4', 'D7/F#': 'F#1 A3 C4 D4', Gm9: 'G1 Bb3 D4 F4', Bbm6: 'Bb1 G3 Db4 F4' });
const HOOK = 'F4:1 C5:2 Db5:.5 C5:.5 Ab4:3 r:1 Ab4:1 Eb5:2 F5:.5 Eb5:.5 C5:3 r:1 Db5:1 Ab5:2 G5:.5 F5:.5 Eb5:1.5 F5:.5 C5:1.5 Eb5:.5 Db5:1 C5:1 Bb4:1 Ab4:1 G4:3.5 r:.5';
const CLEAR = 'F4:1 C5:2 D5:.5 C5:.5 A4:3 r:1 A4:1 E5:2 F5:.5 E5:.5 C5:3 r:1 D5:1 A5:2 G5:.5 F5:.5 E5:1.5 F5:.5 C5:1.5 E5:.5 D5:1 C5:1 Bb4:1 A4:1 G4:3.5 r:.5';
const BASS = 'F2:1.5 F2:.25 C2:.25 F2:1.5 Eb2:.5 Db2:1.5 Db2:.25 Ab2:.25 Db2:1.5 Bb1:.5 Ab1:1.5 Ab1:.25 Eb2:.25 Ab2:1.5 Bb2:.5 C3:1.5 C3:.25 G2:.25 C2:1.5 C2:.5 Bb1:1.5 Bb1:.25 F2:.25 Bb2:1.5 B1:.5 C2:1.75 C2:.25 A1:1.5 A1:.5 Bb1:1.5 Bb1:.25 F2:.25 Db2:1.5 Bb1:.5 C2:1.5 C2:.25 G2:.25 C2:1 E2:1';
const BASS2 = 'F2:1.5 F2:.25 C2:.25 F2:1.5 E2:.5 D2:1.5 D2:.25 A2:.25 D2:1.5 C2:.5 A1:1.5 A1:.25 E2:.25 A2:1.5 B1:.5 C2:1.75 C2:.25 F2:1.5 D2:.5 Bb1:1.5 Bb1:.25 F2:.25 Bb2:1.5 Bb1:.5 A1:1.75 A1:.25 F#2:1.5 F#2:.5 G2:1.5 G2:.25 D2:.25 G2:1 Bb1:1 C2:1.5 C2:.25 G2:.25 C2:1 E2:1';
export function song() {
  const S = machine(404), { on, line, beat, pad, solo } = S, b = n => n * 4, tide = h => h.i % 2 ? [0, -5] : [-6, 0];
  // the lamp: it comes round every three beats, brightest as it passes
  const lamp = (from, to, at, list, vel) => { const dB = x => 20 * Math.log10(.1 + .9 * x); for (let t = from; t < to; t += 3) for (const [a, side] of [[t, -.8], [t + 1.5, .8]]) for (const h of list) { const s = Math.max(a, at + h.t), e = Math.min(a + 1.5, at + h.t + h.d), near = x => 1 - Math.abs(x - t - 1.5) / 1.5; if (e - s > .1) h.c.slice(-2).forEach(k => on('organ', s, e - s, k + 12, vel, { swell: [dB(near(s)), dB(near(e))], seat: side })); } };
  // mostly heard an octave up. The deep half alone would be nearly all the energy in the piece
  const low = (at, text, vel) => { line('synbass', at, text, vel * .76); line('synbass', at, text, vel * .86, { up: 12 }); };
  const engine = (at, d, vel, side) => { for (const k of [29, 36, 41]) { on('supersaw', at, d, k, vel, { swell: [-24, 0], seat: side }); on('supersaw', at + d, d, k, vel, { swell: [0, -26], seat: -side }); } };

  engine(0, 8, 46, -.7); const I = bars(V, 'Fm9 Fm9 Dbj C7s+C7'); pad('supersaw', 0, I, 40, { swell: tide }); lamp(0, 16, 0, I, 60); for (const [t, k] of [[6, 42], [14, 42], [14.5, 42], [15, 42]]) on('drums', t, .1, k, 34);
  beat(b(3), 1, { 36: '.... .... .... ..o.' });

  // the electric piano thinks of it before anybody plays it
  const A = bars(V, 'Fm9 Dbj Bbm7 C7s+C7 Fm9 Ab Dbj+Gb C7s+C7'); pad('supersaw', b(4), A, 44, { swell: tide }); lamp(16, 48, b(4), A, 54);
  line('epiano', b(4), 'r:1 C5:.5 Ab4:.5 G4:2 r:1 F4:.5 G4:.5 Ab4:2 r:1 F4:.5 Ab4:.5 C5:1.5 Db5:.5 Bb4:2 G4:2 r:1 C5:.5 Eb5:.5 G5:2 F5:1 Eb5:1 C5:2 r:1 Ab4:.5 C5:.5 Db5:1 Bb4:1 G4:1 C5:2 r:1', 94);
  low(b(4), 'F2:2.75 F2:.25 C2:.5 Eb2:.5 Db2:3 Ab2:.5 Db2:.5 Bb1:2.75 Bb1:.25 F2:1 C2:3 C2:.5 E2:.5 F2:2.75 F2:.25 Eb2:1 Ab1:3 Bb1:.5 C2:.5 Db2:2 Gb2:2 C2:2 E2:1 C2:1', 80);
  const V1 = { 36: 'X... ...x .... ..x.', 37: '.... .... X... ....', 42: 'x.o. o.o. x.o. o.-o' }; beat(b(4), 3, V1); beat(b(7), 1, { ...V1, 37: '.... .... X... .x..' }); beat(b(8), 3, { ...V1, 38: '.... .... x... .-..' }); beat(b(11), 1, { 36: 'X... ...x .... ....', 38: '.... .... X... x.xX', 42: 'x.o. o.o. x... ....', 45: '.... .... .... .x..' });

  // the tune
  const C = bars(V, 'Fm9 Dbj Ab Cm7 Bbm7 Ab/C+F7/A Bbm7 C7s+C7'), HALF = { 36: 'X..x .... ..x. ...x', 38: '.... ...- X... .-..', 39: '.... .... X... ....', 42: 'x.o. x.oo x.o. x.o.', 46: '.... ..x. .... ....' };
  pad('supersaw', b(12), C, 50, { swell: tide }); pad('choir', b(12), C.map(h => ({ ...h, c: h.c.slice(0, 3) })), 40, { up: 12, swell: tide }); line('supersaw', b(12), HOOK, 74); line('square', b(12), HOOK, 84); line('epiano', b(12), HOOK, 80, { up: -12 }); low(b(12), BASS, 84); on('drums', b(12), .1, 49, 84);
  beat(b(12), 3, HALF); beat(b(15), 1, { ...HALF, 38: '.... ...- X... .xx.' }); beat(b(16), 3, HALF); beat(b(19), 1, { ...HALF, 38: '.... .... X... ....', 48: '.... .... .... xx..', 45: '.... .... .... ..x.', 41: '.... .... .... ...X' }); beat(b(13), 1, { 42: '........ ........ ........ ....-ooo' }, { step: .125 }); beat(b(17), 1, { 42: '........ ....-ooo ........ ........' }, { step: .125 });

  // a cello on the empty side of the road
  const D = bars(V, 'Fm9 Dbj Bbm7 C7s+C7 Fm9 Ab Dbj+Gb C7s+C7'); pad('supersaw', b(20), D, 46, { swell: tide }); lamp(b(20), b(28), b(20), D, 46); low(b(20), 'F2:2.75 F2:.25 C2:.5 Eb2:.5 Db2:2 C2:1 Db2:1 Bb1:2.75 Bb1:.25 F2:1 C2:3 C2:.5 E2:.5 F2:2.75 F2:.25 Eb2:1 Ab1:2 Bb1:1 C2:1 Db2:2 Gb2:2 C2:3 r:1', 80);
  solo('cello', b(20), 'r:.5 C4:.5 Ab3:1 G3:.5 Ab3:.5 C4:1 / F4:3 Eb4:.5 Db4:.5 / C4:1 Db4:.5 F4:1.5 C4:.5 Bb3:.5 / Bb3:2 G3:1.5 r:.5 / Ab3:.5 C4:.5 G4:2 F4:.5 Eb4:.5 / Eb4:1.5 C4:.5 Ab4:2 / F4:2 F4:.5 Eb4:.5 Db4:1 / C4:3.4', 92);
  line('epiano', b(20), 'r:4 r:2 Ab5:.5 G5:.5 F5:1 r:4 r:2 E5:.5 G5:.5 C5:1 r:4 r:1 C5:.5 Eb5:.5 r:2 r:3 Bb4:.5 Db5:.5 E5:2 r:2', 70); beat(b(20), 7, { ...V1, 38: '.... .... x... .--.', 36: 'X..o ...x .... ..x.' }); beat(b(27), 1, { 36: 'X... .... X... ....', 37: '.... .... x... ....', 42: 'x.o. o... o... ....' }); on('drums', b(20), .1, 57, 56);

  // white-out: no road, no drums. Every pad moves by a half step and it is another country
  const W = bars(V, 'Aj E/G# F#m7 Bs Aj C#m7 Dbj C7s+C7'); pad('choir', b(28), W, 52, { swell: tide }); pad('supersaw', b(28), W, 36, { up: 12, swell: tide }); W.forEach(h => on('synbass', b(28) + h.t, h.d * .95, h.b + (h.b < 33 ? 12 : 0), 74));
  line('epiano', b(28), 'C#5:1 G#5:3 F#5:1 E5:3 C#5:1 A5:3 F#5:1 E5:3 C#5:1 B5:3 G#5:1 E5:3 F5:4 F5:2 E5:2', 82); W.slice(0, 7).forEach(h => [2, 1, 0, 2, 1].forEach((j, i) => S.add('glock', b(28) + h.t + [1.5, 2, 2.75, 3, 3.5][i], 1, h.c[j % h.c.length] + 24, 44 - i * 3, .05)));
  lamp(b(35), b(36) + 2, b(28), [...W, { t: 32, d: 4, c: V.C7 }], 56); solo('cello', b(36), 'r:2.5 C3:.5 F3:.5 G3:.45', 74); on('drums', b(36) + 3.5, .1, 38, 50); on('drums', b(36) + 3.75, .1, 38, 74);

  // the cello has the tune now, and the kick has moved
  const E = b(37), FULL = { 36: 'X..x ..x. ...x ..x.', 38: '.... ...- X..- .-..', 39: '.... .... X... ....', 42: 'x.oo x.o. x.oo x.o.', 46: '.... ..x. .... ..x.' }; pad('supersaw', E, C, 50, { swell: tide }); low(E, BASS, 86); on('drums', E, .1, 49, 90); solo('cello', E, HOOK.replaceAll('r:1', '/ r:1').replace('Db5:1 C5:1 Bb4:1', '/ Db5:1 C5:1 Bb4:1'), 112, { up: -12 });
  line('square', E, 'r:4 r:1.5 C5:.5 Db5:.5 C5:.5 Ab4:1 r:4 r:1.5 G5:.5 F5:.5 Eb5:.5 C5:1 r:4 r:4 r:1 Ab5:.5 F5:.5 Db5:1 C5:1 F5:1 G5:1 Bb5:1 E5:1', 74); lamp(E, E + 32, E, C, 50);
  beat(E, 3, FULL); beat(E + 12, 1, { ...FULL, 38: '.... ...- X..- xx..' }); beat(E + 16, 3, FULL); beat(E + 28, 1, { 36: 'X..x ..x. .... ....', 38: '.... .... X.x. xxxX', 42: 'x.oo x.o. .... ....', 48: '.... .... ...x ....', 41: '.... .... .... ..xX' }); for (const q of [4, 20]) beat(E + q, 1, { 42: '........ ........ ....oooo ....-ooo' }, { step: .125 });

  // and it stops snowing
  const M = b(45), Z = bars(V, 'F Dm7 Fj/A Cm7+F7 Bbj Am7+D7/F# Gm9 C7s+C7'); pad('supersaw', M, Z, 58, { swell: tide }); pad('choir', M, Z, 54, { up: 12, swell: tide }); low(M, BASS2, 89); on('drums', M, .1, 49, 102); on('drums', M + 16, .1, 57, 88);
  line('supersaw', M, CLEAR, 76); line('square', M, CLEAR, 92); line('square', M, CLEAR, 66, { up: 12 }); solo('cello', M, CLEAR.replaceAll('r:1', '/ r:1').replace('D5:1 C5:1 Bb4:1', '/ D5:1 C5:1 Bb4:1'), 116, { up: -12 }); Z.forEach(h => [0, 1, 2, 1].forEach((j, i) => { if (i * .5 < h.d) S.add('glock', M + h.t + i * .5 + .25, 1, h.c[j] + 24, 46, 0); }));
  beat(M, 3, FULL); beat(M + 12, 1, { ...FULL, 38: '.... ...- X..- x.xx' }); beat(M + 16, 3, FULL); beat(M + 28, 1, { ...FULL, 36: 'X..x ..x. .... ....', 42: 'x.oo x.o. .... ....', 46: '', 38: '.... ...- X... ....', 48: '.... .... ..xx ....', 45: '.... .... .... xx..', 41: '.... .... .... ..xX' }); for (const q of [4, 12, 20]) beat(M + q, 1, { 42: '........ ....oooo ........ ....oooo' }, { step: .125 });

  // tail lights
  const O = b(53), Y = bars(V, 'F Dm7 Bbj Bbm6 F F'); pad('supersaw', O, Y, 44, { swell: h => h.i === 5 ? [-3, -16] : tide(h) }); lamp(O, O + 21, O, Y, 48); engine(O + 2, 7, 40, .7); on('drums', O, .1, 57, 74); line('synbass', O, 'F2:3 C2:1 D2:3 C2:1 Bb1:4 Bb1:4 F2:4', 84); beat(O, 2, { 36: 'X... ...x .... ....', 37: '.... .... X... ....', 42: 'o.-. o.-. o.-. o.-.' }); beat(O + 8, 1, { 36: 'x... .... .... ....', 37: '.... .... o... ....' });
  solo('cello', O + 8, 'F3:1 C4:2 D4:.5 C4:.5 / Db4:2 Bb3:1 G3:1 / A3:5', 82); line('epiano', O + 16, 'r:1 A4:.5 C5:.5 G5:4', 66); S.add('glock', O + 20, 2, 84, 40); S.add('glock', O + 20.5, 2, 93, 34);
  return S.done();
}
