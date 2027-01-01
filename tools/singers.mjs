// Who sings on the page and how: singers of the radio. tools/build.mjs asks dressed() of radio/v2/styles.js for all of them, so a number that is changed there or in src/styles.js is on the page after the next build and nothing is copied.
// The older voices of the page are entries of VOICES in src/index.js and know nothing of this.
import fs from 'node:fs'; import { dressed } from '../radio/v2/styles.js'; import { clamp } from '../src/dsp.js'; import { VOICES } from '../src/index.js'; import { ofSinger } from '../src/stream.js'; import { forSong } from '../src/taught.js';
/** People who were heard and liked, blind ("From note to note"). who: which of the people in the space of the mouths (src/mouths.js); seed and size: their manners. genre: how somebody sings comes with it, see WAYS and manner() in styles.js. home: the middle note where they are at ease. second: who sings along with them, always somebody else. */
export const SINGERS = {
  bright: { title: 'Bright voice', voice: 'clear', seed: 559, size: 1, genre: 'synthpop', home: 67, second: 'warm', who: { kind: 'high', seed: 3, breath: 2.2 } },               // Rain
  warm: { title: 'Warm voice', voice: 'natural', seed: 616, size: .976, genre: 'breakcore', home: 63, second: 'soft', who: { kind: 'warm', seed: 3, breath: 2.2 } },            // One long hair
  soft: { title: 'Soft voice', voice: 'natural', seed: 276, size: .999, genre: 'easy', home: 61, second: 'deep', who: { kind: 'warm', seed: 1, breath: 3 } },                   // The pillow song
  deep: { title: 'Deep voice', voice: 'clear', seed: 505, size: .991, body: 'man', genre: 'synthpop', home: 54, second: 'soft', who: { kind: 'man', seed: 1, breath: 1 } },     // The man
};
/** What the singers have to know about a tune. shift: half steps by which everything moves for somebody, so that the tune lies where they are at ease. breaths: [line, syllable] where a new breath begins inside a written line. sections, in beats, and mood as in the radio. stress: heavy and light syllables, line by line. reach: times how early somebody leaves a note for the next lower one (inflect.js): made for notes of .3 s and more, and two thirds of the Formula are eighths of .2 s, whose middle was then already on the next one. foreign: the words are not English, so nothing is swallowed inside them.
 *  was: who sang it before, whose level against the band everybody keeps (tools/vox.mjs). */
const FORMULA = { bar: 4, foreign: true, sections: [{ t: 16, d: 32, role: 'a', n: 1 }, { t: 48, d: 32, role: 'c', n: 1 }, { t: 80, d: 32, role: 'c', n: 2, last: true }], shift: { bright: -3, warm: 5, soft: 1, deep: -5 } };
export const SUNG = {
  daisy: { who: 'warm', was: 'low', bar: 3, breaths: [[0, 4], [1, 4], [4, 4]], stress: '1010100101 0110100101 01001010 0101010 0011010100100101', sections: [{ t: 12, d: 48, role: 'a', n: 1 }, { t: 60, d: 24, role: 'l', n: 1 }, { t: 84, d: 24, role: 'c', n: 1, last: true }], mood: { light: .5, drive: .1, near: 0, unease: 0 }, shift: { bright: 0, warm: -4, soft: 4, deep: -3 } },
  formula: { who: 'bright', was: 'idol', ...FORMULA, reach: .25, mood: { light: .3, drive: .5, near: -.2, unease: 0 } },
  ballad: { who: 'bright', was: 'natural', ...FORMULA, mood: { light: -.1, drive: -.5, near: .4, unease: 0 } },
  moon: { over: 7, bar: 4, reach: .5, sections: [{ t: 7, d: 32, role: 'a', n: 1 }, { t: 39, d: 33, role: 'a', n: 2 }, { t: 72, d: 32, role: 'c', n: 1 }, { t: 104, d: 32, role: 'c', n: 2, last: true }, { t: 136, d: 22, role: 'out', n: 1 }], mood: { light: .1, drive: -.3, near: .5, unease: 0 } },   // written for three of them, so nobody else sings it. over: dB of a lead over the band
};
const VOX = new URL('vox.json', import.meta.url), LEVEL = fs.existsSync(VOX) ? JSON.parse(fs.readFileSync(VOX, 'utf8')) : {}, median = a => a.toSorted((x, y) => x - y)[a.length >> 1], round = (x, n = 4) => +x.toFixed(n);
/** How strong a place in the bar is, 0 to 1, as strength() in radio/v2/fitted.js has it. */
const beat = (t, bar) => { const on = m => Math.abs(t / m - Math.round(t / m)) * m < .09; return on(bar) ? 1 : bar === 4 && on(2) ? .8 : on(1) ? .5 : on(.5) ? .2 : 0; };
/** The words of a tune as those of the radio are: a syllable that ends its word ends in a space, a line is what is sung in one breath, and its last note leaves time for the next one. */
function written(words, { bar, breaths = [], stress, foreign }, spb) {
  const heavy = stress ? [...stress.replaceAll(' ', '')].map(Number) : words[0].heavy !== undefined && words.map(n => n.heavy); if (heavy && heavy.length !== words.length) throw Error('a stress for every syllable');
  const first = words.map((n, i) => { const o = words[i - 1], at = words.slice(0, i).filter(x => x.line === n.line).length; return !o || o.line !== n.line || breaths.some(([l, s]) => l === n.line && s === at); }), W = words.map((n, i) => { const x = words[i + 1], end = !x || first[i + 1], left = x ? (x.t - n.t - n.d) * spb : 9, rest = x && x.t - n.t - n.d > 1e-3;
    return { t: n.t, d: end && n.d * spb > .5 ? n.d - clamp(.32 - left, 0, .25 * n.d * spb) / spb : n.d, key: n.key, vel: n.vel, ph: n.ph, text: foreign ? n.text + (rest || end ? ' ' : '') : n.text.endsWith('-') ? n.text.slice(0, -1) : n.text + ' ', beat: beat(n.t, bar), ...(heavy && { heavy: heavy[i] }) }; });
  return { words: W, lines: W.filter((_, i) => first[i]).map(n => ({ t: n.t, text: '', ...(foreign && { means: '-' }) })) };
}
/** One singer and what they sing: { v: the finished voice, words }. up: 0 or 12, whichever is nearer to where they are at ease. */
function cast(id, words, song, tune, shift = 0, fixed) {
  const { voice, seed, size, body, genre, home, who } = SINGERS[id], spb = 60 / song.BPM, { words: W, lines } = written(words, tune, spb), was = [globalThis.STYLES, globalThis.TYPICAL, globalThis.HUMAN]; globalThis.STYLES = globalThis.TYPICAL = globalThis.HUMAN = true;
  try { const s = dressed({ bpm: song.BPM, beats: song.BEATS, wet: 1, voice, words: W, notes: [], singer: { voice, seed, size, who, ...(body ? { body } : { high: true }) }, info: { genre, lines, sections: tune.sections } }, tune.mood), mid = median(W.map(n => n.key)) + shift, up = fixed ?? (Math.abs(mid + 12 - home) < Math.abs(mid - home) ? 12 : 0); if (tune.reach) s.singer.inflect = { ...s.singer.inflect, reach: round(s.singer.inflect.reach * tune.reach) }; return { v: forSong({ ...ofSinger(VOICES[voice], s.singer), up, shift }, s.words), words: s.words }; }
  finally { [globalThis.STYLES, globalThis.TYPICAL, globalThis.HUMAN] = was; }
}
/** The parts of a song that says itself who sings what: [{ id, v, words, under }]. */
export const parts = (name, song) => song.cast().map(({ id, words, under = 0 }) => ({ id, under, said: words, ...cast(id, words, song, SUNG[name], 0, 0) }));
/** Everybody who can sing a tune: { bright: { v, words, second: { id, v, words } }, ... }. */
export const casts = (name, song) => { const tune = SUNG[name], words = song.lyrics(), low = song.harmony?.(); return Object.fromEntries(Object.keys(SINGERS).map(id => { const shift = tune.shift[id], by = SINGERS[id].second; return [id, { ...cast(id, words, song, tune, shift), ...(low && { second: { id: by, ...cast(by, low, song, tune, shift) } }) }]; })); };
/** For the page. voices: the finished singers. tunes: { formula: { words, harmony: what each word has besides (heavy, beat, arc, inner, quiet), who: by whom, sung: { bright: { shift, up, vox, own: habits that belong to this tune, d: how long each word is held, second: { id, ... } } } } }, and for a song with parts { cast: [{ id, up, shift, vox, own, words }] }. */
export function forPage(songs) {
  const voices = {}, tunes = {}, plain = ({ taught, inflect, ...habits }) => habits;
  for (const [name, song] of Object.entries(songs)) { const marks = L => L.map(({ ph, heavy, beat, arc, inner, quiet, held }) => ({ ph, ...(heavy !== undefined && { heavy }), beat, arc, ...(inner && { inner }), ...(quiet && { quiet }), ...(held && { held }) }));
    const put = (id, { v, words }) => { const { up, shift, ...rest } = v, { span: at, ...mouths } = v.mouths, span = at.map(k => k - 12 * (SINGERS[id].body !== 'man') + up + shift), own = { title: SINGERS[id].title, ...rest, mouths, habits: plain(v.habits) }, text = JSON.stringify(own); if (voices[id] && JSON.stringify(voices[id]) !== text) throw Error(`${id} is not the same person in ${name}`); voices[id] = own; return { shift, up, span, own: { taught: v.habits.taught, inflect: v.habits.inflect }, d: words.map(n => round(n.d)) }; };
    if (song.cast) { tunes[name] = { cast: parts(name, song).map((p, i) => { const { d, ...how } = put(p.id, p), M = marks(p.words); return { id: p.id, ...how, vox: LEVEL[name]?.[i] ?? .8, words: p.words.map(({ ph, vel, t, key }, j) => ({ ph, vel, t, key, d: d[j], ...M[j] })) }; }) }; continue; }
    const C = casts(name, song), sung = Object.fromEntries(Object.entries(C).map(([id, c]) => [id, { ...put(id, c), vox: LEVEL[name]?.[id]?.[0] ?? .85, ...(c.second && { second: { id: c.second.id, ...put(c.second.id, c.second), vox: LEVEL[name]?.[id]?.[1] ?? .4 } }) }])), one = Object.values(C)[0]; tunes[name] = { who: SUNG[name].who, words: marks(one.words), ...(one.second && { harmony: marks(one.second.words) }), sung }; }
  return { voices, tunes };
}
