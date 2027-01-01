// "数式のうた" (Sūshiki no uta, Song of a formula). An original tune for the pop voice: A minor, 152 bpm.
import { rng } from './dsp.js';
export const BPM = 152, BEATS = 130;
// One line of the song: translation, then syllable | phonemes | key | eighth notes | rest after. Keys are an octave down, as in daisy.js.
const L = (en, s) => ({ en, notes: s.trim().split(/(?<=\d)\s+/).map(w => { const [text, ph, key, d, rest] = w.split('|'); if (!(+key > 0 && +d > 0)) throw Error('bad syllable: ' + w); return { text, ph, key: +key, d: +d, rest: +(rest || 0) }; }) });
const VERSE = [
  L('Born from a formula', 'すう|S u|57|2 し|SH i|57|1 き|K i|59|1 か|K a|60|1 ら|DX a|57|2|1 う|u|60|1 ま|M a|60|1 れ|DX e|57|2 た|T a|53|3|1'),
  L('I am a voice without a name', 'な|N a|55|1 ま|M a|55|1 え|e|57|1 の|N o|55|1 な|N a|52|1 い|i|55|2|1 こ|K o|55|1 え|e|57|1 で|D e|59|2 す|S u|55|3|1'),
  L('The melody you gave me', 'き|K i|57|1 み|M i|57|1 が|G a|59|1 く|K u|60|1 れ|DX e|62|1 た|T a|60|2|1 め|M e|60|1 ろ|DX o|62|1 でぃー|D i|60|5|1'),
  L('I will sing it for the first time', 'は|HH a|55|1 じ|JH i|57|1 め|M e|59|1 て|T e|60|3|2 う|u|62|1 た|T a|62|1 う|u|64|2 よ|Y o|62|3|1')];
const CHORUS = [
  L('Shine, shine, turn into waves', 'ひ|HH i|60|1 か|K a|64|1 れ|DX e|65|2 ひ|HH i|64|1 か|K a|62|1 れ|DX e|60|2 な|N a|59|1 み|M i|60|1 に|N i|62|2 なっ|N a Q|59|2 て|T e|55|2'),
  L('and reach the place where you are', 'き|K i|59|1 み|M i|59|1 の|N o|59|1 も|M o|60|1 と|T o|59|1 へ|e|55|3 と|T o|57|1 ど|D o|59|1 け|K e|60|4|2'),
  L('From the gap between zero and one', 'ぜ|Z e|60|1 ろ|DX o|64|1 と|T o|65|2 い|i|64|1 ち|CH i|62|1 の|N o|60|2 す|S u|59|1 き|K i|60|1 ま|M a|62|2 か|K a|64|1 ら|DX a|62|3'),
  L('songs come overflowing', 'う|u|60|1 た|T a|62|1 が|G a|64|2 あ|a|64|1 ふ|F u|62|1 れ|DX e|60|2 だ|D a|62|2 す|S u|60|5|1')];
const place = (lines, bar, from) => lines.flatMap((l, i) => { let t = bar * 4 + i * 8; return l.notes.map((n, j) => { const o = { text: n.text, ph: n.ph, key: n.key, t, d: n.d / 2, line: from + i, en: l.en, vel: .8 + (j % 4 ? 0 : .06) }; t += (n.d + n.rest) / 2; return o; }); });
export function lyrics() { const w = [...place(VERSE, 4, 0), ...place(CHORUS, 12, 4), ...place(CHORUS, 20, 8)]; w.at(-1).d = 6; return w; }
/** A second singer joins the last chorus, moving with the tune on the nearest chord note below. */
export function harmony() { return lyrics().filter(n => n.line >= 8).map(n => { const c = CH[BARS[Math.floor(n.t / 4)]].map(k => k % 12); let k = n.key - 3; for (let i = 0; i < 12 && !c.includes(k % 12); i++) k--; return { ...n, key: k, vel: n.vel * .9 }; }); }

const CH = { Am: [57, 60, 64], F: [57, 60, 65], C: [55, 60, 64], G: [55, 59, 62], Em: [55, 59, 64], E7: [56, 62, 64] }, ROOT = { Am: 33, F: 29, C: 36, G: 31, Em: 28, E7: 28 };
const BARS = 'F G Em Am Am F C G Am F C G F G Em Am F G C C F G Em Am F G C C F G Em Am'.split(' '); BARS[19] = 'E7';
const HOOK = [[0, 72], [.5, 76], [1, 77], [2, 76], [2.5, 74], [3, 72], [4, 71], [4.5, 72], [5, 74], [6, 71], [7, 67], [8, 71], [8.5, 71], [9, 71], [9.5, 72], [10, 71], [10.5, 67], [12, 69], [12.5, 71], [13, 72]];
export function song() {
  const N = [], r = rng(21), add = (ch, t, d, key, vel) => N.push({ ch, t: Math.max(0, t + (r() - .5) * .008), d, key, vel: Math.round(Math.min(124, vel + (r() - .5) * 7)) }), D = (t, k, v) => add('drums', t, .1, k, v);
  BARS.forEach((name, bar) => {
    const b = bar * 4, c = CH[name], root = ROOT[name], part = bar < 4 ? 'intro' : bar < 12 ? 'verse' : bar < 20 ? 'chorus' : bar < 28 ? 'last' : 'outro', full = part === 'chorus' || part === 'last' || part === 'outro', fill = [3, 11, 19, 27].includes(bar);
    if (part === 'verse') for (const [t, d, v] of [[0, .7, 104], [1.5, .4, 88], [2, .4, 80], [3, .7, 96]]) add('synbass', b + t, d, root + (t === 2 ? 12 : 0), v); else for (let s = 0; s < 8; s++) add('synbass', b + s * .5, .4, root + (s % 2 ? 12 : 0), s % 2 ? 84 : 104);
    if (full) { for (const [t, d] of [[0, .65], [.75, .65], [1.5, .9], [2.5, .4], [3, .9]]) for (const k of [...c, c[0] + 12]) add('supersaw', b + t, d, k, 80); }
    else for (const k of c) add('supersaw', b, 3.9, k, part === 'intro' ? 58 : 44);
    const arp = [c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12, c[0] + 24, c[2] + 12, c[1] + 12, c[2] + 12]; if (part !== 'intro' && part !== 'outro') for (let s = 0; s < 16; s++) if (part !== 'verse' || s % 4 !== 1) add('square', b + s * .25, .2, arp[s % 8], (part === 'verse' ? 44 : 50) + (s % 4 ? 0 : 12));
    if (part === 'verse' && bar >= 8) c.forEach(k => add('epiano', b + .5, 1.2, k + 12, 58)); if (part === 'last') c.forEach(k => add('strings', b, 4, k + 12, 62));
    if (part === 'intro' && bar < 2) { D(b, 36, 96); D(b + 2, 36, 90); for (let s = 0; s < 8; s++) D(b + s * .5, 42, s % 2 ? 66 : 48); return; }
    for (let k = 0; k < 4; k++) if (!(fill && k === 3)) D(b + k, 36, 112); for (const k of [1, 3]) if (!(fill && k === 3)) { D(b + k, 38, 104); if (full) D(b + k, 39, 84); }
    if (full) for (let k = 0; k < 4; k++) { D(b + k + .5, 46, 74); D(b + k + .25, 42, 44); D(b + k + .75, 42, 48); } else for (let s = 0; s < 8; s++) D(b + s * .5, 42, s % 2 ? 72 : 52);
    if (fill) [3, 3.25, 3.5, 3.75].forEach((t, i) => D(b + t, [38, 38, 47, 43][i], 92 + i * 6)); if ([4, 12, 20, 28].includes(bar)) D(b, bar === 20 ? 57 : 49, 104);
  });
  for (const o of [0, 112]) HOOK.forEach(([t, k], i) => add('square', o + t, ((HOOK[i + 1] || [15])[0] - t) * .85, k + 12, 88));
  const e = 128; for (const k of [45, 57, 60, 64, 69]) add('supersaw', e, 1.5, k, 88); add('synbass', e, 1.6, 33, 112); add('piano', e, 2, 45, 96); add('piano', e, 2, 69, 90); D(e, 49, 114); D(e, 36, 118);
  return N.sort((a, b) => a.t - b.t);
}
