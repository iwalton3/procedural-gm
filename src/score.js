// Small helpers for writing tunes. Notes are { ch, t, d, key, vel }, t and d in beats. A soloist's phrase is one event whose `line` lists its
// notes as [t, d, key, vel], with t counted from the start of the event, so it can be played in one breath.
import { rng, clamp } from './dsp.js';
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const key = s => STEP[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12 * (+s.at(-1) + 1);
export const keys = s => s.split(' ').map(key);
/** 'E5:1.5 G5:.5 r:1 A5:2 / B5:1' -> phrases. r is a rest, / a breath. */
function phrases(text) {
  const out = [[]]; let t = 0; for (const w of text.trim().split(/\s+/)) { if (w === '/') { out.push([]); continue; } const [p, d] = w.split(':'); if (!(+d > 0)) throw Error('bad note: ' + w); if (p === 'r') out.push([]); else out.at(-1).push([t, +d, key(p)]); t += +d; }
  return out.filter(p => p.length);
}
/** A sheet to write on. seed makes the small human errors repeatable. */
export function sheet(seed) {
  const N = [], r = rng(seed), wob = a => (r() - .5) * a;
  /** swell: [dB at the start, dB at the end] of a held note */
  const add = (ch, t, d, k, vel, loose = .016, swell) => N.push({ ch, t: Math.max(0, t + wob(loose)), d, key: k, vel: Math.round(clamp(vel + wob(6), 18, 126)), ...(swell && { swell }) });
  /** One soloist. Louder towards the middle of each phrase and on high notes, and a last note that lets go a little early. up = semitones. */
  const solo = (ch, t, text, vel, { up = 0, late = .02, to = vel } = {}) => { const all = phrases(text), end = Math.max(...all.flat().map(n => n[0] + n[1])); for (const p of all) { const t0 = p[0][0], len = p.at(-1)[0] + p.at(-1)[1] - t0, mid = p.reduce((s, n) => s + n[2], 0) / p.length;
    const line = p.map(([q, d, k], i) => [+(q - t0 + (i ? wob(.024) : 0)).toFixed(3), i === p.length - 1 ? d * .93 : d, k + up, Math.round(clamp((vel + (to - vel) * q / end) * (.89 + .19 * Math.sin(Math.PI * clamp((q - t0 + d / 2) / len, 0, 1))) + (k - mid) * .7 + wob(4), 18, 126))]);
    for (let i = 0; i < line.length - 1; i++) line[i][1] = +(line[i + 1][0] - line[i][0]).toFixed(3); N.push({ ch, t: Math.max(0, t + t0 + late + wob(.02)), d: len, key: line[0][2], vel: Math.max(...line.map(n => n[3])), line }); } };
  /** The same line played by several people: they agree on the music and on nothing else. desks: how many. Sounds like a section, and fast notes stay clear, which the
   *  'strings' instrument cannot do. Only stream.js knows `seed` and `seat`. */
  const section = (ch, t, text, vel, { desks = 4, seat = 0, wide = .35, ...o } = {}) => { for (let i = 0; i < desks; i++) { const from = N.length; solo(ch, t, text, vel - 7 - (i ? 2 : 0), { ...o, late: .01 + r() * .035 }); for (let j = from; j < N.length; j++) Object.assign(N[j], { seed: 1000 * (i + 1) + j, seat: +Math.max(-1, Math.min(1, seat + (desks > 1 ? (i / (desks - 1) - .5) * wide : 0))).toFixed(2) }); } };
  /** A drum or timpani roll that grows. */
  const roll = (ch, t, d, k, from, to, rate = 6) => { const n = Math.round(d * rate); for (let i = 0; i < n; i++) add(ch, t + i / rate, 1 / rate + .3, k, from + (to - from) * (i / n) ** 1.4 + (i % 2 ? -3 : 0), .012); };
  return { N, r, add, solo, section, roll, chord: (ch, t, d, list, vel, spread = 0) => list.forEach((k, i) => add(ch, t + i * spread, d, k, vel)), done: () => N.sort((a, b) => a.t - b.t) };
}
/** Bend time: points are [beat, tempo factor], straight lines between them. Moves every note and phrase (or sung syllable, whose `line` is only a number), and returns the new length too. */
export function rubato(notes, beats, points) {
  const at = b => { let i = 1; while (i < points.length - 1 && points[i][0] < b) i++; const [a, x] = points[i - 1], [c, y] = points[i]; return x + (y - x) * clamp((b - a) / (c - a), 0, 1); }, map = [0]; for (let b = 0; b < beats + 16; b += .125) map.push(map.at(-1) + .125 / at(b + .0625));
  const w = b => { const x = Math.max(0, b) * 8, i = Math.min(map.length - 2, x | 0); return map[i] + (map[i + 1] - map[i]) * (x - i); };
  for (const n of notes) { const t = n.t; n.d = w(t + n.d) - w(t); if (Array.isArray(n.line)) n.line = n.line.map(([q, d, ...more]) => [+(w(t + q) - w(t)).toFixed(3), +(w(t + q + d) - w(t + q)).toFixed(3), ...more]); n.t = w(t); } return w(beats);
}
