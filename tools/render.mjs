// node tools/render.mjs <instrument...>  -> out/<name>.wav, laid out exactly like refs/sf2/*.wav
import { render, DRUM_KEYS, SR } from '../src/index.js'; import { writeWav } from './wav.mjs';
const SLOT = 5, ON = 3, dir = new URL('../out/', import.meta.url).pathname;
for (const name of process.argv.slice(2)) {
  const notes = name === 'drums' ? [35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,59].map(k => [k, 100]) : [50, 100].flatMap(v => [36, 48, 60, 72, 84].map(k => [k, v]));
  const L = new Float32Array(notes.length * SLOT * SR), R = L.slice(); let worst = 0, pk = 0, seam = 0; const t0 = performance.now();
  notes.forEach(([k, v], i) => {
    const t = performance.now(), n = render(name, k, v); worst = Math.max(worst, performance.now() - t); const g = (v / 127) ** 2, at = i * SLOT * SR;
    if (n.loop) { const [a, b] = n.loop; seam = Math.max(seam, Math.abs(n.l[b - 1] - n.l[a - 1])); }
    for (let j = 0; j < SLOT * SR - 1; j++) { let p = j; if (n.loop && p >= n.loop[1]) p = n.loop[0] + (p - n.loop[0]) % (n.loop[1] - n.loop[0]); if (p >= n.l.length) break;
      const e = (n.oneShot || j < ON * SR) ? 1 : 10 ** (-3 * (j - ON * SR) / SR / n.release); L[at + j] = n.l[p] * g * e; R[at + j] = n.r[p] * g * e; pk = Math.max(pk, Math.abs(n.l[p])); if (!Number.isFinite(n.l[p])) throw Error(`${name} ${k} not finite`); }
  });
  writeWav(dir + name + '.wav', L, R); console.log(name.padEnd(9), `total ${(performance.now() - t0).toFixed(0)}ms, slowest note ${worst.toFixed(0)}ms, peak ${pk.toFixed(2)}, loop seam ${seam.toExponential(1)}`);
}
