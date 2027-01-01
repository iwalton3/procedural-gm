// What the scripts of this study share: who the guitar players of a song are, and their strokes.
import { compose } from '../../radio/compose.js';
export { compose };
export const GUITARS = ['guitar', 'clean', 'crunch', 'axe'];
/** [{ id, notes }]: one player is one part, one instrument, one amplifier and one seat. */
export function players(song, chs = GUITARS) { const P = new Map(); for (const n of song.notes) if (chs.includes(n.ch) && !n.line) { const id = [n.p, n.ch, n.desk, n.seat].join('/'); if (!P.has(id)) P.set(id, []); P.get(id).push(n); } return [...P].map(([id, notes]) => ({ id, part: id.split('/').slice(0, 3).filter(x => x && x !== 'undefined').join(' '), notes: notes.sort((a, b) => a.t - b.t || a.key - b.key) })); }
export const seconds = (notes, bpm) => notes.map(n => ({ t: n.t * 60 / bpm, d: n.d * 60 / bpm, key: n.key }));
export const strokes = (N, within = .06) => { const S = []; for (let a = 0; a < N.length;) { let b = a + 1; while (b < N.length && N[b].t - N[a].t < within) b++; S.push(N.slice(a, b)); a = b; } return S; };
export const PICKED = p => p.startsWith('arp') || p.startsWith('chords');
export const pct = x => (100 * x).toFixed(0).padStart(3) + '%';
