// "While You Slept": the drum machine, synth pads and a square lead, with a music box at the end. C minor, an original.
import { sheet, keys } from './score.js';
export const BPM = 114, BEATS = 172;
const PAD = Object.fromEntries(Object.entries({ Cm9: 'C2 Eb4 G4 Bb4 D5', Abmaj7: 'Ab1 Eb4 G4 C5', Eb: 'Eb2 Eb4 G4 Bb4', Bb: 'Bb1 D4 F4 Bb4', Ab: 'Ab1 Eb4 Ab4 C5', Gm: 'G1 D4 G4 Bb4', Cm: 'C2 Eb4 G4 C5', G7: 'G1 D4 F4 B4', Fm9: 'F1 Eb4 G4 Ab4 C5', Bbsus: 'Bb1 Eb4 F4 Bb4' }).map(([k, v]) => [k, keys(v)]));
const LOOP = ['Cm9', 'Abmaj7', 'Eb', 'Bb'], CHORUS = ['Ab', 'Bb', 'Gm', 'Cm', 'Ab', 'Bb', 'Eb', 'G7'], BRIDGE = ['Fm9', 'Gm', 'Abmaj7', 'Bbsus'];
// [start, length, key], beats within the bar
const HOOK = [[[0, .5, 'C5'], [.5, .5, 'D5'], [1, 1, 'Eb5'], [2, 1.5, 'G5'], [3.5, .5, 'F5']], [[.5, .5, 'Eb5'], [1, 1, 'D5'], [2, 2, 'Bb4']], [[0, .5, 'D5'], [.5, .5, 'Eb5'], [1, 1, 'F5'], [2, 1.5, 'Bb5'], [3.5, .5, 'G5']], [[1, 1, 'G5'], [2, 1, 'Eb5'], [3, 1, 'C5']],
  [[0, .5, 'C5'], [.5, .5, 'D5'], [1, 1, 'Eb5'], [2, 1.5, 'Ab5'], [3.5, .5, 'G5']], [[0, .5, 'F5'], [.5, .5, 'G5'], [1, 1, 'F5'], [2, 2, 'D5']], [[0, 1.5, 'Eb5'], [1.5, .5, 'D5'], [2, 1, 'Eb5'], [3, 1, 'G5']], [[0, 1, 'F5'], [1, 1, 'D5'], [2, 2, 'B4']]].map(b => b.map(([t, d, k]) => [t, d, keys(k)[0]]));
const VERSE = [[[1.5, .5, 'G4'], [2, .5, 'Bb4'], [2.5, 1, 'C5'], [3.5, .5, 'D5']], [[.5, 1.5, 'Eb5'], [2, .5, 'D5'], [2.5, 1.5, 'C5']], [[1.5, .5, 'Bb4'], [2, .5, 'C5'], [2.5, 1.5, 'D5']], [[.5, 1.5, 'F5'], [2, .5, 'Eb5'], [2.5, 1.5, 'D5']]].map(b => b.map(([t, d, k]) => [t, d, keys(k)[0]]));
export function song() {
  const S = sheet(404), { add, chord, roll } = S, on = (ch, t, d, k, v) => add(ch, t, d, k, v, 0);            // a machine plays exactly in time
  const pads = (names, bar, vel, ch = 'supersaw') => names.forEach((n, i) => { const [, ...c] = PAD[n]; chord(ch, (bar + i) * 4, 4.02, c, vel); });
  const bass = (names, bar, vel) => names.forEach((n, i) => { const b = (bar + i) * 4, r = PAD[n][0] + 12; for (const [t, d, up] of [[0, .4, 0], [.75, .2, 0], [1.5, .4, 0], [2, .4, 12], [2.75, .2, 0], [3.25, .2, 7], [3.5, .4, 12]]) on('synbass', b + t, d, r + up, vel - (up ? 8 : 0)); });
  const arp = (names, bar, vel, ch = 'square', up = 0) => names.forEach((n, i) => { const [, ...c] = PAD[n], up2 = [...c, c[0] + 12]; for (let s = 0; s < 16; s++) on(ch, (bar + i) * 4 + s * .25, .16, up2[[0, 2, 1, 3, 2, 1, 3, 2][s % 8] % up2.length] + up + (s % 16 > 11 ? 12 : 0), vel - (s % 4 ? 14 : 0) - (s % 2 ? 6 : 0)); });
  const beat = (from, bars, { full = true, hats = true, fill = true } = {}) => { for (let i = 0; i < bars; i++) { const b = (from + i) * 4, last = fill && i === bars - 1;
    for (const t of full ? [0, 1, 2, 3] : [0, 2.5]) if (!(last && t === 3)) on('drums', b + t, .1, 36, 104); if (full) for (const t of [1, 3]) { on('drums', b + t, .1, 39, 86); on('drums', b + t, .1, 38, 74); }
    if (hats) for (let s = 0; s < 8; s++) on('drums', b + s * .5, .1, s % 2 ? 46 : 42, s % 2 ? 56 : 62); if (hats) for (const s of [3, 7, 11, 14]) on('drums', b + s * .25, .1, 42, 40); if (i % 2) on('drums', b + 1.75, .1, 56, 46);
    if (last) [48, 48, 47, 47, 45, 45, 43, 41].forEach((k, j) => on('drums', b + 3 + j * .125, .1, k, 74 + j * 5)); } };
  const tune = (bars, bar, ch, vel, up = 0) => bars.forEach((b, i) => b.forEach(([t, d, k]) => on(ch, (bar + i) * 4 + t, d * .94, k + up, vel)));

  pads(LOOP, 0, 54); arp(LOOP, 0, 50, 'square', 0); beat(2, 2, { full: false, hats: false });                              // 0: the pads wake up
  pads(LOOP, 4, 52); bass(LOOP, 4, 92); arp(LOOP, 4, 46); beat(4, 4); tune(VERSE, 4, 'epiano', 92); tune(VERSE, 4, 'epiano', 74, -12);
  pads(LOOP, 8, 54); bass(LOOP, 8, 94); beat(8, 4); tune(VERSE, 8, 'epiano', 94); tune(VERSE, 8, 'marimba', 84, 12); arp(LOOP, 8, 44);
  pads(CHORUS, 12, 62); bass(CHORUS, 12, 100); beat(12, 8); tune(HOOK, 12, 'square', 92); on('drums', 48, .1, 49, 96); CHORUS.forEach((n, i) => [.5, 1.5, 2.5, 3.5].forEach(t => PAD[n].slice(1, 4).forEach(k => on('organ', (12 + i) * 4 + t, .22, k + 12, 54))));
  // the bridge: the machine rests, a choir breathes, the electric piano thinks out loud
  pads(BRIDGE, 20, 58, 'choir'); pads(BRIDGE, 20, 40); BRIDGE.forEach((n, i) => { const b = (20 + i) * 4, [r, ...c] = PAD[n]; add('synbass', b, 3.6, r + 12, 72); [c[0], c[1], c[2], c[0] + 12, c[2], c[1], c[2], c[0] + 12].forEach((k, s) => add('epiano', b + s * .5, 1.2, k, 72 - (s % 2) * 10)); }); [[2, 84], [6, 82], [10, 80], [14, 82]].forEach(([t, k]) => on('drums', 80 + t, .1, 37, 60));
  roll('drums', 92, 4, 38, 30, 100, 4);
  pads(CHORUS, 24, 66); pads(CHORUS, 24, 50, 'choir'); bass(CHORUS, 24, 102); beat(24, 8); tune(HOOK, 24, 'square', 94); tune(HOOK, 24, 'square', 70, -12); arp(CHORUS, 24, 48, 'marimba', 12); on('drums', 96, .1, 49, 102); on('drums', 112, .1, 57, 88); CHORUS.forEach((n, i) => [.5, 1.5, 2.5, 3.5].forEach(t => PAD[n].slice(1, 4).forEach(k => on('organ', (24 + i) * 4 + t, .22, k + 12, 56))));
  pads(LOOP, 32, 58); bass(LOOP, 32, 92); beat(32, 4, { fill: false }); arp(LOOP, 32, 46); tune(VERSE, 32, 'square', 78);
  // morning: a music box finds the hook, slower, over the pads
  const box = [['C6', 0, 1], ['D6', 1, 1], ['Eb6', 2, 2], ['G6', 4, 3], ['F6', 7, 1], ['Eb6', 9, 1], ['D6', 10, 2], ['Bb5', 12, 4], ['C6', 16, 1], ['D6', 17, 1], ['Eb6', 18, 2], ['Bb6', 20, 3], ['G6', 23, 5]];
  pads(['Abmaj7', 'Bb', 'Cm9', 'Abmaj7', 'Eb', 'Eb'], 36, 50); box.forEach(([k, t, d]) => add('glock', 144 + t, d, keys(k)[0], 66, .03)); [['Ab2', 0], ['Bb2', 4], ['C3', 8], ['Ab2', 12], ['Eb3', 16], ['Eb2', 20]].forEach(([k, t]) => add('synbass', 144 + t, 3.6, keys(k)[0], 66)); add('harp', 164, 6, keys('Eb3')[0], 84); keys('Bb3 Eb4 G4 Bb4 Eb5 G5').forEach((k, i) => add('harp', 164.2 + i * .2, 6, k, 78));
  return S.done();
}
