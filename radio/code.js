// A song as one line of text that can be typed, sent, and put behind the # of a link: letters, digits and hyphens only. 'trance-k3x9f2-bpm138-dorian-nodrums'
import { GENRES, LENGTHS, MODES, PARTS, SINGERS, VOICES } from './compose.js';
import { ORDER } from './station.js';
const SING = Object.keys(SINGERS), KEYS = ['c', 'cs', 'd', 'ds', 'e', 'f', 'fs', 'g', 'gs', 'a', 'as', 'b'], NUM = { energy: 'en', rich: 'rich', density: 'busy', swing: 'sw' }, WHO = { lead: 'lead', chords: 'on', bass: 'bass' };
const words = o => [o.tempo && 'bpm' + Math.round(o.tempo), o.key !== undefined && 'key' + KEYS[o.key], o.mode, ...Object.entries(NUM).map(([k, w]) => o[k] !== undefined && w + Math.round(o[k] * 100)), o.length && o.length !== 'normal' && o.length, ...Object.entries(WHO).map(([k, w]) => o[k] && w + o[k]), o.voice && 'sung' + o.voice, ...(o.mute || []).map(p => 'no' + p)].filter(Boolean);
export const encode = o => [o.genre, o.seed, ...words(o)].join('-');
/** A station with its filter (a number wins over it: that song plays, and the filter goes on from there), what is changed in all of its songs, and where one is in it: 'station-fern-easy-lofi-sungclear-n12'. */
export const encodeStation = ({ seed, mix, keep, n }) => ['station', seed, ...(ORDER.every(g => mix.includes(g)) ? [] : ORDER.filter(g => mix.includes(g))), ...words(keep || {}), ...(n ? ['n' + n] : [])].join('-');
/** The options in a line of text, or null when there is no seed in it. Words that mean nothing are left out. genre is missing when the text names none. For a station: { station: { seed, mix, keep, n } }. */
export function decode(text) {
  const w = String(text).trim().replace(/^.*#/, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean), o = { mute: [] }, s = w[0] === 'station' && w.length > 1 && { mix: [] }; if (s) w.shift(); else if (w[0] in GENRES) o.genre = w.shift(); if (!w.length) return null; (s || o).seed = w.shift().slice(0, 24);
  for (const x of w) { let m; if (s && ORDER.includes(x)) s.mix.push(x); else if (s && (m = /^n(\d{1,6})([a-z]?)$/.exec(x))) s.n = m[2] ? m[1] + m[2] : Math.max(1, +m[1]); else if ((m = /^bpm(\d+)$/.exec(x))) o.tempo = Math.min(200, Math.max(50, +m[1])); else if ((m = /^key(..?)$/.exec(x)) && KEYS.includes(m[1])) o.key = KEYS.indexOf(m[1]); else if (x in MODES) o.mode = x; else if (LENGTHS.includes(x)) o.length = x; else if (x.startsWith('sung') && SING.includes(x.slice(4))) o.voice = x.slice(4); else if ((m = /^no([a-z]+)$/.exec(x)) && m[1] in PARTS) o.mute.push(m[1]);
    else { for (const [k, p] of Object.entries(NUM)) if ((m = new RegExp(`^${p}(\\d+)$`).exec(x))) o[k] = Math.min(1, m[1] / 100); for (const [k, p] of Object.entries(WHO)) if (x.startsWith(p) && (x.slice(p.length) in VOICES || ['synbass', 'upright', 'ebass', 'sub808'].includes(x.slice(p.length)))) o[k] = x.slice(p.length); } }
  if (!o.mute.length) delete o.mute; if (!s) return o; s.mix = ORDER.filter(g => !s.mix.length || s.mix.includes(g)); s.keep = Object.keys(o).length ? o : null; return { station: s };
}
/** Where a beat of one song lies in another version of it: the same bar of the same section, if it still has that section. */
export function place(from, to, beat) {
  const A = from.sections, B = to.sections, i = Math.max(0, A.findLastIndex(s => s.t <= beat + 1e-6)), s = A[i], u = (beat - s.t) / s.d; let t = A.length === B.length && B[i].role === s.role ? B[i] : B.find(x => x.role === s.role && x.n === s.n) ?? B.findLast(x => x.role === s.role); if (!t) t = B[Math.min(B.length - 1, Math.round(i / A.length * B.length))];
  const bars = u * s.bars, v = u > 1 ? u : s.bars === t.bars ? u : (bars % t.bars) / t.bars; return t.t + v * t.d;
}
