// Post rock of version 2. Version 1 knows one song, a climb of three minutes. Here are five, each with a shape of its own, and most of what is said is said by guitars. Where it comes from: docs/research/v2-postrock.md.
//   burn    climbs for the whole song and never breaks: where the wall belongs, everybody stops but one
//   waves   a wave that breaks, a hole, and a second wave that is higher
//   wall    quiet, without any climb, then silence, then everything at once
//   ruin    begins at the top. One after the other leaves, and the tune loses its notes
//   still   three beats to the bar, two guitars that talk to each other, nobody turns an amplifier up
//   classic what version 1 plays, up to its top
// All but the last two share what comes after the top: after().
// What play() returns are sentences for "What it did", so they have to be true: test/postrock.test.js. Those that name a time are functions, because a song of seven-bar phrases is cut after it is written.
import { RHYTHM, rubs } from './melody.js';
import { CAST } from './cast.js';
import { SHAPES, ascent, bells, gentle, hands, sighed, sighs, tremolo, whole, worn, wrist } from './sixstring.js';
import { clamp, nearest, pc } from './theory.js';
import { VOICES } from '../band.js';
import { desk, many, rub } from '../desk.js';
import { shape, strokes } from '../guitars.js';
import { GENRES as OLD } from '../genres.js';
import { part } from './mixer.js';
const each = (n, s) => s.split(' ').flatMap(x => Array(n).fill(x)).join(' '), list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1), times = n => n === 1 ? 'once' : n === 2 ? 'twice' : many(n) + ' times';

RHYTHM.post3 = { first: ['x-------x---', 'x-----x-x---', 'x---x---x---', '....x---x---', 'x-x-x-------', 'x-----------'], then: ['x-----------', 'x-------....', 'x---x-------', '--------....'] };
CAST.postrock = { struck: 1, loose: { grand: .2 }, tune: { bowed: 2, endless: 2 } };
/** Few chords, one or two bars each. a: a place that is never quite home or never quite leaves it. lift: twice as fast, and it ends open. c: begins on a chord that the song has kept to itself until then. */
const TABLE = {
  major: { a: '1 1/3 6m 6m|1 5/1 1 5/1|6m 1/5 6m 1/5|1 3m 1 3m|1 5/7 6m 1/5', lift: '6m 6m 3m 3m 1/3 1/3 5sus 5|6m 5/7 1 1/3 6m 5/7 5sus 5|3m 3m 6m 6m 3m 3m 5sus 5sus', c: '4 1/3 6m 5sus|4 1 6m 5|4 6m 1 5|4 4 1 5', b: '2m 6m 2m 5sus|2m 2m 6m 6m|b7 b7 5m7 5m7' },
  minor: { a: '1m 5m 1m 5m|1m b7/1 1m b7/1|1m 4m/1 1m 4m/1|1m b3 1m b3|1m 5m/b7 1m 5m', lift: '4m 4m b3 b3 5m 5m b7 b7|1m 1m/b7 4m 5m 1m 1m/b7 b7 b7|b3 b3 b7 b7 4m 4m 5m 5m', c: 'b6 b3 b7 1m|b6 b7 1m b3|b6 1m b3 b7|b6 b6 b3 b7', b: '4m b3 4m 5m|4m 4m b7 b7|b2M7 b2M7 5m 5m' },
  dorian: { a: '1m b7 1m b7|1m 5m 1m 5m|1m b3 1m b3', lift: 'b3 b3 5m 5m b7 b7 5m 5m|1m 1m/b7 b3 b3 1m 1m/b7 b7 b7', c: '4 b3 b7 1m|4 1m b3 b7|4 4 1m b7', b: 'b3 b3 b7 b7|2m 2m b3 b3' },
  mixolydian: { a: '1 5m 1 5m|1 4/1 1 4/1|1 1/3 4 4', lift: '4 4 5m 5m 1/3 1/3 5m 5m|6m 6m 5m 5m 4 4 5sus 5sus', c: 'b7 4 1 1|b7 1 4 5m|b7 b7 4 1', b: '2m 2m 6m 6m|6m 6m 4 4' },
  lydian: { a: '1 2/1 1 2/1|1 7m 1 7m|1 3m 1 3m', lift: '7m 7m 3m 3m 2 2 2 2|3m 3m 2/#4 2/#4 7m 7m 2 2', c: '6m 2 1 5|5 1 6m 2|6m 1 5 2', b: '3m 3m 2 2|7m 7m 3m 3m' },
};
const harmony = (r, mode) => { const one = k => r.pick(TABLE[mode][k].split('|')); const slow = r.chance(.6) ? 2 : 1, top = r.chance(.5) ? 2 : 1; return { a: each(slow, one('a')), lift: one('lift'), c: each(top, one('c')), bridge: each(2, one('b')) }; };

/** The players, and what each of them can do. V: chords. lv: how loud, a number or beat => number, 1 is everything. */
function crew({ B, secs, G, say, inst, bpm, bar, way }) {
  const g = G('ideas'), D = G('strings of v2'), H = G('hands on strings'), total = secs.at(-1).at + secs.at(-1).len, all = secs.flatMap(s => s.V), at = lv => typeof lv === 'function' ? lv : () => lv, from = (a, z = total) => all.filter(c => c.t >= a - 1e-6 && c.t < z - 1e-6), three = bar === 3;
  const loops = g.shuffle(three ? [[0, 1, 2, 3, 2, 1], [0, 2, 1, 3], [0, 2, 3, 1, 2], [0, 1, 3, 2, 4, 2]] : [[0, 2, 3, 2, 1, 2, 3, 2], [0, 1, 2, 3, 4, 3, 2, 1], [0, 3, 2, 4, 1, 3], [0, 2, 4, 1, 3, 2, 1], [0, 2, 1, 3, 2]]), high = g.pick([[2, 3, 1, 3, 2], [3, 2, 3, 1], [1, 3, 2]]), step = g.pick(['march', 'pulse', 'half']), told = { sighs: 0, stormed: 0 };
  // a figure of four bars: the same beginning three times, two other ends, and a fourth bar that goes somewhere else
  const base = loops[0], turn = g.pick([[4, 3], [1, 0], [5, 3], [2, 4]]), away = g.pick(three ? [[3, 4, 5, 4, 3, 2], [1, 2, 3, 4, 5, 6], [5, 4, 3, 2, 1, 0]] : [[1, 2, 3, 4, 5, 6, 5, 4], [6, 5, 4, 3, 4, 3, 2, 1], [0, 3, 1, 4, 2, 5, 3, 4]]), n = three ? 6 : 8, bar1 = Array.from({ length: n }, (_, i) => base[i % base.length]), figure = [...bar1, ...bar1.slice(0, -2), ...turn, ...bar1, ...away], lean = g.pick([4, 3, 8]);
  const quiet = +D.range(.5, .76).toFixed(2);
  const glowing = D.weigh([['cloud', 5], ['strings', 2.5], ['choir', 2.5]]), late = () => (D() - .5) * .016 * bpm / 60;
  const C = { g, D, quiet, low: G('underneath').weigh([['bowed', 4], ['cello', 2.4], ['horn', 1.6]]), from, total, loops, step, told, glowing, high };
  C.first = (V, lv, { seat = -.5, v = 80 } = {}) => B.arp('arp', 'clean', hands(V, { strings: [4, 6], low: [38, 55] }), v, { order: figure, every: 2, accent: lean, d: .85, seats: [seat], fade: at(lv) });
  /** Another loop of another length over the same chords, so the two never fall together the same way twice in a row. */
  C.second = (V, lv, { v = 66 } = {}) => B.arp('arp', 'clean', V, v, { order: high, every: three ? 2 : 3, up: 12, d: .8, seats: [.55], hi: 84, fade: at(lv) });
  /** One stroke on every beat, and an echo that comes three quarters of a beat later and does the rest. pin: always the same note, as long as the chords allow. */
  C.echoed = (V, lv, { pin, v = 78 } = {}) => { const keys = [0, 7].map(k => nearest(secs[0].V[0].root + k, 74, 67, 81)); let i = 0; for (const c of V) for (let t = 0; t < c.d - .1; t++, i++) { const K = [...c.keys].sort((a, b) => a - b).map(k => k + 12).filter(k => k < 84 && !c.keys.some(x => rub(x, k))), one = pin && keys.find(k => c.scale.includes(pc(k)) && !c.keys.some(x => rub(x, k))), key = one || K[[0, 1, 2, 1][i % 4] % K.length]; if (key) B.put('arp', 'clean', c.t + t, .5, key, v * at(lv)(c.t + t) * (t % 2 ? .92 : 1), { seat: .45, desk: 'echoed' }); } };
  C.glow = (V, lv, v = 62) => V.forEach((c, i) => c.keys.forEach(k => B.put('pads', glowing, c.t, c.d + .1, k, v * at(lv)(c.t), { swell: i % 2 ? [0, -2] : [-3, 0] })));
  /** The little finger on the volume knob: the stroke is not heard, the note only appears. */
  C.swells = (V, lv) => V.forEach((c, i) => { const k = [...c.keys].sort((a, b) => b - a)[i % 2], q = [k + 12, k].find(q => q < 80 && !c.keys.some(x => rub(x, q))); if (q) B.put('answer', 'axe', c.t, c.d - .1, q, 92, { desk: 'swells', seat: i % 2 ? .6 : -.6, swell: [-34, 40 * Math.log10(at(lv)(c.t))] }); });
  /** Bells on open strings, where the chord has some. */
  C.bells = (V, lv, n = 3) => { let done = 0; for (const c of V) { const K = bells(c).sort((a, b) => a[0] - b[0]), some = K.length > n ? [K[0], K[K.length >> 1], K.at(-1)].slice(0, n) : K; some.forEach(([k, s], i) => { const t = i * (three ? 1 : 1.5); if (t < c.d - .5) { B.put('answer', 'axe', c.t + t, Math.min(c.d - t, 7), k, 100, { desk: 'glass', seat: [-.25, .3, 0][i], play: { touch: 'bell', string: s, fret: 0 }, swell: Array(2).fill(+(40 * Math.log10(at(lv)(c.t)) - 17).toFixed(1)) }); done++; } }); } return done; };
  C.bass = (V, pattern, lv, v = 92) => { for (const c of V) B.bass(inst.bass, [c], pattern, v * at(lv)(c.t), { gate: .95, lo: 28, hi: 40 }); };
  const upper = (c, i) => shape(c).high.filter((_, y) => y % 2 === i), pairs = high => [-1, 1].flatMap((seat, i) => [{ desk: 'wall', seat, keys: c => shape(c).low }, ...(high ? [{ desk: 'over', seat, keys: c => upper(c, i) }] : [])]);
  /** Loud guitars: two on the low strings, and with `high` two on the rest of the chord, each with an amplifier and a timing of its own. */
  C.wall = (V, pattern, lv, { high = true, swell, v = 112, over } = {}) => { for (const c of V) { const x = 40 * Math.log10(Math.min(1, at(lv)(c.t))); strokes(B, [c], pattern, v, { r: H, bpm, hands: pairs(high), loose: 1.7, over, swell: swell ? swell.map(y => +(y + x).toFixed(1)) : x < -.3 ? [+x.toFixed(1), +x.toFixed(1)] : undefined }); } };
  /** One guitar strums whole chords, from a brush of the hand to a full stroke. The volume knob stays where it is, so the amplifier gets dirty by itself. fast: from which beat on it strikes twice as often. */
  C.brush = (V, lv, { fast = 1e9, seat = -.55 } = {}) => { for (const c of hands(V, { strings: [5, 6], low: [38, 50] })) for (let t = c.t; t < c.t + c.d - .1; t += bar) { const x = +(40 * Math.log10(clamp(at(lv)(t), .05, 1))).toFixed(1); strokes(B, [{ ...c, t, d: Math.min(bar, c.t + c.d - t) }], t >= fast ? 'X-xxx-xxX-xxx-xx' : D.chance(.8) ? 'X-x-x-x-X-x-x-x-' : 'X-x-x-x-X-x-xxx-', 112, { r: H, bpm, loose: 1.4, over: .1, hands: [{ desk: 'brush', seat, keys: SHAPES.on ? c => c.keys : c => [...shape(c).low, ...shape(c).high] }], swell: [x, x] }); } };
  C.storm = (N, lv, o = {}) => { const X = N.filter(n => n.d > .2); tremolo(B, X, bpm, { level: t => 40 * Math.log10(clamp(at(lv)(t), .05, 1)), ...o }); told.stormed += X.length; };
  /** A note that a loud amplifier keeps alive until it sings an octave higher. It is nobody's stroke, so it also goes on while everybody else is silent. */
  C.howl = (t, d, c, [a, z] = [-30, 0], v = 84) => { const k = [c.full.includes(pc(c.root + 7)) ? c.root + 7 : c.root, c.root].map(p => nearest(p, 69, 64, 76)).find(k => !c.keys.some(x => rub(x, k))); if (k) B.put('air', 'endless', t, d, k, v, { line: [[0, d, k, v]], desk: 'howl', seat: .15, swell: [a, z] }); return !!k; };
  // ---- the drummer
  C.wash = (t, d, v = 1) => { for (let i = 0; i < d * 4; i++) { const u = i / (d * 4); B.put('drums', 'acoustic', t + i / 4, .1, 57, v * (9 + 42 * u * u) * (i % 2 ? .9 : 1)); } };
  const put = (t, kit, v) => B.drums('acoustic', t, 1, kit, { vel: v }), bars = (a, z, f) => { for (let t = a, i = 0; t < z - .1; t += bar, i++) f(t, i, (t - a) / Math.max(1, z - a)); }; C.put = put; C.bars = bars;
  /** Before the snare: heart, then hands on toms, always more of them. x: 0 to 3. */
  const HEART = [{ 36: 'o..-............' }, { 36: 'o..-....o..-....', 45: '........o.......' }, { 36: 'o..-..o.o..-....', 45: 'o...o...x...o.o.', 43: '..o...o.....o...' }, { 36: 'o...o...o...o...', 45: 'o.oox.ooo.oox.oo', 43: 'x...o...x...o.x.', 47: '......o.......oo' }];
  C.heart = (a, z, x, lv) => bars(a, z, (t, i, u) => { const k = HEART[clamp(Math.floor(typeof x === 'function' ? x(u) : x), 0, 3)]; put(t, { ...k, ...(i % 8 === 7 && k[43] && { 47: '........o.o.xxxx' }) }, at(lv)(t)); });
  const FULL = { march: { 36: 'X...X...X...X...', 38: 'x.ooX.oox.ooX.xx', 43: 'x...x...x...x...' }, pulse: { 36: 'X..x..x.X..x..x.', 38: '....X.......X...' }, half: { 36: 'X.....x...x.....', 38: '........X.......', 44: '....x.......x...' } }[step];
  /** crash: how loud the cymbals are at the top, 1 covers everybody. */
  C.kit = (a, z, lv, { ride = 'x.x.x.x.x.x.x.x.', crash } = {}) => bars(a, z, (t, i) => { const full = i % 8 === 7; put(t, { ...FULL, ...(!crash && { 51: ride }), ...(full && (crash ? { 38: 'x.xxx.xxxxxxXXXX', 45: '....x...x.......' } : { 45: '........x.x.....', 41: '............x.xx' })) }, at(lv)(t)); if (crash) put(t, { 49: i % 4 === 0 ? 'X.......x.......' : 'x...x...x...x...' }, at(lv)(t) * crash); });
  /** The snare that runs up to something. */
  C.roll = (a, z, lv) => { bars(a, z, (t, i, u) => put(t, { 36: u < .5 ? 'X...X...X...X...' : 'X.x.X.x.X.x.X.x.', 38: u < .34 ? 'o.o.o.o.o.o.o.o.' : u < .75 ? 'oxoxoxoxoxoxoxox' : 'xxxxxxxxXXXXXXXX', 43: 'x...x...x...x...' }, at(lv)(t))); C.wash(z - 2 * bar, 2 * bar, 1); };
  // ---- the tune
  /** By whom: ch, or two of them who take turns, pair: [[ch, desk], [ch, desk]]. wear: how much of it is missing. */
  C.tune = (s, what, { ch, desk = 'edge', lv = 1, wear, pair, sigh = true, seat, since, ...o }) => {
    const a = B.N.length, N = say(s, what, { ch: pair ? pair[0][0] : ch, v: lv, ...o }), sung = B.N[a]?.p !== 'tune'; if (sung || !N.length) return N; B.N.length = a; let X = sigh && way !== 'voices' ? sighs(N, s.V, s.at, { bar }) : N; if (since !== undefined) X = X.filter(n => s.at + n.t > since - .01); if (wear) X = worn(X, wear, D, bar); told.sighs += X.filter((n, i) => n.held && X[i - 1]?.t + X[i - 1]?.d > n.t - .3).length; N.splice(0, N.length, ...X);
    const by = pair ? pair.map(([x, d], w) => [x, d, [-.4, .4][w], N.filter(n => Math.floor((n.t + 1.01) / (2 * bar)) % 2 === w)]) : [[ch, desk, seat, N]]; for (const [x, d, p, L] of by) if (L.length) { const b = B.N.length, down = pair && Math.max(...L.map(n => n.key)) > VOICES[x].hi + 6 ? -12 : 0; B.say('tune', x, s.at, L, lv, { up: down, ...(p !== undefined && { seat: p }), gate: .97 }); for (const n of B.N.slice(b)) { if (x === 'axe') { n.desk = d; n.t = Math.max(0, n.t + late()); } if (!n.line && !L.at(-1)?.last) n.d += .15; } } return N; };
  /** At the top the tune goes up an octave, if its instrument has one left there and nothing rubs. Otherwise somebody else plays it up there too. */
  C.raised = (s, o) => { const a = B.N.length, N = C.tune(s, 'theme', o), hi = VOICES[o.ch].hi + 2, V = s.V; if (B.N[a]?.p !== 'tune') return N; if (N.every(n => n.key + 12 <= hi && (n.d < .7 || ![Math.min(.5, n.d / 2), Math.max(0, n.d - .3)].some(q => rubs(B.at(s.at + n.t + q), n.key + 12))))) { for (const n of N) n.key += 12; for (const x of B.N.slice(a)) if (x.p === 'tune') { x.key += 12; if (x.line) x.line = x.line.map(([t, d, k, v]) => [t, d, k + 12, v]); } C.up = true; } else if (o.ch !== 'endless') B.say('double', 'endless', s.at, N, .9, { up: N.some(n => n.key > 75) ? 0 : 12 }); return N; };
  C.abs = (s, N) => N.map(n => ({ ...n, t: n.t + s.at }));
  /** Is the first chord of a section new to the song? */
  C.fresh = s => { const c = s.V[0]; return !all.some(x => x.t < s.at - .1 && x.root === c.root) && c.name; };
  return C;
}
const clock = (beats, bpm) => { const s = Math.round(beats * 60 / bpm); return `${s / 60 | 0}:${String(s % 60).padStart(2, 0)}`; };
/** Who comes in when: spread over the blocks of eight bars between a and z. */
const arrivals = (order, a, z, bar) => { const n = Math.max(1, Math.round((z - a) / (8 * bar))), size = (z - a) / n; return Object.fromEntries(order.map((x, i) => { const u = (i + 1) * n / (order.length + 1), b = Math.floor(u); return [x, a + Math.round((size * b + (u - b >= .5 ? size / 2 : 0)) / (4 * bar)) * 4 * bar]; })); };
const loudest = secs => secs.find(s => s.last);

const SONGS = {
  burn(C, X) {
    const { secs, bpm, bar, inst, B } = X, top = loudest(secs), end = top.at + top.len, out = secs.at(-1), up = t => clamp(t / end, 0, 1), lv = t => C.quiet + (.96 - C.quiet) * up(t) ** 1.15, order = C.g.shuffle(['second', 'bass', 'glow', C.g.pick(['swells', 'bells'])]), heart = order.splice(C.g.int(1, 2), 0, 'heart'), when = arrivals(order, 0, top.at, bar), NAME = { second: 'a second one', bass: 'the bass', glow: { cloud: 'a cloud of guitars', strings: 'strings', choir: 'a choir' }[C.glowing], swells: 'a guitar that only swells', bells: 'bells on open strings', heart: 'the drums, without a snare' };
    C.first(C.from(0, end), lv); if (C.g.chance(.6)) C.echoed(C.from(when.second, end), lv, { pin: true }); else C.second(C.from(when.second, end), lv);
    for (const c of C.from(when.bass, end)) C.bass([c], up(c.t) > .72 ? '1.1.1.1.1.1.1.1.' : up(c.t) > .4 ? '1---1---1---1---' : '1---------------', lv); C.glow(C.from(when.glow, end), lv); if (when.swells !== undefined) C.swells(C.from(when.swells, end), lv); else C.bells(C.from(when.bells, end).filter((c, i) => i % 2 === 0), lv);
    C.heart(when.heart, end, u => .4 + 3.5 * u, t => .55 + .5 * up(t)); for (const s of secs) if (s.at && s.at <= top.at) C.wash(s.at - bar, bar, .5 + .5 * up(s.at));
    const rung = B.N.find(n => n.desk === 'glass')?.t; if (when.bells !== undefined) { if (rung === undefined) order.splice(order.indexOf('bells'), 1); else { when.bells = rung; order.sort((a, b) => when[a] - when[b]); } }   // not every chord has bells
    const last = secs.find(s => s.role === 'l') ?? top; C.brush(C.from(last.at, end), t => .25 + .55 * (t - last.at) / (end - last.at), { fast: end - 4 * bar });
    // the loud guitars: they come nearer every time, and never land
    const far = whole(C.from(0, end)).filter(c => c.t >= end * .45 && (c.t + c.d) % (4 * bar) < .1); far.forEach((c, i) => C.wall([c], 'long', 1, { v: 108, swell: [-42, -15 + 8 * i / Math.max(1, far.length - 1)] }));
    for (const s of secs) { if (s.role === 'a') C.tune(s, 'theme', s.n === 1 ? { ch: inst.other, lv: lv(s.at) * 1.2 } : { ch: inst.lead, lv: lv(s.at) * 1.18, vary: s.n > 2 }); if (s.role === 'b') C.tune(s, 'bridge', { ch: inst.verse, lv: lv(s.at) * 1.15 });
      if (s.role === 'l' || s.role === 'c') { const N = C.tune(s, 'theme', { ch: inst.lead, lv: lv(s.at) * 1.2, climb: s.last }); if (s.role === 'c' || secs.every(x => x.role !== 'l')) C.storm(ascent(s.V, { from: 64, to: 81, avoid: C.abs(s, N) }), t => .4 + .5 * (t - s.at) / s.len, { seat: -.35 }); } }
    const down = after(C, X, { from: 'far' });
    return ends(down, () => `It climbs for ${clock(out.at, bpm)} and never breaks.`, `After a clean guitar they come in this order: ${list(order.map(x => NAME[x]))}.`, `The loud guitars rise out of the distance ${times(far.length)}, nearer every time, and are gone before they arrive.`);
  },
  waves(C, X) {
    const { secs, bpm, bar, inst, held, counter, B } = X, tops = secs.filter(s => s.role === 'c'), one = tops[0], two = loudest(secs), x = secs.find(s => s.role === 'x'), back = x.at + x.len, out = secs.at(-1), rise1 = t => C.quiet + (.88 - C.quiet) * clamp(t / one.at, 0, 1), rise2 = t => C.quiet + .02 + (.95 - C.quiet) * clamp((t - back) / (two.at - back), 0, 1), order = C.g.shuffle(['second', 'bass', 'glow', 'heart']), when = arrivals(order, 0, one.at, bar), pat = C.g.pick(['X---X---X---X---', 'X-----X-----X---', 'X---x-X---x-X---']), z1 = one.at + one.len, z2 = two.at + two.len;
    // the first wave
    C.first(C.from(0, z1), rise1); C.second(C.from(when.second, z1), rise1); C.bass(C.from(when.bass, one.at), '1---1---1---1---', rise1); C.glow(C.from(when.glow, z1), rise1); C.heart(when.heart, one.at, u => 1 + 2.4 * u, t => rise1(t) + .1); C.wash(one.at - bar, bar, .8);
    C.wall(one.V, 'long', .8, { high: false }); C.bass(one.V, '1---1---1---1---', .92); C.kit(one.at, z1, .84); B.hit('acoustic', one.at, 49, .95);
    // the hole
    const rung = C.howl(x.at, Math.min(x.len, 10), one.V.at(-1), [-4, -30], 74), n = C.bells(x.V, .8); C.first(x.V, .52); if (!n) C.glow(x.V, .56); C.wash(back - 2 * bar, 2 * bar, .6);
    // the second wave: everybody is there sooner
    const slope = C.from(back, two.at), roll = Math.max(back, two.at - (two.at - back > 12 * bar ? 8 : 4) * bar); C.first(C.from(back, z2), t => t < two.at ? rise2(t) : 1); C.echoed(C.from(back, z2), t => t < two.at ? rise2(t) : 1); C.bass(slope, '1.1.1.1.1.1.1.1.', rise2); C.glow(C.from(back, z2), t => t < two.at ? rise2(t) : 1); C.heart(back, roll, u => 2 + 1.9 * u, t => rise2(t) + .08); C.roll(roll, two.at, t => .6 + .4 * (t - roll) / (two.at - roll));
    const strum = Math.max(back, two.at - 8 * bar); C.brush(C.from(strum, two.at), t => .28 + .62 * (t - strum) / (two.at - strum), { fast: two.at - 4 * bar });
    C.wall(slope.slice(-1), 'long', 1, { v: 106, swell: [-40, -6] }); const hush = C.g.pick([0, 0, 1, 1.5]); if (hush) { B.stop(two.at, hush); C.howl(two.at - hush - 1, hush + 2, two.V[0], [-22, -4]); }
    const half = two.at + two.len / 2; C.wall(C.from(two.at, half), pat, 1); C.wall(C.from(half, z2), pat === 'X---X---X---X---' ? 'X-x-X-x-X-x-X-x-' : pat, 1); C.bass(two.V, '1.1.1.1.1.1.1.1.', 1.04); C.kit(two.at, z2, 1.06, { crash: .78 }); B.hit('acoustic', two.at, 49, 1.1); B.put('air', 'dance', two.at, .1, 57, 96);
    for (const s of secs) { const lv = s.at < one.at ? rise1(s.at) : s.at < x.at ? .96 : s.at < back ? .5 : rise2(s.at); if (s.role === 'a') C.tune(s, 'theme', s.n === 1 ? { pair: [[inst.other, 'edge'], ['clean', 'edge']], lv } : { ch: inst.verse, lv: lv + .06 }); if (s.role === 'b') C.tune(s, 'bridge', { ch: inst.verse, lv }); if (s === x) C.tune(s, 'theme', { ch: inst.other, lv: .64, wear: .3 }); if (s === one) C.tune(s, 'theme', { ch: inst.lead, desk: 'lead', lv });
      if (s.role === 'l' && s.at > one.at) { const N = C.tune(s, 'theme', { ch: inst.verse, lv: lv + .1 }); C.storm(ascent(s.V, { from: 64, to: 79, avoid: C.abs(s, N) }), t => .4 + .5 * (t - s.at) / s.len, { seat: -.3 }); } else if (s.role === 'l') C.tune(s, 'lift', { ch: inst.verse, lv: lv + .04 });
      if (s === two) { const N = C.raised(s, { ch: inst.lead, desk: 'lead', climb: held === 'climb', lv: 1.12 }); let by = 12; while (N.some(n => n.key + by > 86)) by -= 12; C.storm(C.abs(s, N).map(n => ({ ...n, key: n.key + by })), .94); counter(s, held === 'counter' ? 'cello' : C.low, 55, held === 'counter' ? 84 : 74); if (C.g.chance(.7)) C.swells(s.V, 1); if (held === 'octave' && C.up) B.say('double', 'endless', s.at, N, .9, { up: -12 }); } }
    const down = after(C, X), new_ = C.fresh(one);
    return ends(down, () => `Two waves. The first breaks at ${clock(one.at, bpm)} and leaves a hole at ${clock(x.at, bpm)}, with one guitar${n ? ' and bells on open strings' : ''} in it. The second breaks at ${clock(two.at, bpm)}, with four loud guitars instead of two.`, ...(new_ ? [`The first wave breaks on ${new_}, a chord the song has kept back until there.`] : []), ...(rung ? ['A note of the loud guitar stays in its amplifier and hangs over the hole.'] : []), ...(hush ? ['Just before the second wave everybody is silent but one amplifier.'] : []));
  },
  wall(C, X) {
    const { secs, bpm, bar, inst, held, counter, B } = X, tops = secs.filter(s => s.role === 'c'), one = tops[0], out = secs.at(-1), quiet = secs.filter(s => !['c', 'out'].includes(s.role)), soft = C.quiet, second = quiet.find(s => s.at > 0) ?? quiet[0], hush = C.g.pick([2.5, 3, 4]), how = C.g.pick(['nothing', 'count', 'howl']), pulse = C.g.chance(.5), pat = C.g.pick(['X-------X-------', 'X---X---X---X---', 'X-----x-X-----x-']);
    for (const s of quiet) { C.first(s.V, soft); const deep = s.at >= second.at; if (deep) C.bass(s.V.filter(c => c.t >= second.at + (s === second ? s.len / 2 : 0)), '1---------------', .72); if (deep && s.role !== 'x') C.echoed(s.V.filter(c => s !== second || c.t >= s.at + s.len / 2), soft, { pin: C.step === 'pulse' }); if (s.role === 'x' || s.role === 'b') { C.bells(s.V, .72); C.glow(s.V, .5); } if (pulse && s.role === 'a' && s.n > 1) C.heart(s.at, s.at + s.len, 0, .7);
      if (s.role === 'a') C.tune(s, 'theme', { pair: s.n % 2 ? [[inst.other, 'edge'], ['clean', 'edge']] : [['clean', 'edge'], [inst.other, 'edge']], lv: soft + .07, vary: s.n > 2 }); if (s.role === 'b') C.tune(s, 'bridge', { ch: inst.verse, lv: soft + .1 }); }
    for (const s of tops) { const { at, len, V } = s, z = at + len, half = at + len / 2, big = s.last; B.stop(at, hush); if (how === 'count') for (let i = 0; i < Math.floor(hush); i++) B.put('air', 'acoustic', at - Math.floor(hush) + i, .1, 37, 74); if (how === 'howl') C.howl(at - hush, hush + 2, V[0], [-34, -2]);
      C.wall(big ? C.from(at, half) : V, pat, 1); if (big) C.wall(C.from(half, z), 'X-x-X-x-X-x-X-x-', 1); C.bass(V, '1.1.1.1.1.1.1.1.', 1.04); C.kit(at, z, 1.06, { crash: .9 }); C.glow(V, .9); B.hit('acoustic', at, 49, 1.15); B.put('air', 'dance', at, .1, 57, 104); C.first(V, 1);
      const N = big && tops.length > 1 ? C.raised(s, { ch: inst.lead, desk: 'lead', lv: 1.12, climb: held === 'climb' }) : C.tune(s, 'theme', { ch: inst.lead, desk: 'lead', lv: 1.12, climb: held === 'climb' && big }); if (big) { let by = 12; while (N.some(n => n.key + by > 86)) by -= 12; C.storm(C.abs(s, N).map(n => ({ ...n, key: n.key + by })), .94); if (held === 'counter' || C.low !== 'horn') counter(s, held === 'counter' ? 'cello' : C.low, 55, held === 'counter' ? 82 : 70); if (held === 'octave' && (C.up || tops.length < 2)) B.say('double', 'endless', at, N, .9, { up: C.up ? -12 : N.some(n => n.key > 77) ? 0 : 12 }); }
      if (s.next && s.next !== out) C.howl(z, 8, V.at(-1), [-3, -32], 76); }
    const down = after(C, X, { ways: { cut: 2.2 } }), new_ = C.fresh(one);
    return ends(down, () => `No climb. For ${clock(one.at, bpm)} it stays as quiet as it began, then ${{ nothing: 'there is silence', count: 'the drummer counts', howl: 'an amplifier begins to sing by itself' }[how]}, and at ${clock(one.at, bpm)} everybody is there at once.`, ...(new_ ? [`The wall stands on ${new_} first, a chord nobody has played before.`] : []), ...(tops.length > 1 ? [`It falls ${times(tops.length)}. The last one has a guitar more, which strikes every note about ${many(Math.round(bpm / 60 / wrist(bpm)))} times a second.`] : []));
  },
  ruin(C, X) {
    const { secs, bpm, bar, inst, B } = X, top = loudest(secs), z = top.at + top.len, out = secs.at(-1), rest = secs.filter(s => s.at >= z && s !== out), left = ['storm', 'wall', ...C.g.shuffle(['drums', 'second', 'glow']), 'bass'], NAME = { storm: 'the guitar that strikes every note again and again', wall: 'the loud guitars', drums: 'the drums', second: 'the second clean guitar', glow: { cloud: 'the cloud of guitars', strings: 'the strings', choir: 'the choir' }[C.glowing], bass: 'the bass' };
    const n = Math.round((out.at - z) / (4 * bar)), gone = Object.fromEntries(left.map((x, i) => [x, z + Math.round(i * n / (left.length - 1)) * 4 * bar])), down = t => t < z ? 1 : 1 - (1 - Math.max(.56, C.quiet)) * clamp((t - z) / (out.at - z), 0, 1), pat = C.g.pick(['X---X---X---X---', 'X-----X-----X---', 'X-x-X-x-X-x-X-x-']);
    C.wall(C.from(top.at, z), pat, 1); C.wall(C.from(z, gone.wall), 'X-------X-------', t => .92 * down(t), { high: false }); C.wall(C.from(gone.wall - .1, out.at).slice(0, 1), 'long', .5, { high: false, swell: [0, -30] }); C.bass(C.from(0, z), '1.1.1.1.1.1.1.1.', 1.04); C.bass(C.from(z, gone.bass), '1-------1-------', down); C.first(C.from(0, out.at), down); C.second(C.from(0, gone.second), down); C.glow(C.from(0, gone.glow), down);
    C.kit(top.at, z, 1.06, { crash: .9 }); B.hit('acoustic', 0, 49, 1.15); B.put('air', 'dance', 0, .1, 57, 104); const D = gone.drums - z; if (D > .1) { C.kit(z, z + Math.min(D, 8 * bar), t => .95 * down(t), { ride: 'x...x...x...x...' }); if (D > 8 * bar) C.heart(z + 8 * bar, gone.drums, u => 2.9 - 2.5 * u, down); }
    const count = [], N0 = C.tune(top, 'theme', { ch: inst.lead, desk: 'lead', lv: 1.12 }); count.push([N0.length / top.bars * 8]); let by = 12; while (N0.some(n => n.key + by > 86)) by -= 12; C.storm(C.abs(top, N0).map(n => ({ ...n, key: n.key + by })), .94);
    rest.forEach((s, i) => { const N = C.tune(s, 'theme', { ch: i % 2 ? inst.verse : inst.lead, lv: Math.max(.58, down(s.at) * .96), wear: .2 + .55 * (i + 1) / rest.length }); count.push([N.length / s.bars * 8]); if (i && C.g.chance(.5)) C.howl(s.at, 8, s.V[0], [-26, -14], 74); });
    // holes in the clean guitar too
    const r = C.D; for (let i = B.N.length - 1; i >= 0; i--) { const x = B.N[i]; if (x.p === 'arp' && x.t > z && (x.t - z) / (total(secs) - z) * .5 > r() && x.t % bar > .1) B.N.splice(i, 1); }
    C.first(out.V.slice(0, -1), t => .54 - .1 * (t - out.at) / out.len); C.tune(out.bars > 8 ? part(out, 0, 8) : out, out.bars > 8 ? 'theme' : 'echo', { ch: 'clean', lv: .54, sigh: false, wear: out.bars > 8 ? .75 : .3 }); const { said, ...end } = finale(C, X, X.G('afterwards'), { ways: { word: 3, slow: 3, hum: 1.4 } });
    return ends({ ...end, story: said ? [said] : [] }, () => `It begins at its loudest, and from ${clock(top.at + top.len, bpm)} on nobody comes in any more, they only leave: ${list(left.map(x => NAME[x]))}.`, `Every time the tune comes back there is less of it: ${list(count.map(([x]) => String(Math.round(x))))} notes in eight bars.`, 'What is left at the end is the guitar that was under it all the time.');
  },
  still(C, X) {
    const { secs, bar, inst, counter, B } = X, top = loudest(secs), out = secs.at(-1), other = inst.lead === 'axe' ? 'clean' : inst.lead, low = secs.find(s => s.role === 'b') ?? top, far = C.g.pick(['cello', 'bowed']), lv = s => ({ in: .72, a: .76, b: .8, c: .9, x: .66, out: .7 }[s.role] ?? .76); let bellsN = 0;
    for (const s of secs) { const { at, V, len } = s, last = s === out, W = last ? V.slice(0, -1) : V; C.first(W, lv(s)); if (s.role === 'a' && s.n > 1 || s.role === 'c') C.second(W, lv(s) * .9); if (at >= low.at && !last) C.bass(V, '1-----------', lv(s) * 1.25); if (s.role === 'b' || s.role === 'x') bellsN += C.bells(V, .8); if (s.role === 'c') C.glow(V, .95, 58); if (at) C.wash(at - bar, bar, .45);
      if (s.role === 'a') C.tune(s, 'theme', { pair: [['clean', 'edge'], [other === 'clean' ? 'grand' : other, 'edge']], lv: lv(s), vary: s.n > 2 }); if (s.role === 'b') { C.tune(s, 'bridge', { ch: inst.verse === 'axe' ? 'clean' : inst.verse, lv: lv(s) }); counter(s, far, 53, 58); } if (s.role === 'x') C.tune(s, 'theme', { ch: 'clean', lv: lv(s), wear: .4 });
      if (s.role === 'c') { const N = C.tune(s, 'theme', { ch: 'clean', lv: lv(s), seat: -.35 }); B.say('double', 'clean', at, B.under(N, V), .9, { seat: .4 }); counter(s, far, 53, 66); B.drums('acoustic', at, s.bars, { 36: 'x.....o.....', 51: 'o...o...o...' }, { vel: 1.25 }); } if (last) C.tune(s, 'echo', { ch: 'clean', lv: lv(s), sigh: false }); }
    C.bells(out.V.slice(-1), .8);
    return ['Nothing breaks in this song, and no amplifier is turned up.', () => `Two players share the tune: a clean guitar says a phrase, ${{ clean: 'another one', grand: 'a piano' }[other === 'clean' ? 'grand' : other] ?? 'the other'} answers. Only at ${clock(top.at, X.bpm)} do they play it together, one below the other.`, ...(bellsN ? ['The bells are open guitar strings that a finger only touches.'] : [])];
  },
};
/** Sentences, and what compose() needs to know about the end. */
const ends = ({ story, ring, slow }, ...told) => Object.assign([...told, ...story], { ring, slow });
const total = secs => secs.at(-1).at + secs.at(-1).len;
// ---- after the top. There is no single formula: how the wall goes, who stays, how much of the tune is left and how the song really ends are asked separately, so that hardly two songs come down alike.
/** The part of the chords between two beats. */
const between = (V, a, z) => V.filter(c => c.t < z - .01 && c.t + c.d > a + .01).map(c => { c.also ??= []; const t = Math.max(c.t, a); return { ...c, t, d: Math.min(c.t + c.d, z) - t }; });
const GOES = { thin: 'thin out', ring: 'strike a last time and ring', sink: 'go on ringing while somebody turns them down', cut: 'stop at once, and only the hall goes on', ebb: 'are heard once more in the distance' };
/** How a song really ends. ways: how likely each end is. bass, glow: who is still there. Returns { said, ring: seconds for the last chord, slow }. */
function finale(C, X, E, { ways = { ring: 3, word: 2.4, slow: 2.4, hum: 1.8 }, bass, glow }) {
  const { secs, B, inst, bpm, bar } = X, last = secs.at(-1).V.at(-1), z = last.t, end = E.weigh(Object.entries(ways)), spb = 60 / bpm;
  B.end({ keys: ['clean', 60], ...(bass && { bass: [inst.bass, 58] }), long: end === 'ring' ? 2 : 1 }); if (glow && end !== 'word') last.keys.forEach(k => B.put('pads', C.glowing, z, (end === 'ring' ? 3 : 2) * bar, k, 40, { swell: [-2, -30] }));
  if (end === 'ring') { C.wall([{ ...last, d: 3 * bar }], 'long', 1, { high: false, v: 96, swell: [-17, -40] }); return { said: 'The last chord has three bars to ring.', ring: Math.max(4.5, 3 * bar * spb - 1.5) }; }
  if (end === 'word') { const { lo, hi } = VOICES.clean, t = z + E.pick([1.5, 1.75, 2]) * bar; C.bells([last], .74); last.keys.forEach(k => B.put('pads', C.glowing, z, t - z + 3 * bar, k, 34, { swell: [-7, -25] })); B.put('tune', 'clean', t, bar * 3, nearest(E.pick([last.root, last.full[2] ?? last.root]), 64, lo, hi), 54, { swell: [-9, -9] }); return { said: 'When the last chord has almost gone, one guitar says one more note.', ring: (t - z) * spb + 5.3 }; }
  if (end === 'slow') { C.bells([last], .72); return { said: 'In the last three bars everybody slows down.', ring: 5.5, slow: (beats, tail) => [[0, 1], [beats - 3 * bar, 1], [beats - bar, .74], [tail, .62]] }; }
  const on = C.howl(z, 1.5 * bar, last, [-40, -20], 78) && C.howl(z + 1.5 * bar, 3 * bar, last, [-20, -46], 78); return { said: on ? 'The last sound is an amplifier that nobody has switched off yet.' : null, ring: on ? Math.max(4.5, 4.5 * bar * spb - 2) : 4.5 };
}
/** The whole last section. from: what the band did before, 'wall' at the top or 'far' for one that never broke. ways: how likely each way down is. Returns sentences, with .ring (seconds that the last chord gets) and .slow for compose(). */
function after(C, X, { from = 'wall', ways = {} } = {}) {
  const { secs, B, inst, bpm, bar } = X, s = secs.at(-1), { at, V, len, bars } = s, E = X.G('afterwards'), body = V.slice(0, -1), last = V.at(-1), z = last.t, small = bars <= 4, share = (a, b) => t => clamp((t - a) / Math.max(1, b - a), 0, 1);
  const way = from === 'far' ? E.weigh([['ebb', 4], ['cut', .8]]) : E.weigh(Object.entries({ thin: 3, ring: 3, sink: 2, cut: .5, ...ways })), stay = small ? 2 : Math.min(bars - 3, way === 'cut' ? 2 : way === 'ring' ? E.pick([2, 3, 4]) : E.pick([3, 4, 4, 5])), a = at + stay * bar;   // the loud guitars are there for so many bars
  const floor = +E.range(.4, .56).toFixed(2), bend = E.range(1.1, 2.2), lv = t => floor + (1 - floor) * (1 - share(at, z)(t)) ** bend, dB = x => 40 * Math.log10(x);
  // the loud guitars
  if (way === 'thin') { const m = at + Math.ceil(stay / 2) * bar, fade = t => 1 - .72 * share(at, a)(t); C.wall(between(V, at, m), 'X-------X-------', fade); C.wall(between(V, m, a), 'X---------------', fade, { high: false }); C.wall(between(V, a, a + 2 * bar).slice(0, 1), 'long', 1, { high: false, swell: [-16, -36] }); }
  if (way === 'ring') { const L = whole(between(V, at, a)); L.forEach((c, i) => C.wall([c], 'long', 1, { high: i === 0, v: 108, swell: [i / L.length * -20, (i + 1) / L.length * -20 - 8] })); }
  if (way === 'sink') { const L = whole(between(V, at, a)); L.forEach((c, i) => C.wall([c], 'long', 1, { high: i < L.length / 2, v: 104, swell: [-2 - 16 * i / L.length, -6 - 18 * (i + 1) / L.length] })); C.howl(at + bar, Math.min(len - 2 * bar, 12), B.at(at + bar + .1), [-20, -12], 80); }
  if (way === 'cut') { B.stop(at, E.pick([.5, 1])); if (from === 'far') C.wall(between(V, at, at + 2 * bar).slice(0, 1), 'long', 1, { high: false, swell: [-12, -34] }); }
  if (way === 'ebb') { const L = whole(between(V, at, a)); C.wall(L.slice(-1), 'long', 1, { high: false, swell: [-15, -40] }); C.brush(between(V, at, a), t => .78 - .52 * share(at, a)(t)); }
  if (way === 'cut' || way === 'ring' && E.chance(.5)) C.howl(at, Math.min(len - bar, 11), V[0], way === 'cut' ? [-2, -26] : [-14, -24], 80);
  // the drums: a crash is not the end of a drummer
  const kit = E.weigh(small || way === 'cut' ? [['gone', 3], ['wash', 1.5], ['ride', way === 'cut' ? 0 : 1]] : from === 'far' ? [['heart', 4], ['ride', 1]] : [['gone', 1.6], ['ride', 2.6], ['heart', 2], ['wash', 1.6], ['half', way === 'thin' ? 3 : .8]]), beats = Math.max(1, kit === 'half' ? stay : Math.min(bars - 2, stay + E.pick([0, 2, 4, 6]))), d = at + beats * bar, soft = t => .8 - .45 * share(at, d)(t);
  B.hit('acoustic', at, 49, from === 'far' ? .6 : 1);
  if (kit === 'half') C.bars(at, d, (t, i) => C.put(t, { 36: 'X.........x.....', 38: '........X.......', 51: 'x...x...x...x...' }, soft(t) + .1)); if (kit === 'ride') C.bars(at, d, (t, i) => C.put(t, { 36: 'x...............', 51: 'x...o...x...o...', 44: '....o.......o...' }, soft(t))); if (kit === 'heart') C.heart(at, d, u => 2.6 - 2.6 * u, t => soft(t) + .15); if (kit === 'wash') for (let t = at + 4 * bar; t < z - bar; t += 4 * bar) C.wash(t - bar, bar, .7);
  // who stays: guitars, bass, and what glows behind them
  const who = small ? 'one' : E.weigh([['one', 3], ['two', 2.4], ['far', 2], ['bells', 1.2]]), low = E.chance(.55) ? z : Math.max(a, at + 2 * bar), some = E.weigh([['stays', 3], ['half', 2], ['grows', way === 'cut' ? 1 : 2], ['none', .8]]), glow = who === 'far' && some !== 'grows' ? 'stays' : some, mid = at + Math.round(bars * .6) * bar;
  if (who === 'far') C.first(between(V, at, mid), t => lv(t) * (1 - .3 * share(at, mid)(t))); else C.first(body, t => lv(t) * .96); if (who === 'two') C.second(between(V, at, Math.max(a, z - 2 * bar)), lv); if (who === 'bells') C.bells(body.filter((c, i) => c.t >= a - .1 && i % 2 === 0), .78);
  C.bass(between(V, at, low), '1---------------', t => .66 + .3 * (1 - share(at, z)(t)), 88);
  if (glow === 'grows') { const m = at + Math.round(bars / 2) * bar; C.glow(between(V, at, z), t => t < m ? .6 + .35 * share(at, m)(t) : .95 - .4 * share(m, z)(t)); } else if (glow !== 'none') { const e = glow === 'half' ? mid : z; C.glow(between(V, at, e), t => .95 - .5 * share(at, e)(t)); }
  // the tune, with fewer notes every time
  const long = VOICES[inst.verse].solo || ['bowed', 'cello', 'violin', 'endless'].includes(inst.verse) ? inst.verse : 'bowed', rounds = bars <= 4 ? [[0, bars, 'echo', 0]] : bars <= 8 ? E.pick([[[0, 8, 'echo', 0]], [[0, 4, 'theme', .25], [4, 4, 'echo', .3]], [[0, 6, 'theme', .4]]]) : bars <= 12 ? E.pick([[[0, 8, 'theme', .3], [8, 4, 'echo', .35]], [[2, 8, 'theme', .4]], [[0, 4, 'theme', .2], [4, 4, 'theme', .5], [8, 4, 'echo', .5]]]) : E.pick([[[0, 8, 'theme', .25], [8, 8, 'theme', .6]], [[0, 8, 'theme', .25], [8, 4, 'theme', .5], [12, 4, 'echo', .5]], [[2, 8, 'theme', .35], [12, 4, 'echo', .4]]]);
  rounds.forEach(([b, n, what, wear], i) => { const from = B.N.length, p = part(s, b, n), first = !i && rounds.length > 1 || who === 'far', ch = first ? who === 'far' ? long : ['axe', 'clean'].includes(inst.lead) ? 'clean' : inst.lead : 'clean'; C.tune(p, what, { ch, lv: clamp(lv(p.at) * (ch === 'clean' ? 1.02 : .9), .54, .9), sigh: false, wear, ...(way === 'cut' && { since: at }), ...(who === 'two' && ch === 'clean' && { seat: i % 2 ? .4 : -.4 }) }); const less = +((ch === 'clean' ? -4 : -8) * share(at, z)(p.at + n * bar / 2) - (ch === 'clean' ? 0 : 4)).toFixed(1); for (const x of B.N.slice(from)) if (x.p === 'tune') { x.round = i; x.swell = (x.swell ?? [0, 0]).map(y => y + less); } });
  const { said, ring, slow } = finale(C, X, E, { bass: low === z, glow: ['stays', 'grows'].includes(glow) });
  const LATE = { gone: '', ride: ', a ride cymbal goes on for a while', heart: ', the drummer goes back to the toms', wash: ', cymbals only swell', half: ', the drums play half as fast' };
  const story = [`Then the loud guitars ${GOES[way]}${way === 'cut' ? '' : way === 'ebb' ? '' : ` for ${many(stay)} bars`}${LATE[kit]}.`, notes => { const counts = rounds.map((_, i) => notes.filter(n => n.round === i).reduce((a, n) => a + (n.line?.length ?? 1), 0)); return rounds.length > 1 && counts.every((n, i) => n && (!i || n < counts[i - 1])) ? `The tune comes back with ${list(counts.map(n => many(n)))} notes.` : null; }, ...(said ? [said] : [])];
  return { story, ring, slow };
}
function play(X) {
  const { B, secs, inst, feel, bpm } = X, C = crew(X), told = SONGS[feel](C, X);
  if (!told.ring) B.end({ keys: ['clean', 58], bass: [inst.bass, 56], long: 1 }); gentle(B.N); const loud = secs.filter(s => s.role === 'c' && !['burn', 'still'].includes(feel));
  for (const n of B.N) { if (n.ch === 'acoustic' && [49, 51, 53, 55, 57, 59].includes(n.key)) n.desk = 'cymbals'; if (n.ch === inst.bass && loud.some(s => n.t >= s.at - .1 && n.t < s.at + s.len)) n.desk = 'growl'; }
  if (['burn', 'ruin', 'still'].includes(feel)) told.kept = null;   // nothing in them is held back for a last chorus
  const how = X.G('guitar'); B.how.acoustic = { room: .6 }; B.how.axe = { long: 1.6, apart: 4 }; B.how.bowed = { rise: +how.range(.8, 1.8).toFixed(2), bright: +how.range(.7, 1.2).toFixed(2) }; B.how.endless = { rise: +how.range(.7, 1.5).toFixed(2), bright: +how.range(.8, 1.2).toFixed(2), feed: .8 }; B.how.cloud = { cents: how.int(16, 34), bright: how.int(1000, 2200) };
  told.push(...sighed(C.told.sighs)); return told;
}
/** Version 1 to the end of its top, note for note; what came after it was over too soon. */
function classic(X) {
  const { secs, B, marks } = X, z = secs.at(-1).at - .05, told = OLD.postrock.play(X), out = (L, x) => { for (let i = L.length - 1; i >= 0; i--) if (L[i].t >= x) L.splice(i, 1); }; out(B.N, z); out(marks, z);
  const n = B.N.length, C = crew(X); C.glowing = B.N.find(x => x.p === 'pads')?.ch ?? C.glowing; const down = after(C, X, { ways: { cut: 0 } }), late = B.N.slice(n); gentle(late); for (const x of late) if (x.ch === 'acoustic' && [49, 51, 57].includes(x.key)) x.desk = 'cymbals';
  return ends(down, ...told);
}
const LEVELS = { 'tune/bowed': 5.2, 'tune/cello': 6, 'tune/endless': 4 };
const NAMES = {
  burn: { in: 'One guitar', a: 'Smouldering', b: 'Under the floor', l: 'Closer', c: 'The edge', out: 'One guitar again' }, waves: { in: 'One guitar', a: 'The tide', b: 'A look back', l: 'The slope', c: 'The wave', x: 'The hole', out: 'Afterwards' }, wall: { in: 'One guitar', a: 'Quiet', b: 'Elsewhere', c: 'The wall', x: 'Quiet again', out: 'What still rings' },
  ruin: { c: 'The top', a: 'Falling apart', b: 'Falling apart', x: 'Nearly nothing', out: 'What was under it' }, still: { in: 'One guitar', a: 'Two guitars', b: 'Further away', c: 'Together', x: 'Hardly anything', out: 'One guitar again' },
};
/** dip: how much is taken out of the middle, where four loud guitars pile up. */
const FX = dip => ({
  // roar: the strings of the loud guitars in a hall that has an amplifier of its own. far: the hall behind everything
  halls: { roar: { secs: 4.5, pre: .03, early: -20, bass: 1, feed: 'strings', send: { wall: -4, over: -5, storm: -10, howl: -8 }, by: 18, cab: 2, cone: 7, out: -19, eq: [['peak', 800, .8, -4]] }, far: { secs: 7, pre: .035, early: -4, bass: 1.2, air: .35, low: 85, send: { wall: -12, over: -9, storm: -8, swells: -4, glass: -3, howl: -4, edge: -8, brush: -9, lead: -9, clean: -10, echoed: -9, bowed: -5, voice: -6, endless: -6, cloud: -5, cymbals: -9, acoustic: -18, violin: -9, cello: -9, strings: -10, choir: -9, glock: -8, grand: -10 } } },
  echo: { own: true, beats: .75, feedback: .48, cut: 2800, send: { echoed: -1.5, clean: -11, edge: -10, lead: -13, glass: -9, swells: -12, endless: -13, glock: -14, grand: -13 } },
  drive: { wall: { by: 22, cab: 1, out: -13.5, eq: [['peak', 160, .8, 5]] }, over: { by: 18, cab: 1, out: -15 }, storm: { by: 18, cab: 1, out: -13.5 }, edge: { by: 9, cab: 1, out: -2 }, brush: { by: 15, cab: 1, out: -13 }, lead: { by: 17, cab: 1, out: -7.5 }, howl: { by: 14, cab: 1, out: -9 }, swells: { by: 12, cab: 2, cone: 6, out: -1 }, bowed: { by: 12, cab: 2, cone: 8, out: -3 }, endless: { by: 14, cab: 2, cone: 9, out: -5 }, growl: { by: 26, above: 120, mix: .5, out: -5 } },
  glue: { above: -15, ratio: 2.2 }, fuzz: { by: 4 }, tone: [['peak', 210, .7, 2], ['peak', 680, .6, dip], ['peak', 6500, .8, 4.5]], dry: { cymbals: 4 }, wide: { over: .65 }, send: { wall: -10, over: -10, storm: -8, acoustic: -5, bowed: -8, endless: -8, howl: -8 },
});
/** The desk of version 1, with the amplifiers that only the way down needs. */
const rows = (a, b, who) => ({ ...a, ...Object.fromEntries(who.filter(k => k in b).map(k => [k, b[k]])) }), fxClassic = (...a) => { const f = OLD.postrock.fx(...a), g = FX(0), who = ['howl', 'glass', 'edge', 'brush']; return { ...f, drive: rows(f.drive, g.drive, who), echo: { ...f.echo, send: rows(f.echo.send, g.echo.send, who) }, halls: Object.fromEntries(Object.entries(f.halls).map(([k, h]) => [k, { ...h, send: rows(h.send, g.halls[k].send, who) }])), send: rows(f.send, g.send, who) }; };
export const postrock = {
  name: 'Post rock', tempo: [72, 96], modes: [['major', 5], ['lydian', 2], ['minor', 3.4], ['dorian', 1.6], ['mixolydian', 1.6]], style: 'post', harmony, star: 'arp', parts: { arp: 'Clean guitars', chords: 'Loud guitars', answer: 'Swells, bells and second tune', air: 'Crashes and feedback' }, rich: [.42, .8], swing: [0, 0], wet: 1.35, calm: true, ring: 3.5, play, held: ['climb', 'octave', 'counter'], home: mode => ({ minor: ['b7 1m', '4m 1m'], dorian: ['b7 1m', '4 1m'], mixolydian: ['b7 1', '4 1'], lydian: ['2 1'], major: ['4 1', '5sus 1'] }[mode]), not: ['mark', 'rest', 'alone'], levels: LEVELS,
  forms: [['in4 a16 l8 c8 out4', 'in8 a16 a8 l8 c16 out8', 'in8 a16 a16 l16 c16 out8']],
  trim: .53,
  classic: { play: classic, fx: fxClassic, ring: 7, forms: [['in4 a16 l8 c8 out8', 'in8 a16 a8 l8 c16 out8', 'in8 a16 a16 l16 c24 out16'], ['in8 a8 l8 c8 out8', 'in8 a8 a16 l8 c16 out12', 'in8 a16 b8 a16 l16 c16 out12']] },   // over version 1, see genres.js
  feels: {   // ring: how long the last chord has on average, for the length on the album's list. after() decides
    burn: { w: 1.6, roles: { night: 3, opening: 2.5, interlude: 1.5, portrait: 1.5, climb: .3, single: .5 }, tempo: [76, 102], names: NAMES.burn, ring: 7, forms: [['in4 a16 l8 c8 out4', 'in8 a16 a16 l8 c8 out8', 'in8 a16 a16 b8 l8 c16 out8'], ['in4 a8 a16 c8 out4', 'in4 a16 b8 a16 c16 out8', 'in8 a16 a16 l16 c16 out12'], ['in4 a16 c8 out8', 'in8 a16 a8 l8 c8 out12', 'in8 a16 b8 a8 l8 c16 out16']] },
    waves: { w: 2.4, roles: { climb: 5, portrait: 2, trip: 2, single: .7, centre: .4, farewell: .4 }, tempo: [72, 94], names: NAMES.waves, ring: 7, forms: [['in4 a8 c8 x4 l4 c8 out4', 'in4 a16 l4 c8 x8 a8 l8 c16 out8', 'in8 a16 l8 c8 x8 a16 l8 c16 out8'], ['in4 a8 l4 c8 x4 l4 c8 out4', 'in4 a16 c8 x8 b8 l8 c16 out8', 'in8 a16 l4 c8 x8 b8 a8 l8 c16 out12'], ['in4 a8 c8 x4 l4 c8 out8', 'in4 a16 c8 x8 a8 l4 c8 out12', 'in4 a16 l4 c8 x8 a16 l8 c16 out16']] },
    wall: { w: 1.6, roles: { single: 4, night: 2, thaw: 1.5, opening: .7, interlude: .3, climb: 1.4 }, tempo: [66, 88], names: NAMES.wall, ring: 7, forms: [['in4 a16 c8 out4', 'in4 a16 c8 x8 a8 c16 out8', 'in8 a16 c8 x8 a16 c16 out12'], ['in4 a8 b8 c8 out8', 'in4 a16 b8 a8 c16 out12', 'in8 a16 b8 a16 c16 out8'], ['in4 a16 c8 out8', 'in4 a16 c8 x8 a8 c8 out12', 'in4 a16 b8 a16 c16 out16']] },
    ruin: { w: 1.1, roles: { farewell: 3.5, night: 2, opening: 1.5, centre: 1, climb: .3, single: .2 }, tempo: [70, 92], held: ['octave'], names: NAMES.ruin, ring: 7, forms: [['c8 a8 b8 a8 out4', 'c16 a16 b8 a8 out8', 'c16 a16 b8 a16 x8 a8 out8'], ['c8 a16 a8 out8', 'c16 a8 b8 a8 x8 out8', 'c16 a16 b8 a16 x8 out12']] },
    still: { w: 1.1, roles: { centre: 5, interlude: 5, farewell: 2.5, thaw: 1.5, climb: 0, single: .3 }, tempo: [84, 112], bar: 3, style: 'post3', trim: .76, held: ['octave'], names: NAMES.still, forms: [['in8 a16 b8 c16 out8', 'in8 a16 a16 b16 c16 out8', 'in8 a16 a16 b16 a16 c16 out8'], ['in4 a16 b16 c16 out8', 'in8 a16 b16 x8 a16 c16 out8', 'in8 a16 b16 a16 x8 b16 c16 out8']] },
  },
  lead: ['axe', 'endless', 'bowed', 'violin', 'cello'], verse: ['bowed', 'cello', 'axe', 'violin'], other: ['axe', 'grand', 'bowed', 'endless'], chords: ['clean'], bass: ['ebass'],
  fx: (secs, inst, G) => desk(FX(+G('middle').range(-4.5, -1.5).toFixed(1))),
};
