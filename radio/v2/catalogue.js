// Who there is, what they made, and where it is. Everything can be computed from its address alone, at once, without composing anything:
//   somebody('fern')     an artist, with a list of their albums
//   disc('fern', 3)      their third album, with a list of its songs
//   piece('fern', 3, 5)  the fifth song on it: compose(piece.options) plays it
//   track('rainy', 12)   what plays at place 12 of a station. A station has regulars, so one meets people again
import { clamp, dice } from './theory.js';
import { SAYS, album, artist, familyFor, homeOf } from './artist.js';
import { HOMES, LATEST, homesOf } from './career.js';
import { CAST } from './cast.js';
import { WORLDS, nextOf, record, remixed } from './record.js';
import { known } from './signature.js';
import { moods } from './temper.js';
import { SINGING, only, singing, voiced } from './singers.js';
import { SCENES } from './scenes.js';
import { GENRES } from './genres.js';
import { idOf, isName, named as naming } from './names.js';
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789', shelf = new Map();
/** Computed once, the latest 300 are kept, with singers and without. */
const kept = (what, make) => { const key = (singing() ? '+' + only() : '') + what; let x = shelf.get(key); if (x) shelf.delete(key); else x = make(); shelf.set(key, x); if (shelf.size > 300) shelf.delete(shelf.keys().next().value); return x; };
const person = id => kept('p ' + id, () => artist(id)), round = x => +x.toFixed(3), names = Object.keys(WORLDS);

/** The artist as they were while they made album n, with what record() wants to know: the genre they live in now, and what their names are about. */
export function maker(id, n) {
  const who = album(person(id), n), { taste: T, gear } = who, lean = k => (T.lean[k][0] - .5) * T.lean[k][1], worlds = dice(`artist|${id}|worlds`).shuffle(names), near = who.scene && SCENES[who.scene.name].words;
  // the first albums of somebody who lives somewhere are named after that place, the later ones still have things from it
  if (near) worlds.splice(0, worlds.length, ...worlds.filter(w => near.includes(w)), ...worlds.filter(w => !near.includes(w)));
  const { kind, home = who.home, rough } = who.albums[n - 1];
  return { ...who, home, ...(rough && { rough }), ...(kind === 'bare' && { few: true }), colour: T.lean.rich[0], dense: round(lean('density') * .25), fond: gear.fond * .5, kit: familyFor(gear, CAST[home]?.kit), worlds: [worlds[(n - 1) % (worlds.length - 1)], near && n > near.length ? worlds[n % near.length] : worlds.at(-1)] };
}
/** What a genre calls its version of somebody else's song. */
const MIXES = { house: 'House', trance: 'Trance', acid: 'Acid', liquid: 'Liquid', breakcore: 'Breakcore', ambient: 'Ambient', dancepop: 'Dance', synthpop: 'Synth', lofi: 'Late', sovietwave: 'Orbit', arcade: 'Arcade', shoegaze: 'Loud' };
/** Songs of earlier albums, each played by another band. A song is not played by one from its own genre, nor by the same twice in a row. */
function others(id, n, { kind, of }, name) {
  const r = dice(`arc|${id}|album ${n} remix`), from = of.flatMap(k => disc(id, k).songs.filter(s => ['single', 'climb', 'portrait', 'night', 'trip', 'opening', 'thaw'].includes(s.role)).map(s => ({ ...s, disc: k }))), some = r.shuffle(from).slice(0, clamp(from.length, 5, 7)), last = disc(id, of.at(-1)).title; let was = null;
  const songs = some.map((s, i) => { const genre = was = r.pick(Object.keys(MIXES).filter(g => g !== s.genre && g !== was)), { feel, tempo, form, secs } = remixed(`${id}-${n}-${i + 1}`, genre, s.secs), way = r.pick(['Version', 'Mix', 'Mix', 'Rework']), title = [`${s.title} (${MIXES[genre]} ${way})`, `${s.title} (${MIXES[genre]} Mix)`, `${s.title} (Mix)`].find((t, i) => i === 2 || t.length < 62); return { n: i + 1, role: 'remix', says: 'played by somebody else', title, genre, secs, theme: false, mood: s.mood, of: [s.disc, s.n], options: { seed: s.options.seed, genre, ...(feel && { feel }), tempo, who: { cover: s.options, record: { form, title, told: [`Another band plays “${s.title}”, from “${disc(id, s.disc).title}”.`] } } } }; });
  return { seed: `${id}-${n}`, title: r.pick([`${last}, Taken Apart`, 'Other People\'s Hands', `${last} in Other Rooms`]), home: disc(id, of.at(-1)).home, secs: songs.reduce((s, x) => s + x.secs, 0), songs, id, n, artist: name, kind, of };
}
/** Album n of an artist: what record() says, and { id, n, artist: name, kind }. quotes: the song of their first album whose theme it has again. */
export const disc = (id, n) => kept(`d ${id} ${n}`, () => { const who = maker(id, n), a = who.albums[n - 1]; if (a.kind === 'remix') return others(id, n, a, who.name);
  // the theme of the first album, as it was then: their taste has moved since
  const t = a.kind === 'return' && disc(id, 1).songs.find(s => s.theme), { home, ...by } = t ? t.options.who.record.by : {}, d = record(`${id}-${n}`, { artist: who, ...(t && { quoted: { by: { ...by, taste: t.options.who.taste }, title: t.title } }) }); return { ...d, id, n, artist: who.name, kind: a.kind, ...(t && d.songs.some(s => s.theme) && { quotes: t.title }) }; });
/** Song k of album n: what the album says about it, and { id, album: its title, disc: n, artist: name }. */
export function piece(id, n, k) { const d = disc(id, n), s = d.songs[k - 1]; return s && { ...s, id, disc: n, album: d.title, artist: d.artist }; }

const named = g => GENRES[g].name.toLowerCase(), KIND = { first: () => 'the first one', settled: () => 'more of what they do', onward: () => 'a step further', departure: () => 'a change of direction', home: () => 'back to where they began', rough: () => 'the first one, made in a hurry', polished: () => 'nobody was in a hurry this time', quiet: () => 'a quiet one', bare: () => 'fewer players, first takes', pivot: d => `they play ${named(d.home)} now`, return: d => d.quotes ? `${named(d.home)} again, and the theme of their first album` : 'back to where they began', remix: d => `songs from ${d.of.map(k => `“${disc(d.id, k).title}”`).join(' and ')}, played by others` };
/** What can be said about somebody's taste, liked and disliked. Only what is found again in the finished songs: leaps and range are not, because the chords and the instrument decide about them too. */
const TASTE = [['contour', 'rise', 'tunes that climb', 'tunes that fall'], ['contour', 'same', 'notes said twice', 'a new note every time'], ['contour', 'turns', 'tunes that wind', 'tunes that go straight'], ['beat', 'off', 'notes beside the beat', 'notes on the beat'], ['beat', 'busy', 'many notes', 'few notes'], ['beat', 'late', 'phrases that start after the beat', 'phrases that start on the beat'], ['chords', 'minor', 'minor chords', 'major chords'], ['chords', 'still', 'chords that stay', 'chords that keep moving'], ['chords', 'over', 'chords over another bass note', 'chords on their own root'], ['chords', 'home', 'coming home often', 'staying away from home']];
export function likes(who) {
  const { taste: T } = who, seen = TASTE.map(([topic, k, more, less]) => { const x = T[topic][k]; return { x: Math.abs(x) * T.firm[topic] / Math.sqrt(Object.values(T[topic]).reduce((s, v) => s + v * v, 0) || 1), says: x > 0 ? more : less, topic, k, up: x > 0 }; }).filter(o => o.x > .75).sort((a, b) => b.x - a.x);
  return seen.slice(0, 3);
}
/** An artist: { id, name, home, albums: [{ n, title, kind, says, songs, secs, next }], likes, habits, near: genres they visit, mood, singer: what the page says about them }. */
export function somebody(id) {
  id = String(id); return kept('s ' + id, () => { const who = person(id), albums = who.albums.map(({ n, kind }) => { const d = disc(id, n); return { n, title: d.title, kind, says: KIND[kind](d), songs: d.songs.length, secs: d.secs }; });
    const mood = moods(who.temper.path), { singer } = who; return { id, name: who.name, home: who.home, ...(mood && { mood }), ...(singer && { singer: `${voiced(singer)} sings ${SINGING[singer.way]}` }), genre: GENRES[who.home].name, albums, likes: [...(who.scene ? [SCENES[who.scene.name].says] : []), ...likes(who).map(o => o.says)], habits: [...known(who.sign), ...who.habits.map(h => SAYS[h.name])], near: nextOf(who.home, id).slice(0, 2) }; });
}

// ---------------------------------------------------------------- a station
/** All genres that have artists, in the order of version 1; and those of a station or an artist: the newer ones are only known where people have names. */
export const LIVING = Object.keys(GENRES).filter(g => HOMES[g]), EVERYWHERE = Object.keys(GENRES).filter(g => homesOf('_')[g]);
/** The genres of the older kinds of station, which are shuffled: one more, and every number would play something else. */
const SHUFFLED = EVERYWHERE.filter(g => !LATEST[g]);
export const livingFor = seed => isName(String(seed ?? '')) ? SHUFFLED : LIVING;
const REGULARS = 3;
/** Number j among the people of a genre that a station knows. A station whose seed begins with _ knows people by name (names.js), older ones by six letters. */
const member = (seed, genre, j) => kept(`m ${seed} ${genre} ${j}`, () => { for (let k = 0; ; k++) { const r = dice(`${seed}|v2 ${genre} ${j} ${k}`), id = isName(seed) ? idOf(naming(r, !!LATEST[genre])) : Array.from({ length: 6 }, () => r.pick(LETTERS)).join(''); if (homeOf(id) === genre) return id; } });
/** Who else one might like: four artists, two from the same genre and two from the genres next to it. Always the same four. */
export const neighbours = id => { const { home, near } = somebody(id), out = []; for (const [g, j] of [[home, 0], [near[0], 0], [home, 1], [near[1], 0], [home, 2]]) { const x = homesOf(id)[g] && member(isName(id) ? '_near ' + id : 'near ' + id, g, j); if (x && x !== id && out.length < 4) out.push(x); } return out; };
/** Somebody for tools and tests that go through many people until they have enough from a genre: number i with this word. A genre that came later has names of its own. */
export const anybody = (genre, word, i) => LATEST[genre] ? idOf(naming(dice(`${word} ${i}`), true)) : word + i;
const round_ = (seed, b) => dice(`${seed}|v2 round|${b}`).shuffle(livingFor(seed));
function genreAt(seed, n) { const K = livingFor(seed).length, b = Math.floor((n - 1) / K), i = (n - 1) % K, list = round_(seed, b); if (b && round_(seed, b - 1)[K - 1] === list[0]) [list[0], list[1]] = [list[1], list[0]]; return list[i]; }
/** The remixes on albums of the first regular of every genre: [{ id, disc, n, genre }]. */
const remixes = seed => kept('r ' + seed, () => livingFor(seed).flatMap(g => { const id = member(seed, g, 0); return person(id).albums.filter(a => a.kind === 'remix').flatMap(a => disc(id, a.n).songs.map(s => ({ id, disc: a.n, n: s.n, genre: s.genre }))); }));
/** What plays at place n of a station: a song by one of its regulars, or one time in four by somebody new, and now and then a remix of a regular from another genre. Always a song in the genre of the place. */
export function track(seed, n) {
  if (!(n >= 1)) return null; const genre = genreAt(seed, n), other = dice(`${seed}|v2 remix|${n}`); if (other.chance(.09)) { const L = remixes(seed).filter(x => x.genre === genre); if (L.length) { const x = other.pick(L); return { ...piece(x.id, x.disc, x.n), place: n }; } }
  const r = dice(`${seed}|v2 song|${n}`), id = member(seed, genre, r.chance(.25) ? 1000 + n : r.weigh([[0, 3], [1, 2], [2, 1.5]].slice(0, REGULARS))), albums = person(id).albums.length;
  let a = r.int(1, albums); while (!disc(id, a).songs.some(s => s.genre === genre)) a = a % albums + 1;   // somebody may have left the genre for an album; the first one is always in it
  const d = disc(id, a), s = r.weigh(d.songs.filter(s => s.genre === genre).map(s => [s, { single: 3, climb: 1.5, interlude: .3 }[s.role] ?? 1])); return { ...piece(id, d.n, s.n), place: n };
}
const step = (seed, n, by, mix) => { for (let p = n + by; p >= 1; p += by) if (mix.includes(genreAt(seed, p))) return track(seed, p); return null; };
/** The next song of these genres after place n (0: the first of all), and the one before it, or null. */
export const after = (seed, n, mix = livingFor(seed)) => mix.some(g => livingFor(seed).includes(g)) ? step(seed, n, 1, mix) : null;
export const before = (seed, n, mix = livingFor(seed)) => step(seed, n, -1, mix);
