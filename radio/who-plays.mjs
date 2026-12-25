// node radio/who-plays.mjs [songs per genre] [genre,genre]   which instruments a genre uses: how many songs have each, and the share of the struck bars and bells among all notes of tunes, answers, chords and arpeggios. A few seconds.
import { GENRES, compose } from './compose.js';
const [N = 200, only] = process.argv.slice(2), STRUCK = ['vibes', 'marimba', 'dulcimer', 'crystal', 'glock'], pct = x => String(Math.round(x * 100)).padStart(3) + '%';
for (const genre of only ? only.split(',') : Object.keys(GENRES)) {
  const songs = {}, tunes = {}; let struck = 0, all = 0, any = 0, lead = 0, kits = {}; const looks = new Set();
  for (let i = 0; i < N; i++) { const s = compose({ seed: 'who' + i, genre }), seen = new Set(), has = new Set(); for (const n of s.notes) { const c = (n.line?.length ?? 1); if (['drums', 'perc', 'air'].includes(n.p)) { seen.add('~' + n.ch); continue; } if (n.p === 'bass') { seen.add('_' + n.ch); continue; } seen.add(n.ch); if (n.p === 'pads') continue; all += c; if (STRUCK.includes(n.ch)) { struck += c; has.add(n.ch); } }
    for (const c of seen) songs[c] = (songs[c] || 0) + 1; any += has.size > 0; lead += STRUCK.includes(s.info.set.lead); tunes[s.info.set.lead] = (tunes[s.info.set.lead] || 0) + 1; looks.add([...seen].sort().join()); }
  const show = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v / N * 100)}`).join('  ');
  console.log(`${genre.padEnd(11)} struck: ${pct(struck / all)} of notes, leads ${pct(lead / N)}, in ${pct(any / N)} of songs; ${looks.size} line-ups\n   tune:  ${show(tunes)}\n   songs: ${show(songs)}`); }
