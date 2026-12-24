// The Collatz rule. An odd number n becomes 3n + 1, an even one is halved, and every number anybody has tried ends up at 4, 2, 1.
// Give every doubling five half steps: halving is then a fourth down, and tripling, log2(3) = 1.585 doublings, about eight half steps or a minor sixth up. The melody has no other moves.
// An odd number and the two after it spell a major chord, and the way home from 16 is a chain of fourths: Ab, Eb, Bb, F, C. 3 needs 7 steps, 7 needs 16, 27 needs 111.
import { sheet, keys } from '../../src/score.js';
export const TITLE = 'Twenty-Seven Goes Home', ABOUT = 'A melody with only two moves, up a sixth or down a fourth, walks home to a low C: first from 3, then from 7, and then from 27, which climbs absurdly high before it remembers the way.', BPM = 88, BAR = 4, WET = 1.3;
const HOME = 36, trail = n => { const a = [n]; while (n > 1) a.push(n = n % 2 ? 3 * n + 1 : n / 2); return a; };
/** The pitches of a trail, counted back from home, so that every number has the same note in every journey. */
const pitches = a => { const p = [HOME]; for (let i = a.length - 2; i >= 0; i--) p.unshift(p[0] + (a[i] % 2 ? -8 : 5)); return p; };
/** Notes of the major triad on root, inside [lo, hi], from the bottom. */
const triad = (root, lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter(k => [0, 4, 7].includes((k - root + 120) % 12));
const WAY = [1.5, .5, 1, 1.5, 4], CHORALE = ['C4 Eb4 Ab4 C5', 'Bb3 Eb4 G4 Bb4', 'Bb3 D4 F4 Bb4', 'A3 C4 F4 A4', 'G3 C4 E4 G4'].map(keys);   // the last five numbers always walk like this
let length = 0;
function write() {
  const S = sheet(27), { add } = S, one = (t, d, k, v, loose = .014) => add('grand', t, d, k, v, loose), ped = (t, d, list, v, roll = .02) => list.forEach((k, i) => one(t + i * roll, d - i * roll, k, v - (i < list.length - 1 ? 7 : 0)));
  let t = .5;
  // 3, alone in the dark
  const three = pitches(trail(3)), pace3 = [1, 1, 2.2, ...WAY]; three.forEach((k, i) => { const d = pace3[i]; one(t, d + (i > 6 ? 1.5 : .15), k, 52 + (i === 1 || i === 3 ? 10 : 0)); if (i === 7) ped(t + .5, 5, CHORALE[4], 40, .06); t += d; }); t += 1.4;
  // 7, the left hand singing, light chords after each step
  const seven = trail(7), p7 = pitches(seven); let root = 0;
  seven.slice(0, 11).forEach((n, i) => { const d = [.75, .75, .75, .75, .7, .7, .9, .75, .8, .9, 1.4][i], k = p7[i]; if (n % 2) root = k + 8; if (n < 40) root = n === 20 ? 58 : n === 10 ? 53 : root; one(t, d + .12, k, 66 + (n % 2 ? 0 : 8) + i, .016); ped(t + d / 2, d * .5, triad(root, 62, 74).slice(-3), 44 + i * 1.5, 0); t += d; });
  one(t, 1.7, p7[11], 74); ped(t, 1.6, keys('E4 G4 C5'), 54); t += 1.7;
  WAY.forEach((d, i) => { one(t, d + .1 + (i > 3 ? 1 : 0), p7[12 + i], 74 - i * 4); ped(t + .02, d + (i > 3 ? 1 : 0), CHORALE[i], 58 - i * 4, .01); t += d; }); t += .7;

  // 27
  const a = trail(27), p = pitches(a), at = n => a.indexOf(n), [falseHome, away, hammer, summit, last] = [1336, 502, 7288, 9232, 160].map(at), mix = (x, y, u) => x + (y - x) * Math.max(0, Math.min(1, u));
  // the floor under each run of steps, the lowest note of the left hand. Runs that climb by minor thirds share one floor, which turns their plain major chords into something hungry
  const FLOOR = Object.entries({ 27: 'F#2', 41: 'A2', 31: 'G2', 121: 'F2', 91: 'Eb2', 103: 'E2', 175: 'Ab1', 445: 'Eb2', 167: 'Ab1', 283: 'C2', 319: 'Db2', 2429: 'E1', 911: 'A1' }).map(([n, k]) => [at(+n), keys(k)[0]]).sort((x, y) => x[0] - y[0]), under = i => FLOOR.findLast(f => f[0] <= i)[1];
  const pace = i => i < 17 ? mix(.78, .52, i / 13) : i < 39 ? mix(.5, .44, (i - 17) / 20) : i < falseHome ? [.6, .95][i - 39] : i < away ? [1.5, .9, 1.3, 3.6][i - falseHome] : i < hammer ? mix(.7, .37, (i - away) / 18) : i < hammer + 4 ? [.8, .8, .8, 1.1][i - hammer] : mix(.44, .8, (i - hammer - 4) / 5);
  const power = i => i < 17 ? mix(44, 62, i / 16) : i < 39 ? mix(60, 90, (i - 17) / 20) : i < falseHome ? 78 : i < away ? 60 : i < hammer ? mix(52, 100, (i - away) / 20) : i < hammer + 4 ? 106 : mix(94, 114, (i - hammer - 4) / 5);
  const groups = []; a.forEach((n, i) => { if (n % 2) groups.push([]); groups.at(-1).push(i); });
  for (const g of groups) { if (g[0] >= summit - 1 && g[0] !== summit - 1) break; const T = g.map(() => 0), R = p[g[0]] + 8; let u = t; g.forEach((i, j) => { T[j] = u; u += pace(i); });
    const calm = g[0] < 17, still = i => i >= falseHome && i < away, fresh = FLOOR.some(f => f[0] === g[0]);
    g.forEach((i, j) => { if (i >= summit) return; const v = power(i), k = p[i], d = pace(i); one(T[j], still(i) ? d + .1 : (u - T[j]) + .12, k, v + (j === 1 ? 5 : 0));
      if (still(i)) { ped(T[j] + .01, d + (i === away - 1 ? .8 : 0), triad(k, k - 13, k - 3), 48, .012); one(T[j], d + (i === away - 1 ? .8 : 0), k - 36 + (k - 36 < 40 ? 0 : -12), 54); return; }
      if (i >= hammer && i < hammer + 4) { one(T[j], d, k - 12, 98); triad(k, k - 11, k - 4).forEach(q => one(T[j], d, q, 84)); const low = k % 12 + (k % 12 < 4 ? 36 : 24); one(T[j], d + .1, low, 98); one(T[j], d + .1, low + 12, 90); triad(k, 47, 58).forEach((q, x) => one(T[j] + .012 * x, d, q, 74)); return; }
      if (v > 84 && k > 74) one(T[j], (u - T[j]) + .1, k - 12, v - 10);
      if (calm) { if (j === 0) { one(T[j], u - T[j] + .1, under(i), v - 2); } else one(T[j] + d / 2, u - T[j] - d / 2, triad(R, 50, 59).at(j % 2 ? 0 : -1), v - 14); return; }
      // the left hand rolls in half steps of the beat through whatever chord the melody has just made
      const inner = triad(R, v > 80 ? 46 : 48, v > 80 ? 62 : 60), low = j === 0; if (low) { one(T[j], u - T[j] + .06, under(i), v + (fresh ? 2 : -8)); if (v > 92) one(T[j], u - T[j], under(i) + (under(i) < 34 ? 12 : -12), v - 6); } else one(T[j], u - T[j], inner[(j * 2) % inner.length], v - 16); one(T[j] + d / 2, u - T[j] - d / 2, inner[(j * 2 + 1) % inner.length], v - 14); });
    t = u; }
  // the summit: one note, all alone, and a long look around
  t = Math.max(...S.N.map(n => n.t)) + .8; one(t, 7, p[summit], 50); one(t + 1.5, 5, p[summit] - 12, 36); ped(t + 2.6, 2.4, keys('F#1 F#2'), 34, .05); t += 4.8;
  // the way down. Every fall of fourths is left ringing over one low note, like bells heard from a hill
  const DOWN = { 9232: 'F#2', 577: 'Gb2', 433: 'E2', 325: 'D2', 61: 'D2 A2', 23: 'G2', 35: 'Bb1', 53: 'F2' }, down = i => i < summit + 5 ? [0, 2, 1.5, 1.2, 1.1][i - summit] : i < at(325) ? .74 : i < at(61) ? .62 : i < at(23) ? .56 : mix(.6, .95, (i - at(23)) / 5);
  for (const g of groups.filter(g => g.at(-1) > summit && g[0] < last)) { const own = g.filter(i => i > summit && i < last), len = own.reduce((s, i) => s + down(i), 0), n = a[g[0]] === 3077 ? 9232 : a[g[0]], v = mix(46, 66, (g[0] - summit) / 24), R = p[g[0]] + 8, t0 = t;
    keys(DOWN[n]).forEach((k, x) => one(t0 + x * .1, len + .4, k, v + 4)); triad(R, 45, 58).slice(-3).forEach((k, x) => one(t0 + .3 + x * .22, Math.max(.3, len - .1 - x * .2), k, v - 12)); own.forEach((i, j) => { one(t, t0 + len - t + .25, p[i], v + 6 - j * 1.5, .02); t += down(i); }); }
  // and there it is: the road it shares with 3 and with 7
  const SHARED = [[2, 'F4 Ab4', 'Db3 Ab3'], [.7, 'C4 Eb4', 'C3 Ab3'], [1.1, 'Bb3 G4', 'Eb2 Bb2'], [1.1, 'D4 F4 Bb4', 'Bb1 F3'], [1.2, 'C4 F4 A4', 'F1 C3'], [2.4, 'E4 G4 C5', 'C2 G3']];
  SHARED.forEach(([d, up, low], j) => { ped(t, d + .08, keys(low), 66 + j * 2, .01); one(t, d + .1, p[last + j], 88 - (j === 5 ? 4 : 0)); keys(up).forEach(k => k !== p[last + j] && one(t + .01, d, k, 60 + j * 2)); t += d; });
  WAY.forEach((d, i) => { const k = p[last + 6 + i], w = d * 1.25; one(t, w + (i > 3 ? 2 : .1), k, 96 - i * 7); one(t, w + (i > 3 ? 2 : .1), k - 12, 84 - i * 6); ped(t + .01, w + (i > 3 ? 2 : 0), [...CHORALE[i], CHORALE[i][1] + 12], 76 - i * 7, .012); t += w; });
  // after 1 the rule says 4 again, and 2, and 1, for ever
  for (const [v, s, up] of [[58, 1.25, 0], [50, 1.45, 12], [42, 1.9, 12]]) [46, 41, 36].forEach((k, i) => { const d = [1, 1, 3][i] * s; one(t, d + (i > 1 ? 1.5 : .1), k, v + 4 - i); keys(['D4 F4', 'C4 F4', 'C4 E4'][i]).forEach((q, x) => one(t + (x ? .04 : 0), d + (i > 1 ? 1.5 : 0), q + up, v - 4)); t += d; });
  one(t - 3, 5, 96, 48); length = t + 1.5; const next = {}; S.done(); for (const n of [...S.N].reverse()) { if (next[n.key]) n.d = Math.max(.06, Math.min(n.d, next[n.key] - n.t)); next[n.key] = n.t; } return S.N;   // a string struck again stops its old note
}
export const song = write; write(); export const BEATS = Math.ceil(length);
