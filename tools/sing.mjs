// node tools/sing.mjs [low|high] -> out/voice_<v>.wav plus its timeline as JSON
import fs from 'node:fs'; import { sing } from '../src/singer.js'; import { lyrics, BPM } from '../src/daisy.js'; import { VOICES, LAB } from '../src/index.js'; import { writeWav } from './wav.mjs';
const ALL = { ...VOICES, ...LAB }, v = process.argv[2] || 'low', b = 60 / BPM, notes = lyrics().map(n => ({ ...n, t: n.t * b, d: n.d * b, key: n.key + ALL[v].up + (ALL[v].shift || 0) })), t0 = performance.now(), s = sing(notes, ALL[v]), out = new URL(`../out/voice_${v}`, import.meta.url).pathname;
let pk = 0, bad = 0; for (const x of s.x) { if (!Number.isFinite(x)) bad++; pk = Math.max(pk, Math.abs(x)); }
writeWav(out + '.wav', s.x, s.x); fs.writeFileSync(out + '.json', JSON.stringify({ segs: s.segs.map(g => ({ t0: g.t0, t1: g.t1, v: !!g.vow, F: g.F, text: g.note?.text, key: g.note?.key })) }));
console.log(`${v}: ${(s.x.length / 44100).toFixed(1)}s of singing in ${(performance.now() - t0).toFixed(0)}ms, peak ${pk.toFixed(2)}, bad samples ${bad}, ${notes.length} syllables, last ends at beat ${(notes.at(-1).t + notes.at(-1).d) / b}`);
