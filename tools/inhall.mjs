// node tools/inhall.mjs <instrument> <tag> <keys,comma> <wet> [vel] -> out/held_<tag>_<instrument>_<key>.wav : one held note as a song of the library plays it, hall included
import { Stream } from '../src/stream.js'; import { writeWav } from './wav.mjs';
const [name, tag, keys, wet, vel = 100] = process.argv.slice(2);
for (const key of keys.split(',').map(Number)) { const s = new Stream({ id: tag + key, bpm: 60, beats: 4.6, wet: +wet, notes: [{ ch: name, t: 0, d: 4, key, vel: +vel, line: [[0, 4, key, +vel]], seed: key, seat: 0 }] }), n = s.length, L = new Float32Array(n), R = new Float32Array(n); let at = 0, c; while ((c = s.read(16384))) { L.set(c[0], at); R.set(c[1], at); at += c[0].length; } writeWav(new URL(`../out/held_${tag}_${name}_${key}.wav`, import.meta.url).pathname, L, R); }
