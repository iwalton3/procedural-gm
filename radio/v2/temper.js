// The mood that somebody inhabits, and where it goes over a career. A temperament is a distribution: where somebody's songs lie on average (light, drive, near, unease) and how far they spread. Narrow and bright is cheerful, narrow and dark is sad, wide is an
// eclectic mix, and nobody is told which of those they are. The middle walks from album to album with a memory of its direction. The numbers follow real music (docs/research/try-mood.md, tools/mood/yardstick.py): the very bright and the very dark spread less
// than those in between, brightness and energy hardly hang together, brightness drifts over the years and energy does not. What makes a song uneasy: uneasy.js.
import { clamp, dice } from './theory.js';
import { LIKE } from './career.js';
import { isName } from './names.js';
const bell = r => (r() + r() + r() + r() - 2) * 1.732, round = (x, n = 2) => +x.toFixed(n), AXES = ['light', 'drive', 'near', 'unease'];
/** How far the middles of artists lie apart, and how much of that an album may move for somebody with roam 1. */
const FAR = { light: .34, drive: .42, near: .34, unease: .37 }, WALK = { light: 1, drive: .2, near: .6, unease: .8, width: .5 }, STEP = { settled: .5, onward: 1, departure: 1.8, home: 0 };
/** Ways to be uneasy. unsaid is not somebody's own: in blind listening it sounded as if something had been lost. */
const WAYS = ['beside', 'twin', 'pedal', 'open', 'seven', 'tape', 'absent'];
/** { path: [{ light, drive, near, unease, width }, one an album], two: a second mood they live in as well, ways: how likely each way to be uneasy is }. albums: those of artist.js. from: { light, drive, near } that where they live and what they play on already bring. */
export function temperament(id, albums, from = {}) {
  const D = name => dice(`temper|${id}|${name}`), c = Object.fromEntries(AXES.map(k => [k, bell(D(k)) * FAR[k]])); c.unease -= .1; c.light += from.light ?? 0; c.near += from.near ?? 0; c.drive += from.drive ?? 0;   // unease below 0: none at all, but it may come
  const loose = .32 * 3.4 ** D('width')(), wide = c => loose * (1 - .45 * Math.min(1, Math.abs(c.light) / .7)), roam = D('roam').weigh([[.02, .3], [.09, .34], [.17, .22], [.28, .14]]);
  // two centres: some artists live in two moods and hardly in between
  const two = D('two').chance(.15) ? { share: round(D('share').range(.3, .5)), light: round(-Math.sign(c.light) * D('other').range(.35, .7)), drive: round(D('other drive').range(-.5, .5)) } : null;
  const path = [], first = { ...c, open: 0 }, v = Object.fromEntries([...AXES, 'open'].map(k => [k, 0])), at = { ...first };
  for (const a of albums) { const like = LIKE[a.kind], r = D('album ' + a.n); if (a.n > 1) for (const k of Object.keys(v)) { const s = WALK[k === 'open' ? 'width' : k]; v[k] = .65 * v[k] + .76 * bell(r) * roam * s; if (like === 'home') { at[k] += .6 * (first[k] - at[k]); v[k] = 0; } else at[k] += v[k] * STEP[like]; if (k !== 'open' && Math.abs(at[k]) > .8) { at[k] = .8 * Math.sign(at[k]); v[k] *= -.5; } }
    const o = D(`only ${a.n}`), only = by => by * bell(o) * (like === 'departure' ? 1.7 : like === 'settled' ? .7 : 1), hurry = ['rough', 'bare'].includes(a.kind) ? .2 : 0, p = { light: at.light + only(.15), drive: at.drive + hurry + only(.14), near: at.near + only(.14), unease: at.unease * 1.15 + (at.unease > 0 ? only(.1) : 0), width: wide(at) * 2 ** at.open };   // and every album is a little its own
    path.push(a.kind === 'quiet' ? { light: round(clamp(p.light, -.85, .85)), drive: -.75, near: round(clamp(Math.max(p.near, .3), -.8, .8)), unease: round(clamp(p.unease, 0, 1)), width: .4 } : { light: round(clamp(p.light, -.85, .85)), drive: round(clamp(p.drive, -.85, .85)), near: round(clamp(p.near, -.8, .8)), unease: round(clamp(p.unease, 0, 1)), width: round(clamp(p.width, .25, 1.25)) }); }
  // two or three ways to be uneasy are somebody's own
  const liked = D('ways').shuffle(WAYS); return { path, ...(two && { two }), ways: { ...Object.fromEntries(liked.map((k, i) => [k, [3, 2.2, 1.6][i] ?? .45])), unsaid: .05 } };
}
/** Kinds of song have moods too: how much lighter and more driven each is than the others of its genre, measured in finished songs (experiments/persona/kinds.mjs). */
const KINDS = { easy: { bossa: [.5, 2.99], waltz: [-.29, -.14], swing: [.3, .7], ballad: [-.91, -5.75], rumba: [.4, 2.2] }, lofi: { rain: [.07, -2.39], jazz: [.21, 1.67], night: [-1.46, -3.1], dusk: [-.25, -2.31], morning: [.86, 2.62], chop: [.57, 3.51] }, house: { deep: [-1.98, -2.38], dub: [-.21, -.43], soulful: [.24, .15], raw: [-.23, .52], bassline: [1.26, -.45], classic: [.91, 2.59] }, sovietwave: { 'night drive': [.71, 4.4], orbit: [-1.42, -7.53], 'summer camp': [1.13, 1.89], waltz: [-.58, -.76], courtyard: [.05, 1.22], classic: [.11, .79] }, breakcore: { flood: [-1.12, -3.78], rage: [.5, -2.23], toy: [1.89, 7.84], ghost: [-.73, -2.04], classic: [-.55, .22] }, phonk: { drive: [2.01, 5.19], tape: [-1.55, -3.12], night: [-2.18, -8.89], club: [1.72, 6.83] }, postrock: { burn: [-.17, 1.16], waves: [.29, 2.21], wall: [-.19, -.47], ruin: [.17, 1.52], still: [-.6, -3.48], classic: [.5, -.94] }, shoegaze: { tide: [.14, 3.08], rush: [1.02, 8.9], undertow: [-.49, -4.76], haze: [-1.33, -11.74], classic: [.66, 4.52] }, ambient: { tides: [.64, 2.19], tape: [.14, -.02], room: [.07, -.75], wires: [-.24, -1.85], bells: [-.6, .44] }, pulse: { slipping: [.56, -.72], adding: [-.36, -2.03], canon: [-.82, -1.08], classic: [.62, 3.83] } };
/** What record() asks about album n: where does a song lie that plays this part? own: the part as in ROLES, arc: how light the album is at this point. The part moves a song as far as the artist is wide.
 *  Gives { light, drive, near, pace: of the tempo, unease, sure: how strictly the mode follows, where }. weigh(genre, kind, live, role): how much more likely a kind is, for artists who are found by name half by the album and half by this song, unless it is an uneasy one. */
export function moodOf(who, n) {
  const { path, two } = who.temper, p = path[n - 1] ?? path[0], all = {};
  const ask = ({ role, own, arc }) => all[role] ??= (() => {
    const r = dice(`temper|${who.seed}|${n}|${role}`), away = two && r.chance(two.share), j = () => bell(r) * (.05 + .07 * p.width), at = k => (away && two[k] !== undefined ? two[k] : p[k]), w = p.width * (away || two ? .7 : 1), m = Object.fromEntries(['light', 'drive', 'near'].map(k => [k, round(clamp(at(k) + w * (own[k] * .85 + (k === 'light' ? arc : 0)) + j(), -1, 1))])), u = p.unease > .04 ? clamp(p.unease * (1 + .5 * w * bell(r)), 0, 1) : r.chance(.04) ? r.range(.3, .6) : 0;
    // real artists are known by their energy and hardly by their tempo, so the tempo follows the song more than the artist. A quiet room or a slow song in the genre next door only where the mood asks for one
    return { ...m, pace: round(clamp(m.drive - .7 * at('drive') + .3 * bell(r), -1, 1)), unease: round(u), sure: round(2.6 * clamp(p.width ** -.7, .9, 2)), where: ['slow', 'quiet'].includes(own.where) && m.drive > -.35 ? 'home' : own.where }; })();
  ask.weigh = (genre, k, live, role) => { const x = KINDS[genre]?.[k], s = isName(String(who.seed)) && all[role], m = s && s.unease < .12 ? s : p, half = a => (p[a] + m[a]) / 2; return !x || live ? 1 : Math.exp(clamp(1.1 * clamp(x[0], -1.5, 1.5) * half('light') + .28 * clamp(x[1], -5, 5) * half('drive'), -2, 2) / Math.max(.5, p.width)); }; return ask;
}
/** How bright a scale sounds: major is above lydian, that is what listeners said (Temperley and Tan 2013). Not LIGHT in record.js, which the oldest artists and the levers of uneasy songs still go by. */
export const BRIGHT = { major: .8, lydian: .6, mixolydian: .25, dorian: -.35, minor: -.8 };
/** The scales of a genre in its own proportions, tilted by the mood: a song that is neither light nor dark takes them as the genre has them. Nearness on a ladder, which came before, gave half of all songs the two scales in its middle. */
export const scales = (modes, light, sure) => modes.map(([m, w]) => [m, w * Math.exp(.85 * sure * BRIGHT[m] * light)]);
/** What the other levers have to do once the scale is known, -1 to 1: more where it went against the mood, less where it did the work already. */
export const beyond = (light, mode) => round(clamp(1.2 * light + .45 * (light - BRIGHT[mode]), -1, 1));
/** A light song in a dark scale, or the other way round: 0 to .6. Chords of four notes have both in them and are heard as bittersweet, not as sad. */
export const bittersweet = (light, mode) => Math.max(0, -light * BRIGHT[mode]);
/** Mode and chords carry most of what makes music sound happy or sad, so the taste in chords leans as well. */
export const minded = (T, light) => { const pull = Math.abs(light); return { ...T, chords: { ...T.chords, minor: round(clamp(T.chords.minor * (1 - pull) - 3.2 * light, -3, 3)) }, firm: { ...T.firm, chords: round(Math.max(T.firm.chords, 2.2 * pull)) } }; };
/** Somebody in the mood of one song: the darker, the more minor chords they choose. at: how light the album is, which their taste knows already. */
export const inMood = (who, light, at) => { const { chords, firm } = who.taste; return { ...who, taste: { ...who.taste, chords: { ...chords, minor: round(clamp(chords.minor - 3.2 * (light - at), -3, 3)) }, firm: { ...firm, chords: round(Math.max(firm.chords, 2.2 * Math.abs(light))) } } }; };
/** What the page may say about somebody on an album: only what is far from the middle. */
export const inWords = p => [p.light > .3 ? 'bright' : p.light < -.3 ? 'dark' : '', p.drive > .35 ? 'driven' : p.drive < -.35 ? 'calm' : '', p.unease > .2 ? 'uneasy' : ''].filter(Boolean).join(' and ').replace(/ and (?=.* and )/, ', ');
/** A career in one phrase, or undefined: what somebody is on most albums, or how they began and where they are now. */
export function moods(path) { const W = path.map(inWords), count = {}; for (const w of W) count[w] = (count[w] ?? 0) + 1; const [most, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0], a = W[0], z = W.at(-1); return n > path.length / 2 ? most ? `mostly ${most}` : undefined : a && z && a !== z ? `at first ${a}, later ${z}` : undefined; }
