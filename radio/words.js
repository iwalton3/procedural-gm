// A singer for the tune, if one is wanted. The words mean nothing: a few syllables that belong to the motif and come back with it, as words would.
const FIRST = [['n', 'N'], ['m', 'M'], ['r', 'DX'], ['y', 'Y'], ['w', 'W'], ['', '']], VOWEL = [['a', 4], ['o', 2.6], ['e', 2.4], ['i', 1.3], ['u', 1.2]];
/** Two words, one for the motif and one for its last line. long: which of their notes are held, and want an open vowel. */
export function lexicon(r, notes) {
  const word = long => { let was = '', c0 = ''; return long.map((l, i) => { let c, v; do { c = r.pick(i ? FIRST.slice(0, 5) : FIRST); v = r.weigh(l ? VOWEL.slice(0, 3) : VOWEL); } while (c[0] === c0 || v === was && r.chance(.7) || c[0] === 'w' && v !== 'a' || c[0] === 'y' && (v === 'i' || v === 'e')); was = v; c0 = c[0]; return { text: c[0] + v, ph: (c[1] + ' ' + v).trim() }; }); };
  return [word(Array.from({ length: 10 }, (_, i) => (notes[i]?.d ?? 0) >= .9)), word([false, false, true, false, true, false, true, false, true, false])];
}
/** The range in which the singer is comfortable, as it sounds. */
export const SINGER = { lo: 58, hi: 77, mid: 66 };
/** notes with keys, in beats of the song -> words for the engine. marks: where the motif is said, and how. */
export function sing(notes, marks, words, { spb, vel, line }) {
  const out = [], N = notes.filter((n, i) => !(notes[i + 1] && (notes[i + 1].t - n.t) * spb < .19)).map(n => ({ ...n })); let unit = null, k = 0;
  N.forEach((n, i) => { const m = marks.findLast(m => m.t <= n.t + .01), next = N[i + 1]; if (m !== unit) { unit = m; k = 0; } const w = words[m?.how.startsWith('brought') ? 1 : 0], s = w[k++ % w.length], ends = !next || marks.some(m => m.t > n.t + .01 && m.t <= next.t + .01), gap = next ? next.t - n.t : 9;
    const d = Math.min(ends ? Math.max(.4 / spb, Math.min(n.d, gap - .5)) : gap <= n.d + .3 ? gap : n.d, gap); if (d * spb < .12) return; out.push({ text: s.text + (ends ? ' ' : ''), ph: s.ph, key: n.key - 12, t: n.t, d, vel: +(vel + (d >= 1 ? .03 : 0) + (n.t % 1 ? 0 : .02)).toFixed(2), line: line + marks.indexOf(m), ...(n.fill && { fill: n.fill }) }); }); return out;
}
