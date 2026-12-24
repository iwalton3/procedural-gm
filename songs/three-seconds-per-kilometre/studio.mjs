// How the songs of this album are arranged: chords from a chart, and the players of the band. Notes are written in the song's own key and leave here `low` semitones
// away from it, where the singer is comfortable. A chart is a list of { t, d, n, up, bass, tones }: when, how long, its name, key change, the bass note and four notes above.
import { sheet, key } from '../../src/score.js';

const HIT = { 35: 104, 36: 118, 37: 88, 38: 112, 39: 100, 40: 108, 41: 110, 42: 98, 43: 108, 44: 100, 45: 104, 46: 112, 47: 100, 48: 98, 49: 114, 50: 96, 51: 96, 52: 90, 53: 92, 54: 88, 55: 92, 56: 88, 57: 120, 59: 90 }, HOW = { X: 1.05, x: .92, o: .68, '-': .48 };
const HAND = { 54: 92, 60: 96, 61: 98, 62: 96, 63: 104, 64: 106, 65: 104, 66: 104, 70: 90, 75: 90, 76: 92, 77: 92, 81: 84, 82: 90, 83: 88, 84: 98, 85: 106 };
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [4, 7, 11], sus: [0, 5, 7], '7sus': [0, 5, 7, 10], 9: [4, 7, 10, 14], m9: [3, 7, 10, 14], M9: [4, 7, 11, 14], add9: [0, 4, 7, 14], madd9: [0, 3, 7, 14], dim: [0, 3, 6], dim7: [0, 3, 6, 9], '9sus': [5, 7, 10, 14] };
const pc = k => ((k % 12) + 12) % 12;
/** Four notes for a chord (a major seventh leaves its root to the bass: the two would rub), as near as possible to the four before it, so that each player moves by step. */
function voiced(pcs, before) {
  const all = []; for (let k = 53; k <= 71; k++) if (pcs.includes(pc(k))) all.push(k); let best = null, low = 1e9;
  for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) for (let c = b + 1; c < all.length; c++) for (let d = c + 1; d < all.length; d++) { const v = [all[a], all[b], all[c], all[d]]; if (!pcs.every(p => v.some(k => pc(k) === p))) continue;
    const cost = (before ? v.reduce((s, k, i) => s + Math.abs(k - before[i]), 0) : 0) + Math.abs(v.reduce((s, k) => s + k, 0) / 4 - 61.5) * 1.2 + v.reduce((s, k, i) => s + (i && k - v[i - 1] < 2 ? 8 : 0) + (v.includes(k - 13) ? 8 : 0), 0) + (v[1] - v[0] < 3 ? 1.5 : 0) + Math.max(0, v[3] - v[0] - 14) * 2; if (cost < low) { low = cost; best = v; } }
  if (!best) throw Error('cannot voice ' + pcs); return best;
}
/** 'Em C G D/F# Am7+Bm7': a word is a bar, + shares it out. */
export function chart(at, text, { bar = 4, up = 0 } = {}) {
  let before = null; return text.trim().split(/\s+/).flatMap((w, i) => w.split('+').map((n, j, all) => {
    const m = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/.exec(n), q = m && QUAL[m[2]]; if (!q) throw Error('no chord ' + n); const root = key(m[1] + '1'), tones = before = voiced([...new Set(q.map(x => pc(root + x)))], before); let bass = key((m[3] || m[1]) + '1'); while (bass > 42) bass -= 12; while (bass < 31) bass += 12;
    return { t: at + i * bar + j * bar / all.length, d: bar / all.length, n, up, bass: bass + up, root: pc(root + up), tones: tones.map(k => k + up) }; }));
}
export const during = (list, b) => list.findLast(c => c.t <= b + 1e-6);
/** A second singer below the first: on a note of the chord when the note is long enough to notice (beat: or falls on one), else a third down in the scale. */
export const below = (words, list, { low = 0, up = 0, scale, vel = .95, beat = false }) => words.map(w => { const c = during(list, w.t), k = w.key + 12 - low, fits = [3, 4, 5, 7, 8, 6, 9].filter(d => c.tones.some(x => pc(x - k + d) === 0)); return { ...w, key: w.key - ((w.d >= .75 || (beat && w.t % 1 === 0)) && fits.length ? fits[0] : [3, 4].find(d => scale.includes(pc(k - d - up))) ?? 5), vel: w.vel * vel }; });
/** More takes of the singer at both sides. */
export const sides = (from, to, gain = -13, seeds = [41, 57], more) => [-.87, .87].map((seat, i) => ({ from, to, gain, seat, seed: seeds[i], ...more }));
/** The effects of the approved song. Songs add their own filters and change what they must. */
export const desk = ({ duck, sweep, drive, echo, send, wide, ...more } = {}) => ({
  duck: { by: ['dance.36'], depth: 9, back: .5, on: ['supersaw', 'hyper', 'pluck', 'synbass', 'gust', 'halo', 'fantasy'], ...duck }, ...(sweep && { sweep }),
  drive: { crunch: { by: 30, cab: 1, out: -18 }, wire: { by: 14, out: -5 }, dance: { by: 3 }, ...drive },
  echo: { beats: .75, feedback: .42, cut: 4200, ...echo, send: { pluck: -7, dulcimer: -15, crystal: -8, wire: -11, voice: -19, hyper: -21, ...echo?.send } }, glue: { above: -15.5, ratio: 2 },
  wide: { supersaw: 2, hyper: 1.7, pluck: 2.2, crunch: 1.3, halo: 1.5, fantasy: 1.5, crystal: 2, ...wide }, tone: [['peak', 11000, .45, 4], ['peak', 260, .8, -1.5]], send: { dance: -8, synbass: -16, crunch: -7, acid: -5, voice: -1, ...send }, ...more });
/** 'F#5:3 r:1' -> notes, in beats */
export const parse = (text, unit = .25) => { let t = 0; return text.trim().split(/[\s|]+/).flatMap(w => { const [p, d] = w.split(':'), n = { t, d: d * unit, key: p === 'r' ? null : key(p) }; if (!(d > 0)) throw Error('bad note: ' + w); t += d * unit; return p === 'r' ? [] : [n]; }); };

export function studio({ seed, bpm, low = 0 }) {
  const S = sheet(seed), free = ['dance', 'hands', 'gust'], clean = text => text.replace(/[ |]/g, '');
  const put = (ch, t, d, k, vel, o) => S.N.push({ ch, t, d, key: free.includes(ch) ? k : k + low, vel: Math.round(Math.max(1, Math.min(127, vel))), ...o, ...(o?.line && { line: o.line.map(([a, b, q, v]) => [a, b, q + low, v]) }) });
  /** Patterns for drums: a letter for each sixteenth, X x o - from hard to soft. */
  const table = (ch, hard) => (from, times, kit, vel = 1) => { for (const [k, text] of Object.entries(kit)) { const p = clean(text); for (let n = 0; n < times; n++) [...p].forEach((c, i) => c !== '.' && put(ch, from + (n * p.length + i) / 4, .1, +k, hard[k] * HOW[c] * vel)); } }, beat = table('dance', HIT), percuss = table('hands', HAND);

  /** A melody on any instrument. octave: a second one below or above, that much softer. */
  const tune = (ch, from, text, vel, { unit = .25, up = 0, gate = .9, octave = 0, less = 12, ...o } = {}) => parse(text, unit).forEach(n => { put(ch, from + n.t, n.d * gate, n.key + up, vel, o); if (octave) put(ch, from + n.t, n.d * gate * .95, n.key + up + octave, vel - less, o); });
  /** Notes of a sliding synth, as few phrases as possible. joined: which notes slide into the next. */
  const slide = (ch, from, notes, vel, joined = () => true) => { let run = []; const flush = () => { if (run.length) { const a = run[0].t; put(ch, from + a, run.at(-1).t + run.at(-1).d - a, run[0].key, vel, { line: run.map((n, i) => [+(n.t - a).toFixed(4), i < run.length - 1 && joined(n, i) ? +(run[i + 1].t - n.t).toFixed(4) : n.d * .8, n.key, Math.round(n.vel ?? vel)]) }); run = []; } }; for (const n of notes) { if (n.key === null) continue; if (run.length && n.t - run[0].t > 7.9) flush(); run.push(n); } flush(); };

  const pads = (list, vel, ch = 'halo') => list.forEach(c => c.tones.forEach((k, i) => { put('supersaw', c.t, c.d + .02, k, vel); if (ch) put(ch, c.t, c.d + .02, k + (i === 1 ? 12 : 0), vel + 6); }));
  /** Held chords. Moved up an octave, notes that would rub against the chord below are left out. */
  const hold = (ch, list, vel, { up = 0, ...o } = {}) => list.forEach(c => c.tones.forEach(k => { if (!up || !c.tones.some(x => [1, 13].includes(Math.abs(k + up - x)))) put(ch, c.t, c.d + .02, k + up, vel, o); }));
  /** Chords in a rhythm, a letter for each sixteenth. up: semitones, or a function of the chord note's number. */
  const comp = (ch, list, pattern, vel, { up = 0, d = .3, bass = false, notes } = {}) => list.forEach(c => { const p = clean(pattern); for (let i = 0; i < c.d * 4; i++) { const h = p[Math.round(c.t * 4 + i) % p.length]; if (h === '.') continue; for (const k of [...(bass ? [c.bass + 24 - up] : []), ...(notes ? notes.map(j => c.tones[j]) : c.tones)]) put(ch, c.t + i / 4, d, k + up, vel * HOW[h]); } });
  /** Two hammers going round the chord, high, low, and always coming back to one note. */
  const hammers = (list, vel, up = 12, every = 1, order = [4, 2, 3, 2, 5, 2, 3, 4]) => list.forEach(c => { const T = [...c.tones, ...c.tones.map(k => k + 12)]; for (let i = 0; i < c.d * 4; i++) { const n = Math.round(c.t * 4 + i); if (n % every) continue; let k = T[order[n % order.length]] + up; while (k > 88) k -= 12; put('dulcimer', c.t + i / 4 + (n % 2 ? .008 : 0), .25, k, vel * (n % 4 === 0 ? 1.1 : n % 2 ? .78 : .92)); } });
  const arps = (list, vel, up = 12, { ch = 'pluck', every = 1, order = [0, 2, 1, 3, 2, 4, 3, 5], d = .22 } = {}) => list.forEach(c => { const T = [...c.tones, ...c.tones.map(k => k + 12)]; for (let i = 0; i < c.d * 4; i += every) { const n = Math.round(c.t * 4 + i); put(ch, c.t + i / 4, d * every, T[order[n / every % order.length | 0]] + up, vel * (n % 4 === 0 ? 1.08 : n % 2 ? .82 : .95)); } });
  const sparkle = (list, vel, at = [.5, 1.75, 3]) => list.forEach((c, j) => at.filter(a => a < c.d).forEach((a, i) => put('crystal', c.t + a, .5, c.tones[(i + j) % 4] + 24, vel - i * 8)));
  const keysOf = (list, vel, hits = [0, .75, 1.5, 2.5, 3.25]) => list.forEach(c => hits.filter(h => h < c.d).forEach((h, i) => [c.bass + 24, ...c.tones.map(k => k + 12)].forEach(k => put('piano', c.t + h, .55, k, vel - (i % 2 ? 10 : 0)))));
  const stab = (t, c, vel = 108, up = 12, d = .4) => c.tones.forEach(k => put('brass', t, d, k + up, vel));

  const fret = c => { let r = (c.root ?? c.bass) + 12; while (r > 47) r -= 12; while (r < 38) r += 12; return r; }, power = (c, r) => [r, r + (c.root !== undefined && !c.tones.some(k => pc(k - r) === 7) && c.tones.some(k => pc(k - r) === 6) ? 6 : 7), r + 12], twice = play => [-.85, .85].forEach((seat, s) => play(seat, s ? .022 : .004)), strum = (t, d, keys, vel, seat) => keys.forEach((k, i) => put('crunch', t + i * .006, d, k, vel, { seat }));
  /** Power chords from both sides, played twice, as in a studio. how: 'long', or the beats of the bar that ring out while the palm mutes the rest. */
  const guitars = (list, how, vel = 112) => list.forEach(c => twice((seat, late) => { const P = power(c, fret(c)); if (how === 'long') strum(c.t + late, c.d * .97, P, vel, seat); else for (let t = 0; t < c.d; t += .5) { const hit = how.includes(t % 4); strum(c.t + t + late, hit ? .7 : .34, hit ? P : P.slice(0, 2), hit ? vel : 62, seat); } }));
  /** The same from a pattern, a letter for each sixteenth: X rings until the next letter, m is muted, / stops the strings. */
  const chug = (list, pattern, vel = 112) => list.forEach(c => { const p = clean(pattern), P = power(c, fret(c)), n = Math.round(c.d * 4); twice((seat, late) => { for (let i = 0; i < n; i++) { const h = p[(Math.round(c.t * 4) + i) % p.length]; if (h !== 'X' && h !== 'm') continue; let j = i + 1; while (j < n && p[(Math.round(c.t * 4) + j) % p.length] === '.') j++; strum(c.t + i / 4 + late, h === 'X' ? (j - i) / 4 * .96 : .2, h === 'X' ? P : P.slice(0, 2), h === 'X' ? vel : 62, seat); } }); });
  /** One string of the guitar, from both sides. Notes of a sixteenth are muted. */
  const riff = (from, text, vel = 114, { up = 0, unit = .25, fifths = false } = {}) => twice((seat, late) => parse(text, unit).forEach(n => { const short = n.d <= unit; strum(from + n.t + late, short ? n.d * .8 : n.d * .92, fifths && !short ? [n.key + up, n.key + up + 7] : [n.key + up], short ? 72 : vel, seat); }));

  const deep = b => b < 31 ? b + 12 : b;
  const rolling = (list, vel) => list.forEach(c => { for (let t = 0; t < c.d; t += .25) { const i = Math.round(t * 4) % 4; if (i) put('synbass', c.t + t, .2, deep(c.bass) + (i === 3 ? 12 : 0), vel - (i === 1 ? 14 : 0)); } });
  /** A bass line from a pattern, a letter for each sixteenth: 1 the bass note, 8 its octave, 5 the note of the chord nearest a fifth above, - goes on, . is a rest. */
  const bassline = (list, pattern, vel, gate = .86) => list.forEach(c => { const p = clean(pattern), at = Math.round(c.t * 4), n = Math.round(c.d * 4), b = c.bass, fifth = c.tones.map(k => b + pc(k - b)).filter(k => k > b + 2).sort((x, y) => Math.abs(x - b - 7) - Math.abs(y - b - 7))[0] ?? b; for (let i = 0; i < n; i++) { const h = p[(at + i) % p.length]; if (!'158'.includes(h) && !(h === '-' && i === 0)) continue; let j = i + 1; while (j < n && p[(at + j) % p.length] === '-') j++; put('synbass', c.t + i / 4, (j - i) / 4 * gate, h === '5' ? fifth : h === '8' ? b + 12 : b, vel * ((at + i) % 4 === 0 ? 1 : (at + i) % 2 ? .84 : .93)); } });

  const rise = (from, d, vel) => put('gust', from, d, 60, vel, { swell: [-24, 0] }), fall = (from, d, vel) => put('gust', from, d, 60, vel, { swell: [0, -30] });
  /** A crash backwards that lands on beat b, and what it lands with. */
  const back = b => put('dance', b - 1.8 * bpm / 60, .1, 55, 100), land = b => { put('dance', b, .1, 57, 122); put('dance', b, .1, 49, 108); };
  return { S, put, beat, percuss, tune, slide, pads, hold, comp, hammers, arps, sparkle, keysOf, stab, guitars, chug, riff, rolling, bassline, rise, fall, back, land };
}
