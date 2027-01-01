globalThis.TURNED = true;   // all turns, as then: turned() in artist.js, onlyTurns() in frozen.mjs
// node radio/v2/older.mjs [folder of a project, default this one]   220 songs of artists from before the first codes, composed as commit c966544 did and as the folder does: notes, beats, effects, mix and loudness must be the same. The old state comes out of git into a temporary folder, so this needs the full history.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const HERE = new URL('../../', import.meta.url).pathname, A = path.resolve(process.argv[2] ?? HERE) + '/', B = fs.mkdtempSync(path.join(os.tmpdir(), 'older-')) + '/';
try {
  execFileSync('tar', ['-x', '-C', B], { input: execFileSync('git', ['-C', HERE, 'archive', 'c966544', 'src', 'radio', 'package.json'], { maxBuffer: 2 ** 28 }) });
  const [a, b] = await Promise.all([A, B].map(R => import(R + 'radio/v2/edition.js'))), { disc } = await import(A + 'radio/v2/catalogue.js'), { artist, homeOf } = await import(A + 'radio/v2/artist.js'), bad = [];
  for (let i = 0; i < 220; i++) { const id = 'older' + i, d = 1 + i % artist(id).albums.length, L = disc(id, d).songs, s = L[i % L.length], o = { genre: s.genre, artist: `${id}-${d}-${s.n}` }, [x, y] = [a, b].map(m => { const q = m.perform(o); return JSON.stringify([q.notes, q.beats, q.fx, q.mix, q.trim]); }); if (x !== y) bad.push(o.genre + ' ' + o.artist); }
  console.log(`${220 - bad.length} of 220 songs by older artists are the same`, bad.slice(0, 5).join('; ')); process.exitCode = bad.length ? 1 : 0;
} finally { fs.rmSync(B, { recursive: true, force: true }); }
