// The players. Each writes notes { ch, t, d, key, vel, p } where p is the part they belong to: tune, answer, chords, pads, arp, bass, drums, perc or air.
import { drummer } from '../src/kit.js';
import { rubato } from '../src/score.js';
import { rubs } from './melody.js';
import { pc, during, nearest, voice, clamp } from './theory.js';

/** Instruments that can carry a tune: range, the middle of it, how loud to play them, and how. mono: one sliding phrase, solo: one breath, up: written an octave below. */
export const VOICES = {
  square: { lo: 60, hi: 86, mid: 72, vel: 88, name: 'square lead' }, hyper: { lo: 60, hi: 86, mid: 73, vel: 96, name: 'hyper saw' }, wire: { lo: 57, hi: 84, mid: 71, vel: 92, mono: true, name: 'sliding lead' }, brass: { lo: 55, hi: 79, mid: 67, vel: 96, name: 'synth brass' }, epiano: { lo: 55, hi: 86, mid: 70, vel: 90, name: 'electric piano' }, dulcimer: { lo: 53, hi: 84, mid: 69, vel: 92, name: 'hammered dulcimer' }, crystal: { lo: 70, hi: 98, mid: 83, vel: 88, name: 'crystal bell' }, pluck: { lo: 58, hi: 86, mid: 72, vel: 94, name: 'pluck' },
  vibes: { floor: 53, top: 89, lo: 54, hi: 86, mid: 70, vel: 92, name: 'vibraphone' }, marimba: { lo: 52, hi: 88, mid: 70, vel: 94, name: 'marimba' }, guitar: { lo: 50, hi: 81, mid: 66, vel: 94, name: 'nylon guitar' }, grand: { lo: 52, hi: 91, mid: 71, vel: 82, name: 'piano' }, piano: { lo: 52, hi: 88, mid: 71, vel: 92, name: 'studio piano' }, organ: { lo: 53, hi: 84, mid: 69, vel: 78, name: 'organ' }, fantasy: { lo: 55, hi: 84, mid: 69, vel: 84, name: 'bell pad' }, glock: { floor: 72, lo: 74, hi: 100, mid: 85, vel: 66, name: 'glockenspiel' },
  flute: { lo: 62, hi: 90, mid: 74, vel: 80, solo: true, name: 'flute' }, clarinet: { lo: 52, hi: 82, mid: 67, vel: 80, solo: true, name: 'clarinet' }, oboe: { lo: 60, hi: 84, mid: 71, vel: 76, solo: true, name: 'oboe' }, violin: { lo: 57, hi: 91, mid: 73, vel: 82, solo: true, name: 'violin' }, cello: { lo: 43, hi: 71, mid: 57, vel: 84, solo: true, name: 'cello' }, horn: { lo: 46, hi: 72, mid: 60, vel: 80, solo: true, name: 'horn' }, trumpet: { lo: 56, hi: 81, mid: 68, vel: 74, solo: true, name: 'trumpet' },
  clean: { lo: 52, hi: 84, mid: 68, vel: 92, name: 'clean electric guitar' }, crunch: { lo: 52, hi: 81, mid: 67, vel: 108, name: 'loud guitar' }, cowbell: { lo: 60, hi: 86, mid: 72, vel: 100, name: 'tuned cowbell' }, shade: { lo: 50, hi: 70, mid: 60, vel: 92, solo: true, name: 'slowed singer' },
  poly: { lo: 52, hi: 86, mid: 69, vel: 92, name: 'poly synth' }, reed: { lo: 55, hi: 86, mid: 71, vel: 90, name: 'pulse lead' }, seq: { lo: 48, hi: 88, mid: 70, vel: 96, name: 'sequencer' }, keys: { lo: 50, hi: 90, mid: 72, vel: 88, name: 'digital keys' }, whistle: { lo: 58, hi: 90, mid: 74, vel: 88, name: 'whistle lead' }, stab: { lo: 50, hi: 84, mid: 68, vel: 94, name: 'stab' }, vowel: { lo: 55, hi: 84, mid: 70, vel: 90, name: 'vowel lead' }, chip: { lo: 55, hi: 92, mid: 74, vel: 88, name: 'chip lead' }, stack: { lo: 55, hi: 84, mid: 70, vel: 92, name: 'fifth stack' }, comet: { lo: 55, hi: 84, mid: 70, vel: 92, mono: true, name: 'space lead' }, phase: { lo: 55, hi: 84, mid: 70, vel: 90, name: 'sweeping lead' }, hoover: { lo: 48, hi: 76, mid: 62, vel: 92, name: 'hoover' }, axe: { lo: 47, hi: 84, mid: 67, vel: 108, name: 'loud guitar' }, bowed: { lo: 45, hi: 79, mid: 64, vel: 88, solo: true, name: 'bowed guitar' }, endless: { lo: 52, hi: 88, mid: 71, vel: 88, solo: true, name: 'endless guitar' }, stringer: { lo: 55, hi: 88, mid: 72, vel: 84, name: 'string machine' },
};
/** Instruments that play a bass line, and what to call them. */
export const BASSES = { synbass: 'synth bass', roundbass: 'round bass', sawbass: 'saw bass', rubber: 'rubber bass', fmbass: 'digital bass', pulsebass: 'pulse bass', reese: 'beating bass', organbass: 'organ bass', tribass: 'console bass', upright: 'upright bass', ebass: 'electric bass', sub808: 'sliding 808' };
const HIT = {
  drums: { 36: 106, 37: 70, 38: 90, 39: 84, 41: 90, 43: 90, 45: 90, 47: 90, 48: 88, 50: 88, 42: 62, 46: 58, 49: 90, 51: 58, 53: 56, 54: 56, 56: 54, 57: 86 },
  dance: { 35: 104, 36: 118, 37: 88, 38: 110, 39: 100, 40: 106, 41: 108, 42: 94, 43: 106, 44: 98, 45: 102, 46: 106, 47: 98, 48: 96, 49: 110, 50: 94, 51: 92, 53: 90, 54: 86, 55: 92, 57: 118, 59: 86 },
  acoustic: { 36: 70, 37: 80, 38: 72, 41: 78, 42: 84, 43: 78, 44: 78, 45: 76, 46: 74, 47: 76, 48: 74, 49: 66, 50: 74, 51: 92, 53: 72, 54: 60 },
  hands: { 54: 90, 60: 94, 61: 96, 62: 94, 63: 100, 64: 102, 65: 100, 66: 100, 70: 88, 75: 86, 76: 88, 77: 88, 81: 80, 82: 88, 83: 84, 84: 92, 85: 100 },
};
const HOW = { X: 1.06, x: .92, o: .7, '-': .48 };
const HUMAN = ['grand', 'guitar', 'upright', 'vibes', 'marimba', 'harp', 'pizz', 'glock', 'strings', 'clean', 'ebass'];
/** The last half bar before something new: what each drum plays in eight sixteenths. */
const FILLS = [{ 38: 'x.xxX.xx' }, { 50: 'xx......', 47: '..xx....', 43: '....xx..', 41: '......XX' }, { 38: '..x..x.X', 36: 'x..x..x.' }, { 38: 'o.o.xxxX' }, { 48: 'x.x.....', 45: '...x.x..', 41: '......XX', 38: '......x.' }, { 36: 'X.......' }, { 38: 'x..x..x.', 43: '.x..x..X' }, { 38: '....oxxX', 47: 'x.......', 43: '..x.....', 36: 'X.......' }, { 47: 'x..x....', 43: '......x.', 38: '....x..X' }, { 38: 'xxx.xxx.', 41: '...X...X' }];

/** The last beat of eight bars that go on. */
const LITTLE = Object.fromEntries([38, 40].map(s => [s, [{ [s]: '..xx' }, { [s]: 'x.ox' }, { 47: 'x.x.', 43: '...x' }, { [s === 40 ? 35 : 36]: 'X..X', [s]: '..x.' }, { [s]: 'X...', 48: '..x.', 45: '...x' }]]));
export function band({ bpm, bar, seed, r, swing = 0, grid = .5, steps = 16 }) {
  const api = {}, N = [], clean = s => s.replace(/[ |]/g, '');
  const put = (p, ch, t, d, key, vel, more) => { if (d > 0) N.push({ ch, t, d, key, vel: Math.round(clamp(vel, 1, 127)), p, ...more }); };
  /** Patterns: a letter for each sixteenth, X x o - from hard to soft. Repeated over `bars`; the last bar ends with `fill`, half a bar long, if there is one. */
  const drums = (ch, from, bars, kit, { vel = 1, fill, p = ch === 'hands' ? 'perc' : 'drums' } = {}) => {
    if (ch !== 'hands' && bars >= 12 && [38, 39, 40].some(k => kit[k])) { for (let b = 0; b < bars; b += 8) { const n = Math.min(8, bars - b); drums(ch, from + b * steps / 4, n, kit, { vel, fill: b + n < bars ? { kit: r.pick(LITTLE[ch === 'dance' && kit[40] ? 40 : 38]), size: 4 } : fill, p }); } return; }
    const all = bars * steps, tail = fill ? all - fill.size : all; for (const [k, text] of Object.entries(kit)) { const s = clean(text); if (!s) continue; for (let i = 0; i < all; i++) { const c = s[i % s.length]; if (c === '.' || (i >= tail && +k !== 49)) continue; put(p, ch, from + i / 4, .1, +k, HIT[ch][k] * HOW[c] * vel); } }
    if (fill) for (const [k, s] of Object.entries(fill.kit)) [...s.slice(-fill.size)].forEach((c, i) => c !== '.' && put(p, ch, from + (tail + i) / 4, .1, +k, HIT[ch][k] * HOW[c] * vel)); };
  /** People do not play the same bar twice: the first pattern in every other bar, any of them in between. */
  const mixed = (list, bars, rr) => Array.from({ length: bars }, (_, i) => i % 2 === 0 ? list[0] : rr.pick(list)).join('');
  /** Everybody stops for d beats before beat b. */
  const holes = [], stop = (b, d) => holes.push([b - d, b]);
  const fill = (rr = r, size = 8) => ({ kit: rr.pick(FILLS), size });
  const hit = (ch, t, key, vel = 1, p = 'drums') => put(p, ch, t, .1, key, (HIT[ch][key] ?? 90) * vel);

  /** A tune on any instrument. octave: doubled there, `less` softer. */
  const say = (p, ch, at, notes, vel = 1, { up = 0, octave = 0, less = 14, gate = .92, seat, swell } = {}) => {
    if (p === 'double') notes = notes.filter(n => n.d < .7 || ![Math.min(.5, n.d / 2), n.d - .3].some(q => rubs(api.at(at + n.t + q), n.key + up))); if (!notes.length) return;
    const V = VOICES[ch], v = V.vel * vel, top = Math.max(...notes.map(n => n.key)), low = Math.min(...notes.map(n => n.key)), lean = n => (n.t % bar === 0 ? 4 : n.t % 1 === 0 ? 1 : -3) + (top > low ? (n.key - low) / (top - low) * 6 - 3 : 0), more = seat === undefined ? undefined : { seat };
    if (V.solo || V.mono) { const runs = []; for (const n of notes) { const g = runs.at(-1), last = g?.at(-1); if (g && n.t - last.t - last.d < .2 && (n.t + n.d - g[0].t) * 60 / bpm < (V.solo ? 9 : 7)) g.push(n); else runs.push([n]); }
      for (const g of runs) { const a = g[0].t, end = g.at(-1).t + g.at(-1).d, slip = V.solo ? .02 + (r() - .5) * .02 : 0; put(p, ch, at + a + slip, end - a, g[0].key + up, v, { line: g.map((n, i) => { const x = clamp((n.t - a + n.d / 2) / (end - a), 0, 1), next = g[i + 1]; return [+(n.t - a).toFixed(4), +(next ? (V.mono && next.t - n.t > 1.4 && i % 2 ? (next.t - n.t) * .9 : next.t - n.t) : n.d * (V.solo ? .94 : .85)).toFixed(4), n.key + up, Math.round(clamp(v * (V.solo ? .9 + .16 * Math.sin(Math.PI * x) : 1) + lean(n) * (V.solo ? 1 : .6), 18, 126))]; }), ...more }); } return; }
    for (const n of notes) { put(p, ch, at + n.t, n.d * gate, n.key + up, v + lean(n), { ...more, ...(swell && n.d > 1.4 && { swell }) }); if (octave && n.key + up + octave >= (V.floor ?? 0) && n.key + up + octave <= (V.top ?? 108) && !(n.d >= .7 && api.at && rubs(api.at(at + n.t + Math.min(.5, n.d / 2)), n.key + up + octave))) put(p, ch, at + n.t, n.d * gate * .95, n.key + up + octave, v + lean(n) - less, more); }
  };

  /** A note of a chord moved by octaves can land a half step from the chord itself. */
  const clear = (c, k, up) => !up || !c.keys.some(x => [1, 13].includes(Math.abs(x - k)));
  /** Chords held for as long as they last. A note that stays is not struck again. skip: leave out notes that would rub against a tune. */
  const hold = (p, ch, V, vel, { up = 0, swell, of, tie = true, against } = {}) => { const open = new Map(); V.forEach((c, i) => { const keys = (of ? of(c.keys) : c.keys).map(k => k + up); for (const k of keys) { if (!clear(c, k, up)) continue; if (against?.some(n => n.d >= .7 && n.t < c.t + c.d && n.t + n.d > c.t && [1, 13].includes(Math.abs(n.key - k)))) continue; const o = open.get(k); if (tie && o && !o.swell && Math.abs(o.t + o.d - c.t - .02) < .01 && (o.d + c.d) * 60 / bpm < 9) { o.d += c.d; continue; } if (up) (c.also ??= []).push(k); put(p, ch, c.t, c.d + .02, k, vel, swell && { swell: typeof swell === 'function' ? swell(i) : swell }); open.set(k, N.at(-1)); } }); };
  /** Chords in a rhythm. d: how long, or 'on' to let each ring until the next. push: a stroke just before the bar already has the next chord. */
  const comp = (p, ch, V, pattern, vel, { up = 0, d = .3, of, push = false, roll = 0, ring = 1 } = {}) => { const s = clean(pattern), a = Math.round(V[0].t * 4), z = Math.round((V.at(-1).t + V.at(-1).d) * 4); for (let i = a; i < z; i++) { const h = s[(i - a) % s.length]; if (h === '.') continue; let c = during(V, i / 4); if (push && (i + 1) % 4 === 0 || push && (i + 2) % 4 === 0) { const n = during(V, i / 4 + .5); if (n !== c && s[(i + 1 - a) % s.length] === '.') c = { ...n, keys: n.keys.filter(k => !c.keys.some(x => [1, 13].includes(Math.abs(x - k)))) }; } let len = d; if (d === 'on') { let j = i + 1; while (j < z && s[(j - a) % s.length] === '.' && j / 4 < c.t + c.d - 1e-6) j++; len = Math.max(.2, (j - i) / 4 * ring); } (of ? of(c.keys) : c.keys).forEach((k, j) => (len < .8 || clear(c, k + up, up)) && put(p, ch, i / 4 + j * roll, len, k + up, vel * HOW[h])); } };
  /** Broken chords. order counts through the voices and their octaves above, one every `every` sixteenths. */
  const arp = (p, ch, V, vel, { order = [0, 2, 1, 3, 2, 4, 3, 5], every = 1, up = 0, d = .22, accent = 4, seats, hi = { vibes: 88, guitar: 84 }[ch] ?? 96, fade } = {}) => { for (const c of V) { const K = [...c.keys, ...c.keys.map(k => k + 12), ...c.keys.map(k => k + 24)], n = Math.round(c.d * 4), a = Math.round(c.t * 4); for (let i = 0; i < n; i++) { if ((a + i) % every) continue; const q = (a + i) / every; let j = order[q % order.length]; const at = j => { let k = K[j] + up; while (k > hi) k -= 12; return k; }; if (every * d >= .8 && !clear(c, at(j), 1)) j = clear(c, at(j + 1), 1) ? j + 1 : j ? j - 1 : j; const k = at(j); put(p, ch, c.t + i / 4, Math.min(d * every, (n - i) / 4 + .1), k, vel * (q % accent === 0 ? 1.08 : q % 2 ? .84 : .95) * (fade ? fade(c.t + i / 4) : 1), seats && { seat: seats[q % seats.length] }); } } };

  /** The bass note of every chord, in the octave nearest to the last one, so that the line has a shape. */
  const roots = (V, lo = 29, hi = 43) => { let k = 36; return V.map(c => ({ ...c, low: k = nearest(c.bass, k, lo, hi) })); };
  /** A letter for each sixteenth: 1 root, 8 octave, 5 a fifth or the nearest note of the chord to it, 3 the third, a leads into the next chord, - holds, . rests. */
  const bass = (ch, V, pattern, vel, { gate = .86, lo, hi, end } = {}) => { const R = roots(V, lo, hi), s = clean(pattern); R.forEach((c, x) => { const a = Math.round(c.t * 4), n = Math.round(c.d * 4), next = R[x + 1]?.low ?? end ?? c.low, above = i => c.low + ((pc(i - c.low)) || 12), fifth = c.full.map(above).filter(k => k > c.low + 4 && k < c.low + 10).sort((p, q) => Math.abs(p - c.low - 7) - Math.abs(q - c.low - 7))[0] ?? c.low, third = c.full.map(above).filter(k => k > c.low + 2 && k < c.low + 6)[0] ?? c.low;
    const lead = () => { const side = next >= c.low ? -1 : 1, near = [next + side * 2, next + side].find(k => c.scale.includes(pc(k))); return next === c.low ? fifth : near ?? next + side; };
    for (let i = 0; i < n; i++) { const h = s[(a + i) % s.length]; if (h === '.' || (h === '-' && i)) continue; let j = i + 1; while (j < n && s[(a + j) % s.length] === '-') j++; const k = h === '5' ? fifth : h === '8' ? c.low + 12 : h === '3' ? third : h === 'a' ? lead() : c.low; put('bass', ch, c.t + i / 4, (j - i) / 4 * gate, k, vel * ((a + i) % 4 === 0 ? 1 : (a + i) % 2 ? .86 : .94)); } }); };
  /** Four to the bar, the last beat of each chord a step away from the next one. */
  const walk = (ch, V, vel, rr, end) => { const R = roots(V, 31, 48); R.forEach((c, x) => { const n = Math.round(c.d), next = R[x + 1]?.low ?? end ?? c.low; let k = c.low; for (let i = 0; i < n; i++) { if (i && i === n - 1) { const s = k <= next ? -1 : 1, o = [next + s, next + s * 2].filter(q => q !== k); k = o.find(q => c.scale.includes(pc(q))) ?? o[0]; } else if (i) { const aim = c.low + (next - c.low) * i / n + (i === 2 ? (rr.chance(.5) ? 5 : -4) : 0), pool = []; for (let q = Math.max(29, k - 5); q <= Math.min(50, k + 5); q++) if (q !== k && c.full.includes(pc(q))) pool.push(q); k = pool.sort((p, q) => Math.abs(p - aim) - Math.abs(q - aim))[0] ?? k; } put('bass', ch, c.t + i, .92, k, vel * (i % 2 ? 1.04 : .97) + (rr() - .5) * 6); if (rr.chance(.08) && n > 2) put('bass', ch, c.t + i + .5, .3, k, vel * .7); } }); };

  // the studio's noises
  const rise = (from, d, vel) => put('air', 'gust', from, d, 60, vel, { swell: [-26, 0] }), fall = (from, d, vel) => put('air', 'gust', from, d, 60, vel, { swell: [0, -30] });
  const back = b => { const t = b - 1.8 * bpm / 60; if (t >= 0) put('air', 'dance', t, .1, 55, 92); }, land = (b, v = 1) => { put('air', 'dance', b, .1, 57, 112 * v); put('air', 'dance', b, .1, 49, 100 * v); };

  /** Swing, human timing, and the end slowing down. objects: other things with t and d that must move along with the notes. */
  function finish(beats, { slow, objects = [], words = [] } = {}) {
    const late = t => { if (!swing) return t; const u = Math.floor(t / grid + 1e-6) * grid, x = clamp((t - u) / grid, 0, 1), m = .5 + swing / 6; return u + grid * (x < .5 ? x * 2 * m : m + (x - .5) * 2 * (1 - m)); };
    for (const w of words) { const t = late(w.t), z = late(w.t + w.d); w.t = +t.toFixed(4); w.d = +(z - t).toFixed(4); }
    for (const [a, b] of holes) for (let i = N.length - 1; i >= 0; i--) { const n = N[i]; if (n.p === 'air' || n.t >= b - .01 || n.t + n.d <= a) continue; if (n.t >= a - .01) { N.splice(i, 1); continue; } n.d = a - n.t; if (n.line) { n.line = n.line.filter(l => l[0] < n.d - .05).map(l => [l[0], Math.min(l[1], n.d - l[0]), l[2], l[3]]); } }
    const feel = drummer(seed & 65535, bpm), ms = bpm / 60000; N.sort((a, b) => a.t - b.t); for (const n of N) { const t = late(n.t), z = late(n.t + n.d); if (n.line) n.line = n.line.map(([q, d, k, v]) => { const a = late(n.t + q), b = late(n.t + q + d); return [+(a - t).toFixed(4), +(b - a).toFixed(4), k, v]; }); n.d = +Math.max(.05, z - t).toFixed(4); n.t = t; if (n.ch === 'acoustic' || (n.ch === 'dance' && [35, 40, 44, 53].includes(n.key))) n.t = feel(n.t, n.key); else if (HUMAN.includes(n.ch)) { n.t = Math.max(0, n.t + (4 + (r() - .5) * 18) * ms); n.vel = Math.round(clamp(n.vel + (r() - .5) * 8, 12, 126)); } n.t = +n.t.toFixed(4); }
    if (slow) beats = rubato([...N, ...objects, ...words], beats, slow); N.sort((a, b) => a.t - b.t); return { notes: N, beats };
  }
  Object.assign(api, { N, put, drums, fill, mixed, stop, hit, say, hold, comp, arp, bass, walk, roots, rise, fall, back, land, finish, voice, r }); return api;
}
