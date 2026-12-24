// A pianist for this album: reads two hands of written music, voices them, holds the pedal and bends the time.
import { sheet, key } from '../../src/score.js';
import { clamp } from '../../src/dsp.js';
const TOKEN = /^(?:([A-G][#b]?\d(?:\+[A-G][#b]?\d)*)\*)?(r|[A-G][#b]?\d(?:\+[A-G][#b]?\d)*)(?::([\d./]+))?(?:=([\d.]+))?([>'~_,^]*)$/;
const num = s => { const [a, b] = s.split('/'); return b ? a / b : +a; };
/** Straight lines between points [beat, value]. */
export const line = pts => t => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) { const [a, x] = pts[i - 1], [c, y] = pts[i]; return x + (y - x) * (t - a) / (c - a); } return pts.at(-1)[1]; };
/** What was last written, before time was bent: for proofreading only. */
export const last = {};
/** bars: beats per bar, or a list of bar lengths (the last one repeats). */
export function pianist(seed, bars = 4) {
  const S = sheet(seed), wob = a => (S.r() - .5) * a, N = [], edges = [0], P = {}; let loud = () => 60, lifts = [];
  for (let i = 0; edges.at(-1) < 1200; i++) edges.push(+(edges.at(-1) + (bars[Math.min(i, bars.length - 1)] ?? bars)).toFixed(6));
  P.bar = n => edges[n - 1];                                            // first beat of bar n, counted from 1
  P.dyn = pts => { loud = line(pts); }; P.wob = wob; P.level = t => loud(t);
  P.pedal = list => { lifts = [...new Set(list)].sort((a, b) => a - b); };   // where the foot changes. Notes marked _ ring until then
  const lift = t => lifts.find(x => x > t + .08) ?? t + 4;
  /** One note, already decided. */
  P.note = (t, d, k, vel, hand = 'x') => { const n = { ch: 'grand', t, d, key: k, vel }; N.push([n, hand]); return n; };
  /** Text: note:beats, notes joined by + for a chord, r a rest, | a bar line (checked), / a new phrase. A length stays until the next one is given.
   *  =x rings x beats. Marks: > accent  ^ strong accent  , softer  ' short  ~ rolled  _ held by the pedal. D#4*E4 is a crushed grace note.
   *  v: strength against dyn. arch: how much a phrase swells. lean: how much high notes grow. inner: how far under its top note a chord sits. late: beats. swing: beats by which off-beat eighths drag. */
  P.hand = (hand, t0, text, { v = 0, arch = 6, lean = .35, inner = 9, late = 0, legato = 1.03, ped = false, loose = .014, up = 0, spread = .05, stac = .4, swing = 0 } = {}) => {
    const phrases = [[]]; let t = t0, d = 1;
    for (const w of text.trim().split(/\s+/)) {
      if (w === '/') { if (phrases.at(-1).length) phrases.push([]); continue; }
      if (w === '|') { if (!edges.some(e => Math.abs(e - t) < .002)) throw Error(`${hand}: bar line at beat ${t.toFixed(3)} in "${text.slice(0, 40)}"`); continue; }
      const m = TOKEN.exec(w); if (!m) throw Error(`${hand}: cannot read "${w}"`); if (m[3]) d = num(m[3]); if (!(d > 0)) throw Error('length of ' + w);
      if (m[2] !== 'r') phrases.at(-1).push({ t, d, ks: m[2].split('+').map(key).sort((a, b) => a - b), grace: m[1]?.split('+').map(key), ring: m[4] && +m[4], mark: m[5] }); t += d;
    }
    for (const p of phrases) if (p.length) {
      const a = p[0].t, len = p.at(-1).t + p.at(-1).d - a, mean = p.reduce((s, n) => s + n.ks.at(-1), 0) / p.length;
      for (const n of p) {
        const has = c => n.mark.includes(c), top = n.ks.at(-1), x = (n.t + n.d / 2 - a) / len, base = loud(n.t) + v + (p.length > 2 ? arch * (Math.sin(Math.PI * x) - .55) : 0) + clamp((top - mean) * lean, -7, 7) + (has('>') ? 12 : 0) + (has('^') ? 22 : 0) - (has(',') ? 11 : 0);
        const hold = n.ring ?? (has("'") ? Math.min(n.d * stac, .5) : ped || has('_') ? lift(n.t) - n.t + .06 : n.d * (legato.call ? legato(n.d) : legato)), when = n.t + late + (Math.abs(n.t % 1 - .5) < .01 ? swing : 0) + wob(loose), step = has('~') ? spread : 0, first = when - step * (n.ks.length - 1) * .7;
        n.ks.forEach((k, i) => { const at = first + i * step + (n.ks.length > 1 && !step ? wob(.008) : 0); P.note(at, hold + when - at, k + up, base - (k === top ? 0 : inner) + wob(5), hand); });
        n.grace?.forEach((k, i) => P.note(when - .11 + i * .02, .13, k + up, base - 8 + wob(4), hand));
      }
    }
    return t;
  };
  /** tempo: points [beat, factor]. breath: [beat, extra beats taken just before it]. lean: [beat, extra beats taken over the beat after it]. start: silence before the first note. */
  P.done = (beats, { tempo = [[0, 1]], breath = [], lean = [], start = .15 } = {}) => {
    const rate = line(tempo), Q = 48, map = [0], extra = new Float64Array((beats + 40) * Q | 0);
    for (const [b, x, w = .7] of breath) { const n = Math.round(w * Q), e = Math.round(b * Q); for (let i = 1; i <= n; i++) if (e - i >= 0) extra[e - i] += x / n; }
    for (const [b, x, w = 1] of lean) { const n = Math.round(w * Q), e = Math.round(b * Q); for (let i = 0; i < n; i++) extra[e + i] += x / n; }
    for (let i = 0; i < extra.length; i++) map.push(map[i] + 1 / Q / rate((i + .5) / Q) + extra[i]);
    const warp = b => { const x = Math.max(0, b) * Q, i = Math.min(map.length - 2, x | 0); return map[i] + (map[i + 1] - map[i]) * (x - i); };
    last.notes = N.map(([n, hand]) => ({ ...n, hand })); last.edges = edges.filter(e => e <= beats + 1); last.warp = warp; last.beats = beats; last.hands = new WeakMap();
    const t0 = Math.min(...N.map(([n]) => n.t)), off = warp(t0) - start, all = N.map(([n, hand]) => { const t = warp(n.t), o = { ch: 'grand', t: Math.max(0, t - off), d: warp(n.t + n.d) - t, key: n.key, vel: Math.round(clamp(n.vel, 18, 124)) }; last.hands.set(o, hand); return o; }).sort((a, b) => a.t - b.t || a.key - b.key), next = {};
    for (let i = all.length - 1; i >= 0; i--) { const n = all[i], m = next[n.key]; if (m && m.t - n.t < .06) { m.vel = Math.max(m.vel, n.vel); m.d = Math.max(m.d, n.d); m.t = n.t; n.d = 0; continue; } if (m) n.d = Math.min(n.d, m.t - n.t); next[n.key] = n; }   // a string struck again stops its old note, and two hands on one key are one note
    return { notes: all.filter(n => n.d > 0).sort((a, b) => a.t - b.t || a.key - b.key), beats: Math.ceil(warp(beats) - off) };
  };
  return P;
}
/** The usual end of a song file. */
export const piece = write => { const once = write(); return { song: () => write().notes, BEATS: once.beats }; };
