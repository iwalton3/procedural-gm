// Song of a Formula again, slowly: the same words and melody with piano and orchestra instead of synths.
import { sheet, keys } from './score.js';
export { lyrics, harmony } from './formula.js';
export const WET = 1.5, BPM = 92, BEATS = 136;
const C = Object.fromEntries(Object.entries({ Am: 'A2 A3 C4 E4', F: 'F2 A3 C4 F4', C: 'C2 G3 C4 E4', G: 'G2 G3 B3 D4', Em: 'E2 G3 B3 E4', E7: 'E2 G#3 B3 D4', 'C/E': 'E2 G3 C4 E4', 'G/B': 'B2 G3 B3 D4', Dm: 'D2 A3 D4 F4', 'F/A': 'A2 A3 C4 F4', Fm: 'F2 Ab3 C4 F4' }).map(([k, v]) => [k, keys(v)]));
const BARS = 'F G Em Am Am F C G/B Am F C/E G F G Em Am F G C E7 F G Em Am F G C C F G Em Am Fm C'.split(' ');
export function song() {
  const S = sheet(152), { add, solo, chord, roll } = S, at = (from, to, fn) => { for (let i = from; i < to; i++) fn(C[BARS[i]], i * 4, i); };
  const rolling = (vel, wide) => ([b, ...c], t) => { const up = wide ? [b, b + 12, c[0], c[1], c[2], c[1], c[0] + 12, c[1]] : [b, b + 12, c[0], c[1], c[2], c[1], c[0], c[1]]; up.forEach((k, s) => add('grand', t + s * .5, s < 2 ? 3.6 - s * .5 : 1.4, k, vel - (s ? 9 : 0) - (s % 2 ? 4 : 0))); };
  const hum = (vel, up = 0) => ([b, ...c], t) => { const lean = t % 8 ? [.6, -3] : [-3, .6]; add('strings', t, 4.1, b < 36 ? b + 12 : b, vel - 5, .016, lean); c.forEach(k => add('strings', t, 4.1, k + up, vel, .016, lean)); };
  at(0, 4, rolling(60)); solo('oboe', 0, 'r:1 C5:1 E5:1 F5:1 D5:3 / B4:1 G5:1.5 F5:.5 E5:1 D5:1 C5:3', 64);                                      // the tune's first bars, before anyone sings
  at(4, 12, rolling(56)); at(8, 12, hum(38)); solo('cello', 32, 'A3:4 / C4:4 / G3:2 C4:2 / B3:3.5', 56);
  at(12, 20, rolling(68, true)); at(12, 20, hum(50)); solo('horn', 48, 'C4:4 B3:4 / G3:4 A3:4 / C4:4 D4:4 / E4:4 D4:4', 52); solo('cello', 48, 'F3:4 G3:4 / E3:4 A3:4 / F3:4 G3:4 / C3:4 E3:4', 58);
  solo('flute', 48, 'r:7 G5:.5 A5:.5 B5:3 r:5 / r:7 D6:.5 B5:.5 C6:3 r:1 G#5:1 B5:2.5', 58);
  roll('timpani', 78, 2, 40, 30, 84); add('timpani', 80, 3, 41, 96); add('acoustic', 80, 1, 49, 72);
  // last chorus: the violin sings along above, harp and brass join
  at(20, 28, rolling(82, true)); at(20, 28, hum(52)); at(20, 28, hum(42, 12)); at(20, 28, ([b, ...c], t) => [b, c[0], c[1], c[2], c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12].forEach((k, s) => add('harp', t + s * .5, 2.4, k, 60 - (s % 4 ? 6 : 0))));
  solo('violin', 80, 'A5:3 C6:1 B5:3 / G5:1 G5:2 B5:2 C6:3 / E5:1 F5:2 A5:2 D6:3 B5:1 G5:4 E6:2 C6:1.8', 74); solo('horn', 80, 'C4:2 F4:2 D4:4 / E4:4 C4:4 / A3:2 C4:2 D4:4 / E4:4 G4:3.5', 70); solo('trumpet', 96, 'r:4 r:2 D5:1 F5:1 E5:4 r:4', 62); solo('cello', 80, 'F3:4 G3:4 / E3:4 A3:4 / F3:4 G3:4 / C3:4 C3:4', 66);
  for (const [t, k, v] of [[84, 43, 70], [96, 41, 80], [100, 43, 78], [104, 36, 88]]) add('timpani', t, 3, k + (k < 40 ? 12 : 0), v); [[80, 84], [84, 83], [92, 84], [100, 86], [104, 88]].forEach(([t, k]) => add('glock', t, 3, k, 50));
  // and out
  at(28, 32, rolling(56)); at(28, 32, hum(42)); solo('oboe', 112, 'r:1 C5:1 E5:1 F5:1 D5:3 / B4:1 G5:1.5 F5:.5 E5:1 D5:1 C5:3', 58); solo('violin', 126, 'E5:2 F5:3 Ab5:1', 50);
  hum(38)(C.Fm, 128); hum(36)(C.C, 132); rolling(44)(C.Fm, 128); keys('C2 G2 C3 E3 G3 C4 E4 G4 C5').forEach((k, i) => add('grand', 132 + i * .13, 4.4, k, 46 - i)); solo('violin', 132, 'G5:3.8', 46);
  return S.done();
}
