// Euclidean rhythms as gears. A wheel with n teeth and k pins spreads the pins as evenly as whole teeth allow, and each pin strikes something as it passes.
// Wheels of 4, 8, 13 and 26 teeth mesh at one tooth per sixteenth, so they only line up every 104 teeth, 26 beats. That is one turn of the machine, and the big arrivals are there.
import { sheet, keys } from '../../src/score.js';
export const TITLE = 'The Thirteen-Tooth Wheel', ABOUT = 'A machine of gears with 4, 8, 13 and 26 teeth: each strikes its own rhythm as it turns, they pull against each other, and every 26 beats all of them click into place at once.', BPM = 124, BAR = 6.5;
const wheel = (pins, teeth) => Array.from({ length: teeth }, (_, i) => i).filter(i => i * pins % teeth < pins);
const W5 = wheel(5, 13), W3 = wheel(3, 8), W5of8 = wheel(5, 8), W11 = wheel(11, 26), W7 = wheel(7, 13), TOOTH = .25, TURN = 26;   // W5 is 0 3 6 8 11. The whole tune walks in that step
const CH = Object.fromEntries(Object.entries({ Dm: 'D2 F4 A4 C5 E5', Bb: 'Bb1 F4 A4 D5 E5', Gm: 'G1 D4 F4 Bb4 D5', Asus: 'A1 E4 G4 D5 E5', A7: 'A1 E4 G4 C#5 E5', F: 'F1 E4 G4 A4 C5', 'C/E': 'E2 E4 G4 C5 D5', Eb: 'Eb2 F4 G4 Bb4 D5', 'Bb/D': 'D2 D4 F4 Bb4 D5', Bbmaj: 'Bb1 F4 A4 C5 D5', C6: 'C2 E4 G4 A4 D5', Am: 'A1 C4 E4 G4 B4', Bsus: 'B1 E4 F#4 A4 B4', B7: 'B1 D#4 F#4 A4 B4' }).map(([n, s]) => [n, keys(s)]));
const A = ['Dm', 'Bb', 'Gm', 'Asus A7'], B = ['F', 'C/E', 'Eb', 'Bb/D A7'], STILL = ['Bbmaj', 'C6', 'Am', 'Bsus B7'];          // four chords to a turn, each two revolutions of the wheel of 13
// The tune: for each chord five notes on the pins of the wheel, then what follows on the second revolution as tooth:note
const TUNE_A = ['A4 C5 D5 F5 E5 | 13:D5 19:C5 21:A4', 'A4 Bb4 D5 F5 E5 | 13:D5', 'Bb4 D5 F5 A5 G5 | 13:F5 19:D5 21:Bb4', 'A4 D5 E5 G5 F5 | 13:E5 21:C#5'];
const TUNE_B = ['C5 E5 G5 A5 G5 | 13:E5 19:G5 21:C5', 'G4 C5 D5 G5 E5 | 13:D5', 'Bb4 D5 F5 A5 G5 | 13:F5 19:D5 21:G5', 'D5 F5 Bb5 A5 F5 | 13:E5 16:G5 19:A5 21:C#6'];
const parse = s => { const [a, b] = s.split(' | '), n = [...a.split(' ').map((k, i) => [W5[i], keys(k)[0]]), ...b.split(' ').map(w => { const [t, k] = w.split(':'); return [+t, keys(k)[0]]; })]; return n.map(([t, k], i) => [t, (n[i + 1]?.[0] ?? 26) - t, k]); };
export const BEATS = 7 * TURN + 26;

export function song() {
  const S = sheet(13), { roll } = S, on = (ch, t, d, k, v, seat) => { S.add(ch, t, d, k, v, 0); if (seat != null) S.N.at(-1).seat = seat; };
  /** Runs a wheel for `teeth` teeth from beat t and calls fn for every pin: time, which pin, which tooth it is on the way. */
  const spin = (pins, size, t, teeth, fn, from = 0) => { let c = 0; for (let i = from; i < teeth; i++) if (pins.includes(i % size)) fn(t + i * TOOTH, c++, i); };
  const chordAt = (list, tooth) => { const c = list[Math.floor(tooth / 26) % 4].split(' '); return CH[c[Math.floor(tooth % 26 / (26 / c.length))]]; };
  const pluck = (list, t, vel, up = 0, a = 0, z = 104) => spin(W5, 13, t, z, (at, c, i) => { const [, ...c4] = chordAt(list, i); on('epiano', at, .55, c4[[0, 2, 1, 3, 2][c % 5]] + up + (c % 10 === 8 ? 12 : 0), vel - (i % 13 ? 16 : 8), -.35); }, a);
  const bass = (list, t, vel, up = 0, a = 0, z = 104) => spin(W3, 8, t, z, (at, c, i) => { const r = chordAt(list, i)[0] + up; on('synbass', at, [.6, .6, .4][c % 3], (r < 33 ? r + 12 : r) + (c % 3 === 2 ? c % 2 ? 7 : 12 : 0), vel - 7 - (c % 3) * 5); }, a);
  const rattle = (list, t, vel, up = 0, z = 104) => spin(W11, 26, t, z, (at, c, i) => { const [, ...c4] = chordAt(list, i); on('marimba', at, .3, c4[(c * 3) % 4] + 12 + up, vel - (c % 3 ? 20 : 8), .45); });
  const pads = (list, t, vel, up = 0, ch = 'supersaw') => list.forEach((n, i) => n.split(' ').forEach((m, j, all) => CH[m].slice(1).forEach(k => { S.add(ch, t + i * 6.5 + j * 6.5 / all.length, 6.5 / all.length + .05, k + up, vel + 14, 0, j ? [-1, 0] : i % 2 ? [0, -3] : [-4, 0]); })));
  const tune = (rows, t, ch, vel, up = 0, seat) => rows.forEach((r, i) => parse(r).forEach(([a, d, k], j) => on(ch, t + i * 6.5 + a * TOOTH, d * TOOTH * .95, k + up, vel + 10 - (j % 2 && j < 5 ? 5 : 0), seat)));
  const beat = (t, z, { kick = true, clap = true, hats = true, stick = false, bell = false, a = 0, v = 0 } = {}) => {
    if (kick) for (let i = a; i < z; i += 4) on('drums', t + i * TOOTH, .1, 36, 92 + v); if (clap) for (let i = a + 4; i < z; i += 8) { on('drums', t + i * TOOTH, .1, 39, 80 + v); on('drums', t + i * TOOTH, .1, 38, 66 + v); }
    if (hats) { spin(W5of8, 8, t, z, (at, c) => on('drums', at, .1, 42, c % 5 ? 54 : 68), a); for (let i = a + 2; i < z; i += 4) on('drums', t + i * TOOTH, .1, 46, 48); } if (stick) spin(W7, 13, t, z, (at, c) => on('drums', at, .1, 37, c % 7 ? 52 : 66), a); if (bell) spin(W5, 13, t, z, (at, c) => on('drums', at, .1, 56, c % 5 ? 36 : 50), a); };
  const meet = (t, v = 96) => on('drums', t, .1, 49, v), fall = (t) => [50, 50, 48, 48, 47, 45, 43, 41].forEach((k, i) => on('drums', t + i * .125, .1, k, 70 + i * 5));

  // first turn: the wheels are put in one at a time, wherever the others happen to be
  pluck(A, 0, 80); beat(0, 104, { a: 26, kick: false, clap: false, hats: true }); bass(A, 0, 88, 0, 52); pads(A, 0, 34); beat(0, 104, { a: 80, clap: false, hats: false }); fall(25);
  // second: they line up, and it moves
  meet(26); pluck(A, 26, 88); bass(A, 26, 98); pads(A, 26, 46); beat(26, 104); rattle(A, 26, 70); parse(TUNE_A[3]).forEach(([a, d, k]) => on('square', 26 + 19.5 + a * TOOTH, d * TOOTH, k - 12, 84, .2));
  // third and fourth: the tune
  meet(52); tune(TUNE_A, 52, 'square', 96, 0, .1); pluck(A, 52, 80); bass(A, 52, 100); pads(A, 52, 46); beat(52, 104, { stick: true }); fall(77);
  meet(78, 88); tune(TUNE_B, 78, 'square', 98, 0, .1); tune(TUNE_B, 78, 'epiano', 84, -12); pluck(B, 78, 78); bass(B, 78, 102); pads(B, 78, 54); beat(78, 104, { stick: true }); rattle(B, 78, 70); fall(103);
  // fifth: the shaft is let go. The same five steps, twice as slow
  meet(104, 80); pads(STILL, 104, 50); pads(STILL, 104, 44, -12, 'choir'); [['D5 F5 A5 C6 Bb5', 'G5', 'E5'], ['C5 E5 G5 B5 A5', 'F#5', 'D#5']].forEach(([five, long, end], h) => { const t = 104 + h * 13; keys(five).forEach((k, i) => on('epiano', t + W5[i] * .5, 1.7, k, 90)); on('epiano', t + 6.5, 4, keys(long)[0], 92); on('epiano', t + 10.5, 2.4, keys(end)[0], 84); });
  STILL.forEach((n, i) => on('synbass', 104 + i * 6.5, 5.5, CH[n.split(' ')[0]][0] + 12, 84)); spin(W5of8, 8, 104, 104, (t, c) => on('drums', t, .1, 42, c % 5 ? 40 : 52)); spin(W5, 13, 104, 104, (t, c) => c % 5 && on('drums', t, .1, 37, 44)); rattle(STILL, 104 + 13, 54, 0, 52); beat(104, 104, { a: 80, clap: false, hats: false, v: -14 }); roll('drums', 126, 4, 38, 30, 92, 4);
  // sixth and seventh: everything, a tone higher
  meet(130, 104); tune(TUNE_A, 130, 'square', 102, 2, -.15); tune(TUNE_A, 130, 'square', 80, -10, .4); pluck(A, 130, 84, 2); bass(A, 130, 104, 2); pads(A, 130, 56, 2); beat(130, 104, { stick: true, bell: true }); rattle(A, 130, 72, 2); fall(155);
  meet(156, 104); tune(TUNE_B, 156, 'square', 104, 2, -.15); tune(TUNE_B, 156, 'square', 86, -10, .4); pluck(B, 156, 84, 2); bass(B, 156, 106, 2); pads(B, 156, 60, 2); pads(B, 156, 52, -10, 'choir'); beat(156, 104, { stick: true, bell: true }); rattle(B, 156, 76, 2); fall(181);
  // the power goes. Wheel after wheel stops, and the wheel of 13 turns more and more slowly until one pin only just gets there
  meet(182, 92); const Em = CH.Dm.map(k => k + 2); bass(['Dm'], 182, 96, 2, 0, 26); beat(182, 26, { clap: false }); beat(182, 52, { a: 26, kick: false, clap: false }); Em.slice(1).forEach(k => S.add('supersaw', 182, 20, k, 54, 0, [0, -16]));
  let t = 182, c = 0; for (let i = 0; i < 53; i++) { if (W5.includes(i % 13)) { const last = i === 52; on('epiano', t, last ? 6 : .6, last ? Em[1] + 24 : Em[1 + [0, 2, 1, 3, 2][c % 5]] + (c % 10 === 8 ? 12 : 0), 86 - i * .7, -.35); if (last) { on('epiano', t, 6, Em[0] + 12, 62); on('synbass', t, 5, Em[0], 70); } c++; } t += TOOTH * (1 + 2.1 * (Math.max(0, i - 14) / 38) ** 2.4); }
  return S.done();
}
