// What listeners would hear in a song, from its notes: the cues of Eerola, Friberg and Bresin (2013), who varied them one by one, with the weights of their Table 1. Dynamics and timbre are left out, they are not in the notes.
// perceived(song) -> { major, pace, height, short, busy, happy, sad, scary, peaceful, valence, energy }
import { tuneful } from '../../radio/rules.mjs';
const mean = x => x.reduce((a, b) => a + b, 0) / Math.max(1, x.length), minor = c => /^[A-G][b#]?(m(?!aj)|dim)/.test(c.name);
/** Their five tempi, 1.2 to 6 notes a second, as steps 1 to 5. */
const step = x => { const L = [1.2, 2, 2.8, 4.4, 6]; if (x <= L[0]) return 1 - (L[0] - x); for (let i = 1; i < 5; i++) if (x <= L[i]) return i + (x - L[i - 1]) / (L[i] - L[i - 1]); return 5 + (x - 6) / 1.6; };
export function perceived(s) {
  const C = s.info.chords, long = C.reduce((a, c) => a + c.d, 0) || 1, N = tuneful(s).filter(n => n.p !== 'air'), spb = 60 / s.bpm, T = N.filter(n => n.p === 'tune' || n.p === 'voice').sort((a, b) => a.t - b.t), rate = L => new Set(L.map(n => Math.round(n.t * 8))).size / (s.beats * spb), pitched = N.filter(n => !['drums', 'perc'].includes(n.p));
  const major = 1 - C.filter(minor).reduce((a, c) => a + c.d, 0) / long, gaps = T.slice(1).map((n, i) => [T[i].d, n.t - T[i].t]).filter(([, g]) => g > .1 && g < 4), sung = T.reduce((a, n) => a + n.d, 0) * spb || 1;
  const pace = T.length ? T.length / Math.max(sung, 1) * .5 + rate(pitched) * .5 : rate(pitched), height = (T.length ? mean(T.map(n => n.key)) : mean(pitched.map(n => n.key))) , short = 1 - Math.min(1, mean(gaps.map(([d, g]) => Math.min(1, d / g))) || 1), busy = Math.log2(1 + N.length / (s.beats * spb)), P = step(pace), R = (height - 53) / 6 + 1, A = 1 + 4 * short;
  const happy = 1.77 * major + .25 * P + .18 * R + .14 * A, sad = -1.6 * major - .32 * P - .05 * R - .18 * A, scary = -.74 * major + .07 * P - .23 * R - .03 * A, peaceful = .43 * major - .27 * P + .15 * R - .1 * A;
  return { major, pace, height, short, busy, happy, sad, scary, peaceful, valence: (happy - sad) / 2, energy: .5 * P + busy };
}
