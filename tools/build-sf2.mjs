// node tools/build-sf2.mjs  -> dist/procedural-gm.sf2
import fs from 'node:fs'; import { render, BANK, DRUM_KEYS } from '../src/index.js'; import { writeSf2 } from '../src/sf2.js';
const LAYERS = { piano: [45, 80, 115], grand: [40, 75, 110], epiano: [45, 80, 115], guitar: [55, 105], marimba: [55, 105], strings: [90], choir: [90], organ: [100], synbass: [70, 115], square: [70, 115], supersaw: [90], violin: [90], cello: [90], flute: [90], oboe: [90], clarinet: [50, 100], trumpet: [50, 100], horn: [50, 100], harp: [90], pizz: [50, 100], timpani: [50, 100], glock: [60, 110], viola: [90], bass: [90], bassoon: [90], trombone: [50, 100], upright: [50, 100], vibes: [50, 100] }, STEP = { piano: 4, grand: 4, epiano: 4, guitar: 4, marimba: 4, strings: 5, choir: 5, organ: 6, synbass: 4, square: 4, supersaw: 6, violin: 5, cello: 5, flute: 5, oboe: 5, clarinet: 6, trumpet: 6, horn: 6, harp: 5, pizz: 4, timpani: 5, glock: 5, viola: 5, bass: 5, bassoon: 5, trombone: 6, upright: 4, vibes: 4 };
const presets = Object.entries(BANK).map(([name, b]) => {
  if (b.kit) return { name: b.title, program: b.program, bank: 128, zones: DRUM_KEYS.map(k => { const note = render(name, k, 100); return { note, key: k, lo: k, hi: k, vlo: 0, vhi: 127, choke: note.choke }; }) };
  const st = STEP[name], keys = []; for (let k = 24; k <= 102; k += st) keys.push(k); const L = LAYERS[name], zones = [];
  keys.forEach((k, i) => L.forEach((v, j) => { const note = render(name, k, v), max = 4.5 * 44100 | 0;
    if (!note.loop && note.l.length > max) for (const c of ['l', 'r']) { note[c] = note[c].slice(0, max); for (let q = 0; q < 22050; q++) note[c][max - 1 - q] *= q / 22050; }
    zones.push({ note, key: k, lo: i ? k - (st >> 1) : 0, hi: i === keys.length - 1 ? 127 : k - (st >> 1) + st - 1, vlo: j ? (L[j - 1] + v >> 1) + 1 : 0, vhi: j === L.length - 1 ? 127 : v + L[j + 1] >> 1 }); }));
  return { name: b.title, program: b.program, bank: 0, zones };
}).sort((a, b) => a.bank - b.bank || a.program - b.program);
fs.mkdirSync(new URL('../dist/', import.meta.url), { recursive: true }); const f = writeSf2(presets); fs.writeFileSync(new URL('../dist/procedural-gm.sf2', import.meta.url), f); console.log(`procedural-gm.sf2 ${(f.length / 1e6).toFixed(1)} MB, ${presets.length} presets, ${presets.reduce((s, p) => s + p.zones.length, 0)} zones`);
