// node experiments/breakcore/v1-louder.mjs <folder> <seed,seed> [m|md]   breakcore of version 1 with another mix, for tools/ear. m: everything distorted by 9 dB instead of 3, and brighter. d: more of the drums distorted, and their tails left on. Nothing: as it is. Writes wavs.
import { compose } from '../../radio/compose.js'; import { listen } from '../../radio/measure.mjs'; import { Stream } from '../../src/stream.js'; import { Limiter } from '../../radio/finish.js'; import { writeWav } from '../../tools/wav.mjs';
const [out, seeds, how = ''] = process.argv.slice(2);
for (const seed of seeds.split(',')) { const s = compose({ genre: 'breakcore', seed });
  if (how.includes('m')) { s.fx.fuzz = { by: 9 }; s.fx.tone = [['peak', 7500, .45, 2.5], ['peak', 300, .7, -1.5]]; s.trim = +(s.trim * 1.05).toFixed(2); }
  if (how.includes('d')) { for (const k of ['chops', 'plate', 'open', 'thrown']) s.fx.drive[k] = { ...s.fx.drive[k], mix: .6 }; s.how = { ...s.how, chops: { ...s.how.chops, tight: .5, room: .5 } }; }
  const m = listen(s), st = new Stream(s), lim = new Limiter(), P = []; for (let o; (o = st.read(16384));) P.push(lim.run(...o).map(x => x.slice())); const n = P.reduce((a, p) => a + p[0].length, 0), L = new Float32Array(n), R = new Float32Array(n); let q = 0; for (const [l, r] of P) { L.set(l, q); R.set(r, q); q += l.length; }
  writeWav(`${out}/${seed}.wav`, L, R); console.log(seed, how || 'as it is', `loud passages ${(20 * Math.log10(m.loud)).toFixed(1)} dB, peak ${m.peak.toFixed(2)}`); }
