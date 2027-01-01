// node tools/notes.mjs <instrument> <keys,comma> <vels,comma> [secs]  -> out/pno_<instrument>_<key>_<vel>.wav, one file per note, held
import { render } from '../src/index.js'; import { writeWav } from './wav.mjs';
const [name, keys, vels] = process.argv.slice(2), dir = new URL('../out/', import.meta.url).pathname;
for (const k of keys.split(',').map(Number)) for (const v of vels.split(',').map(Number)) { const t = performance.now(), n = render(name, k, v), ms = performance.now() - t; let p = 0; for (const x of n.l) { if (!Number.isFinite(x)) throw Error(`${k} ${v} not finite`); p = Math.max(p, Math.abs(x)); }
  writeWav(`${dir}pno_${name}_${k}_${v}.wav`, n.l, n.r); console.log(name, k, v, ms.toFixed(0) + ' ms', n.l.length / 44100 | 0, 's'); }
