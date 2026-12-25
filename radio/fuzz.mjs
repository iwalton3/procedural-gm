// node radio/fuzz.mjs [seconds] [threads]   composes songs of random numbers, as they come and at another tempo, and reports any that takes longer than 2 seconds or throws: on the page that would be a freeze.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { randomInt } from 'node:crypto';
const [secs = 45, threads = 8] = process.argv.slice(2).map(Number);
if (isMainThread) {
  let done = 0, slow = 0, worst = 0, bad = 0; const end = Date.now() + secs * 1000;
  await Promise.all(Array.from({ length: threads }, () => new Promise(ok => { const start = () => { let now = null, since = Date.now(); const w = new Worker(new URL(import.meta.url), { workerData: end }), dog = setInterval(() => { if (now && Date.now() - since > 2000) { slow++; console.log('ENDLESS', JSON.stringify(now)); clearInterval(dog); w.removeAllListeners(); w.terminate(); Date.now() < end ? start() : ok(); } }, 300); w.on('message', m => { if (m.go) { now = m.go; since = Date.now(); } else if (m.threw) { bad++; console.log('THROWS', JSON.stringify(m.go2), m.threw); } else { now = null; done += m.n; worst = Math.max(worst, m.worst); } }); w.on('exit', () => { clearInterval(dog); ok(); }); }; start(); })));
  console.log(`${done} songs, slowest ${worst.toFixed(0)} ms, ${slow} endless, ${bad} errors`); process.exit(slow || bad ? 1 : 0);
} else {
  const { compose, GENRES } = await import('./compose.js'), G = Object.keys(GENRES), pick = l => l[randomInt(l.length)]; let n = 0, worst = 0;
  while (Date.now() < workerData) { const o = { genre: pick(G), seed: Array.from({ length: 6 }, () => pick('abcdefghjkmnpqrstuvwxyz23456789')).join('') }; for (const x of [o, { ...o, tempo: 150 }, { ...o, tempo: randomInt(50, 201), length: pick(['short', 'normal', 'long']) }]) { parentPort.postMessage({ go: x }); const t = performance.now(); try { compose(x); } catch (e) { parentPort.postMessage({ go2: x, threw: String(e.stack).slice(0, 300) }); } worst = performance.now() - t; parentPort.postMessage({ n: 1, worst }); } }
}
