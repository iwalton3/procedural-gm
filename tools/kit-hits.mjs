// node tools/kit-hits.mjs -> out/kit/<key>_<vel>.wav, single hits of the acoustic kit for tools/kitcheck.py
import fs from 'node:fs'; import { render } from '../src/index.js'; import { writeWav } from './wav.mjs'; const d = new URL('../out/kit/', import.meta.url).pathname; fs.mkdirSync(d, { recursive: true });
for (const k of [36, 38, 41, 45, 50, 42, 46, 51, 53, 49]) for (const v of [30, 60, 90, 127]) { const n = render('acoustic', k, v), g = (v / 127) ** 2; writeWav(`${d}${k}_${v}.wav`, n.l.map(x => x * g), n.r.map(x => x * g)); }
