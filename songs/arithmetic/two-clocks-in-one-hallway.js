// Phasing. Two marimbas, left and right, play the same bar of fourteen steps. The right one hurries by one step at a time, and after fourteen steps it is home.
import { sheet, keys } from '../../src/score.js';
export const TITLE = 'Two Clocks in One Hallway', ABOUT = 'Two marimbas play the same bar, one in each ear, until the right one starts to gain: it slips a step further ahead every few seconds, and after fourteen slips they are together again.', BPM = 122, BAR = 3.5, WET = 1.4;
const TICK = 'G3 D4 . Bb3 F4 G4 . C4 D4 A4 . Bb3 F4 D4'.split(' ').map(k => k === '.' ? 0 : keys(k)[0]), STEPS = TICK.length, STRONG = [0, 3, 7, 11];   // the bar, in sixteenths: 3 + 4 + 4 + 3
// What lies under each lead of the right clock, 0 to 14 steps: bars it lasts, how loud, the bass, and a halo of two high notes. The pattern never changes key; the floor does.
const FLOOR = [[4, 60], [4, 62, 'G2 D3', 'D5 A5'], [4, 62, 'Eb2 Bb2', 'D5 G5'], [4, 60, 'D2 Bb2', 'D5 F5'], [4, 62, 'C2 G2', 'D5 G5'], [4, 65, 'F2 C3', 'F5 A5'], [4, 60, 'D2 A2', 'A4 F5'], [5, 62],
  [4, 58, 'Bb1 F2', 'D5 F5'], [4, 58, 'A1 F2', 'C5 F5'], [4, 60, 'G1 D2', 'D5 G5'], [6, 70, 'Eb2 Bb2', 'D5 G5 D6'], [4, 67, 'C2 G2', 'E5 G5 C6'], [4, 58, 'F2 C3', 'C5 F5'], [4, 76, 'G1 D2', 'D5 A5']];
const START = 2, SLIP = 2, STARTS = FLOOR.reduce((a, [n]) => [...a, a.at(-1) + n], [START]), END = STARTS.at(-1);   // in bars. The last SLIP bars of each stretch are the slip into the next
export const BEATS = (END + 6) * BAR;

/** How many steps the right clock is ahead at a given bar. */
const lead = bar => { const i = STARTS.findIndex(s => s > bar) - 1; if (i < 0) return bar < START ? 0 : STEPS; const x = Math.max(0, (bar - STARTS[i + 1] + SLIP) / SLIP); return i > STEPS - 1 ? STEPS : i + x * x * (3 - 2 * x); };
/** When the right clock reaches its step number n: the moment t for which t + lead(t) = n. */
const reaches = n => { let t = n; for (let i = 0; i < 40; i++) t = n - lead(t / STEPS); return t; };

export function song() {
  const S = sheet(1414), { add, solo, section, chord, roll } = S, at = bar => bar * BAR, from = i => at(STARTS[i]), dyn = bar => { const i = Math.max(0, STARTS.findIndex(s => s > bar) - 1), a = FLOOR[Math.min(14, i)][1], b = FLOOR[Math.min(14, i + 1)][1]; return bar < START ? 62 : bar >= END ? 80 : a + (b - a) * (bar - STARTS[i]) / FLOOR[i][0]; };
  const tick = (step, t, side, vel) => { const k = TICK[step % STEPS]; if (!k) return; const v = vel + (step % STEPS === 0 ? 14 : STRONG.includes(step % STEPS) ? 8 : -4), up = t >= STARTS[7] * STEPS && t < STARTS[8] * STEPS ? 12 : 0; add('marimba', t / 4, .5, k + up, v, .008); S.N.at(-1).seat = side;
    if (t >= STARTS[10] * STEPS && t < STARTS[13] * STEPS && side < 0 && step % 7 === 0) { add('marimba', t / 4, 1, k - 12, v, .008); S.N.at(-1).seat = side; } };                              // farthest apart, both climb an octave. At the top, the left one adds its lowest bars
  for (let n = 0; n < END * STEPS; n++) tick(n, n, -.75, dyn(n / STEPS));
  for (let n = START * STEPS; ; n++) { const t = reaches(n); if (t > END * STEPS - .5) break; tick(n, t, .75, dyn(t / STEPS) - 14 * Math.max(0, 1 - (t / STEPS - START) / 2)); }

  // the tune nobody plays: the five highest steps of both clocks together, which the ear picks out by itself. The vibraphone only points at it.
  for (const i of [2, 3, 4, 5, 8, 9, 10, 11, 13]) { const both = TICK.map((k, s) => Math.max(k, TICK[(s + i) % STEPS])), high = both.map((k, s) => [k, s]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 5).map(x => x[1]);
    for (let b = 0; b < FLOOR[i][0]; b++) for (const s of high) add('vibes', at(STARTS[i] + b) + s / 4, 1.2, both[s] + 12, (i > 9 ? 62 : 54) - (b % 2) * 5, .012); }

  FLOOR.forEach(([bars, vel, low, high], i) => { if (!low) return; const [r, f] = keys(low), len = at(bars), t = from(i), v = vel + 26;
    for (let b = 0; b < bars; b++) { add('upright', t + at(b), 1.6, r, v, .01); add('upright', t + at(b) + 1.75, .9, b % 2 ? r + 12 : f, v - 12, .01); if (b % 2) add('upright', t + at(b) + 2.75, .6, f, v - 16, .01); }
    keys(high).forEach(k => add('strings', t, len + .3, k, vel - 16, .02, i % 2 ? [-8, 0] : [0, -5])); add('strings', t, len + .2, f, vel - 4, .02, [-5, 0]); });

  // the same bar again, four times slower, as a melody. Then flute and cello have it at two speeds at once
  solo('cello', from(3), 'G2:1 D3:2 Bb2:1 F3:1 G3:2 / C3:1 D3:1 A3:2 Bb2:1 F3:1 D3:1', 106); solo('cello', from(5), 'A2:1 F3:2 C3:1 G3:1 A3:2 / D3:1 F3:1 C4:2 D3:1 A3:1 F3:1', 110, { to: 92 });
  solo('cello', from(8), 'G2:2 D3:4 Bb2:2 F3:2 G3:4 / C3:2 D3:2 A3:4 Bb2:2 F3:2 D3:2', 104);
  solo('flute', from(9), 'G4:1 D5:2 Bb4:1 F5:1 G5:2 / C5:1 D5:1 A5:2 Bb4:1 F5:1 D5:1', 100); solo('flute', from(10), 'Bb4:1 F5:2 D5:1 G5:1 Bb5:2 / D5:1 F5:1 C6:2 D5:1 A5:1 F5:1', 104, { to: 114 });
  const top = 'G5:1 D6:2 Bb5:1 F6:1 G6:3 / F6:1 D6:2 A5:1 Bb5:1 G5:2 / A5:1 Bb5:1 D6:3'; solo('flute', from(11), top, 116); section('violin', from(11), top, 108, { up: -12, desks: 4, seat: -.3 });
  solo('cello', from(11), 'Eb3:3 D3:2 Bb2:2 G2:1 / C3:3 D3:3 / F3:2 G3:3 A3:2', 112); roll('timpani', from(12) - 3, 3, 43, 40, 92);
  add('timpani', from(12), 3, 36, 100); solo('flute', from(12), 'E6:3 D6:1 C6:1 G5:2 / A5:1 G5:1 E5:3 C5:1 D5:1', 112, { to: 88 }); section('violin', from(12), 'E5:3 D5:1 C5:1 G4:2 / A4:1 G4:1 E4:3 C4:1 D4:1', 104, { to: 80, desks: 4, seat: -.3 }); solo('cello', from(12), 'C3:3 G3:2 E3:2 / G2:3 C3:2 E3:2', 104);
  solo('cello', from(13), 'F3:3 C4:4 / A3:2 F3:2 E3:1 D3:2', 100); solo('flute', from(13), 'r:7 C5:2 D5:2 A5:3', 84);

  // home. They tick together, then the bar loses its end, group by group, until one beat is left
  for (const [b, keep] of [[0, 14], [1, 11], [2, 7], [3, 3]]) for (const side of [-.75, .75]) for (let s = 0; s < keep; s++) tick(s, (END + b) * STEPS + s, side, 72 - b * 5);
  for (const side of [-.75, .75]) { tick(0, (END + 4) * STEPS, side, 56); tick(1, (END + 4) * STEPS + 1, side, 58); } add('upright', at(END + 4), 4, 31, 84); chord('strings', at(END + 1), at(3) + 3, keys('G2 D3 D5 A5'), 46); add('vibes', at(END + 4) + .5, 5, 81, 48); add('vibes', at(END + 4) + .75, 5, 86, 40);
  return S.done();
}
