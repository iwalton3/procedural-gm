// Scales, chords by number, and voicings. Chords are written against the keynote: '1', '6m7', '4M9', '5sus', 'b7/1' (over the first degree of the scale).
import { rng, clamp } from '../../src/dsp.js';
export const pc = k => ((k % 12) + 12) % 12;
const SHARP = 'C C# D D# E F F# G G# A A# B'.split(' '), FLAT = 'C Db D Eb E F Gb G Ab A Bb B'.split(' ');
export const MODES = { lydian: [0, 2, 4, 6, 7, 9, 11], major: [0, 2, 4, 5, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], dorian: [0, 2, 3, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 10] };
export const isMinor = mode => mode === 'minor' || mode === 'dorian';
/** Keys whose signature has flats are spelled with flats: find the major scale with the same notes. */
const flats = (tonic, mode) => [1, 3, 5, 8, 10, ...(isMinor(mode) ? [6] : [])].includes(pc(tonic - { lydian: 5, major: 0, mixolydian: 7, dorian: 2, minor: 9 }[mode]));
export const speller = (tonic, mode) => { const names = flats(tonic, mode) ? FLAT : SHARP; return k => names[pc(k)]; };
export const keyName = (tonic, mode) => speller(tonic, mode)(tonic) + ' ' + mode;

/** Random numbers that belong to one question, so that asking one thing differently does not change the answer to another. */
export function dice(text) {
  let h = 2166136261; for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  const r = rng(h & 0x3fffffff); for (let i = 0; i < 6; i++) r();
  const pick = list => list[Math.min(list.length - 1, r() * list.length | 0)];
  return Object.assign(() => r(), { pick, chance: p => r() < p, int: (a, b) => a + Math.floor(r() * (b - a + 1)), range: (a, b) => a + r() * (b - a),
    weigh: list => { let x = r() * list.reduce((s, [, w]) => s + w, 0); for (const [v, w] of list) if ((x -= w) <= 0) return v; return list.at(-1)[0]; },
    shuffle: list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } });
}

/** Semitones above the root. A major seventh leaves the root to the bass, because the two would rub. need: what makes it that chord. */
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], 6: [0, 4, 7, 9], 69: [4, 7, 9, 14], m6: [0, 3, 7, 9], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [4, 7, 11], sus: [0, 5, 7], sus2: [0, 2, 7], '7sus': [0, 5, 7, 10], 9: [4, 7, 10, 14], '9sus': [5, 7, 10, 14], 13: [4, 10, 14, 21], '7b9': [4, 7, 10, 13], '7#5': [4, 8, 10],
  m9: [3, 7, 10, 14], m11: [3, 7, 10, 17], M9: [4, 7, 11, 14], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], m69: [3, 7, 9, 14], dim: [0, 3, 6], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], '+': [0, 4, 8] };
const DEGREE = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11 };
const degree = s => DEGREE[s.at(-1)] + (s[0] === 'b' ? -1 : s[0] === '#' ? 1 : 0);
const PLAIN = { M9: ['M7', ''], M7: ['M7', ''], m9: ['m7', 'm'], m7: ['m7', 'm'], 9: ['7', ''], 13: ['7', ''], '7b9': ['7', ''], '7#5': ['7', ''], '9sus': ['7sus', 'sus'], 69: ['6', ''], m69: ['m6', 'm'] };
/** Which richer chord may stand for a plain one: only notes of the scale are added. rich: 0 triads, .5 sevenths, 1 ninths. */
function enrich(root, q, rich, scale) {
  const has = n => scale.includes(pc(root + n)); if (rich < .45 && PLAIN[q]) return rich < .2 ? PLAIN[q][1] : PLAIN[q][0]; if (!['', 'm'].includes(q) || rich < .2) return q; const major7 = has(11);
  if (q === 'm') return rich < .45 ? (has(2) && root === 0 ? 'madd9' : 'm') : rich < .75 || !has(2) ? 'm7' : 'm9';
  if (pc(root) === 7 && has(10)) return rich < .45 ? '' : rich < .75 ? '7' : '9sus';
  if (major7) return rich < .5 && has(2) ? 'add9' : rich < .75 || !has(2) ? 'M7' : 'M9';
  if (has(10) && has(4)) return rich < .5 ? (has(2) ? 'add9' : '') : has(2) && has(9) ? '69' : has(2) ? 'add9' : '';
  return rich < .45 ? '' : '7';   // a chord from outside the scale is a dominant of something
}
/** '1 6m+5 4' -> a word is a bar, + shares it. Gives { t, d, name, root, bass, tones: pitch classes in order of the chord, scale: what a tune may use over it }. */
export function chords(text, { tonic, mode, bar = 4, rich = 0, at = 0, up = 0, exact }) {
  const base = MODES[mode], spell = speller(tonic + up, mode);
  return text.trim().split(/\s+/).flatMap((w, i) => w.split('+').filter(Boolean).map((n, j, all) => {
    const m = /^([b#]?[1-7])([^/]*)(?:\/([b#]?[1-7]))?$/.exec(n); if (!m || !(m[2] in QUAL)) throw Error('no chord ' + n);
    const r = degree(m[1]), q = exact ? m[2] : enrich(r, m[2], m[3] ? Math.min(rich, .7) : rich, base), root = pc(tonic + up + r), bass = m[3] ? pc(tonic + up + degree(m[3])) : root, tones = QUAL[q].map(x => pc(root + x)), full = [...new Set([root, ...tones])];
    const own = base.map(x => pc(tonic + up + x)), odd = full.filter(x => !own.includes(x)), scale = [...new Set([...full, ...own.filter(x => full.includes(x) || !odd.some(o => [1, 11].includes(pc(o - x))))])];
    return { t: at + i * bar + j * bar / all.length, d: bar / all.length, name: spell(root) + q + (bass !== root ? '/' + spell(bass) : ''), number: n, root, bass, tones: [...new Set(tones)], full, scale, quality: q };
  }));
}
export const during = (list, t) => { let c = list[0]; for (const x of list) { if (x.t > t + 1e-6) break; c = x; } return c; };

/** Gives every chord n keys near `mid`, each voice moving as little as it can. Keeps a few ways open at a time, so an early choice cannot lead into a corner. */
export function voice(list, { n = 4, mid = 61, lo = mid - 11, hi = mid + 11, spread = 16 } = {}) {
  let ways = [{ cost: 0, path: [] }];
  for (const c of list) {
    const pool = [], all = [], must = c.tones; for (let k = lo; k <= hi; k++) if (must.includes(pc(k))) pool.push(k);
    const grow = (v, from) => { if (v.length === n) { const miss = must.filter(p => !v.some(k => pc(k) === p)).length; let q = miss * (must.length > n ? 3 : 14) + Math.abs(v.reduce((s, k) => s + k, 0) / n - mid) * 1.1; for (let i = 1; i < n; i++) { const g = v[i] - v[i - 1]; q += g === 1 ? 60 : g > 9 ? 4 : 0; for (let j = 0; j < i; j++) if (v[i] - v[j] === 13) q += 40; } if (v[1] - v[0] < 3) q += 2; if (v[0] < 52 && v[1] - v[0] < 5) q += 4; all.push([v, q]); return; } for (let i = from; i < pool.length; i++) if (!v.length || pool[i] - v[0] <= spread) grow([...v, pool[i]], i + 1); };
    grow([], 0); const next = [];
    for (const [v, q] of all) { let best = null; for (const w of ways) { const p = w.path.at(-1); let s = w.cost + q; if (p) for (let i = 0; i < n; i++) { const m = Math.abs(v[i] - p[i]); s += m + Math.max(0, m - 3) * 1.5; } if (!best || s < best.cost) best = { cost: s, w }; } next.push({ cost: best.cost, path: [...best.w.path, v] }); }
    ways = next.sort((a, b) => a.cost - b.cost).slice(0, 12);
  }
  return list.map((c, i) => ({ ...c, keys: ways[0].path[i] }));
}
/** The key of a pitch class nearest to `near`, inside lo to hi. */
export const nearest = (p, near, lo = 0, hi = 127) => { let best = null; for (let k = lo; k <= hi; k++) if (pc(k) === pc(p) && (best === null || Math.abs(k - near) < Math.abs(best - near))) best = k; return best; };
export { clamp };
