// Hands on electric guitars: chords as shapes on six strings, strokes that go down and up, players who are not quite together, and the tremolo arm.
import { ARM, stringOf } from '../src/guitars.js';
import { rub } from './desk.js';
import { clamp, nearest, pc } from './theory.js';
/** What a chord gives to a low guitar and to a high one. low: root, fifth, octave. high: the rest of the chord, which wants an amplifier of its own: together with the low strings it only makes mud. */
export function shape(c, { lo = 35, hi = 46 } = {}) {
  const k = nearest(c.root, 40, lo, hi), low = (c.full.includes(pc(c.root + 7)) ? [k, k + 7, k + 12] : [k, k + 12]).filter(q => !c.keys.some(x => rub(x, q))), high = c.keys.filter(q => q > (low.at(-1) ?? 0) + 1 && !low.some(x => rub(x, q))); return { low, high };
}
/** Strings that go on ringing through every chord, left out where they would rub. keys: for instance keynote and fifth. */
export const drone = (c, keys) => keys.filter(q => ![...c.keys, ...shape(c).low].some(x => rub(x, q)));
/** Strokes in a pattern of sixteenths: X x o, - lets it ring, . stops it, or 'long' for one stroke a chord. hands: [{ desk: which amplifier in fx, seat, keys: chord => keys, vel: times }], each a player with a timing of their own.
 *  r: dice. arm: { cents, beats, every } a dip after each stroke, or after each `every`th. dive: { cents, beats, every: chords } a long one at the last stroke of a chord. Strokes under 82 would be played with the palm on the strings, see axe(). loose: how far apart the players are, 1 is about 5 ms. swell: as for any note. */
export function strokes(B, V, pattern, vel, { r, bpm, hands, ch = 'axe', p = 'chords', arm, dive, loose = 1, swell, over = 0 }) {
  const ms = bpm / 60000, s = pattern.replace(/[ |]/g, ''); let count = 0; const off = () => clamp((r() + r() + r() - 1.5) * 9, -11, 12) * loose * ms;
  V.forEach((c, x) => { const n = Math.round(c.d * 4), a = Math.round(c.t * 4), at = pattern === 'long' ? i => i ? '-' : 'X' : i => s[(a + i) % s.length], last = Array.from({ length: n }, (_, i) => i).findLast(i => !i || !'.-'.includes(at(i)));
    for (let i = 0; i < n; i++) { const h = at(i); if (!i ? h === '.' : '.-'.includes(h)) continue; let j = i + 1; while (j < n && at(j) === '-') j++; const up = (a + i) % 4 !== 0 && h !== 'X', step = (pattern === 'long' ? 9 : h === 'X' ? 3.6 : 5) * ms, ends = j === n, dips = []; if (arm && count++ % (arm.every ?? 1) === 0) dips.push([0, arm.cents, arm.beats]); if (dive && i === last && x % dive.every === dive.every - 1) dips.push([Math.max(0, (j - i) / 4 - dive.beats * 2), dive.cents, dive.beats]);
      for (const { desk, seat, keys, vel: much = 1 } of hands) { let K = [...keys(c)].sort((p, q) => p - q); if (up) K = K.reverse().slice(0, 4); const late = off(); K.forEach((q, y) => { const t = Math.max(0, c.t + i / 4 + late + y * step * (.8 + .4 * r())), end = c.t + j / 4 - (ends && !over ? 30 * ms : 0) + (ends ? over : 0); B.put(p, ch, t, Math.max(.05, end - t), q, Math.max(82, vel * much * ({ X: 1, x: .9, o: .8 }[h] ?? 1) - (up ? 7 : 0) - y * 1.5), { seat, ...(desk && { desk }), ...(swell && { swell: typeof swell === 'function' ? swell(x) : swell }), ...(dips.length && { arm: dips.map(([f, d, b]) => [+f.toFixed(3), +(d * ARM[stringOf(q)]).toFixed(1), b]) }) }); }); } }
    (c.also ??= []).push(...hands.flatMap(h => h.keys(c)).filter(k => !c.keys.includes(k))); });
}
