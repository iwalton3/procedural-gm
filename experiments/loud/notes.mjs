// node experiments/loud/notes.mjs [songs a genre] [genre,genre]   from the written notes alone: how much of the difference between the notes of a part is accents (inside a bar), how much is the way from bar to bar and how much is form. dB, as (strength / 127) squared and swells play them
import { perform, EVERYWHERE } from '../../radio/v2/edition.js'; import { after } from '../../radio/v2/catalogue.js';
const [n = 12, genres = EVERYWHERE.join(',')] = process.argv.slice(2), q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.round((s.length - 1) * p)]; }, mean = a => a.reduce((x, y) => x + y, 0) / a.length, sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
const PARTS = ['tune', 'answer', 'chords', 'pads', 'arp', 'bass', 'drums', 'perc'];
/** Every note of a part as { t, x: dB, k: which drum }. A soloist's phrase is its notes. */
export const levels = (song, p) => song.notes.filter(n => n.p === p && n.vel > 1).flatMap(n => (n.line ?? [[0, n.d, n.key, n.vel]]).map(([t, d, k, v]) => { const s = n.swell ? (n.swell[0] + (n.swell[1] - n.swell[0]) * Math.min(1, (t + d / 2) / Math.max(.01, n.d))) : 0; return { t: n.t + t, x: 40 * Math.log10(v / 127) + s, k: ['drums', 'perc'].includes(p) ? n.ch + n.key : n.ch }; }));
/** Standard deviations inside a bar, between the bars of a section, and between sections; and the range from the softest to the loudest tenth. Drums: each drum by itself, weighted by how often it is struck. */
export function split(song, p) {
  const all = levels(song, p); if (all.length < 16) return null; const by = {}; for (const n of all) (by[n.k] ??= []).push(n); let w = 0; const out = { accent: 0, bars: 0, form: 0, range: 0 }; const S = song.info.sections, bar = song.info.bar;
  for (const N of Object.values(by)) { if (N.length < 8) continue; const secs = new Map(), bars = new Map(); for (const n of N) { const s = S.findLastIndex(s => s.t <= n.t + .06), b = Math.floor((n.t + .06 - (S[s]?.t ?? 0)) / bar), id = s + '/' + b; (secs.get(s) ?? secs.set(s, []).get(s)).push(n.x); (bars.get(id) ?? bars.set(id, []).get(id)).push(n); }
    const of = [...secs.values()].map(mean), inB = [], between = []; for (const [id, L] of bars) { const m = mean(L.map(n => n.x)), s = mean(secs.get(+id.split('/')[0])); for (const n of L) { inB.push((n.x - m) ** 2); between.push((m - s) ** 2); } }
    const k = N.length, whole = mean(N.map(n => n.x)); w += k; out.accent += k * mean(inB); out.bars += k * mean(between); out.form += [...secs.values()].reduce((a, L) => a + L.length * (mean(L) - whole) ** 2, 0); out.range += k * (q(N.map(n => n.x), .9) - q(N.map(n => n.x), .1)); }
  return w ? { accent: Math.sqrt(out.accent / w), bars: Math.sqrt(out.bars / w), form: Math.sqrt(out.form / w), range: out.range / w } : null;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  console.log('median of the songs: accents inside a bar / from bar to bar / from section to section, standard deviations in dB\n' + 'genre'.padEnd(11) + PARTS.map(p => p.padStart(15)).join(''));
  const total = {}; for (const g of genres.split(',')) { const got = {}, seen = new Set(); let at = 0; while (seen.size < +n) { const s = after('_loud', at, [g]); at = s.place; if (seen.has(s.id)) continue; seen.add(s.id); const song = perform({ artist: `${s.id}-${s.disc}-${s.n}` }); for (const p of PARTS) { const x = split(song, p); if (x) { (got[p] ??= []).push(x); (total[p] ??= []).push(x); } } }
    console.log(g.padEnd(11) + PARTS.map(p => (got[p]?.length > 2 ? ['accent', 'bars', 'form'].map(k => q(got[p].map(x => x[k]), .5).toFixed(1)).join(' ') : '.').padStart(15)).join('')); }
  console.log('all'.padEnd(11) + PARTS.map(p => ['accent', 'bars', 'form'].map(k => q(total[p].map(x => x[k]), .5).toFixed(1)).join(' ').padStart(15)).join(''));
}
