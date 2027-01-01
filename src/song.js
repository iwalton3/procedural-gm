// A short original demo in F, 100 bpm. Notes are { ch, t, d, key, vel } with t and d in beats.
import { rng } from './dsp.js';
import { drummer } from './kit.js';
export const BPM = 100, BEATS = 72;
const CH = [[41, 57, 60, 64, 69], [40, 55, 60, 64, 67], [38, 57, 60, 62, 65], [46, 58, 62, 65, 69], [45, 60, 65, 69, 72], [46, 58, 62, 65, 70], [43, 58, 62, 65, 67], [36, 58, 60, 65, 67]];
const TUNE = [[[0, 1.5, 77], [1.5, .5, 79], [2, 1, 81], [3, 1, 84]], [[0, 1.5, 79], [1.5, .5, 76], [2, 2, 72]], [[0, 1, 74], [1, 1, 77], [2, 1.5, 81], [3.5, .5, 79]], [[0, 1.5, 77], [1.5, .5, 74], [2, 2, 70]],
  [[0, 1, 72], [1, .5, 77], [1.5, .5, 81], [2, 1, 84], [3, 1, 81]], [[0, 1.5, 82], [1.5, .5, 81], [2, 1, 77], [3, 1, 74]], [[0, 1, 79], [1, 1, 82], [2, 1, 81], [3, 1, 77]], [[0, 2, 79], [2, 1, 77], [3, 1, 76]]];
export function song() {
  const N = [], r = rng(5), add = (ch, t, d, key, vel) => N.push({ ch, t: Math.max(0, t + (r() - .5) * .018), d, key, vel: Math.round(Math.min(125, vel + (r() - .5) * 9)) });
  const feel = drummer(12, BPM), D = (t, key, vel) => N.push({ ch: 'acoustic', t: feel(t, key), d: .1, key, vel: Math.round(Math.min(125, vel + (r() - .5) * 8)) });
  for (let bar = 0; bar < 16; bar++) {
    const b = bar * 4, [root, ...c] = CH[bar % 8], part = bar >> 2;
    if (part < 3) for (const [t, d, v] of [[0, 1.4, 88], [1.5, .4, 60], [2.5, 1.3, 78]]) c.forEach((k, i) => add('epiano', b + t + i * .012, d, k, v - part * 8));
    if (part === 0) add('epiano', b, 3.6, root, 92); else { add('piano', b, 2.3, root, 88); add('piano', b + 2.5, 1.3, root + (bar % 2 ? 12 : 0), 76); }
    if (part === 1 || part === 3) [0, 2, 1, 3, 2, 1, 3, 2].forEach((i, s) => { add('marimba', b + s * .5, .4, c[i] + 12, s % 3 ? 76 : 104); if (s === 3 || s === 6) add('marimba', b + s * .5 + .25, .2, c[i] + 12, 62); });
    if (part === 1 || part === 2) [root, ...c, c[2], c[1], c[0]].forEach((k, s) => add('guitar', b + s * .5, 1.6, k, s ? 74 : 92));
    if (part >= 2) { c.forEach((k, i) => add('strings', b, 4, k + (i === 0 ? 0 : 12) * (part - 2 && i === 3 ? 1 : 0), 74 + part * 5)); add('strings', b, 4, root, 72); TUNE[bar - 8].forEach(([t, d, k]) => { add('piano', b + t, d, k, 104); if (part === 3) add('piano', b + t, d, k - 12, 84); }); }
    if (bar >= 6 && part === 1) c.slice(1).forEach(k => add('choir', b, 4, k, 70)); if (part === 3) c.slice(1).forEach(k => add('choir', b, 4, k + (k < 65 ? 12 : 0), 88));
    if (part === 3) for (const t of [.5, 1.5, 2.5, 3.5]) c.slice(1).forEach(k => add('organ', b + t, .3, k, 84));
    const fill = bar === 7 || bar === 15;
    if (part === 0) { if (bar > 1) for (let s = 0; s < 8; s++) D(b + s * .5, s === 7 && bar === 3 ? 46 : 42, s % 2 ? 50 : 76); D(b + 3, 37, 80); if (bar === 3) { D(b + 3.5, 38, 70); D(b + 3.75, 38, 95); } }
    else {
      for (const t of bar % 2 ? [0, 1.75, 2.5] : [0, 2.5]) D(b + t, 36, t ? 92 : 112); D(b + 1, 38, 106); if (!fill) D(b + 3, 38, 110); if (!fill) for (const [t, v] of bar % 2 ? [[1.75, 26], [2.25, 34], [3.5, 24]] : [[.75, 22], [2.25, 34], [2.75, 25]]) D(b + t, 38, v);                       // ghost notes, felt more than heard
     
      for (let s = 0; s < (fill ? 4 : 8); s++) D(b + s * .5, part === 3 ? (s % 4 === 2 ? 53 : 51) : s === 7 && bar % 4 === 1 ? 46 : 42, s % 2 ? 56 : 84); if (part === 2) for (const t of [1, 3]) D(b + t, 39, 70); if (part === 3 && !fill) for (let s = 0; s < 4; s++) D(b + s + .5, 54, 60);
      if (fill) [[2, 48], [2.25, 48], [2.5, 47], [2.75, 45], [3, 45], [3.25, 43], [3.5, 41], [3.75, 38]].forEach(([t, k], i) => D(b + t, k, 86 + i * 4));
    }
    if (bar % 4 === 0 && bar) D(b, bar === 8 ? 57 : 49, 104);
  }
  const e = 64; for (const k of [29, 41, 65, 69, 72, 77]) add('piano', e, 6, k, 100); for (const k of [41, 57, 60, 65, 69]) add('strings', e, 5, k, 80); for (const k of [65, 69, 72]) add('choir', e, 5, k, 80); for (const k of [57, 60, 64, 67]) add('epiano', e, 6, k, 72);
  [53, 57, 60, 65, 69, 76].forEach((k, i) => add('guitar', e + .5 + i * .25, 5, k, 80)); [77, 81, 84, 89].forEach((k, i) => add('marimba', e + 2 + i * .25, 1, k, 84)); D(e, 49, 112); D(e, 36, 115);
  return N.sort((a, b) => a.t - b.t);
}
