// node experiments/rock/parts.mjs <genre> <seed> [feel] [more options as JSON]   -> how loud every part of a song of version 2 is in every section, as radio/measure.mjs says it for version 1. Amplifiers count as parts here.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { level, listen } from '../../radio/measure.mjs'; import { compose } from '../../radio/v2/compose.js';
const id = n => `${n.p}/${n.ch}${n.desk && !['cymbals', 'growl'].includes(n.desk) ? '.' + n.desk : ''}`;
if (!isMainThread) { const { options, part } = workerData, song = compose(options); if (part) song.notes = song.notes.filter(n => id(n) === part); if (part && part !== 'voice') delete song.words; if (part === 'voice') song.notes = []; const { raw, ...m } = listen(song, { tone: true }); parentPort.postMessage(m); }
else {
  const [genre, seed, feel, more] = process.argv.slice(2), options = { genre, seed, ...(feel && feel !== '-' && { feel }), ...JSON.parse(more || '{}') }, song = compose(options), I = song.info, spb = 60 / song.bpm, ids = [null, ...[...new Set(song.notes.map(id))].sort(), ...(song.words ? ['voice'] : [])], out = {}; let at = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { while (at < ids.length) { const part = ids[at++]; out[part ?? 'ALL'] = await new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: { options, part } }); w.on('message', ok); w.on('error', no); }); } }));
  console.log(`${I.title}, ${I.genreName} ${I.feel || ''}, ${I.key}, ${song.bpm}, ${song.notes.length} notes, lead ${I.inst.lead}, held ${I.held}\n${' '.repeat(23)}${I.sections.map(s => (s.role + s.bars).padStart(5)).join('')}    bands under 120, 400, 1.5k, 4k, 9k, above`);
  for (const [k, m] of Object.entries(out)) console.log(k.padEnd(23) + I.sections.map(s => { const x = level(m.ear, s.t * spb, (s.t + s.d) * spb, k); return (x === null || x < -78 ? '.' : x.toFixed(0)).padStart(5); }).join('') + '    ' + m.bands.map(x => String(x).padStart(4)).join(''));
  const a = out.ALL; console.log(`peak ${a.peak.toFixed(2)}, loud ${(20 * Math.log10(a.loud)).toFixed(1)}, ${(100 * a.busy / a.secs).toFixed(1)}% of real time`);
}
