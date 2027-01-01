// A station that is somebody: a word gives it a few neighbouring genres, a mood, bands it keeps coming back to, and an order in which songs follow from each other. Five controls and a choice of genres can say otherwise. Why it is like this, and what was measured: docs/research/station.md
//   station({ seed: 'rainy', mix: [], tune: {} })   who it is: { air, light, drive, voices, again, far, cast }
//   place(st, 12)                                   what it plays there: { id, disc, n, ... } for piece() of catalogue.js
// Nothing has to be counted from the beginning: places come in hours of 16, and an hour can be computed from its number alone. Of the next hour it only wants to know who opens it, which no order decides.
// Older kinds of station (station.js, track() in catalogue.js) stay as they are. This one may change with an update as long as version 2 is a beta.
import { clamp, dice } from './theory.js';
import { artist } from './artist.js';
import { LATEST, homeOf, homesOf, nextOf } from './career.js';
import { NO_MEN, SINGS, hasSinger, only } from './singers.js';
import { foretold } from './signature.js';
import { tricksOf } from './fresh.js';
import { STATIONS, idOf, named } from './names.js';
import { EVERYWHERE, disc } from './catalogue.js';
export const HOUR = 16;
/** How light and how driven finished songs of a genre are, -1 to 1, and their middle tempo, measured by experiments/station/heard.mjs. Measure again after a change of scales or tempi. */
export const HEARD = { ambient: [-1, -1, 61], lofi: [-0.86, -1, 75], postrock: [-0.27, -0.6, 85], sovietwave: [-0.05, -0.35, 101], pulse: [0.27, -0.32, 114], phonk: [-0.33, -0.25, 110], house: [-0.2, -0.18, 123], easy: [-0.33, -0.12, 118], synthpop: [0.03, -0.11, 111], citypop: [0.06, -0.11, 103], shoegaze: [-0.23, 0.09, 96], altrock: [0.36, 0.19, 122], dancepop: [0.25, 0.34, 125], acid: [0.52, 0.42, 135], arcade: [0.61, 0.5, 151], anime: [0.4, 0.57, 144], liquid: [0, 0.66, 172], hard: [0.18, 0.72, 160], trance: [0.38, 0.85, 138], jtrance: [0.37, 0.47, 145], breakcore: [0.19, 0.89, 178] };
const heard = g => HEARD[g] ?? [0, 0, 120], EVERY = EVERYWHERE, FIRST = EVERY.filter(g => !LATEST[g]), bell = r => (r() + r() + r() + r() - 2) * 1.732, scale = x => x / 50 - 1;
/** What can be tuned, 0 to 100 each: dark to light, calm to driven, how many of its bands have a singer, how often it comes back to the same bands, how often it leaves its genres. Left out: what the word says. */
export const TUNES = ['light', 'drive', 'voices', 'again', 'far'];
/** How well something suits, 1 to 0. No exponentials: browsers round them differently. */
const suits = (far, wide) => 1 / (1 + (far / wide) ** 2) ** 2;

/** Who a station is, without a song: { seed, air: [[genre, share], ...], strict, light, drive, voices, again, far, own: what the word alone says, so that no knob moves another one }. mix: genres that somebody has chosen, or none. */
function self({ seed, mix = [], tune = {} }) {
  const who = only();
  const D = name => dice(`${seed}|dial ${name}`), chosen = mix.length > 0, meant = g => (tune.light === undefined ? 1 : suits(HEARD[g][0] - scale(tune.light) * .8, .4)) * (tune.drive === undefined ? 1 : suits(HEARD[g][1] - scale(tune.drive) * .8, .35)) * (tune.voices === undefined ? 1 : 1 - Math.max(0, tune.voices / 60 - 2 / 3) * (1 - ((SINGS[g] ?? .02) / .5) ** 2));
  const from = f => D('home').weigh(FIRST.map(g => [g, homesOf('_')[g] * f(g)])), born = from(() => 1), mood = (k, i) => Math.round(50 + 50 * clamp(HEARD[born][i] * .6 + bell(D(k)) * .33, -.9, .9)), own = { light: mood('light', 0), drive: mood('drive', 1), voices: D('voices').weigh([[10, 1], [20, 2], [35, 2], [55, 1]]), again: D('again').weigh([[40, 1], [50, 2], [65, 2], [80, 1]]), far: chosen ? 0 : D('far').weigh([[0, 1], [10, 3], [20, 2], [35, 1]]) }, is = { ...own, ...tune }, keen = tune.light !== undefined || tune.drive !== undefined;
  let air; if (chosen) air = D('order').shuffle(EVERY.filter(g => mix.includes(g))).map(g => [g, mix.length === EVERY.length ? 1 : .25 + meant(g)]);
  else { const like = g => suits(HEARD[g][0] - scale(is.light) * .8, .7) * suits(HEARD[g][1] - scale(is.drive) * .8, .6) * meant(g), many = D('many').int(5, 6), next = g => nextOf(g, '_'); air = [[from(keen ? like : meant), .32]]; for (const share of [.22, .17, .12, .1, .07].slice(0, many - 1)) { const here = air.map(x => x[0]), left = FIRST.filter(g => !here.includes(g)); if (air.length > 2 && !left.some(g => meant(g) > .2)) break; air.push([D('genre ' + air.length).weigh(left.map(g => [g, like(g) * (here.some(h => next(h).includes(g) || next(g).includes(h)) ? 1 : .01)])), share]); }
    // a genre that came later takes the place of one of those, by dice of its own, so that a station without it stays what it was: rather where its neighbours are, and where the mood is right
    for (const g of Object.keys(LATEST)) { if (who === 'men' && NO_MEN.includes(g)) continue; const r = D('later ' + g), here = air.map(x => x[0]), near = here.filter(h => LATEST[g].next.includes(h)).length; if (!r.chance(Math.min(.8, (.06 + .1 * near) * Math.min(1.6, 2 * like(g))))) continue; const i = r.chance(.25) ? 0 : r.int(1, air.length - 1); air[i] = [g, air[i][1]]; } }
  const all = air.reduce((s, x) => s + x[1], 0); return { seed, chosen, keen, air: air.map(([g, w]) => [g, w / all]), ...is, own, who };
}

// ---------------------------------------------------------------- who plays
/** Singers can be switched off in the page, and a station plays the same songs without them: so it is put together as if they were on. */
const sung = (make, who) => { const was = globalThis.SINGERS; globalThis.SINGERS = who || true; try { return make(); } finally { globalThis.SINGERS = was; } };
const lightOf = (genre, light) => heard(genre)[0] + .6 * light, driveOf = (genre, drive) => heard(genre)[1] + .3 * drive;
/** How far a mood lies from that of the station. */
const off = (S, genre, m) => Math.abs(lightOf(genre, m.light) - scale(S.light) * .8) + .8 * Math.abs(driveOf(genre, m.drive) - scale(S.drive) * .8);
/** Everybody who is not a regular can only be met in every third hour, always the same third. So nobody new comes back within the hour, and no hour has to know who was in the one before. */
const third = id => dice(`${id}|dial third`).int(0, 2);
/** Their albums in the genres of the station. */
const eligible = (S, who) => who.albums.filter(a => a.kind !== 'remix' && S.air.some(([g]) => g === (a.home ?? who.home)));
/** Somebody who lives in a genre, the one of a few that suits the station best. b: the hour, for those who are not regulars. */
function meet(S, genre, name, not, tries = 6, b) {
  const v = S.voices / 100, sings = dice(`${S.seed}|dial ${name} sings`).chance(v > .95 ? 1 : v * Math.min(1.6, .4 + 2 * (SINGS[genre] ?? 0))), r = dice(`${S.seed}|dial ${name} ${genre}`); let best = null, least = 1e9;
  for (let i = 0, k = 0; i < (S.keen ? 2 : 1) * tries && k < 4000; k++) { const id = idOf(named(r, !!LATEST[genre])); if (homeOf(id) !== genre || not.has(id) || b !== undefined && third(id) !== b % 3 || k < 2000 && genre in SINGS && !(SINGS[genre] > .9 && v > .05) && (S.who && hasSinger(id, genre) ? !sings || !hasSinger(id, genre, S.who) : hasSinger(id, genre) !== sings)) continue; i++; const who = artist(id), p = who.temper.path, q = off(S, genre, { light: p.reduce((s, x) => s + x.light, 0) / p.length, drive: p.reduce((s, x) => s + x.drive, 0) / p.length })  + (b === undefined ? .5 * Math.max(0, 4 - eligible(S, who).length) : 0) + r() * .3; if (q < least) { least = q; best = id; } }
  return best;
}
/** How many of 16 places belong to the bands it knows. */
const known = again => HOUR * (again < 50 ? .014 * again : .7 + .006 * (again - 50));
/** The bands it knows: [{ id, genre, rate: songs an hour, at: where in their round they begin }]. The first ones are on every hour, the last ones every second or third. */
function regulars(S) {
  if (!S.again) return []; const many = Math.max(Math.round(15 - .06 * S.again), Math.min(20, S.air.length)), W = Array.from({ length: many }, (_, i) => 1 / (i + 6)), all = W.reduce((a, b) => a + b, 0), had = {}, seen = new Set();
  return W.map((w, i) => { const rate = Math.min(2.5, w / all * known(S.again)), genre = S.air.map(([g, share]) => [g, share - (had[g] ?? 0)]).sort((a, b) => b[1] - a[1])[0][0]; had[genre] = (had[genre] ?? 0) + w / all; const id = meet(S, genre, 'regular ' + i, seen); seen.add(id); return { id, genre, rate, at: dice(`${S.seed}|dial regular ${i} at`)() }; });
}

// ---------------------------------------------------------------- what they play
/** Where the albums of a band stand in the order in which this station takes them. Not all: the ones that suit it. */
function shelf(S, id) { const who = artist(id), can = eligible(S, who), all = can.length ? can : who.albums.slice(0, 1), by = all.map(a => ({ n: a.n, q: off(S, a.home ?? who.home, who.temper.path[a.n - 1]) })).sort((a, b) => a.q - b.q); return dice(`${S.seed}|dial ${id} albums`).shuffle(by.slice(0, S.keen ? Math.max(3, Math.ceil(by.length * .5)) : Math.max(4, Math.ceil(by.length * .7))).map(a => a.n)); }
const FRONT = { single: 3, climb: 1.8, opening: 1.3, portrait: 1.2, centre: .8, trip: .8 };
/** What one hears of an album, in turn: [[song], [song], [opening, farewell], ...]. A song that brings back the theme of another comes right after that one, or not at all. Interludes stay on the album. */
function units(S, id, n) {
  const d = disc(id, n), home = d.home, here = new Set([...S.air.map(x => x[0]), ...(S.chosen ? [] : [home])]), first = d.songs.find(s => s.theme), fit = d.songs.filter(s => here.has(s.genre) && s.role !== 'interlude'), all = fit.length ? fit : d.songs.filter(s => s.genre === home), sings = all.filter(s => s.options.voice), some = S.voices > 90 && sings.length > 2 ? sings : all, back = some.filter(s => s.theme && s !== first), alone = some.filter(s => !back.includes(s)), r = dice(`${S.seed}|dial ${id} ${n}`);
  const near = alone.map(s => ({ s, q: off(S, s.genre, s.mood) + (S.keen ? .1 : .3) * r() })).sort((a, b) => a.q - b.q).slice(0, S.keen ? Math.max(4, Math.ceil(alone.length * .5)) : Math.max(5, Math.ceil(alone.length * .7))).map(x => x.s), list = near.map(s => [[s], r() / (FRONT[s.role] ?? 1)]); const two = first && here.has(first.genre) && back.length ? [first, r.pick(back)] : null; if (two) list.push([two, r() * .8]);
  return list.filter(([L]) => !two || L === two || L[0] !== first).sort((a, b) => a[1] - b[1]).map(([L]) => L.map(s => ({ id, disc: n, n: s.n, role: s.role, genre: s.genre, light: lightOf(s.genre, s.mood.light), heat: heard(s.genre)[1] + .15 * s.mood.drive + .9 * Math.log2((s.options.tempo ?? heard(s.genre)[2]) / heard(s.genre)[2]), tempo: s.options.tempo ?? heard(s.genre)[2], marks: marksOf(s) })));
}
/** What one would notice twice: beginnings, endings and mixes that are not as usual, and the tricks of sovietwave. */
const marksOf = ({ genre, options: { seed, who } }) => [...new Set([...(who?.taste?.sign ? foretold(who.taste.sign, seed, genre) : []), ...(genre === 'sovietwave' ? Object.keys(tricksOf(seed) ?? {}) : [])])];
/** So many songs lie between two that do the same, if it can be done, and what it costs if not. The tape that is stopped and the small radio were what got old first. */
const APART = { halt: [6, 8], radio: [10, 8], voice: [7, 2], beeps: [7, 2] }, OTHERS = [5, .8], apart = m => APART[m] ?? OTHERS;
/** What a band plays the k-th time it is on: another album every time, and nothing twice before all of it was on. pairs: may it be two songs. */
function turn(M, id, k, pairs) { const L = M.shelf(id), U = M.units(id, L[k % L.length]), i = Math.floor(k / L.length), u = U[i % U.length]; return pairs ? u : u.slice(0, 1); }

/** Whose turn it is in hour b, without looking at a song: at: where in the hour that would be, before and next: where the turns around it are. */
const turns = ({ cast }, b) => cast.flatMap(c => { const out = [], when = k => ((k + 1 - c.at) / c.rate - b) * HOUR; for (let k = Math.floor(b * c.rate + c.at); k < Math.floor((b + 1) * c.rate + c.at); k++) out.push({ id: c.id, k, at: when(k), before: when(k - 1), next: when(k + 1) }); return out; });
/** What opens hour b: one of the turns, a strong song if there is one among three, by nobody who was on just before. The hour before asks for this, so it may cost three albums and not sixteen. undefined: there are no regulars. */
function opener(M, b) { const r = dice(`${M.S.seed}|dial opens ${b}`), all = turns(M, b), can = all.filter(t => t.before <= -5), some = r.shuffle(can.length ? can : all).slice(0, 3); return some.length ? r.weigh(some.map(t => { const u = turn(M, t.id, t.k, true); return [{ ...t, songs: u }, (u.length > 1 ? .1 : FRONT[u[0].role] ?? .6) * (u.some(s => s.marks.some(m => apart(m)[0] > 5)) ? .3 : 1)]; })) : undefined; }
/** The songs of hour b, the one that opens it first and the others in no order: [{ songs: [one or two], id, at, before, next: of turns(), as: 'regular', 'new', 'guest' or 'away' }]. */
function cards(M, b) {
  const { S, cast } = M, r = dice(`${S.seed}|dial hour ${b}`), out = [], add = (id, songs, more) => out.push({ id, songs, as: more }), size = () => out.reduce((s, u) => s + u.songs.length, 0), often = S.air.length < EVERY.length ? S.far * .08 : 0, away = Math.floor((b + 1) * often + M.phase) - Math.floor(b * often + M.phase);
  let pairs = 0; const first = M.opener(b); for (const t of [...(first ? [first] : []), ...turns(M, b).filter(t => t.id !== first?.id || t.k !== first.k)]) { if (size() + away >= HOUR) continue; const u = turn(M, t.id, t.k, pairs < 1 && size() + away < HOUR - 1); if (u.length > 1) pairs++; out.push({ ...t, songs: u, as: 'regular' }); }
  const seen = new Set(cast.map(c => c.id)), here = S.air.map(x => x[0]), neighbour = here.flatMap(g => nextOf(g, '_')).filter(g => EVERY.includes(g) && !here.includes(g));
  for (let i = 0; i < away && size() < HOUR; i++) { const genre = neighbour.length && r.chance(.6) ? r.pick(neighbour) : r.pick(FIRST.filter(g => !here.includes(g))), id = meet(S, genre, `hour ${b} away ${i}`, seen, 4, b); seen.add(id); add(id, abroad(S, id, genre), 'away'); }
  // of those it does not know, one is on twice an hour: a name heard once is hardly heard
  for (let i = 0; size() < HOUR; i++) { const genre = r.weigh(S.air), id = meet(S, genre, `hour ${b} new ${i}`, seen, 5, b), left = HOUR - size(); seen.add(id); const twice = !i && left > 2 && S.again > 0, one = turn(M, id, 0, false); add(id, one, twice ? 'guest' : 'new'); if (twice) add(id, turn(M, id, 1, false), 'guest'); }
  return out;
}
/** Somebody from a genre that is not on the air: their own song, whatever the station thinks. */
const abroad = (S, id, genre) => units({ ...S, chosen: true, air: [[genre, 1]] }, id, 1)[0].slice(0, 1);

// ---------------------------------------------------------------- in what order
/** What it costs to go from one song to the next: a jump in how driven, how light and how fast. Half and double tempo are related, but not the same. */
const jump = (x, y) => { const t = (a, b) => 2 * Math.abs(a - b) / (a + b), by = Math.min(t(x.tempo, y.tempo), .2 + t(x.tempo * 2, y.tempo), .2 + t(x.tempo, y.tempo * 2)); return Math.abs(x.heat - y.heat) + .5 * Math.abs(x.light - y.light) + 1.2 * Math.max(0, by - .06); };
/** The same band again after so many songs: from six on it costs nothing. */
const soon = d => d >= 6 ? 0 : (6 - d) * 1.2 + (d < 4 ? (4 - d) * 4 : 0);
/** An hour put in order: it opens with a strong song, songs follow from each other, nobody is on twice within five songs, a band comes when its turn is, somebody new stands between bands one knows, and now and then one song is meant to be a contrast. */
function ordered(M, b) {
  const { S } = M, U = M.cards(b), r = dice(`${S.seed}|dial order ${b}`), after = (M.opener(b + 1) ?? M.cards(b + 1)[0]).songs[0], turnAt = r.chance(.7) ? r.int(5, 11) : 99, at = U.map(u => u.at ?? r.range(2, HOUR));
  const cost = L => { let sum = 0, p = 0, same = 0, was = null, strange = false; const last = {}, next = {}, seen = {}, noted = (s, p) => { for (const m of s.marks) { const [far, price] = apart(m), d = p - (seen[m] ?? -99); if (d < far) sum += price * (1 + (far - d) / far); else if (far > 5 && p < HOUR && (p < far / 2 - 1 || p > HOUR - far / 2)) sum += .15 * price; seen[m] = p; } }; for (const i of L) { const u = U[i]; if (strange && u.as !== 'regular') sum += .3; strange = u.as !== 'regular'; if (u.at !== undefined) sum += .15 * Math.abs(p + 1 - u.at); if (u.id in last) sum += soon(p - last[u.id]); else if (u.before !== undefined) sum += soon(p + 2 - u.before); for (const s of u.songs) { if (was && !(s === u.songs[1])) { const j = jump(was, s); sum += p === turnAt ? 1.5 * Math.max(0, .9 - j) : j; } noted(s, p); same = was?.genre === s.genre ? same + 1 : 0; sum += same > 1 ? 1.2 : same * .15; was = s; p++; } last[u.id] = p - 1; if (u.next !== undefined) next[u.id] = u.next; } for (const id in next) if (next[id] > HOUR && id !== after.id) sum += soon(next[id] - 1 - last[id]); if (after.id in last) sum += soon(HOUR - last[after.id]); noted(after, HOUR); return sum + .7 * jump(was, after); };
  let L = U.map((_, i) => i).sort((x, y) => x && y ? at[x] - at[y] : x - y); let now = cost(L);
  for (let round = 0; round < 40; round++) { let best = null, least = now - 1e-9; for (let i = 1; i < L.length; i++) for (let j = 1; j < L.length; j++) { if (i === j) continue; const T = [...L]; if (j > i) [T[i], T[j]] = [T[j], T[i]]; else T.splice(j, 0, T.splice(i, 1)[0]); const c = cost(T); if (c < least) { least = c; best = T; } if (j > i + 1) { const V = [...L]; V.splice(j, 0, V.splice(i, 1)[0]); const d = cost(V); if (d < least) { least = d; best = V; } } } if (!best) break; L = best; now = least; }
  return L.flatMap(i => U[i].songs.map((s, k) => ({ id: s.id, disc: s.disc, n: s.n, as: U[i].as, ...(k && { back: true }) })));
}

// ---------------------------------------------------------------- the station
const shelves = new Map(), latest = (map, key, most, make) => { let x = map.get(key); if (x) map.delete(key); else x = make(); map.set(key, x); if (map.size > most) map.delete(map.keys().next().value); return x; };
/** Its settings as words of a code: only what somebody has changed. */
export const tuned = ({ mix = [], tune = {} }) => [...(mix.length === EVERY.length ? ['all'] : EVERY.filter(g => mix.includes(g))), ...TUNES.filter(k => tune[k] !== undefined).map(k => k + tune[k])];
export const keyOf = st => [st.seed, ...tuned(st), ...(only() ? [only()] : [])].join('-');
const made = st => latest(shelves, keyOf(st), 30, () => { const M = { S: self(st), phase: dice(`${st.seed}|dial away`)() }, on = make => sung(make, M.S.who), keep = (most, make) => { const map = new Map(); return (...k) => latest(map, k.join(' '), most, () => make(...k)); }; let cast; Object.defineProperty(M, 'cast', { get: () => cast ??= on(() => regulars(M.S)) }); M.shelf = keep(200, id => shelf(M.S, id)); M.units = keep(200, (id, n) => units(M.S, id, +n)); M.opener = keep(12, b => on(() => opener(M, +b))); M.cards = keep(12, b => on(() => cards(M, +b))); M.hour = keep(12, b => on(() => ordered(M, +b))); return M; });
/** Who a station is: { air, light, drive, voices, again, far, own, cast: its regulars, the most frequent first }. */
export const station = st => { const M = made(st); return { ...M.S, cast: M.cast }; };
/** A name for a station that nobody has asked for by a word: "Borrowed Teaspoon" is the word borrowedteaspoon. A word has 24 letters at most (code.js). */
export const invented = random => { const pick = L => L[Math.floor(random() * L.length)]; for (;;) { const w = joined(pick(STATIONS[0]), pick(STATIONS[1])); if (w.length <= 24) return w; } };
const joined = (a, b) => (a + b).toLowerCase().replace(/[^a-z]/g, ''); let spelt = null;
/** How the word of a station is written. */
export const written = seed => { if (!spelt) { spelt = new Map(); for (const a of STATIONS[0]) for (const b of STATIONS[1]) spelt.set(joined(a, b), `${a} ${b}`); } return spelt.get(seed) ?? seed; };
/** The same without its regulars, who take a moment to find. */
export const character = st => made(st).S;
/** What a station plays at place n: { id, disc, n, as, back: it brings back the theme of the song before }. */
export const place = (st, n) => made(st).hour(Math.floor((n - 1) / HOUR))[(n - 1) % HOUR];
