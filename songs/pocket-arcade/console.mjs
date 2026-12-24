// The imaginary console all of these play on: two square leads, a bass, noise for drums, and arpeggios quick enough to pass for chords. Not a song, which is why its name does not end in .js.
// The five notes E F E C B run through the whole album: a flutter, a leap and a step back. They always stop one half step short of home, until the last bar of the last piece.
import { sheet, key } from '../../src/score.js';
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, KIND = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 9: [0, 4, 10, 14], m9: [0, 3, 10, 14], maj9: [0, 4, 11, 14], add9: [0, 4, 7, 14], sus: [0, 5, 7], '7sus': [0, 5, 7, 10], dim: [0, 3, 6, 9], aug: [0, 4, 8], '7b9': [4, 7, 10, 13], 5: [0, 7, 12] };
const pc = s => PC[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
/** 'Am7/G' -> { root, bass, tones } as pitch classes */
const chord = name => { const [top, under] = name.split('/'), n = '#b'.includes(top[1] || '.') ? 2 : 1, root = pc(top), kind = KIND[top.slice(n)]; if (!kind) throw Error('chord? ' + name); return { root, bass: under ? pc(under) : root, tones: kind.map(k => (root + k + 24) % 12) }; };
const swung = (b, s) => { const i = Math.floor(b), f = b - i; return i + (f < .5 ? f * 2 * s : s + (f - .5) * 2 * (1 - s)); };

/** bar: beats in a bar. swing: where the second eighth falls, .5 = straight, .667 = triplets. */
export function console_(seed, { bar = 4, swing = .5 } = {}) {
  const S = sheet(seed), sw = b => swung(b, swing), on = (ch, t, d, k, v, seat) => { S.add(ch, sw(t), Math.max(.05, sw(t + d) - sw(t)), k, v, 0); if (seat != null) S.N.at(-1).seat = seat; };
  /** 'C | Em/B | F G': a chord or several to each bar, as [name, start, length] */
  const chart = (text, t, len = bar) => text.split('|').flatMap((b, i) => { const c = b.trim().split(/\s+/); return c.map((n, j) => [chord(n), t + i * len + j * len / c.length, len / c.length]); });
  /** A melody. 'E5:.5 ^C6:1.5 | B5~:2': ^ runs up into the note, ~ trills it, r rests, and every bar line is checked. echo: the line again, quieter, a dotted eighth later on the other side. */
  const lead = (t, text, vel, { up = 0, seat = -.15, echo = .75, wet = .56, gate = .92, ch = 'square', trill = 2, len = bar, stretch = 1 } = {}) => { let b = 0; for (const w of text.trim().split(/\s+/)) {
    if (w === '|') { if (Math.abs(b / len - Math.round(b / len)) > 1e-6) throw Error(`bar line at beat ${b} of: ${text.slice(0, 60)}`); continue; } const [name, dur] = w.split(':'), d = +dur; if (!(d > 0)) throw Error('note? ' + w);
    if (name !== 'r') { const run = name[0] === '^', tr = name.endsWith('~'), k = key(name.replace(/[\^~]/g, '')) + up, at = t + b * stretch, D = d * stretch, v = vel - (b % 1 ? 4 : 0) - (D < .4 ? 3 : 0); if (run) [5, 3, 1].forEach((n, i) => on(ch, at - .1875 + i * .0625, .06, k - n, v - 16 + i * 3, seat));
      if (tr) for (let q = 0; q < D - .01; q += .125) on(ch, at + q, .12, k + (q / .125 % 2 ? trill : 0), v - (q ? 9 : 0) - q * 2, seat); else on(ch, at, D * gate, k, v, seat); if (echo) for (let q = 0; q < (D > 1.9 ? 2 : 1); q++) on(ch, at + echo * (q + 1), Math.min(D * gate, .8), k, vel * wet - q * 12, -seat * 3 + (q ? seat * 5 : 0)); }
    b += d; } return b * stretch; };
  /** Chords, one note at a time and too fast to count. lo: lowest key, span: how many notes before it starts over */
  const arp = (t, text, vel, { rate = 8, lo = 64, span = 4, seat = .35, up = 0, len = bar, gate = .8, shape = [0, 1, 2, 3, 4, 5, 6, 7], accent = 6, ch = 'square' } = {}) => chart(text, t, len).forEach(([c, b, d]) => { const ks = []; for (let k = lo; ks.length < span; k++) if (c.tones.includes(k % 12)) ks.push(k + up); for (let i = 0; i < d * rate - .01; i++) on(ch, b + i / rate, gate / rate, ks[shape[i % shape.length] % span], vel + (i % rate ? 0 : accent), i % 2 ? seat : seat * .6); });
  /** steps: [when, how long, 0 root | 7 fifth, or whichever chord note is nearest to it | 12 octave] inside each chord, cut off where the chord ends */
  const bass = (t, text, vel, steps, { up = 0, lo = 38, len = bar, ch = 'synbass' } = {}) => chart(text, t, len).forEach(([c, b, d]) => { let r = lo; while (r % 12 !== c.bass) r++; const fifth = [7, 8, 5, 6, 9].find(n => c.tones.includes((r + n) % 12)) ?? 7; for (const [q, l, step, drop = 0] of steps) if (q < d - .01) { const n = step === 7 ? fifth : step; on(ch, b + q, Math.min(l, d - q), r + n + up, vel * .85 - drop); } });
  const DRUM = { k: [36, 86], s: [38, 84], c: [39, 74], h: [42, 58], H: [42, 72], o: [46, 56], t: [47, 84], m: [45, 84], l: [43, 88], r: [37, 60], b: [56, 50], x: [49, 88], j: [54, 56], d: [51, 58] };
  /** Rows of sixteenths, 'k...s...': every row is repeated until the bars are full */
  const beat = (t, bars, rows, { v = 0, len = bar, grid = 4 } = {}) => { for (const r of rows) for (let i = 0; i < bars * len * grid - .01; i++) { const c = r[i % r.length]; if (c === '.') continue; const [k, vel] = DRUM[c]; on('drums', t + i / grid, .1, k, vel + v); } };
  const hit = (t, c, v = 0) => { const [k, vel] = DRUM[c]; on('drums', t, .1, k, vel + v); };
  /** The small noises machines make: 'coin', 'jump', 'fall', 'power' */
  const blip = (t, kind, k = 84, v = 74) => ({ coin: [[0, 0, .1], [.14, 5, .7]], jump: [0, 2, 4, 6, 8, 10, 12].map(n => [n * .035, n, .05]), fall: Array.from({ length: 14 }, (_, i) => [i * .06, -i * 2, .06]), power: [0, 4, 7, 12, 4, 7, 12, 16, 7, 12, 16, 19, 24].map((n, i) => [i * .0833, n, .1]) }[kind]).forEach(([q, n, d]) => S.N.push({ ch: 'square', t: sw(t) + q, d, key: k + n, vel: v, seat: .3 }));
  return { S, on, lead, arp, bass, beat, hit, blip, chart, done: S.done };
}
