// Who plays. The composer writes a song for the instruments it always had; then some of the parts are handed to others, and every song gets its own drum machine and its own settings
// on the synthesizers. So people who saved a song keep its notes to the last one, while the sound may still get better.
import { machine, RACK_KEYS } from '../src/rack.js';
import { PATCHES } from '../src/analog.js';
import { VOICES } from './band.js';
/** Struck bars, bells and strings. They sound alike, and too many of them make electronic music sound like a music box. */
export const STRUCK = ['vibes', 'marimba', 'dulcimer', 'crystal', 'glock'];
/** For each genre: struck: how many songs may keep one struck instrument (the others are always replaced). loose: how often another instrument is handed on.
 *  tune (answers and doubles too), arp, chords, bass: who may take over, and how likely. kit: families of drum machines from src/rack.js; own: the kit the genre always had. */
export const CAST = {
  synthpop: { struck: .22, loose: { square: .55, epiano: .5, hyper: .3 }, tune: { poly: 4, reed: 4, whistle: 2, vowel: 2, stack: 2, keys: 1.5, chip: 1, wire: 0 }, arp: { seq: 5, chip: 1.5, poly: 1, pluck: 1 }, chords: { poly: 4, stab: 2, keys: 1.5 }, bass: { synbass: 1, sawbass: 3, rubber: 2, pulsebass: 3, fmbass: 2, roundbass: 1 }, kit: { own: 1, linn: 4, seven: 2, gated: 2.5, eight: 1.5, nine: .5 } },
  dancepop: { struck: .22, loose: { epiano: .5, hyper: .2 }, tune: { vowel: 3, stack: 3, reed: 2, poly: 2, whistle: 2, stab: 1.5 }, arp: { seq: 4, chip: 1 }, chords: { stab: 2, poly: 2 }, bass: { synbass: 1.5, sawbass: 3, fmbass: 2, organbass: 1.5, rubber: 1.5, roundbass: 1 }, kit: { own: 2, nine: 4, seven: 1, linn: 1 } },
  trance: { struck: .22, loose: { hyper: .15, pluck: .15 }, tune: { stack: 3, reed: 2, whistle: 2, seq: 3, poly: 2, vowel: 1 }, arp: { seq: 4 }, bass: { synbass: 2, sawbass: 3, rubber: 1.5, pulsebass: 1.5 }, kit: { own: 3, nine: 5 } },
  lofi: { struck: .5, loose: { epiano: .15 }, tune: { keys: 3, whistle: 3, reed: 1, guitar: 1, epiano: 2 }, arp: { keys: 1, seq: 1 }, chords: { keys: 1 }, bass: { synbass: 1, roundbass: 3, rubber: 1 }, kit: { own: 5, linn: 2, eight: 1.5, box: 1.5 } },
  liquid: { struck: .25, loose: { epiano: .3 }, tune: { whistle: 3, reed: 2, poly: 2, vowel: 2.5, keys: 2 }, arp: { seq: 4, poly: 1, keys: 1 }, chords: { poly: 2, keys: 2 }, bass: { synbass: 1, reese: 4, roundbass: 3 }, kit: { own: 1 } },
  arcade: { struck: .2, loose: { square: .45, organ: .4 }, tune: { chip: 5, reed: 2, seq: 1 }, arp: { chip: 3, seq: 1 }, chords: { chip: 1 }, bass: { synbass: 1, pulsebass: 4 }, kit: { own: 3, seven: 2, box: 2, eight: 1 } },
  anime: { struck: .35, loose: { epiano: .4, hyper: .2 }, tune: { stack: 3, reed: 2.5, poly: 2, whistle: 1.5, keys: 2 }, arp: { seq: 4, pluck: 0 }, chords: { keys: 2, poly: 1 }, bass: { synbass: 1.5, sawbass: 3, fmbass: 2 }, kit: { own: 2, nine: 3, seven: 1, linn: 1 } },
  ambient: { struck: .5, loose: {}, tune: { whistle: 3, keys: 2, poly: 2 }, arp: { keys: 3, seq: 1.5, poly: 1.5, epiano: 2 }, bass: { synbass: 1, roundbass: 2 } },
  acid: { struck: .12, loose: { square: .4, pluck: .3 }, tune: { stab: 3, vowel: 2, reed: 2, seq: 2, whistle: 1 }, arp: { seq: 2 }, chords: { stab: 2 }, bass: { synbass: 1.5, sawbass: 2, roundbass: 2 }, kit: { own: 1, nine: 5, eight: 2 } },
  house: { struck: .22, loose: { epiano: .15 }, tune: { poly: 2.5, vowel: 2.5, stab: 2.5, whistle: 1.5, organ: 1.5, keys: 1.5, reed: 1 }, arp: { seq: 4, stab: 1.5, organ: 1 }, chords: { stab: 2, poly: 1 }, bass: { synbass: 1, organbass: 4, roundbass: 2, fmbass: 1, sawbass: 1 }, kit: { own: 1.5, nine: 5, seven: 1, eight: 1 } },
  sovietwave: { struck: .15, loose: {}, tune: { reed: 3, whistle: 3, poly: 3 }, arp: { seq: 5 }, chords: { poly: 1 }, bass: { synbass: 1, sawbass: 3, pulsebass: 2 }, kit: { own: 1, linn: 2, box: 1.5, seven: 1, gated: 1 } },
  breakcore: { struck: .3, loose: {}, tune: { keys: 2, whistle: 3, vowel: 2, reed: 2, poly: 2 }, arp: { seq: 3, keys: 1 }, chords: { poly: 1, keys: 1 } },
  phonk: { struck: .15, loose: {}, tune: { reed: 2, whistle: 2, seq: 1, stab: 1, vowel: 1 }, arp: { seq: 1 }, chords: { stab: 1 }, kit: { own: 1, eight: 4 } },
  shoegaze: { struck: 0, loose: {}, tune: { whistle: 2, poly: 2, reed: 1 }, arp: { poly: 1 } },
  witchhouse: { struck: .12, loose: {}, tune: { whistle: 2, reed: 3, poly: 2, stack: 1 }, arp: { seq: 3, reed: 1 }, kit: { own: 1, eight: 4 } },
};
const BREAK = [35, 40, 44, 53], MELODIC = ['tune', 'answer', 'double', 'chords', 'arp'], main = c => Object.entries(c).sort((a, b) => b[1] - a[1])[0][0], kind = p => ['answer', 'double'].includes(p) ? 'tune' : p;
/** Notes in, notes out, and `how` for the engine. inst: what the composer chose. fixed: instruments that a listener chose, which stay. */
export function cast(notes, { genre, G, inst, fixed }) {
  const T = CAST[genre], how = {}, to = {}; if (!T) return { notes, how, to }; const parts = {}, D = G('cast'), here = new Set(notes.map(n => n.ch)), wins = (table, r, not = []) => { const L = Object.entries(table).filter(([k, w]) => w > 0 && !not.includes(k)); return L.length ? r.weigh(L) : null; };
  for (const n of notes) if (MELODIC.includes(n.p)) { const c = parts[n.ch] ??= {}; c[n.p] = (c[n.p] || 0) + (n.line?.length ?? 1); }
  const bells = STRUCK.filter(c => parts[c] && !fixed.has(c)), stays = D.chance(T.struck) && bells.length ? D.pick(bells) : null;
  for (const ch of Object.keys(parts).sort()) { const r = G('cast ' + ch), leaves = r(), list = T[kind(main(parts[ch]))] ?? T.tune; if (fixed.has(ch) || (STRUCK.includes(ch) ? ch === stays : leaves >= (T.loose[ch] ?? 0))) continue; const x = wins(list, r, [...here]) ?? wins(list, r, [ch]); if (x) { to[ch] = x; here.add(x); } }
  if (T.bass && inst.bass === 'synbass' && !fixed.has('synbass')) { const x = wins(T.bass, G('cast bass')); if (x && x !== 'synbass') to.synbass = x; }
  // an instrument with another range takes the whole part an octave up or down
  const up = {}; for (const [from, x] of Object.entries(to)) { const V = VOICES[x]; if (!V) continue; const K = notes.filter(n => n.ch === from && MELODIC.includes(n.p)).map(n => n.key).sort((a, b) => a - b), lo = K[K.length * .05 | 0], hi = K[K.length * .95 | 0]; up[from] = hi > V.hi + 2 && lo - 12 >= V.lo - 5 ? -12 : lo < V.lo - 2 && hi + 12 <= V.hi + 5 ? 12 : 0; }
  const K = G('kit'), family = T.kit && wins(T.kit, K), rack = family && family !== 'own'; if (rack) how.rack = machine(family, K);
  if (notes.some(n => n.ch === 'chops' || (n.ch === 'dance' && BREAK.includes(n.key)))) { const r = G('break'), b = { fast: +(2 ** (r.range(-1.6, 1.6) / 12)).toFixed(3), by: +r.range(.8, 1.35).toFixed(2), top: +r.range(.72, 1.12).toFixed(2) }; how.dance = b; how.chops = b; }
  const out = notes.map(n => { if (n.ch in to && (MELODIC.includes(n.p) || n.p === 'bass')) { const k = up[n.ch] || 0; return { ...n, ch: to[n.ch], key: n.key + k, ...(n.line && k && { line: n.line.map(([t, d, q, v]) => [t, d, q + k, v]) }) }; } if (rack && n.p === 'drums' && (n.ch === 'dance' || n.ch === 'drums') && RACK_KEYS.includes(n.key)) return { ...n, ch: 'rack' }; return n; });
  for (const ch of new Set(out.map(n => n.ch))) if (PATCHES.includes(ch)) { const r = G('knobs ' + ch); how[ch] = { cut: +(2 ** r.range(-.6, .6)).toFixed(2), env: +r.range(.7, 1.25).toFixed(2), res: +r.range(-.08, .14).toFixed(2), dec: +(2 ** r.range(-.5, .5)).toFixed(2), det: +r.range(.6, 1.5).toFixed(2) }; }
  return { notes: out, how, to, family: rack ? family : null };
}
/** What the desk does with an instrument it now does with the one that took its place. */
export function rewire(fx, to, used, racked) {
  const pairs = [...Object.entries(to), ...(racked ? [['dance', 'rack'], ['drums', 'rack']] : [])], table = t => { if (!t) return t; const o = { ...t }; for (const [a, b] of pairs) if (a in o && !(b in o)) o[b] = o[a]; for (const [a] of Object.entries(to)) if (!used.has(a)) delete o[a]; return o; }, f = { ...fx };
  for (const k of ['sweep', 'drive', 'wide', 'send', 'waver']) if (f[k]) f[k] = table(f[k]); for (const k of ['echo', 'space', 'reverse']) if (f[k]?.send) f[k] = { ...f[k], send: table(f[k].send) };
  if (f.duck) { const more = (L, add) => [...new Set([...L, ...add])]; f.duck = { ...f.duck, on: more(f.duck.on, pairs.filter(([a]) => f.duck.on.includes(a)).map(p => p[1])), by: more(f.duck.by, racked ? f.duck.by.map(x => x.replace(/^(dance|drums)\./, 'rack.')) : []) }; } return f;
}
/** What a listener can choose from for a part: what the composer picks from, and who may take over. */
export const choices = (g, genre, part) => { const T = CAST[genre] ?? {}, more = t => Object.entries(t ?? {}).filter(([, w]) => w > 0).map(([k]) => k); return [...new Set(part === 'lead' ? [...g.lead, ...g.verse, ...g.other, ...more(T.tune)] : [...g[part], ...more(T[part])])]; };
