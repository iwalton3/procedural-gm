// node tools/held.mjs <instrument> <tag> <keys,comma> [vel] [secs] -> out/held_<tag>_<instrument>_<key>.wav : one long note each, the way a phrase plays it, vibrato and all
import { phrase } from '../src/index.js'; import { writeWav } from './wav.mjs';
const [name, tag, keys, vel = 100, secs = 4] = process.argv.slice(2);
for (const k of keys.split(',').map(Number)) { const n = phrase(name, [{ t: 0, d: +secs, key: k, vel: +vel }], k); writeWav(new URL(`../out/held_${tag}_${name}_${k}.wav`, import.meta.url).pathname, n.l, n.r); }
