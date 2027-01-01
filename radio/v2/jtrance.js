// A Japanese pop song of about 2000 in the clothes of trance: trance is in the sounds, the tempo and the sheen, the form is that of a song. The tune comes first: a synthesizer has a hook made of the singer's own motif, says it alone before she comes and after she has gone, and answers her where she draws breath. Three kinds of song:
//   sky      about 148: a straight beat in eighths, a round bass that walks, a wide low pad, small figures high on a piano
//   engine   about 152: a synthesizer bass has the hook, a guitar like a wall behind it, minor
//   dusk     about 132, the calmest: plucks and a gate, a kick on every beat of the chorus, long notes
// What holds all of them together: one low, soft pad under everything; triads, one a bar, in loops of four or eight, over a bass that goes up or down the scale by step; soft strokes of the snare in the sixteenths, so that a thinned pulse goes through; sixteenths that are left open while she sings; verse and chorus nearly equally loud.
// About one song in five has no singer in front: a synthesizer has the tune, and she sings it much more quietly at the side (takes.js). Every song has one idea of its own that a listener could name: idea() below.
// What it must not be is an anime opening ("a bit more like an anime opening than the new genre") or a song that is too slow: no struck bars, bells or brass, no strummed guitars in front, no dominant that announces a chorus, nothing under 128. Each of these is in test/jtrance.test.js.
// Where the rules come from, what was heard and what is a guess: docs/research/v2-jtrance.md. What play() returns are sentences for "What it did", the test holds them to it.
import { BALANCE } from '../balance.js';
import { FOUR, curve, desk, many, rub, soft } from '../desk.js';
import { VOICES } from '../band.js';
import { RHYTHM, fit, gaps } from './melody.js';
import { desks } from './takes.js';
import { during, nearest, pc } from './theory.js';

// ---------------------------------------------------------------- tunes: a line begins where the chord does, and the next line has the same rhythm. Where that was so, words and band were heard as one; where lines began a beat late or each in its own way, they were not. Quick syllables in the verse, long notes in the chorus
RHYTHM.sora = { many: [4, 8], first: ['x-----x-x---x---', 'x---x---x-------', 'x-x-x-------x-x-', 'x-----x-----x---', 'x---x-x-x-------', 'x--x--x---x-----', 'x-------x-x-x---', '..x-x-x---x-----', 'x-x-x---x-------'], then: ['x-----------....', 'x-------x---....', 'x---x-------....', 'x-------x-x-....', 'x--x--------....', 'x-------........'] };
RHYTHM.kage = { many: [6, 11], first: ['x-x-x---x-x---x-', 'x-x-x-x-x---x---', 'x-x-x---x-x-x---', 'x-x-x-x---x-x---', 'x-x-x-x-x-x-x---', 'x---x-x-x-x-x---', 'x-x---x-x-x-x---'], then: ['x---x---........', 'x-x-x---........', 'x-x-x-------....', 'x---x-x-----....', 'x-------........', 'x-x-x-x-x---....'] };
RHYTHM.mae = { many: [5, 9], first: ['x-x-x---x-x-x---', 'x---x---x-x-x---', 'x-x-x-x-x---x---', 'x-x-x---x---x---', 'x---x-x-x---x---'], then: ['x-x-x-------....', 'x---x---x---....', 'x-------........', 'x-x-x---x---....', 'x-----------....'] };

// ---------------------------------------------------------------- harmony: triads, one a bar, and a bass that walks down or up the scale through their first inversions. | between the ways to choose from. In and t have chords of their own: those of the hook
const CHAINS = {
  major: { a: '1 5/7 6m 5 4 1/3 4 5|1 1 5/7 5/7 6m 6m 5 5|4 1/3 2m 1 4 1/3 2m 5|6m 5 4 1/3 6m 5 4 5|1 1 6m 6m 4 4 5 5', lift: '4 5 6m 5/7 4 5 6m 5|2m 1/3 4 4 2m 1/3 4 5|4 4 5 5 6m 6m 4 5|6m 5 4 1/3 2m 1/3 4 5', c: '4 5 6m 5/7 1 5/7 6m 5|4 5/4 1/3 6m 4 5 6m 6m|1 5/7 6m 5 4 1/3 4 5|4 1/3 2m 1 4 1/3 4 5|6m 5/7 1 1/3 4 5 6m 5|4 5 1/3 4 6m 5 4 5', bridge: '6m 6m 5 5 4 4 5 5|2m 2m 1/3 1/3 4 4 5 5|4 4 1/3 1/3 2m 2m 5 5', hook: '6m 5 4 5 6m 5 4 5|4 5 6m 5/7 4 5 6m 6m|1 5/7 6m 5 4 1/3 4 5|4 1/3 2m 5 4 1/3 2m 5' },
  minor: { a: '1m b7 b6 b3/5 4m b3 b7/2 b7|1m 1m b7 b7 b6 b6 b7 b7|1m b7 b6 b7 1m b7 b6 b7|b6 b3/5 4m b3 b6 b3/5 4m b7|1m 1m/b7 b6 b3/5 4m 1m/b3 b7/2 b7', lift: 'b6 b7 1m b7/2 b6 b7 1m b7|4m 1m/b3 b7/2 b7 4m b3/5 b6 b7|b6 b6 b7 b7 1m 1m b6 b7|4m b3/5 b6 b7 4m b3/5 b6 b7', c: 'b6 b7 1m b7/2 b3 b7/2 1m b7|b6 b7 5m 1m b6 b7 1m 1m|1m b7/2 b3 4m b3/5 b6 b7 b7|b6 b3/5 4m b7 b6 b3/5 4m b7|1m b7 b6 b3/5 4m b3/5 b6 b7|b3 b7/2 1m b7 b6 b3/5 b6 b7|b6 b7 1m 1m b6 b7 b3 b7/2', bridge: 'b6 b6 b7 b7 1m 1m b7 b7|4m 4m b3/5 b3/5 b6 b6 b7 b7|b6 b6 b3/5 b3/5 4m 4m b7 b7', hook: '1m b7 b6 b7 1m b7 b6 b7|b6 b7 1m b7/2 b6 b7 1m 1m|b6 b3/5 4m b7 b6 b3/5 4m b7|1m b7/2 b3 b7/2 1m b7 b6 b7' },
  dorian: { a: '1m b7 4/6 b7 1m b7 4/6 b7|1m 1m b7 b7 4/6 4/6 b7 b7|b3 b7/2 1m b7 4 b3 4 b7', lift: 'b3 4 5m b7 b3 4 5m b7|4 4 5m 5m b7 b7 4 b7', c: 'b3 b7/2 1m b7 4/6 b7 1m b7|b7 1m b7/2 b3 4 5m b7 b7|4 b3 b7/2 1m 4 b3 b7/2 b7', bridge: '4 4 b3 b3 b7 b7 1m 1m|b3 b3 4 4 5m 5m b7 b7', hook: '1m b7 4/6 b7 1m b7 4/6 b7|b3 b7/2 1m b7 b3 b7/2 1m b7' },
};
const chain = (r, mode) => { const T = CHAINS[mode] ?? CHAINS.minor, pick = k => r.pick(T[k].split('|')), hook = pick('hook'); return { a: pick('a'), lift: pick('lift'), c: pick('c'), bridge: pick('bridge'), own: { in: hook, t: hook } }; };
const HOME = mode => ({ minor: ['b6+b7 1m', 'b7 1m', 'b7/2 1m'], dorian: ['b7 1m', '4+b7 1m'], major: ['4+5 1', '5/7 1', '5 1'] }[mode] ?? ['b7 1']);

// ---------------------------------------------------------------- the hook: the singer's motif in the hands of a sequencer
const STROKES = ['x--x--x-x--x--x-', 'x--x--x---x-x-x-', 'x-xx-xx-x-xx-x--', 'x--x--x--x--x-x-', 'x-x-xx-x-xx-x-x-', '..xx-xx-x-xx-x--', 'xxx-x-x-xxx-x---', 'x---x-xxx---x-x-', 'x--xx-x-x--xx-x-'], ENDS = ['x--x--x-x-------', 'x--x--x-------..', 'x-----x-----x---', 'x--x--x--x--x---', 'x-x-x-----x-x---', 'xx-x--x---x-....'];
const beats = text => { const out = []; [...text].forEach((c, i) => { if (c === 'x') out.push({ t: i / 4, d: .25 }); else if (c === '-') out.at(-1).d += .25; }); return out; };
/** Eight bars out of a cell of two: { N: [{ t, d, s }], cell: how many notes it has, how }. spun: the steps of the motif, one after the other, in the rhythm of a machine. round: every second stroke goes back to the same note. tune: the motif as it is sung, its long notes struck again. */
function hookOf(C, ways) {
  const g = C.G('hook'), M = C.motif.notes, S = M.map(n => n.s), low = Math.min(...S), high = Math.max(...S), how = g.weigh(ways); let A;
  if (how === 'tune') A = M.flatMap(n => { const L = []; for (let t = 0; t < n.d - .01; t += n.d - t >= 1 ? .75 : n.d - t) L.push({ t: n.t + t, d: Math.min(.75, n.d - t), s: n.s + (t && g.chance(.3) ? 1 : 0) }); return L; });
  else { const text = [beats(g.pick(STROKES)), beats(g.pick(ENDS)).map(n => ({ ...n, t: n.t + 4 }))].flat(), way = g.pick([1, -1]), walk = i => { const k = S.length, j = i % (2 * k - 2); return S[j < k ? j : 2 * k - 2 - j]; };
    if (how === 'round') { const back = g.chance(.6) ? low - 2 : high + 1, every = g.pick([.25, .5]), n = (every === .25 ? 28 : 15); A = Array.from({ length: n }, (_, i) => ({ t: i * every, d: every, s: i % 2 ? back : walk(i >> 1) + (every === .25 && i >= 16 ? 1 : 0) })); }
    else A = text.map((n, i) => ({ ...n, s: walk(i) + (i === text.length - 1 ? way : 0) })); }
  const plan = g.pick([[0, 0, 1, 2], [0, 1, 0, 2], [0, 0, 2, 1], [0, -1, 0, 2]]), k = Math.max(2, A.length - 3), N = plan.flatMap((up, q) => A.map((n, i) => ({ ...n, t: n.t + q * 8, s: n.s + up + (q % 2 && i >= k ? (i - k + 1) * (q === 3 ? 1 : -1) : 0) }))); N.at(-1).last = true; return { N, cell: A.length, how };
}

// ---------------------------------------------------------------- drums: a straight beat, snare on two and four, and soft strokes of it in the sixteenths between
const POPS = [{ 36: 'X.....X.X.....x.', 38: '....X..-.-..X..-', 42: 'x.x.x.x.x.x.x.x.' }, { 36: 'X..x..X...X.....', 38: '....X.-..-..X.-.', 42: 'x-x-x-x-x-x-x-x-' }, { 36: 'X.x...X.X.x.....', 38: '....X..-.-.-X..-', 42: 'x.o.x.o.x.o.x.o.', 46: '..............x.' }, { 36: 'X...x.X...X.x...', 38: '....X..-.-..X.-.', 42: 'x.x.x.x.x.x.x.x.' }, { 36: 'X.....X...X..x..', 38: '....X.-.-...X..-', 42: 'x-o-x-o-x-o-x-o-' }, { 36: 'X.x.....X.x...x.', 38: '....X.-..--.X..-', 42: 'x.x.x.x.x.x.x.x.' }];
/** The calm ones: the kick finds every beat in the chorus. */
const CALMS = [{ a: { 36: 'X.......X.x.....', 39: '....x.......x...', 38: '.......-.-.....-', 42: 'x.o.x.o.x.o.x.o.' }, c: { 36: FOUR, 39: '....X.......X...', 38: '.......-.-.....-', 46: '..x...x...x...x.', 42: 'x-.-x-.-x-.-x-.-' } }, { a: { 36: 'X.....x.X.......', 38: '....X..-....X.-.', 42: '..x...x...x...x.' }, c: { 36: FOUR, 38: '....X..-.-..X..-', 46: '..x...x...x...x.', 42: 'x...x...x...x...' } }, { a: { 36: 'X...x...X...x...', 38: '....x.-..-..x..-', 42: 'o-o-o-o-o-o-o-o-' }, c: { 36: 'X...X...X...X.x.', 39: '....X.......X...', 38: '......-..-.....-', 46: '..x...x...x...x.' } }];
const FILLS = [{ 38: '....x.xx' }, { 38: '..x.x.xx' }, { 38: 'x.xxX...', 36: '..x...X.' }, { 36: 'X..X....', 38: '....xxxx' }, { 38: 'o.oxo.xX' }, { 38: '......xx', 46: 'x.......' }], LITTLE = [{ 38: '..xx' }, { 38: 'x.ox' }, { 38: '...x' }, { 36: 'X..X', 38: '..x.' }, { 38: '.xx.' }];
/** Four small notes of a piano on the chord, high up, and then it rests: [beat, which note]. Never a row of steps. */
const GLITTER = [[[0, 3], [.5, 1], [1, 2], [2.5, 3]], [[.5, 1], [1, 3], [1.5, 2], [3, 1]], [[0, 2], [.75, 3], [1.5, 1], [2.75, 2]], [[1, 3], [1.5, 1], [2, 2], [3.5, 3]], [[0, 1], [.5, 3], [1.5, 2], [2.5, 1], [3, 3]]];
const clock = (t, bpm) => { const s = Math.round(t * 60 / bpm); return `${s / 60 | 0}:${String(s % 60).padStart(2, 0)}`; };
/** A bass that strikes with the kick and stays until just before it strikes again. */
const withKick = kick => { const k = [...kick]; let on = 0; return k.map((c, i) => { if (c !== '.') { on = 1; return '1'; } return on && on++ < 5 && k[(i + 1) % 16] === '.' ? '-' : '.'; }).join(''); };

// ---------------------------------------------------------------- the crew
/** What all kinds share. ways: of the hook. */
function crew(C, { ways = [['spun', 3], ['round', 1], ['tune', 2]], kit } = {}) {
  const { B, secs, G, inst, bpm, said, held, tonic, mode, sung, marks } = C, g = G('ideas'), H = hookOf(C, ways), pop = kit ?? g.pick(POPS), X = { g, H, L: [], all: secs.flatMap(s => s.V), z: secs.at(-1), verse: kit?.a ?? { ...pop, 42: pop[42].replace(/x/g, 'o') }, full: kit?.c ?? pop, door: g.pick(['hook', 'hook', 'bed']), glitter: g.pick(GLITTER) }; X.walk = g.pick([withKick(X.full[36]), '1.1.1.1.1.1.1.1.', '1-1.1-1.1-1.1-1.']); X.low = withKick(X.verse[36]);
  const tag = (from, name) => { for (let i = from; i < B.N.length; i++) B.N[i].desk = name; }, sees = new Map(), fitted = (s, V, mirror, key) => { if (sees.has(key)) return sees.get(key); const base = nearest(tonic + s.up, V.mid, V.lo, V.hi), L = []; for (let from = 0; from < s.len; from += 32) L.push(...H.N.filter(n => n.t < s.len - from - .1).map(n => ({ ...n, d: Math.min(n.d, s.len - from - n.t), t: n.t + s.at + from, s: mirror ? -n.s : n.s }))); const N = fit(L, s.V, { base, lo: V.lo, hi: V.hi, tonic: tonic + s.up, mode, firm: .8 }).map(n => ({ ...n, t: n.t - s.at })); sees.set(key, N); return N; };
  /** The hook on an instrument over the chords of a section. mirror: upside down. */
  X.hook = (s, ch, mirror) => fitted(s, VOICES[ch], mirror, `${ch} ${s.text} ${s.up} ${s.bars} ${mirror}`);
  X.play = (s, { ch = inst.lead, p = 'tune', v = 1, from = 0, to = s.len, octave = 0, mirror, up = 0 } = {}) => { const N = X.hook(s, ch, mirror).filter(n => n.t >= from - .01 && n.t < to - .01); B.say(p, ch, s.at, N, v, { octave, up, gate: .86 }); if (p === 'tune') { said.set(s, { N, ch }); marks.push({ t: s.at + from, d: to - from, how: mirror ? 'the hook of the synthesizer, upside down' : 'the hook of the synthesizer', what: 'hook' }); } return N; };
  /** The hook down where the bass is, by the bass. */
  X.deep = (s, vel, { to = s.len, mirror } = {}) => fitted(s, { lo: 31, hi: 52, mid: 41 }, mirror, `deep ${s.text} ${s.up} ${s.bars} ${mirror}`).filter(n => n.t < to - .01).forEach(n => B.put('bass', inst.bass, s.at + n.t, n.d * .84, n.key, vel * (n.t % 1 ? .92 : 1)));
  /** A piece of the hook wherever the tune draws breath. least: how long a breath. */
  X.reply = (s, { ch = sung ? inst.lead : inst.other, v = .74, least = 1.5 } = {}) => { const S = said.get(s); if (!S || !VOICES[ch]) return 0; const V = VOICES[ch], avoid = S.N.map(n => ({ ...n, t: n.t + s.at })), base = nearest(tonic + s.up, V.mid, V.lo, V.hi), out = []; let k = 0; for (const q of gaps(S.N, s.len, least)) { const a = q.t + .5, z = q.t + q.d - .25, L = H.N.filter(n => n.t >= a % 32 - .01 && n.t < a % 32 + z - a - .1).map(n => ({ t: n.t - a % 32 + a + s.at, d: Math.min(n.d, z - a - n.t + a % 32), s: n.s })); if (L.length < 2) continue; k++; out.push(...L); } if (out.length) B.say('answer', ch, 0, fit(out, s.V, { base, lo: V.lo, hi: V.hi, tonic: tonic + s.up, mode, avoid, firm: .8 }), v, { gate: .86 }); return k; };
  const blip = g.pick(['pluck', inst.other, inst.other]); X.chat = (s, v = .68) => X.name === 'signals' && s.n === 1 ? 0 : X.reply(s, { ch: blip, v, least: s.n > 1 ? 1.75 : 3 });
  /** The bed: the one sound that is always there. Wide, soft, slow to come, and an octave under it the root. */
  X.bed = (V, vel, swell) => { B.hold('pads', 'warm', V, vel, swell && { swell }); V.forEach(c => { const k = nearest(c.root, 49, 44, 55); if (!c.keys.some(x => rub(x, k))) B.put('pads', 'warm', c.t, c.d + .02, k, vel - 4); }); };
  X.high = (V, vel, swell = soft) => B.hold('pads', 'strings', V, vel, { up: 12, of: k => k.slice(-2), swell });
  X.gated = (V, vel) => { const a = B.N.length; B.hold('pads', 'supersaw', V, vel, { tie: false }); tag(a, 'gated'); };
  /** Small figures high on the piano. every: in which bars, so that it glitters and does not run. */
  X.piano = (V, vel, every = 1) => V.forEach((c, j) => { if (Math.round(c.t / 4) % every) return; X.glitter.forEach(([t, i], q) => t < c.d && B.put('chords', 'piano', c.t + t, .6, c.keys[i] + 12, vel - (q ? 6 : 0))); });
  /** Two guitars that hold root and fifth, far behind a filter: a wall, not a player. */
  X.wall = (V, vel) => V.forEach(c => { const k = nearest(c.root, 40, 35, 46); [-.85, .85].forEach((seat, w) => [0, 7].filter(q => (q === 0 || c.full.includes(pc(k + 7))) && !c.keys.some(x => rub(x, k + q))).forEach(q => B.put('chords', 'crunch', c.t + w * .02, c.d * .97, k + q, vel, { seat }))); });
  const cell = g.pick([[0, 2, 1, 3], [0, 3, 2, 3], [2, 0, 3, 1], [0, 1, 3, 1], [3, 1, 2, 0, 3, 2]]);
  /** A pluck in sixteenths that keeps out of her way: while she sings only the eighths beside the beat are left. N: what she sings here. */
  X.pluck = (s, v = 1, { N = [], V = s.V, fade } = {}) => { for (const c of V) { const K = [...c.keys, ...c.keys.map(k => k + 12)]; for (let i = 0; i < c.d * 4; i++) { const t = c.t + i / 4, n = Math.round(t * 4), here = N.some(x => t > s.at + x.t - .3 && t < s.at + x.t + x.d + .05); if (here && n % 4 !== 2) continue; if (!here && N.length && n % 4 === 3) continue; B.put('arp', 'pluck', t, .22, K[cell[n % cell.length] + (n % 16 > 11 ? 1 : 0)], 74 * v * (here ? .82 : 1) * (n % 4 === 0 ? 1.06 : n % 2 ? .84 : .95) * (fade ? fade(t) : 1), { seat: n % 2 ? .3 : -.3 }); } } };
  X.bass = (V, pattern, vel, o) => B.bass(inst.bass, V, pattern, vel, { gate: .93, ...o });
  X.beat = (s, kit, vel = 1, { bars = s.bars, at = s.at, fill = true } = {}) => { for (let b = 0; b < bars; b += 4) { const n = Math.min(4, bars - b), ends = b + n >= bars; B.drums('dance', at + b * 4, n, kit, { vel, fill: ends ? fill && s.next && s.next.role !== s.role ? { kit: g.pick(FILLS), size: 8 } : null : g.chance(b % 8 ? .75 : .4) ? { kit: g.pick(LITTLE), size: 4 } : null }); } };
  X.shake = (s, vel = .8) => { if (held !== 'perc' || s.last) B.drums('hands', s.at, s.bars, { 54: '..x...x...x...x.' }, { vel }); };
  X.enter = (s, v = 1) => { B.hit('dance', s.at, 49, v); if (s.bars > 8) B.hit('dance', s.at + 32, 49, .8 * v); };
  X.lead = s => B.back(s.at + s.len);
  /** What the last chorus has and no other one had. */
  X.kept = (s, N) => { if (!s.last) return; if (held === 'octave') B.say('double', 'whistle', s.at, N, .7, { up: N.some(n => n.key > 78) ? 0 : 12 }); if (held === 'counter') C.counter(s, 'wire', 66, 56); };
  /** The chorus. Where a synthesizer has it, it is as large as a synthesizer gets. */
  X.tune = s => { const N = C.say(s, 'theme', { ch: inst.lead, octave: sung ? 0 : -12, less: 9, v: sung ? 1 : 1.12, climb: held === 'climb' && s.last }); if (held === 'answer' ? s.last : true) X.reply(s); X.kept(s, N); return N; };
  X.sing = (s, what, v = 1) => { const N = C.say(s, what, { ch: inst.verse, v }); figure(C, X, s); if (what === 'verse') X.chat(s); return N; };
  return X;
}

// ---------------------------------------------------------------- one idea for every song, something that a listener could tell somebody about
/** Which: before anybody plays. can: [[name, how likely], ...]. The last two are what happens before the last chorus, where club music shows through. */
function idea(C, X, can) {
  const { secs, bpm } = C, r = C.G('idea'), T = secs.filter(s => s.role === 't'), verse = secs.find(s => s.role === 'a'), top = secs.find(s => s.last), before = secs[secs.indexOf(top) - 1];
  const name = r.weigh(can.filter(([k]) => (k !== 'mirror' || T.length > 1) && (k !== 'signals' || verse?.bars >= 8) && (k !== 'floor' || 'bxt'.includes(before?.role)) && (k !== 'toms' || before)));
  if (name === 'mirror') { X.mirror = T.at(-1); X.L.push(`At ${clock(X.mirror.at, bpm)} the hook comes back upside down.`); }
  if (name === 'signals') X.L.push('Four small notes in the first verse lose one with every line, and before the chorus they come back one by one.');
  if (name === 'alone') { X.alone = top; X.L.push(`Before the last chorus, at ${clock(top.at - 4, bpm)}, everybody stops and the hook has a bar to itself.`); }
  if (name === 'floor') { X.floor = before; X.L.push(`Once, at ${clock(before.at, bpm)}, the song turns into the club track it is dressed as: a kick on every beat, until the last chorus.`); }
  if (name === 'toms') { X.toms = top; X.L.push(`A roll on the toms, at ${clock(top.at - 4, bpm)}, opens the last chorus.`); }
  return name;
}
/** The small figure: n notes of the chord going up, the last one stays. */
const signal4 = (C, t, n, vel) => { const c = during(C.secs.flatMap(s => s.V), t + .8), K = [...c.keys, ...c.keys.map(k => k + 12)]; Array.from({ length: n }, (_, i) => C.B.put('answer', 'pluck', t + i / 4, i === n - 1 ? 1.2 : .24, K[i + 2], vel + i * 4)); };
function figure(C, X, s) { if (X.name !== 'signals' || s.n > 1) return; const by = s.bars / 4; [4, 3, 2, 1].forEach((n, i) => signal4(C, s.at + (i + 1) * by * 4 - 1, s.role === 'a' ? n : i + 1, 88)); }
/** Everybody but noise and voices stops for these beats. */
function hush(B, a, z, stays = () => false) { for (let i = B.N.length - 1; i >= 0; i--) { const n = B.N[i]; if (n.p === 'air' || stays(n) || n.t >= z - .05 || n.t + n.d <= a + .05) continue; if (n.t >= a - .05) { B.N.splice(i, 1); continue; } n.d = a - n.t; if (n.line) n.line = n.line.filter(l => l[0] < n.d - .05).map(l => [l[0], Math.min(l[1], n.d - l[0]), l[2], l[3]]); } }
function stops(C, X) {
  const { B, inst } = C; if (X.toms) { const z = X.toms.at; hush(B, z - 4, z, n => !['drums', 'perc'].includes(n.p)); for (const [k, p] of [[36, 'X...X...X...X...'], [50, 'x.xx............'], [47, '....x.xx........'], [45, '........x.xx....'], [41, '............x.xX']]) [...p].forEach((c, i) => c !== '.' && B.hit('dance', z - 4 + i / 4, k, c === 'X' ? 1.05 : .92)); }
  if (!X.alone) return; const z = X.alone.at, a = z - 4; hush(B, a, z); const s = C.secs[C.secs.indexOf(X.alone) - 1], V = VOICES[inst.lead], base = nearest(C.tonic + s.up, V.mid, V.lo, V.hi), full = [0, 4, 8, 12].map(q => X.H.N.filter(n => n.t >= q && n.t < q + 3.9)).reduce((x, y) => y.length > x.length ? y : x), L = full.map(n => ({ ...n, t: n.t % 4 + a, d: Math.min(n.d, 4 - n.t % 4) })); B.hit('dance', a, 36, 1); B.say('answer', inst.lead, 0, fit(L, s.V, { base, lo: V.lo, hi: V.hi, tonic: C.tonic + s.up, mode: C.mode, firm: .8 }), 1.04, { gate: .8 }); }

/** Sentences about what is there in the finished notes. */
const closing = (C, X) => { stops(C, X); const H = { spun: 'the steps of the sung motif in the rhythm of a machine', round: 'the sung motif, and after every note it goes back to one that stays', tune: 'the motif as it is sung, its long notes struck again' }[X.H.how], c = C.secs.find(s => s.role === 'c'), low = C.B.roots(c.V).map(x => x.low).slice(0, 8), by = low.slice(1).filter((k, i) => [1, 2, 10, 11].includes(Math.abs(k - low[i]))).length; return [`The synthesizer has a hook of ${X.H.cell} notes: ${H}.`, ...(by > 3 ? [`Under the first eight bars of the chorus the bass moves ${many(by)} times, by a step of the scale each time.`.replace('moves', 'walks')] : []), ...X.L]; };
function opening(C, X, s, deep) { const { at, V, len, bars } = s, half = V.filter(c => c.t >= at + len / 2 - 1e-6), late = bars > 4 ? half : V; X.bed(V, 60, [-5, 0]); X.play(s, { from: X.door === 'bed' && bars > 4 ? len / 2 : 0, v: .92 }); deep(late, X.door === 'bed' ? V : late, bars > 4 ? { at: at + len / 2, bars: bars / 2 } : {}); X.lead(s); }
const ringing = (C, X) => C.B.end({ pads: ['warm', 58], bass: [C.inst.bass, 92], drum: ['dance', 49] });
/** What stands before the last chorus as a club track, if that is the idea. */
const club = (C, X, s) => { X.bed(s.V, 62); X.gated(s.V, 62); X.pluck(s, 1); X.bass(s.V, '..1...1...1...1.', 100); X.beat(s, { 36: FOUR, 39: '....X.......X...', 46: '..x...x...x...x.', 42: 'x-.-x-.-x-.-x-.-' }, .98); };

// ---------------------------------------------------------------- sky: the straight one
function sky(C) {
  const { B, secs, inst, say } = C, X = crew(C), { g } = X, who = g.weigh([['pluck', 3], ['both', 2.4], ['piano', 1.6]]), plucks = who !== 'piano', keys = who !== 'pluck', gate = g.chance(.45), wall = g.chance(.75), tamb = g.chance(.6), sparse = g.pick([1, 2, 2]); X.name = idea(C, X, [['mirror', 1.6], ['signals', 1.6], ['alone', 1.6], ['floor', 1.8], ['toms', 1.4]]);
  for (const s of secs) { const { at, V, len, bars } = s, half = V.filter(c => c.t >= at + len / 2 - 1e-6);
    if (s.role === 'in') opening(C, X, s, (late, early, when) => { if (keys) X.piano(early, 62, sparse); else X.pluck(s, .8, { V: early }); X.beat(s, X.verse, .9, when); X.bass(late, X.low, 92); });
    if (s.role === 't' && s === X.floor) { X.enter(s, .9); club(C, X, s); X.play(s, { octave: -12 }); X.lead(s); } else if (s.role === 't') { X.enter(s, .9); X.bed(V, 62); if (wall) X.wall(V, 92); X.bass(V, X.walk, 100); X.beat(s, X.full, .97); X.high(V, 48); if (plucks) X.pluck(s, .84); if (gate) X.gated(V, 54); if (s.n > 2 || s.n > 1 && s !== X.mirror && g.chance(.5)) say(s, 'bridge', { ch: inst.lead === 'wire' ? 'comet' : 'wire', vary: true, v: 1.02 }); else X.play(s, { octave: -12, mirror: s === X.mirror }); }
    if (s.role === 'a') { X.bed(V, 62); X.bass(V, X.low, 96); X.beat(s, X.verse, .94); const N = X.sing(s, 'verse'); if (plucks) X.pluck(s, s.n > 1 ? .92 : .84, { N }); if (keys) X.piano(s.n > 1 ? V : half, 60, 2); if (s.n > 1 && wall) X.wall(half, 84); }
    if (s.role === 'l') { X.bed(V, 66); X.high(half, 46, [-8, 0]); if (wall) X.wall(V, 86); X.bass(V, '1.1.1.1.1.1.1.1.', 98); X.beat(s, X.full, .95); const N = X.sing(s, 'lift', 1.02); if (plucks) X.pluck(s, .84, { N }); X.lead(s); }
    if (s.role === 'c') { X.enter(s); X.bed(V, 68); B.hold('pads', 'supersaw', V, s.last ? 58 : 52); X.high(V, s.last ? 62 : 56); if (wall) X.wall(V, s.last ? 100 : 94); X.bass(V, X.walk, 104); X.beat(s, X.full, 1); if (tamb) X.shake(s); const N = X.tune(s); if (plucks) X.pluck(s, .88, { N }); if (keys || s.last) X.piano(V, 66, sparse); if (gate) X.gated(V, 52); X.lead(s); }
    if (s.role === 'b' || s.role === 'x') { if (s === X.floor) club(C, X, s); else { X.bed(V, 64); X.piano(V, 66); X.bass(half, '1---------------', 86); if (s.role === 'x') X.beat(s, { 38: '........o.o.xxxX', 36: 'x...............' }, .86, { at: at + len - 4, bars: 1, fill: false }); else X.beat(s, { 36: 'X.......X.......', 42: '..x...x...x...x.' }, .86, { at: at + len / 2, bars: bars / 2 }); } if (s.role === 'x') say(s, 'theme', { ch: inst.verse, v: .92 }); else say(s, 'bridge', { ch: inst.other }); X.lead(s); }
    if (s.role === 'out') { X.enter(s, .86); X.bed(V, 62); X.bass(V.slice(0, -1), X.walk, 98); X.beat(s, X.full, .94, { bars: bars - 1 }); X.play(s, { to: len - 4, v: .94, octave: -12 }); }
  }
  ringing(C, X); return closing(C, X);
}

// ---------------------------------------------------------------- engine: the bass has the hook
function engine(C) {
  const { B, secs, inst, say } = C, X = crew(C, { ways: [['spun', 3], ['round', 2]] }), { g } = X, both = g.chance(.55), eight = g.pick(['1.1.1.1.1.1.1.1.', '1.111.111.111.1.', '1.1.1.111.1.1.11']); X.name = idea(C, X, [['mirror', 2], ['signals', 1], ['alone', 2], ['floor', 2.4], ['toms', 1.4]]);
  for (const s of secs) { const { at, V, len, bars } = s, half = V.filter(c => c.t >= at + len / 2 - 1e-6);
    if (s.role === 'in') { X.bed(V, 58, [-5, 0]); X.deep(s, 104); X.play(s, { from: bars > 4 ? len / 2 : 0, v: .84 }); X.beat(s, X.verse, .94, bars > 4 ? { at: at + len / 2, bars: bars / 2 } : {}); X.lead(s); }
    if (s.role === 't' && s === X.floor) { X.enter(s, .94); club(C, X, s); X.play(s); X.lead(s); } else if (s.role === 't') { X.enter(s, .94); X.bed(V, 60); X.wall(V, 104); X.deep(s, 106, { mirror: s === X.mirror }); X.beat(s, X.full, 1); X.high(V, 46); if (s.n > 1 && s !== X.mirror && g.chance(.4)) say(s, 'bridge', { ch: inst.lead === 'wire' ? 'comet' : 'wire', vary: true, v: 1.02 }); else X.play(s, { mirror: s === X.mirror, v: both ? 1 : .9 }); }
    if (s.role === 'a') { X.bed(V, 60); X.bass(V, eight, 98); X.beat(s, X.verse, .97); X.wall(s.n > 1 ? V : half, 84); const N = X.sing(s, 'verse'); if (s.n > 1) X.pluck(s, .84, { N }); }
    if (s.role === 'l') { X.bed(V, 64); X.wall(V, 94); X.bass(V, eight, 100); X.beat(s, X.full, .97); X.sing(s, 'lift', 1.02); X.high(half, 46, [-8, 0]); X.lead(s); }
    if (s.role === 'c') { X.enter(s); X.bed(V, 66); X.wall(V, s.last ? 110 : 104); B.hold('pads', 'supersaw', V, s.last ? 64 : 58); X.high(V, s.last ? 58 : 52); X.bass(V, eight, 106); X.beat(s, X.full, 1.02); const N = X.tune(s); if (s.n > 1 || s.last) X.pluck(s, .84, { N }); X.lead(s); }
    if (s.role === 'b' || s.role === 'x') { if (s === X.floor) club(C, X, s); else { X.bed(V, 62); X.wall(half, 86); if (s.role === 'b') X.deep(s, 92); else X.bass(V, '1-------1-------', 90); X.beat(s, { 36: 'X.......X.......', 38: '....x.......x..-' }, .88, { at: at + len / 2, bars: bars / 2 }); } if (s.role === 'x') say(s, 'theme', { ch: inst.verse, v: .92 }); else say(s, 'bridge', { ch: inst.other }); X.lead(s); }
    if (s.role === 'out') { X.enter(s, .9); X.bed(V, 58); X.wall(V.slice(0, -1), 102); X.deep(s, 104, { to: len - 4 }); X.beat(s, X.full, .97, { bars: bars - 1 }); X.play(s, { to: len - 4, v: .94 }); }
  }
  ringing(C, X); return closing(C, X);
}

// ---------------------------------------------------------------- dusk: the calm one, nearest to the club
function dusk(C) {
  const { B, secs, inst, say } = C, X = crew(C, { ways: [['tune', 2.4], ['spun', 2], ['round', 1.6]], kit: C.G('calm').pick(CALMS) }), { g } = X, gate = g.chance(.6), low = g.pick(['..1...1...1...1.', '..1-..1-..1-..1-', '1-1.1-1.1-1.1-1.']); X.name = idea(C, X, [['mirror', 1.6], ['signals', 2], ['alone', 1.6], ['toms', .6]]);
  for (const s of secs) { const { at, V, len, bars } = s, half = V.filter(c => c.t >= at + len / 2 - 1e-6);
    if (s.role === 'in') opening(C, X, s, (late, early, when) => { X.pluck(s, .84, { V: early }); X.beat(s, X.verse, .9, when); X.bass(late, X.low, 90); });
    if (s.role === 't') { X.enter(s, .86); X.bed(V, 64); X.gated(V, 60); X.pluck(s, .86); X.bass(V, low, 102); X.beat(s, X.full, .97); X.play(s, { octave: -12, mirror: s === X.mirror }); }
    if (s.role === 'a') { X.bed(V, 64); X.bass(V, X.low, 94); X.beat(s, X.verse, .93); if (gate && s.n > 1) X.gated(V, 52); const N = X.sing(s, 'verse', .97); X.pluck(s, s.n > 1 ? .94 : .84, { N }); }
    if (s.role === 'l') { X.bed(V, 66); if (gate) X.gated(V, 56); X.bass(V, '1-1.1-1.1-1.1-1.', 96); X.beat(s, X.verse, .97); const N = X.sing(s, 'lift', 1); X.pluck(s, .92, { N }); X.high(half, 46, [-8, 0]); X.lead(s); }
    if (s.role === 'c') { X.enter(s, .94); X.bed(V, 68); B.hold('pads', 'supersaw', V, s.last ? 62 : 56); if (gate) X.gated(V, 56); X.high(V, s.last ? 60 : 54); X.bass(V, low, 105); X.beat(s, X.full, 1); X.shake(s, .74); const N = X.tune(s); X.pluck(s, s.last ? .96 : .88, { N }); X.lead(s); }
    if (s.role === 'b' || s.role === 'x') { X.bed(V, 64); X.pluck(s, .74, { V: half }); X.piano(V, 62, 2); if (s.role === 'x') say(s, 'theme', { ch: inst.verse, v: .9 }); else say(s, 'bridge', { ch: inst.other, v: .96 }); X.beat(s, { 36: FOUR }, .82, { at: at + len / 2, bars: bars / 2 }); X.lead(s); }
    if (s.role === 'out') { X.bed(V, 62); X.pluck(s, .84, { V: V.slice(0, -1), fade: t => 1 - .5 * (t - at) / len }); X.bass(V.slice(0, -1), low, 96); X.beat(s, X.full, .92, { bars: bars - 1 }); X.play(s, { to: len - 4, v: .9 }); }
  }
  ringing(C, X); return closing(C, X);
}

// ---------------------------------------------------------------- the desk
/** wall: how far the guitars are shut away, Hz. depth: how far the pads give way to the kick, little where the beat is that of a song. */
const rig = ({ lead = { in: [600, 9000], x: 7000 }, wall = 2300, depth = 4, beats: every = .75, bed = 0 } = {}) => (secs, inst, G) => { const g = G('desk'), tuned = [...new Set([inst.lead, inst.other])]; return desks(desk({ duck: { by: ['dance.36'], depth, on: ['supersaw', 'warm', 'halo', 'pluck', 'gated', 'crunch'] },
  sweep: { ...Object.fromEntries(tuned.map(x => [x, { lp: curve(secs, lead), res: .24 }])), crunch: { lp: [[0, wall], [9999, wall]], res: .05 }, warm: { lp: [[0, 2600], [9999, 2600]], res: 0 }, supersaw: { lp: curve(secs, { in: 4000, a: 4000, l: [2500, 7000], x: 4000, c: 8000, t: 7000 }), res: .08 }, pluck: { lp: curve(secs, { in: [900, 4000], a: [1400, 4200], l: [2200, 8000], x: [1200, 6000], b: [1000, 6000] }), res: .22 }, gated: { lp: curve(secs, { a: [900, 3200], l: [1500, 9000], x: [700, 5000], b: [600, 4000], c: 8000, t: 8000 }), res: .25 } },
  drive: { crunch: { by: 28, cab: 1, out: -22 }, wire: { by: 11, out: -5 }, dance: { by: 4 } }, echo: { beats: every, feedback: .38, cut: 4000, send: { pluck: -11, wire: -12, hyper: -18, piano: -17, comet: -15 } }, glue: { above: -17.5, ratio: 2.4 }, wide: { warm: 2.2, supersaw: 1.9, hyper: 1.5, pluck: 2, crunch: 1.5, halo: 1.6, strings: 1.5, gated: 1.8, piano: 1.4 }, tone: [['peak', 11500, .45, 5.5], ['peak', 105, .8, 1.5 + bed], ['peak', 300, .8, -1.5], ['peak', 2500, .7, -1.8]], send: { crunch: -4, gated: -2, warm: 1 }, side: { [inst.bass]: { g: [[0, .4], [9999, .4]], above: 130 } }, gate: { gated: { steps: g.pick(['x.xx.xx.x.xx.xx.', 'x.x.xx.xx.x.xx.x', 'xx.x.xx.xx.x.xx.', 'x.xxx.x.x.xxx.x.']) } } }), { steps: g.pick(['x.xx.xx.x.xx.xx.', 'x.x.x.x.x.x.x.x.', 'xx.xx.x.xx.xx.x.']) }); };

/** What levels.mjs measured, over what the two nearest genres have. The bed is louder than pads usually are, the guitars are behind it. */
const BOTH = { ...BALANCE.trance, ...BALANCE.anime }, LEVELS = { ...Object.fromEntries(Object.entries(BOTH).map(([k, x]) => [k, /^(tune|bass)\//.test(k) ? +(x + (k[0] === 'b' ? 3 : 1.5)).toFixed(1) : x])), 'arp/pluck': -4, 'arp/seq': -4.9, 'arp/poly': -3, 'arp/reed': -3, 'bass/sawbass': -2, 'chords/crunch': -2.5, 'chords/piano': 4, 'pads/supersaw': -6, 'pads/warm': 2.5, 'pads/strings': 1.8, 'pads/stringer': -5.2, 'drums/rack': -6, 'drums/dance': -7, 'perc/hands': 1, 'double/whistle': -2 };
const TAKES = { under: [['none', .4], ['last', 1.2], ['ends', 1.6], ['after', 1.8], ['all', 3]], throws: [0, 0, .2, .4], echoes: [['quiet', 4], ['cut', 1.2]] };
export const jtrance = {
  name: 'J-trance', tempo: [142, 152], modes: [['minor', 5], ['major', 3], ['dorian', .8]], style: 'sora', verseStyle: 'kage', before: 'mae', alike: true, harmony: chain, home: HOME, parts: { arp: 'Plucks', answer: 'Answers' }, rich: [0, .12], swing: [0, 0], wet: 1, trim: .5, live: 1.1, apart: true, seven: false, always: true, steady: true, strict: true, aims: { verse: 65.5, lift: 68, theme: 70.5 }, echoes: .2, takes: TAKES, levels: LEVELS, vox: .92, not: ['mark', 'fill', 'walk'],
  held: ['climb', 'climb', 'octave', 'counter', 'answer', 'perc', 'key', 'key'], place: { pads: -10, 'pads/warm': -7, perc: -13, 'chords/crunch': -10, 'chords/piano': -9, drums: -2.5, arp: -11 }, play: sky, names: { in: 'Intro', a: 'Verse', l: 'Build', c: 'Chorus', t: 'Hook', b: 'Break', x: 'Quiet chorus', out: 'Ending' }, forms: [['in4 a8 l8 c16 out4', 'in8 a16 l8 c16 t8 a16 l8 c16 t8 c16 out8', 'in8 a16 l8 c16 t8 a16 l8 c16 t8 x8 c24 out8']],
  lead: ['wire', 'stack', 'hyper', 'comet'], verse: ['reed', 'poly', 'pluck'], other: ['reed', 'comet', 'phase', 'hyper'], chords: ['piano'], bass: ['roundbass'], fx: rig(),
  feels: {
    sky: { w: 2.4, roles: { single: 1.5, climb: 1.4, opening: 1.3, thaw: 1.6, centre: .4 }, forms: [['in4 a8 l8 c16 out4', 'in4 a16 l8 c16 t8 a16 l8 c16 t8 x8 c16 out8', 'in8 a16 l8 c16 t8 a16 l8 c16 b8 t8 c24 out8'], ['in4 a8 l4 c16 out4', 'in8 a8 l8 c16 t8 a16 l8 c16 t8 b8 c24 out4', 'in8 a16 l8 c24 t8 a16 l8 c24 t8 x8 c24 out8'], ['x4 t4 a8 l4 c16 out4', 'x4 t8 a8 l8 c16 t8 a8 l8 c16 t8 c24 out8', 'x4 t8 a16 l8 c16 t8 a16 l8 c16 b8 x8 c24 out8'], ['in4 c8 a8 l4 c16 out4', 'in4 c8 t4 a16 l8 c16 t8 a8 l8 c16 b8 c24 out8', 'in4 c8 t8 a16 l8 c16 t8 a16 l8 c16 t8 x8 c24 out4'], ['t4 a8 l4 c16 out4', 't8 a8 l4 c16 t8 a16 l8 c16 t8 x8 c24 out8', 't8 a16 l8 c16 t8 a16 l8 c24 t8 b8 c24 out8']] },
    engine: { w: 1.6, tempo: [149, 154], play: engine, roles: { night: 2.2, climb: 1.4, trip: 1.2, single: 1, centre: .2, farewell: .3, thaw: .5 }, modes: [['minor', 8], ['dorian', 1], ['major', .8]], trim: .5, vox: .82, lead: ['hyper', 'stack', 'wire'], bass: ['synbass'], fx: rig({ wall: 2800, depth: 4 }),
      forms: [['in4 a8 l8 c16 out4', 'in8 a8 l8 c16 t8 a16 l8 c16 t8 x8 c16 t8 out4', 'in8 a16 l8 c16 t8 a16 l8 c24 b8 x8 c24 out8'], ['in4 a8 l4 c16 t4 out4', 'in8 a16 l4 c16 t8 a16 l8 c16 b8 c24 out8', 'in8 a16 l8 c24 t8 a16 l8 c24 t8 x8 c24 out8'], ['in4 c8 t4 a8 l4 c16 out4', 'in4 c8 t8 a16 l8 c16 t8 a16 l8 c16 t8 c24 out8', 'in4 c8 t8 a16 l8 c16 t8 a16 l8 c16 b8 x8 c32 out8']] },
    dusk: { w: 1.4, tempo: [129, 137], play: dusk, roles: { centre: 6, farewell: 4, portrait: 1.4, night: 1, opening: .9, single: .5, climb: .4 }, modes: [['minor', 5], ['major', 2.4], ['dorian', 1.6]], wet: 1.25, trim: .43, levels: { ...LEVELS, 'drums/rack': -3, 'drums/dance': -4, 'bass/roundbass': (LEVELS['bass/roundbass'] ?? 0) + 2, 'arp/pluck': -2, 'arp/seq': -3 }, bass: ['roundbass', 'synbass'], fx: rig({ depth: 6 }),
      forms: [['in4 a8 l4 c16 out4', 'in4 a16 l4 c16 t8 a8 l8 c16 b8 c16 t8 out4', 'in8 a16 l8 c16 t8 a16 l8 c16 b8 x8 c24 out8'], ['in4 a8 l8 c16 out4', 'in8 a8 l4 c16 t8 a8 l8 c16 t8 x8 c16 out8', 'in8 a16 l8 c16 t8 a16 l8 c16 b16 c24 out8']] },
  },
};
