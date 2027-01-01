// What came too often, and what comes instead: docs/research/what-gets-old.md. A program had read 3,768 songs, and ten points of its list were taken up (2026-12-29). Only for artists who are found by name: the songs of the older ones stay as they are.
//   approaches(B, ...)  half of all choruses were announced by the same three noises: a riser, a cymbal played backwards, two crashes. Now one of five ways, or nothing
//   ground(B, ...)      a third of all songs began with nothing under 220 Hz: a bass joins in half of those
//   oneStop(B, ...)     everybody stops before a chorus once in a song and not three times
//   steadied(song)      a tape that wavers through a whole song: half as often, and never under a singer
//   tricksOf(seed)      radio voice, beeps, small loudspeaker, tape stop in sovietwave: two of them at most
import { dice, nearest, pc } from './theory.js';
import { isName } from './names.js';
const round = (x, n = 3) => +x.toFixed(n);
/** Is this a song, or an artist, for whom that holds? */
export const fresh = id => isName(String(id ?? ''));

// ---------------------------------------------------------------- into a part
/** What leads into a part where a riser was asked for, and where only a cymbal was. In club music the noise stays the commonest. */
const INTO = { rise: { noise: 2.6, cymbal: 1.6, swell: 2, roll: 1.4, nothing: 2.4 }, club: { noise: 4, cymbal: 1.6, swell: 1.6, roll: 1.6, nothing: 1.6 }, back: { cymbal: 3, swell: 1.2, roll: .8, nothing: 3.6 } }, CLUB = ['trance', 'jtrance', 'dancepop', 'hard', 'acid', 'liquid', 'anime'];
/** Seconds of a cymbal that is played backwards, and what is cut off below, in Hz. The first is the one there always was. */
const TURNED = [null, { secs: .95, low: 700 }, { secs: 1.3, low: 1500 }, { secs: 2.9, low: 420 }, { secs: 3.8, low: 900 }], ROLLS = ['....x...x.x.xxxx', '..........xxxxxx', 'x...x...x.x.xxxx', '............xxxx', '........x.xxx.xx'], PADS = ['halo', 'strings', 'choir', 'warm', 'supersaw', 'stringer', 'organ'];
/** rise(), back() and land() of the band, asked for by the genres. A song has a liking for two of the ways, so that it is one song. Returns what has to wait until everybody has written their notes. */
export function approaches(B, { D, genre, bpm }) {
  const { rise, land } = B, song = D('into parts'), likes = song.shuffle(['noise', 'cymbal', 'swell', 'roll']).slice(0, 2), turned = song.pick(TURNED), late = song.pick([1, 1, .6, .5]), pattern = song.pick(ROLLS), done = new Map(), later = [], landed = new Set();
  const way = (b, asked) => { for (const [k, w] of done) if (Math.abs(k - b) < 1.6) return w; const T = INTO[asked === 'rise' && CLUB.includes(genre) ? 'club' : asked], w = { way: D(`into ${Math.round(b)}`).weigh(Object.entries(T).map(([k, x]) => [k, x * (likes.includes(k) ? 2 : 1)])), b }; done.set(b, w); return w; };
  const cymbal = w => { if (w.made) return; w.made = true; const t = w.b - (turned?.secs ?? 1.8) * bpm / 60; if (t >= 0) B.put('air', 'dance', t, .1, 55, 92, turned && { play: { turned } }); }, wait = w => { if (!w.made) { w.made = true; later.push(w); } };
  B.once = B.back; B.rise = (from, d, vel) => { const w = way(from + d, 'rise'), z = Math.round(from + d); if (w.way === 'noise') { const k = Math.min(d, Math.max(3, d * late)); rise(from + d - k, k, vel); } else if (w.way === 'cymbal') { w.b = z; cymbal(w); } else if (w.way !== 'nothing') { w.b = z; wait(w); } };
  B.back = b => { const w = way(b, 'back'); if (w.way === 'cymbal') cymbal(w); else if (w.way === 'swell' || w.way === 'roll') wait(w); };
  const crash = b => D(`land ${Math.round(b)}`).weigh([['both', 1.4], ['one', 3], ['other', 1.4], ['none', .5]]);
  B.land = (b, v = 1) => { landed.add(Math.round(b)); const w = crash(b); if (w === 'both') land(b, v); else if (w !== 'none') B.put('air', 'dance', b, .1, w === 'one' ? 49 : 57, 112 * v); };
  /** The chord before the part grows into it, or somebody rolls on the snare: with the players and the drum the song has. */
  return grows => { const early = (w, p) => grows && !B.N.some(n => n.p === p && n.t < w.b - .1 && n.t + n.d > w.b - 8);   // where the page says who comes in when, nobody is heard before
    for (const n of B.N.filter(n => n.p === 'air' && n.ch === 'dance' && n.key === 57 && !landed.has(Math.round(n.t)))) { const m = B.N.find(x => x.p === 'air' && x.ch === 'dance' && x.key === 49 && Math.abs(x.t - n.t) < .06), w = m && crash(n.t); if (m && w !== 'both') B.N.splice(B.N.indexOf(w === 'other' ? m : n), 1); }   // those that did not ask land()
    for (const w of later) {
    if (w.way === 'roll' && !early(w, 'drums')) { const S = {}; for (const n of B.N) if (n.p === 'drums' && [38, 39, 40].includes(n.key)) (S[`${n.ch}.${n.key}`] ??= []).push(n); const own = Object.values(S).sort((x, y) => y.length - x.length)[0], there = own?.filter(n => n.t >= w.b - 2.05 && n.t < w.b - .05).length; if (own && own.length > 7) { if (there < 5) { const { ch, key, desk } = own[0], loud = Math.max(...own.map(n => n.vel)); [...pattern].forEach((c, i) => c === 'x' && !B.N.some(n => n.ch === ch && n.key === key && Math.abs(n.t - w.b + 4 - i / 4) < .1) && B.put('drums', ch, w.b - 4 + i / 4, .1, key, loud * (.5 + .45 * i / 15), desk && { desk })); } continue; } }
    const count = {}; for (const n of B.N) if (n.p === 'pads' && PADS.includes(n.ch)) count[n.ch] = (count[n.ch] ?? 0) + 1; const ch = Object.keys(count).sort((x, y) => count[y] - count[x])[0], c = B.at(w.b - .2); if (!ch || !c || early(w, 'pads')) { cymbal({ b: w.b }); continue; }
    const from = Math.max(w.b - 4, c.t), d = w.b - from - .05; if (d < 1.4) { cymbal({ b: w.b }); continue; } const own = B.N.filter(n => n.p === 'pads' && n.ch === ch), vel = own.map(n => n.vel).sort((x, y) => x - y)[own.length >> 1], desk = own[0].desk; for (const k of c.keys) B.put('pads', ch, from, d, k, vel * 1.1, { swell: [-24, 3], ...(desk && { desk }) });
  } };
}

// ---------------------------------------------------------------- low notes at the beginning
/** Where a beginning without them is the idea of the genre or of the kind. */
const AIRY = ['ambient', 'postrock', 'pulse', 'sovietwave'], LOW = 57, KICK = [35, 36];
/** The bass of the song joins a beginning that has nothing low, in two songs of three: long notes, or its own rhythm, over the chords that are there. Not where the low notes are what is kept back. */
export function ground(B, { secs, genre, held, told, D, bpm, bar }) {
  const s = secs[0], S = 4 * bpm / 60, low = n => ['drums', 'perc'].includes(n.p) ? KICK.includes(n.key) : n.p !== 'air' && n.key <= LOW, most = Math.min(s.len, 15 * bpm / 60); if (s.role !== 'in' || AIRY.includes(genre) || held === 'low' || s.len < 2 * bar || told?.some(x => typeof x === 'string' && /bass (itself|came first|waits)|bass at once/.test(x))) return;   // what the page says about the bass has to stay true
  const L = B.N.filter(n => n.t < most && low(n)).sort((x, y) => x.t - y.t); let end = s.at, gap = [s.at, s.at]; for (const n of [...L, { t: most, d: 0 }]) { if (n.t - end > gap[1] - gap[0]) gap = [end, n.t]; end = Math.max(end, n.t + (['drums', 'perc'].includes(n.p) ? 1 : n.d)); } if (gap[1] - gap[0] < S) return;
  const r = D('ground'); if (!r.chance(.68)) return; const all = B.N.filter(n => n.p === 'bass' && !n.line && n.t >= s.at + s.len - .1), by = Object.groupBy(all, n => n.ch), ch = Object.keys(by).sort((x, y) => by[y].length - by[x].length)[0]; if (!ch || ['stomp', 'offbass'].includes(ch)) return;
  const mine = by[ch], keys = mine.map(n => n.key).sort((x, y) => x - y), mid = keys[keys.length >> 1], vel = mine.map(n => n.vel).sort((x, y) => x - y)[mine.length >> 1], desk = mine[0].desk, late = r.chance(.3) && s.len >= 8 * bar ? s.len / 2 : 0, V = s.V.filter(c => c.t >= s.at + late - .01), first = Math.floor((mine[0].t + .01) / bar) * bar, two = mine.filter(n => n.t >= first - .01 && n.t < first + 2 * bar - .05), own = r.chance(.4) && two.length > 2 && ch !== 'sub808', put = (t, d, k, v) => B.put('bass', ch, t, d, k, v, desk && { desk });
  let was = mid; for (const c of V) { const k = nearest(c.bass ?? c.root, was, Math.max(28, keys[0] - 2), Math.max(43, keys[0] + 10)); was = k; if (!own) { put(c.t, c.d * .96, k, vel * .86); continue; }
    for (let t = Math.floor((c.t - s.at) / (2 * bar)) * 2 * bar + s.at; t < c.t + c.d; t += 2 * bar) for (const n of two) { const at = t + n.t - first; if (at < c.t - .01 || at >= c.t + c.d - .05) continue; const o = B.at(n.t + .02), by2 = n.key - nearest(o.bass ?? o.root, n.key, n.key - 11, n.key), q = by2 > 0 && by2 < 12 && c.scale && !c.full.includes(pc(k + by2)) ? k : k + by2; put(at, Math.min(n.d, c.t + c.d - at), q, vel * .88); } }
  return true;
}

// ---------------------------------------------------------------- everybody stops
/** Of all the places where the whole band stops before a part, only the one before the last chorus is left, or the last one. */
export function oneStop(B, secs) { if (B.holes.length < 2) return; const top = secs.find(s => s.last && s.role === 'c')?.at, keep = B.holes.find(h => top !== undefined && Math.abs(h[1] - top) < .1) ?? B.holes.reduce((x, y) => y[1] > x[1] ? y : x); B.holes.splice(0, B.holes.length, keep); }

// ---------------------------------------------------------------- the harp
/** The run of a harp into a part of easy listening was in 82 songs of 100. One in three keeps one, in some another player has it. */
export function harpless(B, D) { const run = n => n.p === 'air' && n.ch === 'harp', H = B.N.filter(run).sort((x, y) => x.t - y.t); if (!H.length) return; const who = D('who runs').weigh([['harp', 1], ['vibes', .35], ['grand', .35], [null, 1.3]]), from = H.findLast((n, i) => !i || n.t - H[i - 1].t > 2).t - .01; for (let i = B.N.length - 1; i >= 0; i--) { const n = B.N[i]; if (!run(n)) continue; if (!who || n.t < from) B.N.splice(i, 1); else if (who !== 'harp') { n.ch = who; n.d = Math.min(n.d, .7); n.vel = Math.min(127, n.vel + 8); } } }

// ---------------------------------------------------------------- the tape
/** Cents from which somebody hears that a tape does not run straight. */
const HEARD = 12;
/** Whoever wavers by more than HEARD does so in half of the songs, and hardly at all where somebody sings: under a voice it is only out of tune. */
export function steadied(song, D) { const W = song.fx?.waver; if (!W || !Object.values(W).some(w => w.cents >= HEARD)) return song; const most = song.words?.length ? 5 : D('tape runs straight').chance(.5) ? 8 : null; return most === null ? song : { ...song, fx: { ...song.fx, waver: Object.fromEntries(Object.entries(W).map(([ch, w]) => [ch, w.cents >= HEARD || most === 5 && w.cents > most ? { ...w, cents: most, ...(w.flutter && { flutter: round(Math.min(w.flutter, most / 4), 1) }) } : w])) } }; }

// ---------------------------------------------------------------- sovietwave
/** The kind that version 1 had asks nobody: its beeps are taken out where a song has none, and the sentence about them. */
export function quieter(B, told, seed) { const can = tricksOf(seed); if (!can || can.beeps) return told; for (let i = B.N.length - 1; i >= 0; i--) if (B.N[i].ch === 'signal') B.N.splice(i, 1); const out = told.filter(x => !/Morse/.test(x)); for (const k of Object.keys(told)) if (!/^\d+$/.test(k)) out[k] = told[k]; return out; }
/** Which of its four tricks a song may do, by its seed alone, so that a station knows it as well. null: all of them, for the older artists. */
export function tricksOf(seed) { if (!fresh(seed)) return null; const r = dice(`${seed}|tricks`), left = [['voice', 1], ['beeps', 1], ['radio', 1], ['halt', .45]], can = {}; for (let n = r.weigh([[0, 2.4], [1, 5], [2, 2.6]]); n > 0; n--) { const k = r.weigh(left.filter(([x]) => !can[x])); can[k] = true; } return can; }
