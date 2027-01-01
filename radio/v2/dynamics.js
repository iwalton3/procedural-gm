// How hard everybody plays. A pass over a finished song: no pitch, no beat and no length changes, only strength. Composed parts are nearly even inside a bar and from bar to bar (docs/research/loud.md has the numbers), players are not:
//   form     who holds back in a verse digs in for the chorus, and somebody leads into what comes next. Nothing is louder than it was in the last chorus, where all balances were set: the rest is softer
//   phrase   tunes swell towards one note and let go, high notes are louder than low ones, and what lies under the tune leans somewhere every four or eight bars
//   accent   strokes that count are louder. Only where a part is flat: what a genre has written with accents of its own stays as it is
// The last two leave the average of every part alone. A singer has dynamics of their own and is not touched: under one the band has less form, and keeps its average distance.
// Much of it where people play, hardly any where evenness is the point; everybody has their own amount and their own habits, and every song its own dice. Only for artists who are found by name.
// What is struck or plucked sounds brighter when it is played harder, and that arrives even where a compressor makes everything equally loud. So there the strength moves further than the level: `swell` takes the difference back (TOUCH; experiments/loud/colour.mjs has the tones).
import { clamp, dice } from './theory.js';
import { isName } from './names.js';
import { kindOf } from './genres.js';
/** globalThis.DYNAMICS, for tests and to compare with: false is as written, 2 twice as much. */
const amount = id => isName(id) ? +(globalThis.DYNAMICS ?? 1) : 0;
/** dB, for somebody of the middle. form: from the softest section to the loudest, phrase: from the softest to the loudest place of a phrase, accent: the spread inside a bar that a part should have. Post rock, `burst` and ambient write their form themselves. */
const MUCH = {
  easy: [3.5, 5, 2.2], 'easy ballad': [4.5, 6, 2], lofi: [2, 3, 1.8], citypop: [3.5, 4, 2.1], altrock: [4.5, 4.4, 2.2], 'altrock burst': [2, 4, 2.2], postrock: [0, 5.6, 2.1], shoegaze: [1.5, 4.2, 1.8], sovietwave: [2.5, 3.2, 1.5], ambient: [.8, 4, 1.3], pulse: [1.5, 3.2, .9], anime: [3, 3.2, 1.5], synthpop: [2.5, 2.6, 1.3],
  dancepop: [2.2, 2.2, 1.2], liquid: [2, 2.4, 1.3], breakcore: [1.5, 2.2, 1.2], phonk: [1.2, 1.8, 1.2], house: [1, 1.5, 1], arcade: [1, 1.2, .7], hard: [1, 1.2, .6], acid: [.5, .8, .5], trance: [.6, .9, .4], jtrance: [1.2, 1.6, .7] };
/** How much of it reaches each part. */
const FORM = { drums: 1, perc: .8, chords: 1, arp: .8, pads: .6, bass: .7, tune: .6, double: .7, answer: .5 }, ARC = { chords: .85, arp: .9, pads: .8, bass: .55, drums: .55, perc: .6 }, TUNES = ['tune', 'double', 'answer'];
/** Every four or eight bars, from -.5 to .5: u is the way through them, 0 to 1, k the number of the bar. */
const LEANS = { arch: u => u < .62 ? u / .62 - .5 : .5 - (u - .62) / .38 * .8, rise: u => u - .5, fall: u => .5 - u, pairs: (u, k) => k % 2 ? -.4 : .4, late: u => u < .74 ? -.18 : .5 };
/** Where strokes count, for sixteenth i of a bar with n. */
const STRESS = { beats: i => i % 4 === 0 ? 1 : i % 2 === 0 ? -.3 : -.8, back: i => i % 8 === 4 ? 1 : i % 4 === 0 ? 0 : -.5, off: i => i % 4 === 2 ? 1 : -.4, first: i => i === 0 ? 1.4 : i % 4 === 0 ? 0 : -.4, three: i => [0, 3, 6].includes(i % 8) ? .8 : -.7, lift: (i, n) => i >= n - 2 ? 1.3 : i === 0 ? .4 : -.3 };
const HATS = { quarters: [1, -.7, .1, -.7], ups: [-.2, -.7, 1, -.7], hand: [.6, -.6, .6, -.6], halves: [1, -.7, -.1, -.7, .3, -.7, -.1, -.7] }, TIME = [42, 44, 46, 51, 53, 59], KICKS = [35, 36], SNARES = [37, 38, 40];
/** What a song may lose through its form, dB, and how much of that it is turned up again: less where a compressor at the end does the same (measured, experiments/loud/compare.mjs). */
const MOST = 2.2, back = glue => glue ? Math.min(1, 1.15 / glue.ratio) : 1;
/** Struck by hand, so that no two strokes are alike. */
const HANDS = ['acoustic', 'dusty', 'hands'];
/** How many times further strength goes than level. */
const TOUCH = { grand: 1.5, ...Object.fromEntries('piano epiano keys vibes marimba harp guitar clean cutting ebass upright slap fmbass brass dulcimer pizz'.split(' ').map(ch => [ch, 2.2])) };
/** A piece of a record is played by nobody, and the crashes, the rain and the risers belong to the form. */
const still = n => n.p === 'air' || n.vel <= 1 || ['record', 'thrown'].includes(n.desk);
const bell = r => (r() + r() + r() + r() - 2) * 1.732, dB = (v, w = 127) => 40 * Math.log10(v / w), power = x => Math.exp(x * .2302585092994046), sum = L => L.reduce((a, b) => a + b, 0), spread = L => { const m = sum(L) / L.length; return Math.sqrt(sum(L.map(x => (x - m) ** 2)) / L.length); };
const group = (L, f) => { const M = new Map(); for (const x of L) { const k = f(x); M.has(k) ? M.get(k).push(x) : M.set(k, [x]); } return M; };

/** Somebody's habits, the same in every song: { much, form, phrase, accent: times the genre's, lean, stress, hats, goal: where in a phrase the loudest note likes to be, sudden: how often what comes next is not announced }. */
export function habits(id) {
  const D = name => dice(`dynamics|${id}|${name}`), some = name => +(2 ** clamp(.42 * bell(D(name)), -.9, .7)).toFixed(2); return { much: some('much'), form: some('form'), phrase: some('phrase'), accent: some('accent'), lean: D('lean').weigh([['arch', 3], ['rise', 3], ['fall', 1.6], ['pairs', 1.4], ['late', 1.4]]), stress: D('stress').weigh([['beats', 2], ['back', 2.4], ['off', 1.6], ['first', 1.4], ['three', 1.4], ['lift', 1.4]]), hats: D('hats').weigh([['quarters', 3], ['ups', 2], ['hand', 1.6], ['halves', 1.4]]), goal: D('goal').weigh([[.62, 5], [.85, 2], [.2, 1.6]]), sudden: +D('sudden').range(.1, .6).toFixed(2) };
}
/** Which drummers of a real kit tap the snare between its strokes. */
const GHOSTS = { altrock: .7, sovietwave: .5, postrock: .25, shoegaze: .3 }, BETWEEN = [[7, 3], [9, 3], [10, 1.6], [3, 1.4], [15, 1.4], [6, 1], [14, .7]];
/** Strokes on the snare that are more felt than heard, in bars with a stroke on two and four, by drummers whose part has none yet. They are 15 dB below the stroke itself: a guess, since I found only advice and no measurement. Gives the song, with `ghosts`: how many. */
function tapped(song, id, D, late) {
  const { genre, bar, sections: S } = song.info; if (bar !== 4 || !dice(`dynamics|${id}|ghosts`).chance(GHOSTS[genre] ?? 0) || song.bpm > 148) return song;
  const K = song.notes.filter(n => n.ch === 'acoustic' && n.p === 'drums'), hits = K.filter(n => [38, 40].includes(n.key)); if (hits.length < 24) return song; const top = hits.map(n => n.vel).sort((a, b) => b - a)[hits.length * .3 | 0]; if (hits.filter(n => dB(n.vel, top) < -7).length > hits.length * .15) return song;
  const pick = n => { const L = [...BETWEEN], out = []; while (out.length < n) { const i = D('ghosts').weigh(L.map((x, i) => [i, x[1] * D('ghost ' + out.length + ' ' + x[0]).range(.3, 1.7)])); out.push(L.splice(i, 1)[0][0]); } return out; }, one = pick(D('how many').weigh([[1, 2], [2, 3], [3, 1.4]])), other = D('two bars').chance(.5) ? one : pick(D('how many then').weigh([[1, 2], [2, 2]])), r = D('taps'), ms = song.bpm / 60000, more = [];
  for (const s of S) for (let b = 0; b < Math.floor(s.d / bar + 1e-6); b++) { const t0 = s.t + b * bar, here = hits.filter(n => n.t > t0 - .1 && n.t < t0 + bar - .1), on = q => here.find(n => Math.abs(n.t - t0 - q) < .12 && dB(n.vel, top) > -5); if (!on(1) || !on(3) || here.length > 4) continue;
    for (const i of b % 2 ? other : one) { const t = late(t0 + i / 4) + (3 + 10 * (r() - .5)) * ms; if (r.chance(.16) || K.some(n => Math.abs(n.t - t) < .2 && [36, 38, 40, 41, 43, 45, 47, 48, 50].includes(n.key))) continue; more.push({ ch: 'acoustic', t: +t.toFixed(4), d: .1, key: on(1).key, vel: Math.round(top * 10 ** ((-15 + 1.6 * bell(r)) / 40)), p: 'drums' }); } }
  return more.length < 8 ? song : { ...song, notes: [...song.notes, ...more].sort((a, b) => a.t - b.t), ghosts: more.length };
}
/** id: whose song, seed: which. */
export function dynamic(song, { id = '', seed }) {
  const by = amount(id), I = song.info, { genre, feel, bar, sections: S } = I, [F, P, A] = MUCH[`${genre} ${feel}`] ?? MUCH[genre] ?? [1, 1, .6]; if (!by || !S.length) return song;
  const H = habits(id), D = name => dice(`dynamics|${id}|${seed}|${name}`), today = +(2 ** clamp(.3 * bell(D('today')), -.5, .5)).toFixed(2), form = by * F * (song.words ? .6 : 1) * Math.min(1.5, H.much * H.form * today), phrase = by * P * Math.min(1.5, H.much * H.phrase * today), accent = by * A * Math.min(1.4, H.much * H.accent), mine = (name, own, all) => D(name).chance(.6) ? own : D(name + ' else').pick(all);
  // cell and m: how the genre swings, as band.js does it
  const cell = kindOf(genre, feel).grid ?? .5, m = .5 + I.set.swing * 1.3 / 6;
  // ---- every note, and every note of a phrase that is played in one breath: { n, j: which of its line, p, ch, t, d, key, vel, x: dB to come, l: dB as written, against its instrument at full strength }
  const late = t => { const u = Math.floor(t / cell + 1e-6) * cell, x = clamp((t - u) / cell, 0, 1); return u + cell * (x < .5 ? x * 2 * m : m + (x - .5) * 2 * (1 - m)); }, { ghosts, ...full } = tapped(song, id, D, late); song = full;
  const N = song.notes, of = new Map(), find = t => { let i = S.length - 1; while (i && S[i].t > t + .06) i--; return i; }, end = s => s.t + s.d; for (const n of N) if (!still(n)) { const most = n.line && Math.max(...n.line.map(l => l[3])); of.set(n, n.line ? n.line.map(([t, d, key, vel], j) => ({ n, j, p: n.p, ch: n.ch, t: n.t + t, d, key, l: dB(n.vel) + dB(vel, most), x: 0 })) : [{ n, j: 0, p: n.p, ch: n.ch, t: n.t, d: n.d, key: n.key, l: dB(n.vel), x: 0 }]); } const all = [...of.values()].flat(), drum = q => q.p === 'drums' || q.p === 'perc', tune = q => TUNES.includes(q.p);
  // ---- where in the bar. Swing is taken out again, as band.js put it in
  const straight = t => { const u = Math.floor(t / cell + 1e-6) * cell, y = clamp((t - u) / cell, 0, 1); return u + cell * (y < m ? y / (2 * m) : .5 + (y - m) / (2 * (1 - m))); }, sixteenths = Math.round(4 * bar), place = t => (Math.round(4 * (straight(t) - S[find(t)].t)) % sixteenths + sixteenths) % sixteenths;
  // ---- the form: how loud each section is, 0 for the loudest
  const own = S.map(s => s.e ?? 2), inner = own.filter((_, i) => !['in', 'out'].includes(S[i].role)), low = Math.min(...inner), high = Math.max(...inner), base = own.map(e => high - low < .3 ? 0 : -form * clamp((high - e) / (high - low), 0, 1.15)), leads = S.map((s, i) => D('lead ' + i).chance(H.sudden) ? 0 : D('how far ' + i).range(.35, .75));
  const formAt = t => { const i = find(t), s = S[i], next = base[i + 1]; if (next === undefined || !leads[i]) return base[i]; const len = Math.min(s.bars > 4 ? 2 : 1, s.bars) * bar; return base[i] + (next - base[i]) * leads[i] * clamp((t - end(s)) / len + 1, 0, 1) ** 1.4; };
  // ---- what lies under the tune leans somewhere
  const way = mine('lean', H.lean, Object.keys(LEANS)), other = D('beat').chance(.25) ? mine('lean of the beat', way, Object.keys(LEANS)) : way, leans = Object.fromEntries(Object.keys(ARC).map(p => [p, LEANS[['bass', 'drums', 'perc'].includes(p) ? other : way]])), eight = D('eight').chance(.45);
  const arcAt = (p, t) => { const s = S[find(t)], unit = (eight && s.bars >= 8 ? 8 : Math.min(4, s.bars)) * bar, x = Math.max(0, t - s.t + .06), n = Math.floor(x / unit); return s.t + (n + .6) * unit > end(s) ? 0 : phrase * ARC[p] * leans[p](Math.min(1, (x - n * unit) / unit), Math.floor(x / bar)); };
  // ---- strokes that count. A kick that everything makes room for is as even as before
  const stress = STRESS[mine('stress', H.stress, Object.keys(STRESS))], under = STRESS[D('bass').weigh([['first', 3], ['beats', 2], ['three', 1.4], ['back', 1]])], hats = HATS[mine('hats', H.hats, Object.keys(HATS))], second = D('snare').range(-.4, 1), kicks = song.fx?.duck?.by ?? [], even = q => drum(q) && kicks.includes(`${q.ch}.${q.key}`);
  const wants = q => { const i = place(q.t); if (!drum(q)) return q.p === 'bass' ? [under(i, sixteenths), .8] : q.p === 'chords' ? [stress(i, sixteenths), 1] : [STRESS.beats(i), q.p === 'arp' ? .8 : 0]; if (KICKS.includes(q.key)) return [STRESS.first(i), even(q) ? 0 : .5]; if (SNARES.includes(q.key) && q.p === 'drums') return [i % 16 === 12 ? second : 0, .5]; return q.p === 'perc' || TIME.includes(q.key) ? [hats[i % hats.length], 1] : [0, 0]; };
  for (const [, L] of group(all.filter(q => !tune(q) && q.p !== 'pads'), q => drum(q) ? q.ch + q.key : q.p + q.ch)) {
    for (const q of L) if (!even(q)) q.x += arcAt(q.p, q.t); if (L.length < 16) continue; const X = L.map(wants), to = accent * Math.max(...X.map(x => x[1])), bars = group(L.map((q, j) => ({ a: X[j][0], q })), ({ q }) => Math.floor((q.t + .06) / bar)); if (!to) continue;
    let has = 0, can = 0; for (const [, B] of bars) { has += spread(B.map(b => b.q.l)) ** 2 * B.length; can += spread(B.map(b => b.a)) ** 2 * B.length; } has /= L.length; can = Math.sqrt(can / L.length); if (can < .15 || has >= to * to) continue; const g = Math.min(2.4 * to, Math.sqrt(to * to - has) / can); L.forEach((q, j) => { q.x += g * X[j][0]; }); }
  for (const q of all) if (q.p === 'pads') q.x += arcAt('pads', q.t);
  const r = D('hands'), was = {}; for (const q of all) if (HANDS.includes(q.ch) && !even(q)) { const k = q.ch + q.key; q.x += was[k] = .55 * (was[k] ?? 0) + .3 * accent * bell(r); }
  // ---- tunes
  const goal = clamp(H.goal + D('goal').range(-.12, .12), .1, .9); for (const [, T] of group(all.filter(tune), q => q.p + q.ch + (q.n.seat ?? ''))) {
    const runs = [], mid = sum(T.map(q => q.key)) / T.length; for (const q of T.sort((a, b) => a.t - b.t)) { const g = runs.at(-1), z = g?.at(-1); if (g && (q.t - z.t < .06 || q.t - Math.max(...g.slice(-3).map(x => x.t + x.d)) < .45 && z.d < 2 && q.t - g[0].t < 4 * bar)) g.push(q); else runs.push([q]); }
    for (const g of runs) { const a = g[0].t, len = g.at(-1).t - a, at = q => len ? (q.t - a) / len : .5, best = g.length < 3 || len < 1 ? null : g.reduce((x, q) => { const s = 1.1 * clamp((q.key - mid) / 7, -1, 1) + .4 * Math.min(2, q.d) - 2.2 * Math.abs(at(q) - goal); return s > x.s ? { s, q } : x; }, { s: -9 }).q;
      for (const q of g) { q.x += phrase * .34 * clamp((q.key - mid) / 6, -1.4, 1.4) - (q.d < .3 && g.length > 1 ? phrase * .12 : 0); if (best) { const u = at(q), z = at(best); q.x += phrase * .42 * (u <= z ? (z ? 1.7 * u / z : 1.7) - .9 : .8 - 1.5 * (u - z) / Math.max(.15, 1 - z)); } } } }
  // ---- all together. The average of every instrument in every part stays, apart from the form, and for that the whole song is turned up. Where that would be much, because only a few bars are loud, there is less form. What is soft already does not get much softer. A tune is heard by its loudest notes, so for tunes those count as much as the average
  const parts = [...group(all.filter(q => !even(q)), q => q.p + '/' + q.ch + (drum(q) ? q.key : '')).values()].map(L => { const w = L.map(q => power(q.l) * clamp(q.d, .25, 4)), high = (f, k) => L.map(f).sort((a, b) => b - a)[L.length * k | 0], top = high(q => q.l, .2), mean = 10 * Math.log10(sum(L.map((q, i) => w[i] * power(q.x))) / sum(w)), less = tune(L[0]) ? (mean + high(q => q.l + q.x, .08) - high(q => q.l, .08)) / 2 : mean; return { L, w, less, gently: (x, q) => x < 0 && q.l < top - 6 ? x * .35 : x, mix: power(song.mix?.[L[0].ch] ?? 0), f: L.map(q => (FORM[q.p] ?? .5) * formAt(q.t)) }; });
  const missing = k => { let was = 0, is = 0; for (const { L, w, mix, f, gently } of parts) L.forEach((q, i) => { was += w[i] * mix; is += w[i] * mix * power(gently(k * f[i], q)); }); return 10 * Math.log10(was / is); }; let much = 1, lost = missing(1); if (lost > MOST) { let a = 0, z = 1; for (let i = 0; i < 4; i++) { much = (a + z) / 2; if (missing(much) > MOST) z = much; else a = much; } much = a; lost = missing(a); } const up = back(song.fx?.glue) * lost;
  for (const { L, less, f, gently } of parts) L.forEach((q, i) => { q.x = clamp(gently(q.x - less, q) + gently(much * f[i], q), -7, 4); });
  const notes = N.map(n => { const L = of.get(n); if (!L) return n; const o = { ...n }, V = L.map(q => q.l + q.x), top = Math.max(...V), was = Math.max(...L.map(q => q.l)), by = (TOUCH[n.ch] ?? 1) - 1, v = 127 * 10 ** ((top + by * (top - was)) / 40);
    if (n.line) o.line = n.line.map((l, j) => [l[0], l[1], l[2], Math.round(clamp(Math.min(126, v) * 10 ** ((V[j] - top) / 40), 12, 126)), ...l.slice(4)]); o.vel = Math.round(clamp(v, 2, 126)); let more = top - dB(o.vel); if (Math.abs(more) < .15) more = 0;
    const ends = n.p === 'pads' && n.d > 1 && !n.line ? clamp(arcAt('pads', n.t + n.d - .1) - arcAt('pads', n.t), -5, 5) : 0; if (more || ends) o.swell = [more, more + ends].map((x, i) => +((n.swell?.[i] ?? 0) + x).toFixed(1)); return o; });
  const first = S.findIndex(s => s.role === 'a'), top = S.findIndex(s => s.last), digs = first >= 0 && top > first && !S.slice(0, first).some(s => s.role === 'c') ? much * (base[top] - base[first]) : 0;
  return { ...song, notes, trim: +((song.trim ?? 1) * 10 ** (up / 20)).toFixed(3), ...(song.words && song.vox && { vox: +(song.vox * 10 ** (-up / 20)).toFixed(3) }), info: { ...I, dynamics: { form: +(much * form).toFixed(1), phrase: +phrase.toFixed(1), accent: +accent.toFixed(1), ...(ghosts && { ghosts }) }, story: [...I.story, ...(ghosts ? ['Between its strokes the drummer taps the snare so softly that it is more felt than heard.'] : []), ...(digs > 2.2 ? ['The players hold back at first and dig in towards the end.'] : [])] } };
}
