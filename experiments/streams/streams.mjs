// node experiments/streams/streams.mjs <genre> [songs] [1|2] [feel]   how many things move by themselves in a song, section by section. Version 1, or songs by artists (2). From the notes alone; no sound is computed.
//   voices   layers with a rhythm of their own: two layers count once if seven in ten of all their attacks are shared. Listeners lose count above three (Huron 1989)
//   a second attacks a second, those within 25 ms counted once
//   between  share of melodic attacks that fall 25 to 85 ms after an attack of another layer: too far apart to be one, too close to be a pattern
//   alike    pairs of such layers that share colour and register (less than 7 half steps), so the ear cannot tell which one plays
//   beat     share of the weight of all attacks that falls on beats. In a grid of four with no accents it is .25
//   stays    for how many seconds the rhythm that is heard at any moment, all layers together, repeats in every bar. same: rhythm and notes
import { flat } from '../../radio/rules.mjs';
import { compose as one } from '../../radio/compose.js';
import { perform } from '../../radio/v2/edition.js';
import { disc } from '../../radio/v2/catalogue.js';
import { artist, homeOf } from '../../radio/v2/artist.js';
import { BANK } from '../../src/index.js';
const FAMILY = { vibes: 'bar', marimba: 'bar', glock: 'bar', crystal: 'bar', dulcimer: 'string', grand: 'string', piano: 'string', guitar: 'string', harp: 'string', epiano: 'string', keys: 'string' }, mean = L => L.length ? L.reduce((a, b) => a + b, 0) / L.length : 0, median = L => [...L].sort((a, b) => a - b)[L.length >> 1];
/** Layers of a stretch: { id, on: attacks in seconds, key: the middle of its register, w: how hard }. Held notes (over 1.2 s, in pads, and all noise) are ground, not figure. */
function layers(song, a, b) {
  const spb = 60 / song.bpm, L = {}; for (const n of [...flat(song.notes), ...song.notes.filter(n => BANK[n.ch].kit)]) { if (n.t < a - 1e-3 || n.t >= b - 1e-3 || n.p === 'air' || (['pads', 'bass'].includes(n.p) && n.d * spb > 1.2)) continue; const id = BANK[n.ch].kit ? `${n.ch}.${n.key}` : `${n.p === 'double' ? 'tune' : n.p}/${n.ch}/${Math.sign(n.seat ?? 0)}`; (L[id] ??= []).push({ t: n.t * spb, key: n.key, w: (n.vel / 100) ** 2, ch: n.ch }); }
  return Object.entries(L).map(([id, N]) => { const on = []; for (const n of N.sort((x, y) => x.t - y.t)) { const l = on.at(-1); if (l && n.t - l.t < .025) { l.w += n.w; continue; } on.push({ t: n.t, w: n.w }); } return { id, ch: N[0].ch, on, key: median(N.map(n => n.key)), kit: !!BANK[N[0].ch].kit }; }).sort((x, y) => y.on.length - x.on.length);
}
const life = R => R.reduce((s, x) => s + x * x, 0) / R.reduce((s, x) => s + x, 0);
const near = (on, t, by) => { let lo = 0, hi = on.length; while (lo < hi) { const m = lo + hi >> 1; if (on[m].t < t - by) lo = m + 1; else hi = m; } return lo < on.length && on[lo].t <= t + by ? on[lo] : null; };
export function streams(song) {
  const { sections, bar } = song.info, spb = 60 / song.bpm, out = {}; for (const s of sections) { const rows = [], step = bar * 2; let was = null, was2 = null, run = 0, run2 = 0; const runs = [], runs2 = [];
    for (let a = s.t; a < s.t + s.d - .1; a += step) { const L = layers(song, a, Math.min(s.t + s.d, a + step)), own = []; if (!L.length) { rows.push({ voices: 0, rate: 0, between: 0, alike: 0, beat: 1 }); continue; } for (const l of L) if (!own.some(o => { const both = l.on.filter(x => near(o.on, x.t, .03)).length; return both >= .7 * (l.on.length + o.on.length - both); })) own.push(l);
      const all = L.flatMap(l => l.on.map(x => ({ ...x, id: l.id }))).sort((x, y) => x.t - y.t), merged = []; for (const x of all) if (!merged.length || x.t - merged.at(-1) >= .025) merged.push(x.t);
      let late = 0; const sung = L.filter(l => !l.kit).flatMap(l => l.on.map(x => ({ t: x.t, id: l.id }))).sort((x, y) => x.t - y.t); for (const [i, x] of sung.entries()) for (let j = i - 1; j >= 0 && x.t - sung[j].t < .085; j--) if (x.t - sung[j].t > .025 && sung[j].id !== x.id) { late++; break; }
      let alike = 0; for (let i = 0; i < own.length; i++) for (let j = i + 1; j < own.length; j++) if (!own[i].kit && !own[j].kit && (FAMILY[own[i].ch] ?? own[i].ch) === (FAMILY[own[j].ch] ?? own[j].ch) && Math.abs(own[i].key - own[j].key) < 7) alike++;
      const w = all.reduce((q, x) => q + x.w, 0), on = all.filter(x => Math.abs(x.t / spb - Math.round(x.t / spb)) * spb < .03).reduce((q, x) => q + x.w, 0); rows.push({ voices: own.length, rate: merged.length / (step * spb), between: late / Math.max(1, sung.length), alike, beat: on / w }); }
    for (let a = s.t; a < s.t + s.d - .1; a += bar) { const N = flat(song.notes).filter(n => n.t >= a - .01 && n.t < a + bar - .01 && n.p !== 'air' && !(['pads', 'bass'].includes(n.p) && n.d * spb > 1.2)), r = [...new Set([...N, ...song.notes.filter(n => BANK[n.ch].kit && n.t >= a - .01 && n.t < a + bar - .01)].map(n => Math.round((n.t - a) * 8)))].sort((x, y) => x - y).join(), p = r + '|' + N.map(n => n.key).sort().join(); if (r === was) run += bar * spb; else { if (run) runs.push(run); run = bar * spb; was = r; } if (p === was2) run2 += bar * spb; else { if (run2) runs2.push(run2); run2 = bar * spb; was2 = p; } } runs.push(run); runs2.push(run2);
    (out[s.role + (s.last ? '!' : '')] ??= []).push({ ...Object.fromEntries(['voices', 'rate', 'between', 'alike', 'beat'].map(k => [k, mean(rows.map(r => r[k]))])), stays: life(runs), same: life(runs2), w: s.d }); }
  return Object.fromEntries(Object.entries(out).map(([k, L]) => [k, Object.fromEntries(Object.keys(L[0]).map(q => [q, L.reduce((a, x) => a + x[q] * x.w, 0) / L.reduce((a, x) => a + x.w, 0)]))]));
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [genre = 'pulse', n = 30, version = '1', feel] = process.argv.slice(2), songs = []; if (version === '1') for (let i = 0; i < +n; i++) songs.push(one({ genre, seed: 's' + i })); else for (let i = 0; songs.length < +n; i++) { const id = 'streams' + i; if (homeOf(id) !== genre) continue; for (const s of disc(id, 1 + i % artist(id).albums.length).songs) if (s.genre === genre && (!feel || s.options.feel === feel) && songs.length < +n) songs.push(perform({ artist: `${id}-${1 + i % artist(id).albums.length}-${s.n}`, genre })); }
  const got = {}; for (const s of songs) for (const [k, x] of Object.entries(streams(s))) (got[k] ??= []).push(x); const cols = ['voices', 'rate', 'between', 'alike', 'beat', 'stays', 'same']; console.log(`${genre} ${version} ${feel ?? ''} ${songs.length} songs\nsection  ` + cols.map(c => c.padStart(8)).join('')); for (const [k, L] of Object.entries(got)) console.log(k.padEnd(9) + cols.map(c => mean(L.map(x => x[c])).toFixed(2).padStart(8)).join(''));
}
