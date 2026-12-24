// A straight road at night. The drums and one high B never move; the harmony is the landscape. The B is a reflector stud in the road, passing every three
// eighths from left to right, and it is a different note of every chord that goes by.
import { machine, voicings, bars, keys } from './machine.mjs';
export const TITLE = "Cat's Eyes", ABOUT = 'A motorik road song: one beat, one high B passing every three eighths, and the harmony doing all the travelling.', BPM = 148, BAR = 4, BEATS = 411, WET = 1.1;
const V = voicings({ E: 'E2 G#3 B3 F#4', Es: 'E2 A3 B3 E4', 'A/E': 'E2 A3 C#4 E4', 'C#m7': 'C#2 G#3 B3 E4', Aj: 'A1 G#3 C#4 E4', 'E/G#': 'G#1 G#3 B3 E4', 'F#m7': 'F#1 A3 C#4 E4', Bs: 'B1 F#3 B3 E4', B: 'B1 F#3 B3 D#4', 'B/A': 'A1 F#3 B3 D#4', 'A#h': 'A#1 G#3 C#4 E4', 'G#m7': 'G#1 F#3 B3 D#4', Dj: 'D2 F#3 C#4 E4', 'E/B': 'B1 G#3 B3 E4', 'F#m/B': 'B1 F#3 A3 C#4',
  Am7: 'A1 G3 C4 E4', D: 'D2 F#3 A3 E4', G: 'G1 G3 B3 D4', Em7: 'E2 G3 B3 D4', Cj: 'C2 G3 B3 E4', 'G/B': 'B1 G3 B3 D4', 'D/C': 'C2 F#3 A3 D4', Bm7: 'B1 F#3 A3 D4', Cm7: 'C2 G3 Bb3 Eb4', 'Bb/D': 'D2 F3 Bb3 D4',
  Eb: 'Eb2 G3 Bb3 F4', Gm7: 'G1 F3 Bb3 D4', Cm9: 'C2 G3 Bb3 D4', Abj: 'Ab1 G3 C4 Eb4', Fm7: 'F1 Ab3 C4 Eb4', Dbj: 'Db2 F3 Ab3 C4' });
// four bars of question, four of answer, always 3 + 3 + 2
const HOOK = 'B4:1.5 C#5:1.5 E5:1 B4:3 r:1 C#5:1.5 E5:1.5 F#5:1 C#5:3 r:1 E5:1.5 F#5:1.5 G#5:1 B5:3 G#5:1 F#5:1.5 E5:1.5 C#5:1', OPEN = HOOK + ' F#5:3 r:1', SHUT = HOOK + ' E5:3 r:1';
export function song() {
  const S = machine(148), { on, line, beat, pad, solo } = S, b = n => n * 4;
  // straight eighths, and the last one of each bar is already in the next place
  const drive = (at, list, vel, after) => list.forEach((h, i) => { const n = Math.round(h.d * 2), next = (list[i + 1]?.b ?? after ?? h.b) + 12, r = h.b + 12; for (let s = 0; s < n; s++) { const last = s === n - 1; on('synbass', at + h.t + s * .5, .38, last ? (next === r ? r + 12 > 64 ? r : r + 12 : next) : s === 3 ? r + 7 - (h.n === 'A#h') : r, vel - (s % 2 ? 9 : 0) + (last ? 4 : 0)); } });
  const studs = (from, to, vel, k = 83) => { for (let t = from, i = 0; t < to - .01; t += 1.5, i++) on('square', t, .14, k, vel + (i % 4 === 0 ? 6 : 0), { seat: [-.85, -.45, 0, .45, .85][i % 5] }); };
  const strum = (at, list, vel) => list.forEach(h => { const c = [h.c[0], h.c[1], h.c[2], h.c[1] + 12, h.c[2], h.c[1], h.c[0] + 12, h.c[2]]; for (let s = 0; s < h.d * 2; s++) S.add('guitar', at + h.t + s * .5, .6, c[s % 8], vel - (s % 2 ? 12 : 0) + (s % 3 === 0 ? 6 : 0), .012); });
  const ROAD = { 36: 'X.x. ..x. X.x. ....', 38: '.... X... .... X...', 42: 'x.o. x.o- x.o. x.oo' }, ROAD2 = { 36: 'X..x ..x. ..x. ..x.', 38: '.... X..- .-.. X...', 51: 'x.o. x.o. x.o. x.o.', 42: '..-. ..-- ..-. ..--' };
  const road = (at, n, kit, end = {}) => { beat(at, n - 1, kit); beat(at + b(n - 1), 1, { ...kit, ...end }); };
  const breathe = h => h.i % 2 ? [0, -4] : [-4, 0];

  // headlights
  const I = bars(V, 'Es E A/E E Es E A/E B'); drive(0, I, 82, V.E[0]); studs(0, 32, 54); beat(0, 4, { 42: 'o.-. o.-. o.-. o.-.' }); beat(b(4), 3, { 42: 'x.o. x.o- x.o. x.oo', 36: 'X.x. ..x. X.x. ....' }); beat(b(7), 1, { 42: 'x.o. x.o- .... ....', 36: 'X.x. ..x. X... ....', 38: '.... .... ..xx xxxX' }); pad('supersaw', b(4), I.slice(4).map(h => ({ ...h, t: h.t - 16 })), 38, { swell: [-6, 0] });
  const G1 = bars(V, 'E E C#m7 C#m7 Aj E/G# F#m7 Bs'); on('drums', b(8), .1, 49, 84); road(b(8), 8, ROAD, { 38: '.... X... ..x. X.xx' }); drive(b(8), G1, 90, V.E[0]); pad('supersaw', b(8), G1, 48, { swell: breathe }); studs(b(8), b(16), 52); strum(b(8), G1, 56);
  line('epiano', b(12), 'r:4 E5:1.5 F#5:1.5 G#5:1 F#5:1.5 E5:1.5 C#5:1 F#5:3 r:1', 72);

  // the tune, twice over different country
  const A1 = bars(V, 'E E C#m7 C#m7 Aj E/G# F#m7 Bs+B'), A2 = bars(V, 'Aj B/A F#m7 A#h Aj G#m7 F#m/B E');
  line('square', b(16), OPEN, 93); line('epiano', b(16), OPEN, 74, { up: -12 }); line('square', b(24), SHUT, 93); line('epiano', b(24), SHUT, 78, { up: -12 }); line('supersaw', b(24), SHUT, 48);
  [[A1, 16], [A2, 24]].forEach(([c, at], i) => { drive(b(at), c, 94, i ? V.Am7[0] : V.Aj[0]); pad('supersaw', b(at), c, 52 + i * 3, { swell: breathe }); }); studs(b(16), b(32), 55);
  on('drums', b(16), .1, 57, 84); road(b(16), 8, ROAD, { 38: '.... X... .... X.xx', 47: '.... .... ..x. ....' }); road(b(24), 8, { ...ROAD, 46: '.... .... .... ..x.' }, { 48: '.... .... xx.. ....', 45: '.... .... ..xx ....', 41: '.... .... .... xxxX', 38: '.... X... .... ....', 46: '' });

  // over the county line: G, three frets up. An electric piano and a marimba carry it
  const T = bars(V, 'Am7 Am7 D D'), G = bars(V, 'G G Em7 Em7 Cj G/B Am7 D'), G2 = bars(V, 'Cj D/C Bm7 Em7 Cj D Cm7 Bb/D');
  road(b(32), 4, { 36: ROAD[36], 38: ROAD[38], 42: ROAD[42] }); drive(b(32), T, 92, V.G[0]); pad('supersaw', b(32), T, 48, { swell: breathe }); pad('choir', b(32), T, 40, { up: 12, swell: [-5, 0] }); strum(b(32), T, 60);
  on('drums', b(36), .1, 49, 88); road(b(36), 8, { ...ROAD, 54: '.... x... .... x...' }, { 38: '.... X... ..x. x.xx' }); road(b(44), 8, { ...ROAD, 54: '.... x... .... x...' }, { 36: 'X.x. ..x. X... ....', 38: '.... X... x.x. xxxX', 42: 'x.o. x.o- .... ....', 54: '' });
  drive(b(36), G, 94, V.Cj[0]); drive(b(44), G2, 94, V.Eb[0]); pad('supersaw', b(36), [...G, ...G2.map(h => ({ ...h, t: h.t + 32 }))], 50, { swell: breathe }); strum(b(36), [...G, ...G2.map(h => ({ ...h, t: h.t + 32 }))], 60); studs(b(32), b(50), 55);
  line('epiano', b(36), OPEN, 98, { up: 3 }); line('marimba', b(36), OPEN, 78, { up: 15 }); const FAR = 'E5:3 D5:1 D5:1.5 E5:1.5 F#5:1 F#5:3 D5:1 B4:3 r:1 E5:1.5 F#5:1.5 G5:1 A5:3 F#5:1 G5:1.5 Eb5:1.5 C5:1 D5:3 r:1'; line('epiano', b(44), FAR, 100); line('square', b(44), FAR, 80); line('marimba', b(44), FAR, 74, { up: 12 });

  // the tunnel: no reflectors, no snare, and the tune at half the speed. The roots fall by thirds until the road comes out in C sharp minor, where a B can shine again
  const N = bars(V, 'Eb Gm7 Cm9 Abj Fm7 Dbj C#m7 Bs', 8), U = b(52); pad('choir', U, N, 58, { swell: h => h.i % 2 ? [0, -5] : [-5, 0] }); pad('supersaw', U, N.slice(0, 7), 40); N.forEach((h, i) => { if (i < 7) for (const [q, d] of [[0, 2.8], [3, 2.8], [6, 1.8]]) on('synbass', U + h.t + q, d, h.b + 12, 86); else on('synbass', U + 56, 3.6, h.b + 12, 88); });
  beat(U, 14, { 36: 'x... .... x.x. ....', 42: 'o.-. o.-. o.-. o.--' }, { vel: .82 }); beat(U + 56, 1, { 36: 'x... .... .... ....', 42: 'o... .... .... ....' }, { vel: .8 });
  line('epiano', U, 'Bb4:3 C5:3 Eb5:2 D5:6 Bb4:2 C5:3 D5:3 G5:2 Eb5:6 C5:2 C5:3 Eb5:3 F5:2 F5:4 Ab5:4 G#5:6 E5:2 F#5:3.5', 92); line('square', U + 32, 'C5:3 Eb5:3 F5:2 F5:4 Ab5:4 G#5:6 E5:2', 58); studs(U + 48, U + 64, 50); beat(U + 60, 1, { 38: '.... .... .... ..xX' });

  // out. Everything, and a different kick
  const H = b(68), Z = bars(V, 'E E C#m7 C#m7 Aj E/G# F#m7 Bs+B Aj B/A F#m7 A#h Aj G#m7 F#m/B B Aj B C#m7 Dj Aj E/B F#m/B E'); on('drums', H, .1, 49, 100); on('drums', H + 32, .1, 57, 92); on('drums', H + 64, .1, 49, 98); on('drums', H + 76, .1, 57, 96);
  const TOP = 'E5:1.5 F#5:1.5 G#5:1 F#5:1.5 G#5:1.5 B5:1 G#5:1.5 B5:1.5 C#6:1 A5:1.5 C#6:1.5 E6:1 E6:2.5 C#6:1.5 B5:1.5 G#5:2.5 F#5:1.5 E5:1.5 C#5:1 E5:3 r:1', ALL = OPEN + ' ' + OPEN + ' ' + TOP;
  line('square', H, ALL, 96); line('supersaw', H, OPEN + ' ' + OPEN, 60, { up: 12 }); line('supersaw', H + 64, TOP, 68); line('epiano', H, ALL, 82, { up: -12 }); line('glock', H + 32, OPEN, 50, { up: 12 });
  drive(H, Z, 98, V.E[0]); pad('supersaw', H, Z, 56, { swell: breathe }); pad('choir', H, Z, 46, { up: 12, swell: breathe }); strum(H, Z, 63); studs(H, H + 96, 60);
  road(H, 8, ROAD2, { 38: '.... X... ..x. X.xx' }); road(H + 32, 8, ROAD2, { 38: '.... X..- .... x.x.', 48: '.... .... x.x. ....', 45: '.... .... .x.x ....', 41: '.... .... .... .x.x' }); road(H + 64, 8, { ...ROAD2, 46: '..x. ..x. ..x. ..x.', 42: '' });

  // nobody else about. The road goes on under fewer and fewer things
  const Q = b(92), O = bars(V, 'E E C#m7 C#m7 Aj Aj'); drive(Q, O, 88, V.E[0]); pad('supersaw', Q, O, 44, { swell: breathe }); strum(Q, O, 62); studs(Q, Q + 24, 56); on('drums', Q, .1, 57, 70); road(Q, 4, ROAD); beat(Q + 16, 2, { 36: ROAD[36], 42: ROAD[42] }); line('epiano', Q + 8, 'C#5:1.5 E5:1.5 F#5:1 C#5:3 r:1', 76);
  // engine off
  const X = Q + 24; on('drums', X, .1, 36, 104); on('synbass', X, 3, 40, 92); pad('supersaw', X, [{ t: 0, d: 14, c: keys('E3 B3 F#4 G#4') }], 44, { swell: [0, -14] }); for (const [t, s] of [[0, -.6], [1.5, -.2], [3, .2], [6, .6], [10.5, .9]]) on('square', X + t, .14, 83, 52 - t * 1.4, { seat: s });
  for (const [k, t, v] of [['B3', 4, 62], ['C#4', 5.5, 64], ['E4', 7, 68], ['B3', 8, 58], ['E3', 12, 60], ['B3', 12.1, 54], ['E4', 12.2, 56], ['G#4', 12.3, 60]]) S.add('guitar', X + t, t > 11 ? 6 : 1.4, keys(k)[0], v);
  return S.done();
}
