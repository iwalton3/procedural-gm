// Artists. artist(seed) says who somebody is, as plain data: taste, habits, equipment, and the albums they made. album(artist, n) is the same person while they made album n, and that is
// what goes into compose({ seed, genre, who: { taste } }). player() turns it into what compose.js asks for.
// Every trait has its own dice, named after it, so a trait that is added later leaves the others as they are.
import { MODES, dice, during, pc, clamp } from './theory.js';
import { rubs } from './melody.js';
import { VOICES } from '../band.js';
import { MACHINES } from '../../src/rack.js';
import { lean, sceneOf } from './scenes.js';
import { signature } from './signature.js';
import { HOMES, LIKE, career, homeOf } from './career.js';
import { singer } from './singers.js';
import { minded, temperament } from './temper.js';
import { owned } from './owned.js';
import { isName, named, spelled } from './names.js';
import { sayer } from './says.js';

/** About -3 to 3, mostly near 0. Only sums, because browsers round logarithms and cosines differently. */
const bell = r => (r() + r() + r() + r() - 2) * 1.732, round = (x, n = 2) => +x.toFixed(n);
/** The numbers that move from album to album, each a step in bell units. */
const MOVES = ['tempo', 'energy', 'rich', 'density', 'swing', 'minor', 'leaps', 'rise', 'busy', 'off', 'bright', 'wet'];
const LEAN = ['tempo', 'energy', 'rich', 'density', 'swing'], CONTOUR = ['span', 'leaps', 'rise', 'top', 'same', 'turns'], CHORDS = ['minor', 'still', 'over', 'home'], BEAT = ['busy', 'off', 'late'];

// ---- habits. Each: how likely an artist has it, and its settings, which are the artist's own.
const FILLS = [{ 38: 'x..x..xx' }, { 38: 'x.xx.xx.' }, { 50: 'x..x....', 45: '......x.', 41: '.......x' }, { 38: 'xx.xx.xx' }, { 45: 'x.x.x...', 38: '.....xxx' }, { 41: 'x...x...', 38: '..x...x.' }, { 48: 'xx......', 45: '..xx....', 38: '....x.x.' }];
const HABITS = {
  /** The tune: worked into the contour, before notes are chosen for the chords. */
  early: [.4, () => ({})],
  pickup: [.42, r => ({ steps: r.pick([[-2, -1], [2, 1], [-3, -1], [-1, 1], [-3, -2, -1], [4, 2]]), each: r.pick([.25, .5]) })],
  sigh: [.4, r => ({ by: r.pick([-1, -1, -2, 1, 2]), long: r.pick([.5, 1]) })],
  turn: [.38, r => ({ by: r.pick([1, 1, -1, 2]) })],
  stutter: [.32, r => ({ rhythm: r.pick([[.75, .75], [.5, .5], [1, .5], [.25, .25, .5], [.75, .25]]) })],
  /** Not a habit any more but the figure of signature.js, which lends its steps to it. It is still dealt, so that the others stay with whom they were. */
  finger: [.75, r => ({ steps: r.pick([[0, 2, 1, 4], [0, -1, 2, 1], [0, 4, 3, 1], [0, -3, -1, 0], [0, 1, 4, 2], [0, 3, 2, -1], [0, -2, 1, 0], [0, 2, 4, 3], [0, -1, -4, -2], [0, 5, 4, 2], [0, 1, -2, -1], [0, -2, -4, 1]]) })],
  /** The band: done to the notes that everybody has written. */
  walk: [.42, r => ({ up: r.chance(.3), every: r.pick([4, 8]) })],
  fill: [.45, r => ({ kit: r.pick(FILLS), every: r.pick([4, 8, 12]) })],
  hole: [.36, r => ({ beats: r.pick([.5, 1, 1]) })],
  breath: [.3, r => ({ beats: r.pick([1, 1, 2]) })],
  alone: [.4, r => ({ who: r.shuffle(['tune', 'arp', 'bass', 'chords', 'drums']), bars: r.pick([1, 2, 2]) })],
  sixth: [.36, r => ({ from: r.pick([1, 1, 2]) })],
  rest: [.3, r => ({ every: r.pick([4, 8]) })],
  mark: [.38, r => ({ key: r.pick([75, 76, 54, 64, 85, 81]), at: r.pick(['......x.........', '..........x..x..', '...x..x.........', '.............x.x', 'x..x......x.....', '......x....x....', '..x.............']) })],
};
/** The instruments for `mark`: how many dB each is louder than a shaker, for which genres have set the level of hand percussion. HUSHED: genres where that shaker is so soft that a figure would be lost. */
const LOUDER = { 75: 5, 76: 4, 54: 4, 64: 9, 85: 15, 81: 5 }, HUSHED = { lofi: 15, breakcore: 11, arcade: 13, sovietwave: 4 };
/** What an artist does, for "What it did". */
export const SAYS = { early: 'phrases that begin half a beat early', pickup: 'a run into every phrase', sigh: 'long notes that give way at the end', turn: 'a quick turn on long notes', stutter: 'long notes struck again', walk: 'a bass that walks into the next phrase', fill: 'a drum fill of their own', hole: 'a chorus whose first beat belongs to the tune', breath: 'silence before a chorus', alone: 'one player who begins alone', sixth: 'a second voice in sixths or thirds along with the tune', rest: 'a kick that rests before a new phrase', mark: 'one small percussion figure' };


export { HOMES, homeOf };
/** What a step from one album to the next can be: how far everything moves, and what becomes of the way there was to go. */
const STEP = { settled: [.35, .9], onward: [.7, .85], departure: [1.5, .8], home: [.4, .25] };
/** Who somebody is. Every preference has a strength, `firm`: near 0 it hardly matters, at 2 it usually decides. */
export function artist(seed) {
  const id = String(seed), D = name => dice(`artist|${id}|${name}`), firm = name => { const r = D('firm ' + name); return round(r.weigh([[() => r.range(.1, .5), 1], [() => r.range(.7, 1.3), 1.4], [() => r.range(1.6, 2.4), 1.3]])()); }, table = (list, at) => Object.fromEntries(list.map(k => [k, round(bell(D(`${at} ${k}`)))]));
  const taste = { lean: Object.fromEntries(LEAN.map(k => { const r = D('lean ' + k); return [k, [round(r()), round(r.pick([.2, .5, .8]))]]; })), contour: table(CONTOUR, 'contour'), chords: table(CHORDS, 'chords'), beat: table(BEAT, 'beat'), lift: D('lift').pick([-4, -3, -2, 0, 0, 2, 3, 4]), firm: Object.fromEntries(['contour', 'chords', 'beat', 'ideas', 'plans', 'form', 'held', 'mode'].map(k => [k, firm(k)])) };
  const odds = Object.entries(HABITS).map(([name, [p]]) => ({ name, x: D('habit ' + name)() / p })).sort((a, b) => a.x - b.x), n = clamp(odds.filter(o => o.x < 1).length, 3, 7), habits = odds.slice(0, n).map(o => habit(D, o.name));
  const R = D('room'), gear = { kit: id, synth: id, drift: D('drift').pick([.12, .2, .35]), fond: round(D('fond').range(1.8, 3.2)), wet: round(bell(D('wet'))), bright: round(bell(D('bright'))), room: { secs: round(.35 * 14 ** R(), 1), pre: round(R.range(.004, .045), 3), early: Math.round(R.range(-10, -2)), air: round(R.range(.2, .75)), send: Math.round(R.range(-19, -11)), seed: R.int(1, 900) }, echo: { beats: D('echo').pick([.5, .75, .75, 1, 1.5, .25]), feedback: round(D('again').range(.18, .58)), cut: Math.round(D('echo cut').range(1800, 6500)) } };
  // how they like to begin a song: a motif as in version 1, a chain of chords, a bass riff. open: how often a song of theirs does not come home. seven: phrases of seven bars, a speciality
  const W = D('ways'), ways = { motif: 1, voices: W.pick([0, .3, .5, 1.2]), riff: W.pick([.4, 1, 2.5]) }, open = D('open').pick([0, 0, .1, .35]), seven = D('seven').chance(.12) ? .3 : 0;
  // ambient artists live somewhere (scenes.js), and their room is the one of that place
  const scene = homeOf(id) === 'ambient' ? sceneOf(D) : null; if (scene) { gear.room.secs = scene.secs; gear.bright = round(gear.bright + scene.tone[0]); gear.wet = round(gear.wet + scene.tone[1]); }
  // ---- the albums. at: how far from the beginning everything has moved. kit and synth: whether the equipment is new.
  const count = D('albums').int(3, 9), albums = [], at = Object.fromEntries(MOVES.map(k => [k, 0])); const path = career(id, count); let has = habits.map(h => h.name), kit = id, synth = id;
  for (let i = 1; i <= count; i++) {
    const A = name => D(`album ${i} ${name}`), story = path?.[i - 1], kind = story ? LIKE[story.kind] : i === 1 ? 'first' : A('kind').weigh([['settled', 3], ['onward', 4], ['departure', i > 2 ? 1.6 : .6], ['home', i > 3 ? 1.4 : 0]]), [far, keep] = STEP[kind] ?? [0, 0]; for (const k of MOVES) at[k] = round(at[k] * keep + bell(A(k)) * far);
    if (kind === 'home') { has = habits.map(h => h.name); } else if (i > 1 && A('habit').chance({ settled: .2, onward: .5, departure: .9 }[kind])) { const r = A('which'), rest = Object.keys(HABITS).filter(h => !has.includes(h)); has = [...(has.length > 3 ? has.filter(h => h !== r.pick(has)) : has), r.weigh(rest.map(h => [h, HABITS[h][0]]))].slice(0, 7); }
    if (i > 1 && A('kit').chance({ settled: .1, onward: .35, departure: .8, home: .1 }[kind])) kit = `${id}/${i}`; else if (kind === 'home') kit = id; if (i > 1 && A('synth').chance({ settled: .1, onward: .35, departure: .8, home: .1 }[kind])) synth = `${id}/${i}`;
    albums.push({ n: i, seed: `${id}-${i}`, kind, ...story, at: { ...at }, habits: has.filter(h => h !== 'finger'), kit, synth });
  }
  const temper = temperament(id, albums, { light: scene ? lean.light({ scene }) : 0, near: round(clamp(-.12 * gear.wet, -.25, .25)), drive: round(['tempo', 'energy'].reduce((s, k) => s + (taste.lean[k][0] - .5) * taste.lean[k][1] * .3, 0)) }); return { seed: id, name: isName(id) ? spelled(id) : named(D('name')), home: homeOf(id), reach: D('reach').range(.7, 1), shape: D('shape').pick(['circle', 'circle', 'plain', 'halves', 'single', 'suite']), mind: [[id, 1]], taste: minded(taste, temper.path[0].light), temper, habits: habits.filter(h => h.name !== 'finger'), sign: signature(id, homeOf(id), albums), singer: singer(id, homeOf(id)), gear, ways, open, seven, ...(scene && { scene }), albums };
}
const habit = (D, name) => { const r = D('own ' + name); return { name, often: r.pick([.5, .7, .85, 1]), ...HABITS[name][1](r) }; };
/** The same artist while they made album n. Half of what they think of patterns and instruments is what they have always thought, and the rest belongs to this album: so albums differ, and still have one maker. */
export function album(who, n) {
  const a = who.albums[n - 1]; if (!a) return who; const { taste: T, gear, seed } = who, D = name => dice(`artist|${seed}|${name}`), go = (k, x, by = .26) => round(clamp(x + by * a.at[k], 0, 1)), more = (table, ...keys) => ({ ...table, ...Object.fromEntries(keys.map(k => [k, round(table[k] + 1.1 * a.at[k])])) });
  return { ...who, album: n, mind: [[seed, .7], [a.seed, .71]], taste: { ...T, lean: Object.fromEntries(LEAN.map(k => [k, [go(k, T.lean[k][0]), T.lean[k][1]]])), contour: more(T.contour, 'leaps', 'rise'), chords: { ...T.chords, minor: round(clamp(T.chords.minor + .6 * a.at.minor - 3.2 * (who.temper.path[n - 1].light - who.temper.path[0].light), -3, 3)) }, beat: more(T.beat, 'busy', 'off') }, habits: a.habits.map(h => who.habits.find(x => x.name === h) ?? habit(D, h)), gear: { ...gear, own: owned(seed, who.albums, n), kit: a.kit, synth: a.synth, wet: round(gear.wet + .5 * a.at.wet), bright: round(gear.bright + .5 * a.at.bright) } };
}

/** Their opinion on anything that can be written down, about -3 to 3. Whoever has no mind of their own has none. */
export const opinions = who => (topic, x) => (who.mind ?? []).reduce((s, [id, w]) => s + w * bell(dice(`artist|${id}|${topic}|${text(x)}`)), 0);

/** The drum machine that somebody takes for a genre: of the families it knows, the one they like best with this equipment. */
export const familyFor = (gear, kits) => kits && Object.entries(kits).map(([k, w]) => [k, Math.log(w) + 1.6 * bell(dice(`artist|${gear.kit}|family|${k}`))]).sort((a, b) => b[1] - a[1])[0][0];

// ---- what somebody thinks of a rhythm, a chord progression, a contour: a few numbers, each only compared with the other things there are to choose from
const text = x => typeof x === 'string' ? x : JSON.stringify(x) ?? String(x);
const rhythm = x => { let n = 0, off = 0, all = 0, late = 0; const S = typeof x === 'string' ? [x] : text(x).match(/[XxoO.\-|/185a3]{8,}/g) ?? []; for (const s of S) { late += s[0] === '.'; [...s.replace(/[|/]/g, '')].forEach((c, i) => { all++; if (c !== '.' && c !== '-') { n++; off += i % 4 === 2 ? .5 : i % 2; } }); } return all ? { busy: n / all, off: n ? off / n : 0, late: late / S.length } : null; };
const harmony = x => { const w = x.split(/[ +|]+/); return { minor: w.filter(c => /^[b#]?\dm/.test(c)).length / w.length, still: w.filter((c, i) => c === w[i - 1]).length / w.length, over: w.filter(c => c.includes('/')).length / w.length, home: w.filter(c => c[0] === '1').length / w.length }; };
const contour = s => { const d = s.slice(1).map((x, i) => x - s[i]), hi = Math.max(...s); return { span: hi - Math.min(...s), leaps: d.filter(x => Math.abs(x) > 1).length, rise: s.at(-1) - s[0], top: s.indexOf(hi) / s.length, same: d.filter(x => !x).length, turns: d.slice(1).filter((x, i) => x * d[i] < 0).length }; };
/** How much each thing is liked, about -3 to 3: its features against those of the others, weighed by taste. */
function rate(things, taste) {
  const keys = Object.keys(taste), F = things.map(t => t ?? {}), out = things.map(() => 0); let size = 0; for (const k of keys) { const x = F.map(f => f[k] ?? 0), m = x.reduce((a, b) => a + b, 0) / x.length, sd = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / x.length); if (sd < 1e-6) continue; size += taste[k] ** 2; x.forEach((v, i) => out[i] += taste[k] * (v - m) / sd); }
  return size ? out.map(x => x / Math.sqrt(size)) : out;
}
const fold = x => clamp(x < 0 ? -x : x >= 1 ? 2 - x : x, 0, .999999);
/** Settings that belong to the artist: these dice give the artist's own numbers, and the song moves them a little. */
const STUDIO = /^(knobs |break$|studio$|snare$|tape$|guitar$)/;

/** Which part of the bands has an organist, where the lists of a genre have an organ. There is only one organ, always with its slow turning loudspeaker, and before this nearly half of the rock and phonk songs had it. Genres that are not here keep what they had. Only for artists who are found by name: the others stay as they were met. */
const ORGANISTS = { house: .3, acid: .1, altrock: .1, phonk: .07, dancepop: 0, arcade: 0, citypop: .3 };
export const organist = (id, genre) => !isName(id) || !(genre in ORGANISTS) || dice(`organist|${id}|${genre}`).chance(ORGANISTS[genre]);
/** globalThis.SEEN(habit, before, after, where): for experiments/tunes/habits.mjs, which counts how often each one acts. */
/** What compose.js asks an artist. who: from artist() or album(). Any of who.taste, who.habits and who.gear may be missing, for finding out what each is worth. steps: the first ones of their figure, if this song has it; then no other habit touches how a phrase begins. */
export function player(who, { seed, genre, steps }) {
  const { taste: T, gear } = who, habits = steps ? [...(who.habits ?? []).filter(h => !['early', 'pickup'].includes(h.name)), { name: 'finger', often: 1, steps }] : who.habits ?? [], S = name => dice(`${seed}|${genre}|artist ${name}`), firm = T?.firm ?? {};
  const opinion = opinions(who), keys = !gear || organist(who.seed ?? '', genre);
  /** Who has no organist draws again when an organ comes up, with other dice, so that every other choice stays what it was. */
  const manned = (name, D) => { if (keys) return D; let again = 0; return Object.assign(() => D(), D, { weigh: list => { const x = D.weigh(list), rest = list.filter(([k]) => k !== 'organ'); return x !== 'organ' || !rest.length ? x : loaded(dice(`${seed}|${genre}|no organist|${name} ${again++}`), L => L.map(k => opinion('instrument', k) * gear.fond)).weigh(rest); } }); };
  const views = (topic, list, f, table) => { const seen = f && rate(list.map(f), table), own = list.map(x => opinion(topic, x)); return own.map((x, i) => seen ? seen[i] * .85 + x * .5 : x); };
  /** The song's dice, loaded. The same numbers are drawn as without an artist, so where there is no opinion a song stays what it was. */
  const loaded = (r, likes) => { const weigh = list => { const L = likes(list.map(([x]) => x)); let sum = 0; const w = list.map(([, p], i) => { const v = p * Math.exp(L[i]); sum += v; return v; }); let x = r() * sum; for (let i = 0; i < w.length; i++) if ((x -= w[i]) <= 0) return list[i][0]; return list.at(-1)[0]; };
    return Object.assign(() => r(), r, { weigh, pick: list => weigh(list.map(x => [x, 1])), shuffle: list => { const a = r.shuffle(list), L = likes(a); return a.map((x, i) => [x, (1 - (i + .5) / a.length) ** Math.exp(-L[i])]).sort((p, q) => q[1] - p[1]).map(p => p[0]); } }); };
  /** wide: how far a range may be overstepped at both ends. */
  const uniform = (f, wide = 0) => Object.assign(() => f(), { pick: list => list[Math.floor(f() * list.length)], chance: p => f() < p, int: (a, b) => a + Math.floor(f() * (b - a + 1)), range: (a, b) => a + (f() * (1 + 2 * wide) - wide) * (b - a), weigh: list => { let x = f() * list.reduce((s, [, w]) => s + w, 0); for (const [v, w] of list) if ((x -= w) <= 0) return v; return list.at(-1)[0]; } });
  const owned = (r, name) => { const own = dice(`artist|${name}`); return uniform(() => fold(own() + (r() - .5) * 2 * gear.drift), name.includes('knobs') ? .2 : 0); };
  const like = (topic, f, table) => list => views(topic, list, f, table).map(x => x * (firm[topic] ?? 0));
  const A = { name: who.name, organist: keys, owns: !!gear, lift: T?.lift ?? 0, wet: gear ? 2 ** (gear.wet * .3) : 1 }, own = habits.filter(h => S('habit ' + h.name).chance(h.often)), has = Object.fromEntries(own.map(h => [h.name, h])), did = new Set(), sum = N => N.reduce((q, n) => q + n.t * 7.1 + n.d * 3.3 + (n.key ?? n.s) + (n.vel ?? 0), N.length * 1000);
  /** Only what really happened: some songs leave no room for a habit. */
  Object.defineProperty(A, 'habits', { get: () => own.map(h => h.name).filter(k => k in SAYS && did.has(k)) });
  A.dice = (name, r) => {
    if (gear) { if (name === 'kit') { const families = list => list.map(x => opinion('kit', x) * gear.fond), L = loaded(r, families); let f = null; const this_ = x => { f = x in MACHINES ? owned(r, `${gear.kit}|kit ${x}`) : r; return x; }; return Object.assign(() => (f ?? r)(), r, { weigh: list => { const x = L.weigh(list); return this_(x); }, of: x => this_(x) }); }
      if (STUDIO.test(name)) return owned(r, `${gear.synth}|${name}`); if (name === 'band' || name.startsWith('cast')) return manned(name, loaded(r, list => list.map(x => opinion('instrument', x) * gear.fond))); }
    if (!T) return r; if (name in T.lean) { const [c, s] = T.lean[name]; return uniform(() => clamp(r() * (1 - s) + c * s, 0, .999999)); }
    if (name === 'mode') return loaded(r, like('mode', x => ({ minor: +(x === 'minor' || x === 'dorian') }), { minor: T.chords.minor }));
    if (name === 'motif' || name === 'verse') return loaded(r, like('beat', rhythm, T.beat)); if (name === 'harmony') return loaded(r, like('chords', harmony, T.chords)); if (['plans', 'form', 'held'].includes(name)) return loaded(r, like(name));
    if (/^(ideas|juno|layers|voices|record|acid|rooms|clap|door|arm|dive|home)$/.test(name)) return loaded(r, list => { const seen = list.map(rhythm); return views('ideas', list, seen.some(Boolean) && (x => rhythm(x)), T.beat).map(x => x * firm.ideas); });
    return r;
  };
  /** For motif(): what to add to the worth of each contour, and the four notes of the artist. */
  A.contours = list => T ? rate(list.map(contour), T.contour).map(x => x * firm.contour * 2.8) : list.map(() => 0);
  A.finger = has.finger ? s => { const f = has.finger.steps, by = f.at(-1) - (s[f.length - 1] - s[0]); return s.map((x, i) => i < f.length ? f[i] : x - s[0] + by); } : null; if (A.finger) A.finger.long = has.finger.steps.length;
  /** Whether a habit says already how phrases of this song begin. */
  A.starts = ['early', 'pickup'].some(k => has[k]); if (who.says) { A.says = sayer(who, seed); if (A.says.few) A.starts = true; }   // a trial: nobody in the catalogue has it
  /** The chords decide which notes are allowed, and bend a tune until little is left of four given steps. So the whole phrase may begin on another step of the scale, wherever the four come through and nothing rubs. */
  A.best = (put, N, list, tonic, mode, far = 4) => { const S = MODES[mode], f = has.finger?.steps, deg = k => { const x = k - tonic, i = S.indexOf(pc(x)); return i < 0 ? NaN : i + 7 * Math.floor(x / 12); }; let best, most = -1e9, own = 0; for (const by of [0, 1, -1, 2, -2, 3, -3, 4]) { if (Math.abs(by) > far) break; const K = put(by), rub = K.filter(n => n.d >= .9 && [n.t, n.t + n.d - .3].some(t => rubs(during(list, t), n.key))).length; let hits = 0; if (f) for (let i = 0; i + f.length <= K.length; i++) if (N[i].own && f.every((x, j) => deg(K[i + j].key) - deg(K[i].key) === x)) hits++; const q = hits - 1.5 * rub - .12 * Math.abs(by); if (q > most) { most = q; best = K; own = hits; } if (!f && !rub) break; } if (own) did.add('finger'); return best; };
  // shy: the slowed singer of witch house is only heard in some sections, so it does not begin before them
  A.phrase = (X, o) => ['sigh', 'stutter', 'turn', 'pickup', 'early'].reduce((x, k) => { if (!has[k] || A.says?.few || A.says?.lots && k !== 'pickup' && k !== 'early') return x; const y = PHRASE[k](x, has[k], { ...o, shy: genre === 'witchhouse' }); globalThis.SEEN?.(k, x, y, o); if (sum(y.notes) !== sum(x.notes)) did.add(k); return y; }, X);
  /** Phrases that begin early run into the ends of the ones before. */
  A.join = N => { const L = N.sort((a, b) => a.t - b.t), out = []; L.forEach((n, i) => { const next = L[i + 1], left = next ? next.t - n.t : 9; if (left >= .2) out.push(left < n.d ? { ...n, d: left } : n); }); return out; };
  A.band = C => { for (const k of Object.keys(BAND)) if (has[k] && !C.not?.includes(k)) { const before = sum(C.B.N), was = globalThis.SEEN && C.B.N.map(n => ({ n, t: n.t, d: n.d })); BAND[k]({ ...C, genre, h: has[k], found: isName(who.seed ?? '') }); globalThis.SEEN?.(k, was, C.B.N, C); if (sum(C.B.N) !== before) did.add(k); } };
  /** The artist's room, echo and tone. Genres with rooms of their own keep them. */
  A.desk = (fx, notes) => { if (!gear) return fx; const f = { ...fx }, { room, echo, bright } = gear, main = {}; for (const n of notes) { const c = main[n.ch] ??= {}; c[n.p] = (c[n.p] || 0) + 1; }
    if (!f.halls && !f.space && !f.reverse) { const { send, ...walls } = room, far = Math.max(0, Math.log2(room.secs / 1.2)) * 3, by = { tune: 0, answer: 0, double: -2, arp: -1, chords: -2, pads: -5, drums: -6 - far, perc: -4 - far }, S = {}; for (const [ch, c] of Object.entries(main)) { const p = Object.entries(c).sort((a, b) => b[1] - a[1])[0][0]; if (p in by) S[ch] = Math.round(send + by[p]); } f.halls = { own: { ...walls, low: 160, send: S } }; }
    if (f.echo && !f.echo.own) f.echo = { ...f.echo, beats: echo.beats, feedback: echo.feedback, cut: echo.cut }; f.tone = [...(f.tone ?? []), ['peak', 6500, .4, round(clamp(bright * 2.6, -5, 5), 1)], ['peak', 230, .5, round(clamp(bright * -1.3, -2.5, 2.5), 1)]]; return f; };
  /** Parts that only artists bring. A second voice on an instrument that has no level for that yet: 8 dB under the tune, as calibrate.mjs places it. */
  A.levels = (table, notes) => { const t = { ...table }; for (const n of notes) { const k = `${n.p}/${n.ch}`; if (!(k in t) && n.p === 'double') t[k] = (table[`tune/${n.ch}`] ?? table[`answer/${n.ch}`] ?? 0) - 8; } return t; };
  A.told = () => [...(who.name ? [`By ${who.name}${who.album ? `, from their ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth'][who.album - 1]} album` : ''}.`] : []), ...(A.habits.length ? [`Habits of theirs in this song: ${A.habits.map(k => SAYS[k]).join(', ')}.`] : [])];
  return A;
}

// ---- habits of the tune. X: { notes: [{ t, d, s }], marks: where each phrase begins }, in beats from `at`
const starts = (X, { bar, shy }) => X.marks.filter(m => m.t % bar === 0 && (m.t || !shy)).map(m => m.t), sorted = N => N.sort((a, b) => a.t - b.t);
/** Makes room for a note at t: what rings there ends, if that leaves it long enough. */
const room = (N, t) => { if (N.some(n => Math.abs(n.t - t) < .2)) return false; const p = N.findLast(n => n.t < t); if (!p || p.t + p.d <= t + 1e-6) return true; if (t - p.t < .45 || p.last && t - p.t < 1) return false; p.d = t - p.t; return true; };
/** How many long notes get their turn. 'some': one in eight bars at most; true: every one, as until 31 December 2026, up to 183 in three minutes, which a listener called a bug ("it stops sounding like regular notes"); false: none. The only change to songs since they are frozen (frozen.mjs, docs/research/back-and-forth.md). */
export const turned = () => globalThis.TURNED ?? 'some';
/** The one note of these eight bars that gets a turn when not all do: the longest, rather in the second half, where the tune has been heard once, and rather not the one it comes to rest on. Only a note that others lead into: a turn that stands alone, or two in a row, is what a listener minded most, and in the song where they liked it there was none of either. The same tune gives the same note, so it comes back with it. */
const one = (X, may, a = 0, z = 1e9) => X.notes.filter((n, i, N) => { const p = N[i - 1]; return n.t >= a && n.t < z && !n.fill && !n.busy && may(n) && p && n.t - p.t <= 1 && n.t - p.t - p.d < .3 && !(may(p) && i > 1 && n.t - p.t >= 1); }).map(n => [n, Math.min(n.d, 3) + (n.t >= X.len / 2 ? .75 : 0) - (n.last ? 1.5 : 0)]).sort((a, b) => b[1] - a[1] || a[0].t - b[0].t)[0]?.[0];
/** A trial, off and unheard: the same for `sigh` and `stutter` (globalThis.SIGHED, STRUCK = false or 'some'; docs/research/habits-too-often.md): which notes keep theirs. What a habit has done to a note that is going to go, goes with it. */
const keeps = (how, X, may, halves) => how === undefined ? () => true : how === false ? () => false : (L => n => L.includes(n))(halves ? [one(X, may, 0, X.len / 2), one(X, may, X.len / 2)] : [one(X, may)]), gone = (n, by) => n.fill ? { fill: n.fill } : by;
const PHRASE = {
  early(X, h, o) { const { at } = o; const N = X.notes.map(n => ({ ...n })); for (const t of starts(X, o)) { const n = N.find(n => Math.abs(n.t - t) < .01); if (!n || at + t < 1 || !room(N, t - .5)) continue; n.t -= .5; n.d += .5; } return { ...X, notes: sorted(N) }; },
  pickup(X, h, o) { const { at } = o; const N = X.notes.map(n => ({ ...n })), long = h.steps.length * h.each; for (const t of starts(X, o)) { const n = N.find(n => n.t >= t - .6 && n.t < t + .3), to = n?.t; if (!n || at + to - long < 0) continue; const way = N.filter(x => x !== n && x.t >= to - long - .2 && x.t < to); if (way.some(x => x.last || x.own)) continue; for (const x of way) N.splice(N.indexOf(x), 1); if (!room(N, to - long)) continue; h.steps.forEach((s, i) => N.push({ t: to - long + i * h.each, d: h.each, s: n.s + s })); } return { ...X, notes: sorted(N) }; },
  sigh(X, h, { closed }) { const may = n => !(n.d < 1.5 || (n.last && closed)), how = globalThis.SIGHED, keep = keeps(how, X, may, true); return { ...X, notes: X.notes.flatMap(n => !may(n) ? [n] : [{ ...n, d: n.d - h.long, ...(how && keep(n) && { busy: 1 }) }, { t: n.t + n.d - h.long, d: h.long, s: n.s + h.by, ...gone(n, !keep(n) && { fill: 1 }) }]) }; },
  turn(X, h) { const may = n => n.d >= 1 && !(n.t % .5) && !n.own, how = turned(), only = how === 'some' && one(X, may), out = n => gone(n, how !== true && n !== only && { fill: 2 }); return { ...X, notes: X.notes.flatMap(n => !may(n) ? [n] : [{ t: n.t, d: .25, s: n.s, ...out(n) }, { t: n.t + .25, d: .25, s: n.s + h.by, ...out(n) }, { ...n, t: n.t + .5, d: n.d - .5 }]) }; },   // the song is composed with all of them, and those with `out` are taken out at its end: unfilled() in melody.js
  stutter(X, h, { closed }) { const long = h.rhythm.reduce((a, b) => a + b, 0), may = n => !(n.d < long + .45 || n.own || (n.last && closed)), how = globalThis.STRUCK, keep = keeps(how, X, may); return { ...X, notes: X.notes.flatMap(n => { if (!may(n)) return [n]; let t = n.t; const out = h.rhythm.map(d => { const x = { t, d, s: n.s, ...gone(n, !keep(n) && { fill: 2 }) }; t += d; return x; }); return [...out, { ...n, t, d: n.d - long, ...(how && keep(n) && { busy: 1 }) }]; }) }; },
};

// ---- habits of the band. C: { B, secs, said, bar, tonic }. They change B.N, the notes that are written, before swing and human timing.
const KICK = [35, 36], SNARE = [38, 40], KITS = ['drums', 'dance', 'acoustic'], inside = (n, a, b) => n.t >= a - .01 && n.t < b - .01;
/** Nobody but `keep` plays from a to b. What is held there begins later or ends sooner. */
export function hush(N, a, b, keep) {
  for (let i = N.length - 1; i >= 0; i--) { const n = N[i]; if (keep(n) || ['thrown', 'record'].includes(n.desk) || n.t >= b - .01 || n.t + n.d <= a + .02) continue; const kit = ['drums', 'perc'].includes(n.p); if (n.t < a - .01) { if (n.line) { const L = n.line.filter(l => l[0] < a - n.t - .05); n.line = L.map(l => [l[0], Math.min(l[1], a - n.t - l[0]), l[2], l[3]]); } n.d = a - n.t; continue; }
    const by = b - n.t; if (kit || n.d - by < .4 || !['pads', 'chords', 'bass', 'arp', 'tune'].includes(n.p)) { N.splice(i, 1); continue; } if (n.line) { const L = n.line.filter(l => l[0] >= by - .01); if (!L.length) { N.splice(i, 1); continue; } const from = L[0][0]; n.line = L.map(l => [+(l[0] - from).toFixed(4), l[1], l[2], l[3]]); n.t += from; n.d -= from; n.key = n.line[0][2]; } else { n.t = b; n.d -= by; if (n.arm) n.arm = n.arm.map(([f, ...x]) => [+(f - by).toFixed(4), ...x]); } }
}
/** Where phrases of `every` bars end inside a section, and where the section does. */
const ends = (s, bar, every) => { const out = []; for (let t = every * bar; t < s.len - .1; t += every * bar) out.push(s.at + t); if (s.next) out.push(s.at + s.len); return out; };
export const kitOf = (N, s, keys) => { const count = {}; for (const n of N) if (KITS.includes(n.ch) && keys.includes(n.key) && inside(n, s.at, s.at + s.len)) { const k = `${n.ch}.${n.key}`; count[k] = (count[k] || 0) + 1; } const [best] = Object.entries(count).sort((a, b) => b[1] - a[1]); return best && best[1] > 3 ? best[0].split('.') : null; };
const BAND = {
  walk({ B, secs, h, bar }) { const N = B.N; for (const s of secs) for (const t of ends(s, bar, h.every)) { const before = N.filter(n => n.p === 'bass' && inside(n, t - 2, t)), ringing = N.filter(n => n.p === 'bass' && n.t < t - 2 && n.t + n.d > t - 2.1 && n.t > t - bar * 2), next = N.filter(n => n.p === 'bass' && inside(n, t, t + 1)).sort((a, b) => a.t - b.t || a.key - b.key)[0], last = before[0] ?? ringing.at(-1); if (!next || !last || [...before, ...ringing, next].some(n => n.line)) continue;
    const c = B.at(t - 1), way = h.up ? -1 : 1, K = []; for (let k = next.key + way; K.length < 4 && k > 27 && k < 53; k += way) if (c.scale.includes(pc(k))) K.unshift(k); if (K.length < 4) continue; for (const n of before) N.splice(N.indexOf(n), 1); for (const n of ringing) n.d = Math.max(.1, t - 2 - n.t); K.forEach((k, i) => B.put('bass', last.ch, t - 2 + i / 2, .46, k, last.vel * (i % 2 ? .92 : 1))); } },
  fill({ B, secs, h, bar }) { const N = B.N; for (const s of secs) { const snare = kitOf(N, s, SNARE); if (!snare) continue; const [ch, key] = snare, S = N.filter(n => n.ch === ch && n.key === +key && inside(n, s.at, s.at + s.len)), loud = S.reduce((q, n) => q + n.vel, 0) / S.length; for (const t of ends(s, bar, h.every)) { if (!N.some(n => n.ch === ch && inside(n, t - bar, t - 2))) continue; for (let i = N.length - 1; i >= 0; i--) if (N[i].ch === ch && N[i].p === 'drums' && inside(N[i], t - 2, t)) N.splice(i, 1); for (const [k, p] of Object.entries(h.kit)) [...p].forEach((c, i) => c !== '.' && B.put('drums', ch, t - 2 + i / 4, .1, k === '38' ? +key : +k, loud * (i > 5 ? .95 : .84))); } } },
  hole({ B, secs, h, found }) { for (const s of secs) if (s.role === 'c' && (!found || s.last)) hush(B.N, s.at, s.at + h.beats, n => ['tune', 'double', 'answer', 'air'].includes(n.p)); },
  breath({ B, secs, h, found }) { if (found && B.holes.length) return; for (const s of secs) if (s.role === 'c' && s.at && (!found || s.last)) { B.hushed = true; hush(B.N, s.at - h.beats, s.at, n => n.p === 'air' || n.p === 'tune' && n.t >= s.at - h.beats - .01); } },
  /** found: only those who are found by name look whether that player has something to say. One note and then a silence is no beginning. */
  alone({ B, secs, h, bar, genre, found }) { if (['house', 'postrock', 'pulse'].includes(genre)) return; const s = secs[0], z = s.at + Math.min(h.bars, s.bars / 2) * bar, here = new Set(B.N.filter(n => inside(n, s.at, z)).map(n => n.p)), holds = p => { let end = s.at; for (const n of sorted(B.N.filter(n => n.p === p && inside(n, s.at, z)))) { if (n.t - end > bar) return false; end = Math.max(end, n.t + n.d); } return z - end <= bar; }, who = h.who.find(p => here.has(p) && (!found || holds(p))); if (who && here.size > 1) hush(B.N, s.at, z, n => n.p === who || genre === 'ambient' && n.p === 'air'); },
  sixth({ B, secs, h, said }) { for (const s of secs) { const S = said.get(s); if (s.role !== 'c' || s.n < h.from && !s.last || !S || S.ch === 'voice') continue; const V = VOICES[S.ch], up = S.N.filter(n => n.key - 9 < V.lo).length > S.N.length * .2 ? 12 : 0, N = S.N.flatMap(n => { const c = during(s.V, n.t + s.at + Math.min(.5, n.d / 2)), e = during(s.V, n.t + s.at + Math.max(0, n.d - .3)), near = n.d < .7 ? [] : B.N.filter(x => ['pads', 'chords', 'bass'].includes(x.p) && x.t < s.at + n.t + n.d - .4 && x.t + x.d > s.at + n.t + .4), k = (up ? [8, 9, 7, 5] : [8, 9, 7, 5, 4, 3]).map(d => n.key - d + up).find(k => k >= V.lo && k <= V.hi && !near.some(x => [1, 13].includes(Math.abs(x.key - k))) && (n.d < .7 ? c.scale.includes(pc(k)) : c.full.includes(pc(k)) && !rubs(c, k) && !rubs(e, k))); return k === undefined ? [] : [{ ...n, key: k }]; }); if (N.length) B.say('double', S.ch, s.at, N, .9); } },
  rest({ B, secs, h, bar }) { const N = B.N; for (const s of secs) if (kitOf(N, s, KICK)) for (const t of ends(s, bar, h.every)) for (let i = N.length - 1; i >= 0; i--) if (KITS.includes(N[i].ch) && KICK.includes(N[i].key) && N[i].p === 'drums' && inside(N[i], t - bar, t)) N.splice(i, 1); },
  mark({ B, secs, h, bar, genre }) { if (bar !== 4) return; const from = Math.min(...B.N.filter(n => n.ch === 'hands').map(n => n.t), ...secs.slice(1, 2).map(s => s.at)); for (const s of secs) if (['a', 'c', 'x', 't'].includes(s.role) && s.at >= from - .1) for (let i = 0; i < B.N.length; i++) { if (B.N[i].ch === 'hands' && B.N[i].key === h.key && inside(B.N[i], s.at, s.at + s.len)) B.N.splice(i--, 1); } for (const s of secs) if (['a', 'c', 'x', 't'].includes(s.role) && s.at >= from - .1) { const was = B.N.length, up = HUSHED[genre]; B.drums('hands', s.at, s.bars, { [h.key]: h.at }, { vel: 10 ** (-(LOUDER[h.key] + 3) / 40) }); if (up) for (const n of B.N.slice(was)) n.swell = [up, up]; } },
};
