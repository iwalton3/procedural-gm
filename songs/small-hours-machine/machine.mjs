// What this album's pieces share: a sheet whose players are exactly in time, step patterns for the drum machine, and chords by name.
import { sheet, key, keys } from '../../src/score.js';
const HIT = { 36: 106, 38: 82, 39: 84, 37: 66, 42: 60, 44: 46, 46: 56, 49: 96, 57: 88, 51: 60, 53: 58, 54: 58, 56: 50, 55: 70 }, HOW = { X: 1, x: .88, o: .62, '-': .44 };   // accent, plain, soft, ghost
/** { Dm9: 'D2 F3 A3 C4 E4' } -> the same as keys. The first note is the bass. */
export const voicings = o => Object.fromEntries(Object.entries(o).map(([n, s]) => [n, keys(s)]));
/** 'Dm9 Bb A7sus+A7' -> [{ t, d, b, c, i, n }], one bar for each word. + shares a bar. */
export const bars = (V, text, len = 4) => text.trim().split(/\s+/).flatMap((w, i) => w.split('+').map((n, j, a) => { if (!V[n]) throw Error('no chord ' + n); const [b, ...c] = V[n]; return { t: i * len + j * len / a.length, d: len / a.length, b, c, i, n }; }));
export function machine(seed) {
  const S = sheet(seed), on = (ch, t, d, k, v, { swell, seat } = {}) => { S.add(ch, t, d, k, v, 0, swell); if (seat !== undefined) S.N.at(-1).seat = seat; };
  /** 'E5:1.5 r:.5 A5:2'. unit: beats for each count, gate: how much of a note sounds, ! after a note leans on it. Returns the beat after the last note. */
  const line = (ch, at, text, vel, { up = 0, gate = .94, unit = 1, to = vel, ...o } = {}) => { const w = text.trim().split(/\s+/).filter(x => x !== '|'); let t = at; w.forEach((x, i) => { const [p, d] = x.replace('!', '').split(':'), n = d * unit; if (!(n > 0)) throw Error('bad note: ' + x); if (p !== 'r') on(ch, t, n * gate, key(p) + up, vel + (to - vel) * i / w.length + (x.endsWith('!') ? 9 : 0), o); t += n; }); return t; };
  /** A pattern for each drum, played `times` over. step: beats for each letter. */
  const beat = (at, times, kit, { step = .25, vel = 1 } = {}) => { for (const [k, text] of Object.entries(kit)) { const p = text.replace(/[ |]/g, ''); for (let n = 0; n < times; n++) [...p].forEach((c, i) => { if (c === '.') return; if (!HOW[c]) throw Error('bad step ' + c); on('drums', at + (n * p.length + i) * step, .1, +k, (HIT[k] || 92) * HOW[c] * vel); }); } };
  /** Holds each chord. swell: [dB, dB] or a function of the chord. */
  const pad = (ch, at, list, vel, { up = 0, over = .02, swell, bass = false } = {}) => list.forEach(h => { for (const k of bass ? [h.b, ...h.c] : h.c) on(ch, at + h.t, h.d + over, k + up, vel, { swell: typeof swell === 'function' ? swell(h) : swell }); });
  return { ...S, on, line, beat, pad };
}
export { key, keys };
