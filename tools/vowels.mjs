// node tools/vowels.mjs <voice> -> out/vow_<voice>_<vowel>.wav : each vowel held on five notes, for comparing with real singers
import { sing } from '../src/singer.js'; import { VOICES, LAB } from '../src/index.js'; import { writeWav } from './wav.mjs';
const ALL = { ...VOICES, ...LAB }, v = process.argv[2]; for (const ph of 'aeiou') { const x = sing([60, 64, 67, 71, 74].map((key, i) => ({ ph, key, t: .4 + i * 2.6, d: 2.2 })), ALL[v]).x; writeWav(new URL(`../out/vow_${v}_${ph}.wav`, import.meta.url).pathname, x, x); }
