// node experiments/tunes/alike.mjs <a folder for 130 MB> [q songs, 1500] [stations, 84]   what do our songs do more often, more evenly or more alike than old scores do, and than each other? About two minutes, at most five programs at once.
//   1. composes songs: q0, q1 .. as `artist-q<i>-1-<i%4+1>`, and the first 18 songs (an hour) of stations as the page opens them, and writes their notes on a grid of sixteenths, swing and human timing taken out (ours.<part>.jsonl)
//   2. reads one tune of every score that can be read safely (old-tunes.py -> scores.jsonl; refs/mutopia/scores/ftp)
//   3. compares (alike.py, prints everything). Only that again: python3 -I experiments/tunes/alike.py <folder>
//   node experiments/tunes/alike.mjs check <codes ...>   does a code open the song that was counted? Composes both and compares every note
//   node experiments/tunes/alike.mjs why   where thirds instead of steps come from: 4,000 tunes as they are written, and on their chords
// What came of it: docs/research/what-we-overdo.md. Nothing here changes a song.
import fs from 'node:fs'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), [dir, a = '1500', b = '84', part] = process.argv.slice(2); if (!dir) { console.log('a folder, please: node experiments/tunes/alike.mjs <folder>'); process.exit(1); }
if (dir === 'check') {
  const { perform, decode, track, singers } = await import('../../radio/v2/edition.js'), { compose } = await import('../../radio/v2/compose.js'), { disc } = await import('../../radio/v2/catalogue.js'); singers(true); let bad = 0;
  for (const code of process.argv.slice(3)) { const d = decode(code), t = track(d.station, d.station.n), now = perform(t.o.voice === undefined ? t.o : { ...t.o }), m = /^artist-(q\d+)-(\d+)-(\d+)$/.exec(code), was = m ? compose(disc(m[1], +m[2]).songs[m[3] - 1].options) : compose(t.options), same = JSON.stringify(now.notes) === JSON.stringify(was.notes) && JSON.stringify(now.words) === JSON.stringify(was.words); bad += !same; console.log(code.padEnd(16), same ? 'the same song' : 'ANOTHER SONG', `${now.info.title} (${now.info.genreName}), ${now.notes.length} notes`); }
  process.exit(bad ? 1 : 0);
}
if (dir === 'why') {
  const { motif, tune, fit, RHYTHM } = await import('../../radio/v2/melody.js'), { dice, chords, MODES } = await import('../../radio/v2/theory.js'), STYLES = Object.keys(RHYTHM).filter(s => !['pulse', 'waltz'].includes(s)), SONGS = [['minor', '1m b6 b3 b7 1m b6 b3 b7'], ['minor', '1m 4m b6 5m 1m 4m b6 5m'], ['major', '1 5 6m 4 1 5 6m 4'], ['major', '2m 5 1 6m 2m 5 1 1'], ['dorian', '1m 4 b3 b7 1m 4 b3 b7']], S = {};
  const add = (k, keys) => { const s = S[k] ??= { n: 0, half: 0, whole: 0, third: 0, on: 0 }, D = keys.slice(1).map((x, i) => x - keys[i]); D.forEach((d, i) => { const a = Math.abs(d); s.n++; s.half += a === 1; s.whole += a === 2; s.third += a === 3 || a === 4; s.on += i > 0 && a < 3 && Math.abs(D[i - 1]) < 3 && d * D[i - 1] > 0; }); };
  for (let i = 0; i < 4000; i++) { const [mode, text] = SONGS[i % 5], N = tune(motif(dice('a' + i), dice('b' + i), STYLES[i % STYLES.length]), ['sentence', 'question', 'arch', 'insist'][i % 4], dice('c' + i)).notes.filter(n => n.t < 32); add('as written', N.map(({ s }) => { const x = Math.round(s); return 12 * Math.floor(x / 7) + MODES[mode][(x % 7 + 7) % 7]; }));
    for (const rich of [0, .9]) for (const firm of [1, 0]) add(`on ${rich ? 'rich' : 'plain'} chords${firm ? '' : ', strong notes free'}`, fit(N, chords(text, { tonic: 0, mode, rich }), { base: 60, lo: 53, hi: 77, tonic: 0, mode, bar: 4, firm }).map(n => n.key)); }
  for (const [k, s] of Object.entries(S)) console.log(k.padEnd(34), ...['half', 'whole', 'third', 'on'].map(x => `${{ on: 'two steps the same way' }[x] ?? x} ${(100 * s[x] / s.n).toFixed(0)}%`)); process.exit(0);
}
const run = (cmd, args) => new Promise((ok, no) => spawn(cmd, args, { stdio: 'inherit' }).on('exit', c => c ? no(Error(`${cmd} ${args[0]}: ${c}`)) : ok()));
if (part === undefined) {
  fs.mkdirSync(dir, { recursive: true }); const P = 5; await Promise.all(Array.from({ length: P }, (_, i) => run('node', [fileURLToPath(import.meta.url), dir, a, b, `${i}/${P}`])));
  const S = path.join(HERE, '../../refs/mutopia/scores/ftp'); if (fs.existsSync(S)) await run('python3', ['-I', path.join(HERE, 'old-tunes.py'), S, path.join(dir, 'scores.jsonl')]); else console.log('no scores: refs/mutopia/scores/ftp is not there');
  await run('python3', ['-I', path.join(HERE, 'alike.py'), dir]); process.exit(0);
}
const { compose } = await import('../../radio/v2/compose.js'), { disc } = await import('../../radio/v2/catalogue.js'), { address, decode, singers, track } = await import('../../radio/v2/edition.js'); singers(true);
const WORDS = 'rainy fern kettle paper whistle lower telephone night tea blue late one moss lamp harbour pigeon ladder soup velvet ninth tram willow copper orchard static ferry button winter lemon marble attic cedar drum engine fox glass honey island jar kite lantern maple needle oak pepper quilt river salt amber bridge candle dusk ember flint gravel hollow ink jade knot linen mirror nickel onion plum quartz ribbon spoon thimble umbrella vinegar walnut yarn zinc acorn basket cloud desk elbow feather gate hinge iris'.split(' ');
const LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, root = name => (LETTER[name[0]] + (name[1] === '#' ? 1 : name[1] === 'b' ? 11 : 0)) % 12;
/** A song on a grid of sixteenths. t: [sixteenth, length, key]. What lies before the first section or between two of them goes to the one behind. */
function grid(s) {
  const { sections: S, chords: C, bar } = s.info, W = bar * 4, from = []; let bars = 0; for (const q of S) { const n = Math.ceil(q.bars - 1e-6); from.push(bars + n - q.bars); bars += n; }   // an opening of half a bar stands at the end of a bar of its own
  const at = t => { let i = S.findLastIndex(q => t >= q.t - .12); if (i < 0) i = 0; const q = S[i], u = (t - q.t) / (q.d / (q.bars * W)); return Math.round(clampTo(u, q.bars * W) + from[i] * W); }, clampTo = (u, top) => Math.max(0, Math.min(top - .51, u)), long = (t, d) => { const q = S[Math.max(0, S.findLastIndex(q => t >= q.t - .12))]; return Math.max(1, Math.round(d / (q.d / (q.bars * W)) + .3)); };
  const tonic = s.info.set.key, parts = {}, drums = {}, who = {};
  for (const n of s.notes) { if (n.p === 'drums' || n.p === 'perc') { (drums[`${n.p === 'perc' ? 'h' : ''}${n.key}`] ??= new Set()).add(at(n.t)); continue; } if (n.p === 'air') continue; const L = parts[n.p] ??= []; ((who[n.p] ??= {})[n.ch] = (who[n.p][n.ch] ?? 0) + 1); if (n.line) for (const [t, d, key] of n.line) L.push([at(n.t + t), long(n.t, d), key]); else L.push([at(n.t), long(n.t, n.d), n.key]); }
  if (s.words?.length) parts.voice = s.words.map(w => [at(w.t), long(w.t, w.d), w.key + 12]);
  for (const k in parts) parts[k].sort((x, y) => x[0] - y[0] || y[2] - x[2]);
  return { bar: W, bars, tonic, sections: S.map((q, i) => [q.role, Math.ceil(q.bars - 1e-6), Math.round(from[i] + q.bars - Math.ceil(q.bars - 1e-6)), q.last ? 1 : 0]), chords: C.map(c => [at(c.t), (root(c.name) - tonic + 12) % 12, c.name.replace(/^[A-G][#b]?/, '')]), parts, drums: Object.fromEntries(Object.entries(drums).map(([k, x]) => [k, [...x].sort((p, q) => p - q)])), who };
}
const [i0, of] = part.split('/').map(Number), out = fs.openSync(path.join(dir, `ours.${i0}.jsonl`), 'w'); let bad = 0, n = 0;
const { as, pretend } = await import('./says.mjs'), SAYS = process.env.SAYS === 'pretend';      // SAYS=pretend: with the bands of a trial, says.mjs
const write = (set, code, station, place, x, options) => { let s; try { s = compose(SAYS ? as(options, pretend(x)) : options); } catch { bad++; return; } const I = s.info; fs.writeSync(out, JSON.stringify({ set, code, station, place, band: x, genre: I.genre, feel: I.feel, bpm: s.bpm, secs: s.beats / s.bpm * 60, mode: I.set.mode, swing: I.set.swing, habits: I.habits, way: (typeof options.who?.way === 'string' ? options.who.way : options.who?.way?.start) ?? '', craft: I.craft, breath: I.breath, sung: !!s.words?.length, title: I.title, t0: I.sections.map(q => +(q.t * 60 / s.bpm).toFixed(2)), ...grid(s) }) + '\n'); n++; };
for (let i = i0; i < +a; i += of) write('q', `artist-q${i}-1-${i % 4 + 1}`, null, i, 'q' + i, disc('q' + i, 1).songs[i % 4].options);
for (let i = i0; i < +b; i += of) for (let k = 1; k <= 18; k++) { const d = decode(`fm-${WORDS[i % WORDS.length]}${i >= WORDS.length ? 's' : ''}-n${k}`), x = track(d.station, k), c = address(x.o.artist), e = decode(c); write('fm', c, i, k, x.o.artist.replace(/-\d+-\d+$/, ''), track(e.station, e.station.n).options); }
console.log(`part ${part}: ${n} songs${bad ? `, ${bad} failed` : ''}`);
