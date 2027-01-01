// What a songwriter does on purpose with a tune that is written already. Four questions, asked of a song like those in signature.js. Most songs answer '' and stay what they are. The others change in one place that one can name, and nowhere else: blind listening
// preferred our tunes to ones that had been bent as a whole (listening/reviews), so nothing here chooses a contour or weighs notes differently.
//   lean    a strong note waits a step beside its chord and then gives way to the note that was meant
//   hook    a phrase comes back with its own notes, or with its own steps from another note, and the chords make room. Without it mostly its rhythm comes back
//   summit  what the last chorus has that no other had: one note higher than all before, or other chords under the same tune
//   clock   when chords change: half a beat early with everybody, twice in the last bar of a phrase, or late and only for two beats
// Reasons, numbers and examples: docs/research/try-tunes.md
import { MODES, chords, clamp, dice, during, pc } from './theory.js';
import { rubs } from './melody.js';
import { harmony } from './harmony.js';
import { isName } from './names.js';
/** globalThis.CRAFT = false: nobody asks, 'lean hook': only those questions. who.craft = { lean: 'some' } answers for one song, whatever the switch says. */
const crafting = q => { const on = globalThis.CRAFT ?? true; return on === true || typeof on === 'string' && on.split(' ').includes(q); };

/** How all songs answer. After blind listening (TODO.md, Tunes test): tunes that wait often and hooks that keep their notes were liked best, chords beside the bar line least. */
const WIDE = { lean: { '': .68, some: .18, much: .14 }, hook: { '': .67, keys: .27, steps: .06 }, summit: { '': .7, peak: .15, ground: .15 }, clock: { '': .9, early: .05, turn: .03, late: .02 } };
/** Artists who are found by name bring their hooks back more often, the more so the brighter and the more driven a song is: hooks came back as rhythms in 79% of choruses and with their notes in 16%, and coming back is the best supported thing about tunes that stick (docs/research/liked.md). Slow and dark songs stay as they were. */
const NAMED = { hook: { '': .36, keys: .6, steps: .04 } }, BRIGHT = m => .7 * m.light + .9 * m.drive;
/** Where there is no room for a question: chords that go round or stand still, tunes that are a pattern, songs made for mixing one into the next, a tape that loses notes, dub that has one chord, an undertow whose every chord gives way to the next. */
const NEVER = { lean: ['pulse', 'acid', 'ambient tape', 'jtrance'], hook: ['pulse', 'acid', 'ambient', 'lofi', 'postrock', 'house dub', 'shoegaze undertow'], summit: ['pulse', 'acid', 'ambient', 'lofi', 'house', 'phonk', 'postrock', 'shoegaze undertow'], clock: ['pulse', 'acid', 'ambient', 'house', 'phonk', 'breakcore', 'trance', 'postrock', 'lofi', 'shoegaze undertow'] };
/** How much more, in nats, a genre is inclined to do anything at all. */
const INCLINED = { lean: { postrock: .4, shoegaze: .2, sovietwave: .4, anime: .2, easy: .5, lofi: .4, dancepop: -.3, house: -.8, phonk: -.8, breakcore: -.3 }, hook: { dancepop: .6, synthpop: .3, trance: .4, arcade: .4, phonk: .3, easy: -.3, shoegaze: -.2, breakcore: -.2 }, summit: { anime: .1, dancepop: .3, easy: .3, trance: -.2, breakcore: -.5, liquid: -.4 }, clock: { easy: .3, liquid: -.8, dancepop: -.3 } };
/** What a mood adds. light: -1 to 1 (record.js), drive: -1 to 1. */
const MOODS = { lean: { any: m => -.7 * m.light - .4 * m.drive, much: m => -.6 * m.light }, hook: { any: m => .4 * m.light + .5 * m.drive }, summit: { peak: m => .5 * m.drive + .3 * m.light, ground: m => -.5 * m.light }, clock: { early: m => .9 * m.drive, late: m => -.4 * m.drive } };
/** How much an artist wants their favourite answer, which may be '': then they never do it. */
const PULL = [0, .4, 1.2, 2];
/** The answers of one song: { lean, hook, summit, clock }, or null if all of them are ''. theme: the seed of an album's theme. Whether that comes back with its own notes is decided once for all songs that have it, so that it stays the same tune. */
export function wanted({ taste, forced, seed, genre, feel, mood = {}, energy = .5, ways = [], theme }) {
  const m = { light: mood.light ?? 0, drive: clamp((energy - .52) / .33, -1, 1) }, out = {}; if (forced) for (const q of Object.keys(WIDE)) out[q] = forced[q] ?? '';
  else for (const [q, usual] of Object.entries(WIDE)) { const met = isName(String(taste?.seed ?? '')), T = met && NAMED[q] || usual; out[q] = ''; if (!crafting(q) || [genre, `${genre} ${feel}`].some(x => NEVER[q].includes(x))) continue; const id = taste?.seed, own = id !== undefined && dice(`craft|${id}|${q}`), fav = own ? own.pick(Object.keys(T)) : null, pull = own ? own.pick(PULL) : 0, more = MOODS[q];
    out[q] = dice(`craft|${seed}|${genre}|${q}`).weigh(Object.entries(T).map(([k, w]) => [k, w * Math.exp((k === fav ? pull : 0) + (k ? (INCLINED[q][genre] ?? 0) + (met && q === 'hook' ? BRIGHT(m) : more.any?.(m) ?? 0) + (more[k]?.(m) ?? 0) : 0))])); }
  if (!forced && theme && isName(String(taste?.seed ?? ''))) out.hook = !crafting('hook') || NEVER.hook.some(x => x === genre || x === `${genre} ${feel}`) || dice(`craft|${theme}|hook`).chance(.5) ? '' : 'keys';
  if (!forced && dice(`craft|${seed}|alone`).chance(.25)) { if (!out.hook || !isName(String(taste?.seed ?? ''))) return null; Object.assign(out, { lean: '', summit: '', clock: '' }); }   // one song in four is left alone, whoever wrote it, but for a hook
  if (ways.includes('unsaid')) out.lean = '';   // its phrases stop one note before their end, and that would be the note that gives way
  const did = Object.keys(out).filter(q => out[q]); if (!forced && did.length > 2) for (const q of dice(`craft|${seed}|enough`).shuffle(did).slice(2)) out[q] = '';   // more than two of them nobody could tell apart
  return did.length ? out : null;
}

// ---------------------------------------------------------------- does a chord carry a tune?
const heavy = (n, bar) => n.d >= .9 || Math.abs(n.t % 2) < .03 && (n.t % bar < .03 || bar === 4 && n.d >= .5), half = (c, k) => c.tones.some(x => pc(k - x) === 1);
/** Notes that this chord does not carry: strong ones that do not belong to it, and long ones a half step above one of its own. N: [{ t, d, key }] in beats from a bar line. */
const strangers = (c, N, bar) => N.filter(n => heavy(n, bar) && !c.full.includes(pc(n.key)) || n.d >= .7 && half(c, n.key));
/** A plain chord that takes in one more note, by how far that lies above its root. The tune stays, the chord makes room. */
const WIDER = { '': { 2: 'add9', 5: 'sus', 9: '6', 10: '7', 11: 'M7' }, m: { 2: 'madd9', 5: 'm11', 9: 'm6', 10: 'm7' } };
const bare = w => w.replace(/^([b#]?[1-7])(m)?.*$/, '$1$2');
/** The word for a chord that carries N, made richer if need be, or null. o: what chords() wants. */
function carrying(word, N, o) {
  const good = w => !strangers(chords(w, o)[0], N, o.bar).length; if (word.includes('+')) return null; if (good(word)) return word; const [, root, q, low = ''] = /^([b#]?[1-7])([^/]*)(\/.*)?$/.exec(word), more = WIDER[q]; if (!more) return null;
  const c = chords(word, { ...o, exact: true })[0]; for (const n of strangers(c, N, o.bar)) { const x = more[pc(n.key - c.root)]; if (x && good(root + x + low)) return root + x + low; } return null;
}
/** Chords that may stand for each other, because they share two notes. Only those of the mode are used. */
const TRADE = { 1: ['6m', '4', '3m'], '6m': ['4', '1', '2m'], 4: ['2m', '6m', 'b7'], '2m': ['4', 'b7'], 5: ['3m', '5m', '7m'], '3m': ['1', '5', '6m'], '1m': ['b6', '4', 'b3'], b6: ['4m', '1m', 'b2'], b3: ['1m', 'b6', '5m'], b7: ['5m', 'b3', '4m'], '4m': ['b6', 'b2', 'b7'], '5m': ['b3', 'b7'], '7m': ['5', '2'], 2: ['7m', '4', '6m'] };
/** What leads into a chord, as the second half of the bar before it. */
const INTO = { 1: ['5', '4/5'], 4: ['1/3', '5/4'], '6m': ['5/7', '3'], '2m': ['1/3', '6m'], 5: ['2m', '4'], '3m': ['2m', '7'], '1m': ['b7', '5'], b6: ['5m', 'b7'], b3: ['b7/2', '4m'], b7: ['4m/6', 'b6'], '4m': ['1m/b3', '5m'], '5m': ['4m', 'b6'] };
const SAID = { keys: 'the very same notes', steps: 'the same steps from another note', head: 'the same beginning, with another end' };

/** What compose() asks. Q: from wanted(). G: the dice of the song. S: { mode, bar, rich, tonic, bpm, g: the genre, kind: which sections have the theme, known: it is the theme of an album, back: where the first two bars of a tune come back (breath.js), heads: where the chords cannot follow a whole phrase, its first bar comes back alone }. */
export function crafted(Q, { genre, G, mode, bar, rich, tonic, bpm, g, kind, known, back = [1, 2], heads }) {
  const did = {}, tops = { all: 0, chorus: 0 }, scale = MODES[mode], o = { mode, bar, rich, tonic }, two = 2 * bar, near = (a, b) => Math.abs(a - b) < .03; let places = [], leans = 0; const soft = new WeakMap(), waits = [];
  const inBar = (N, b) => N.filter(n => n.t >= b * bar - .03 && n.t < (b + 1) * bar - .03).map(n => ({ ...n, t: n.t - b * bar })), step = (k, by, up) => { const r = k - tonic - up, i = scale.indexOf(pc(r)); if (i < 0) return null; const j = i + by; return k - pc(r) + scale[((j % 7) + 7) % 7] + 12 * Math.floor(j / 7); };
  const odd = w => chords(w, o).some(c => c.full.some(p => !scale.includes(pc(p - tonic)))), split = s => s.text.split(' '), trades = w => (TRADE[bare(w)] ?? []).filter(x => !odd(x));

  /** Before anybody plays: which chords have to change so that a tune can do what is wanted. dry(s, what, ch): the tune a section will have. change(s, words): gives a section other chords, the tune will still be written over the old ones (s.was). Only where bars and chords are the song's own to change. */
  function plan({ secs, dry, change, inst, themed }) {
    const first = secs.find(s => s.role === kind), last = secs.find(s => s.last), all = f => secs.filter(s => s.role === kind).forEach(f);
    if (Q.hook && first && (!themed || heads && known && Q.hook === 'keys') && first.bars >= 8) { const N = dry(first, 'theme', inst.lead), w = split(first), P = N.filter(n => n.t > -.03 && n.t < two - .03), D = G('hook');
      const can = back.map(i => { const tries = Q.hook === 'keys' ? [0] : D.shuffle([-1, 1, -2, 2]).sort((a, b) => Math.abs(a) - Math.abs(b)); for (const by of tries) { const K = P.map(n => ({ ...n, key: by ? step(n.key, by, first.up) : n.key })); if (K.some(n => n.key === null)) continue; const words = [0, 1].map(b => { const at = 2 * i + b, n = inBar(K, b); return [w[at], ...(odd(w[at]) || odd(w[at - 1]) ? [] : trades(w[at]))].map(x => x === w[at - 1] && x !== w[at] ? null : carrying(x, n, { ...o, up: first.up })).find(Boolean); }); if (words.every(Boolean)) return { i, by, words }; if (heads && words[0] && !by && P.filter(n => n.t < bar - .03).length > 2) return { i, by, words: [words[0], w[2 * i + 1]], head: true }; } return null; }).filter(Boolean);
      // both returns, or only one of them, so that not every hook is said three times
      places = P.length < 3 ? [] : can.length === 2 ? D.weigh([[can, 1], [[can[0]], .8], [[can[1]], 1.2]]) : can; const now = w.slice(); for (const p of places) p.words.forEach((x, b) => { now[2 * p.i + b] = x; });
      if (places.length) all(s => { const old = split(s), next = old.map((x, b) => b < s.bars && x === w[b % 8] && b % 8 < 6 && !(s.closed && b >= s.bars - 2) ? now[b % 8] : x); if (next.some((x, b) => x !== old[b])) change(s, next); }); }
    if (Q.summit === 'ground' && last && first && last !== first && last.role === kind) { const N = dry(last, 'theme', inst.lead), was = split(last), free = Math.min(6, last.bars - 2), up = { ...o, up: last.up }, stays = was.map((w, b) => odd(w) || b > 0 && odd(was[b - 1])); let best = null, most = 0;
      const pool = Array.from({ length: 14 }, (_, i) => harmony(G('ground ' + i), g.harmony, mode)).flatMap(h => [h.c, h.bridge]).filter(Boolean).map(t => t.split(' ')).filter(w => w.length === 8);
      for (const w of [...pool, was]) { const own = w === was, out = []; let q = 0; for (let b = 0; b < free; b++) { const x = stays[b] ? null : [...(own ? [] : [w[b]]), ...trades(was[b])].map(y => bare(y) === bare(was[b]) || out[b - 1] && bare(y) === bare(out[b - 1]) ? null : carrying(y, inBar(N, b), up)).find(Boolean); out.push(x ?? was[b]); if (x) q += 1 + (b === 0 ? 1.5 : b % 2 ? 0 : .4) - (own || bare(x) === bare(w[b]) ? 0 : .45); } if (!own && out.some((x, b) => !stays[b] && odd(x)) && out.filter((x, b) => bare(x) === bare(w[b])).length < free - 1) continue; if (q > most) { most = q; best = out; } }   // chords from another key only as a whole row of them
      if (best && bare(best[0]) !== bare(was[0]) && best.filter((x, b) => bare(x) !== bare(was[b])).length * 2 >= free) { if (change(last, [...best, ...was.slice(free)])) did.summit = 'ground'; } }
    if (['turn', 'late'].includes(Q.clock)) { const role = places.length || did.summit ? 'a' : G('clock where').pick(['c', 'c', 'a']), s = secs.find(s => s.role === role && s.bars >= 8); if (s) { const N = dry(s, role === kind ? 'theme' : 'verse', role === kind ? inst.lead : inst.verse), w = split(s).slice(0, 8), D = G('clock'), now = {}, up = { ...o, up: s.up };
        const halves = (b, x) => { const L = inBar(N, b), a = L.filter(n => n.t < bar / 2 - .03), z = L.filter(n => n.t > bar / 2 - .03).map(n => ({ ...n, t: n.t - bar / 2 })); return Q.clock === 'turn' ? carrying(x, z, up) : carrying(x, a, up); };
        if (Q.clock === 'turn') for (const b of D.chance(.5) ? [7] : [3, 7]) { const to = w[b + 1] ?? w[0], x = w[b].includes('+') ? null : (INTO[bare(to)] ?? []).filter(x => bare(x) !== bare(w[b]) && bare(x) !== bare(to)).map(x => halves(b, x)).find(Boolean); if (x) now[b] = `${w[b]}+${x}`; }
        else for (const b of D.pick([[1, 5], [1, 3, 5]])) { if (`${w[b - 1]}${w[b]}`.includes('+') || bare(w[b]) === bare(w[b - 1])) continue; const x = halves(b, w[b - 1]); if (x) now[b] = `${x}+${w[b]}`; }
        if (Object.keys(now).length) { for (const x of secs.filter(x => x.role === role)) { const old = split(x), next = old.map((y, b) => y === w[b % 8] && now[b % 8] && !(x.closed && b >= x.bars - 2) ? now[b % 8] : y); if (next.some((y, b) => y !== old[b]) && change(x, next)) did.clock = Q.clock; } } } }
  }

  // ---- what happens to a tune once it is written. N: [{ t, d, key }] in beats from the start of section s, V: the range of its instrument
  const at = (s, t) => during(s.V, s.at + t + .02), fair = (s, n, k) => { const c = at(s, n.t), e = during(s.V, s.at + n.t + Math.max(0, n.d - .3)); return c.full.includes(pc(k)) && !(n.d >= .7 && (rubs(c, k) || half(c, k) || rubs(e, k) || half(e, k))); };
  const join = N => { const L = N.sort((a, b) => a.t - b.t).filter((n, i, A) => !i || n.t - A[i - 1].t > .1); return L.map((n, i) => L[i + 1] && n.t + n.d > L[i + 1].t ? { ...n, d: L[i + 1].t - n.t } : n); };
  /** The first phrase of every eight bars, put where it was planned. It brings the note it begins early with, and leaves out a run that led to another note. turned: turns.js has put something else into the second half of these bars, and that stays. */
  function hooked(N, s, V, marks, turned) {
    let out = N; for (let e = 0; (e + 4) * two <= s.len + .1; e += 4) { const zero = e * two, P = N.filter(n => n.t > zero - .55 && n.t < zero + two - .55); if (P.length < 3) continue;
      const early = P[0].t < zero - .4 && P[0].t + P[0].d > zero + .1, from = zero - (early ? .55 : .03), A = N.filter(n => n.t >= from && n.t < zero + two - .55 || n.t >= zero + two - .55 && n.t < zero + two - .03 && !early); for (const p of e ? places.slice(-1) : places) { if (turned && p.i > 1) continue; const to = zero + p.i * two, long = p.head ? bar : two, K = A.filter(n => n.t < zero + long - .03).map(n => ({ ...n, t: n.t + p.i * two, key: p.by ? step(n.key, p.by, s.up) : n.key, last: undefined }));
        if (K.some(n => n.key === null || n.key < V.lo || n.key > V.hi || heavy({ ...n, t: n.t - zero }, bar) && !fair(s, n, n.key))) continue; const rest = out.filter(n => n.t < to + from - zero || n.t >= to + long - .03), before = rest.findLast(n => n.t < to); if (before && !early && to - before.t < 1.1 && before.d < .6 && Math.abs(before.key - K[0].key) > 4) rest.splice(rest.indexOf(before), 1); const after = rest.find(n => n.t >= to + long - .03); if (after && Math.abs(after.key - K.at(-1).key) > 12) continue;
        out = join([...rest, ...K]); did.hook = p.head && did.hook !== 'keys' ? 'head' : Q.hook; const m = marks.find(m => near(m.t, s.at + to)); if (m) m.how = SAID[p.head ? 'head' : Q.hook]; } } return out;
  }
  /** One note in the last eight bars goes higher than the tune has ever been, and has time. Only it changes, and what would sound inside it. */
  function raised(N, s, V) {
    const top = tops.all < V.hi ? tops.all : tops.chorus, can = N.flatMap((n, i) => { const u = n.t - (s.len - 8 * bar), a = N[i - 1], z = N[i + 1]; if (n.last || !z || u < two || u > 6.6 * bar || n.t % 1 > .03) return []; const d = Math.max(n.d, 90 / 60 * bpm / 60 > 2.2 ? 2 : 1.5), next = N.find(x => x.t >= n.t + d - .03) ?? z;
      return Array.from({ length: 6 }, (_, j) => top + 1 + j).filter(k => k <= V.hi && fair(s, { ...n, d }, k)).map(k => ({ i, d, k, q: Math.max(0, Math.abs(k - (a?.key ?? k)) - 5) + Math.max(0, Math.abs(k - next.key) - 7) + .5 * (k - n.key) + .6 * (k - top) - (n.t % bar < .03 ? 2 : n.t % 2 < .03 ? 1 : 0) - (u >= 4 * bar ? 1 : 0) - Math.min(2, n.d), far: Math.max(Math.abs(k - (a?.key ?? k)), Math.abs(k - next.key)) })).filter(x => x.far <= 12); }).sort((a, b) => a.q - b.q)[0];
    if (!can || !top) return N; const p = N[can.i]; did.summit = 'peak'; return N.filter(n => n === p || n.t < p.t || n.last || n.t >= p.t + can.d - .03).map(n => n === p ? { ...n, key: can.k, d: Math.min(can.d, (N.find(x => x.last && x.t > p.t)?.t ?? 1e9) - p.t) } : n);
  }
  /** Where a chord has been traded, a note it does not carry after all goes to the nearest that it does. */
  const settled = (N, s) => N.map((n, i) => { const c = at(s, n.t); if (during(s.was, s.at + n.t + .02).name === c.name || !strangers(c, [n], bar).length && !(n.d >= .7 && rubs(c, n.key)) || during(s.V, s.at + n.t + n.d - .15).full.includes(pc(n.key)) && n.d < .9) return n; const k = [1, -1, 2, -2, 3, -3, 4, -4].map(x => n.key + x).filter(k => fair(s, n, k)).sort((a, b) => (a === N[i - 1]?.key) - (b === N[i - 1]?.key))[0]; return k === undefined ? n : { ...n, key: k }; });
  /** Leaning notes: the first part of a long strong note waits a step beside it. The note itself comes later and is shorter, everything else stays. In the same place of every eight bars, and never above or below the tune: genres choose octaves by its range. */
  function leant(N, s, what) {
    const r = Array.from({ length: 128 }, (_, i) => G(`lean ${what} ${i}`)()), beat = 60 / bpm, eight = 8 * bar, lo = Math.min(...N.map(n => n.key)), hi = Math.max(...N.map(n => n.key)), can = N.flatMap((n, i) => { if (!(Math.abs(n.t % bar) < .03 || bar === 4 && Math.abs(n.t % 2) < .03) || n.d < 1 || n.d * beat < .55 || i && n.t - N[i - 1].t < .3) return []; const c = at(s, n.t); if (!c.full.includes(pc(n.key))) return []; const prev = N[i - 1], tied = prev && n.t - prev.t - prev.d < .6;
      return [1, 2, -1, -2].map(x => n.key + x).filter(k => k >= lo && k <= hi && c.scale.includes(pc(k)) && !c.full.includes(pc(k)) && !(tied && Math.abs(prev.key - k) > 7) && !(prev?.key === k && !tied)).slice(0, 2).map(k => { const sharp = rubs(c, k) || half(c, k), L = [.5, .75, 1, 1.5, 2].filter(d => d <= n.d * .67 && d * beat > .24 && d * beat < .85 && !(sharp && d > .75)).sort((a, b) => Math.abs(a * beat - .5) - Math.abs(b * beat - .5))[0], was = during(s.V, s.at + n.t - .1); return L && { i, k, d: L, block: Math.floor((n.t + .03) / eight), q: (tied && prev.key === k ? 2 : 0) + (tied && prev.key === n.key ? .7 : 0) + (was.name !== c.name ? 1 : 0) + (k > n.key ? .8 : 0) + Math.min(n.d * beat, 2) * .8 + (n.last ? .4 : 0) + 1.6 * r[Math.round((n.t % eight) * 2) % 128] }; }).filter(Boolean); }).sort((a, b) => b.q - a.q);
    const most = Q.lean === 'much' ? 3 : 1, count = {}, pick = new Map(); for (const x of can) { if (pick.has(x.i) || pick.has(x.i - 1) || pick.has(x.i + 1) || (count[x.block] ?? 0) >= most) continue; count[x.block] = (count[x.block] ?? 0) + 1; pick.set(x.i, x); waits.push(s.at + N[x.i].t); } leans += pick.size;
    // where the note before is the one that waits, it is held over and not struck again: listeners notice a repeated note before anything else
    return N.flatMap((n, i) => { const x = pick.get(i), y = pick.get(i + 1), hold = z => z && N[z.i - 1]?.key === z.k; return [...(x && !hold(x) ? [{ t: n.t, d: x.d, key: x.k, lean: true }] : []), x ? { ...n, t: n.t + x.d, d: n.d - x.d } : hold(y) ? { ...n, d: N[i + 1].t + y.d - n.t } : n]; });
  }
  /** what: theme, verse, bridge, lift or echo. */
  const shape = (N, what, s, V, marks, turned) => {
    if (!N.length) return N; const sung = ['theme', 'verse', 'bridge'].includes(what); if (places.length && what === 'theme' && s.role === kind) N = hooked(N, s, V, marks, turned); if (s.was) N = settled(N, s); if (Q.summit === 'peak' && s.last && sung && s.bars >= 8) N = raised(N, s, V); if (Q.lean && sung && !(known && what === 'theme')) N = leant(N, s, what);   // the theme of an album stays plain, or nobody knows it again
   
    const k = Math.max(...N.map(n => n.key)); tops.all = Math.max(tops.all, k); if (s.role === 'c') tops.chorus = Math.max(tops.chorus, k); return N; };

  /** After everybody has written: some chords of the choruses come half a beat early, with everybody who strikes them. all: the chords, changed as well. Not where the tune still holds a note that would rub.
   *  The same bars in every eight of every chorus, or none: a push that is missing once is heard as a stumble. */
  function late(B, secs, all, plain) {
    // a note that leans may rub for a moment, so cast() must not move a whole part by an octave because of it
    if (waits.length) for (const n of B.N) if (['tune', 'double'].includes(n.p)) (n.line ?? [[0]]).forEach(([q], i) => { if (waits.some(t => Math.abs(t - n.t - q) < .06)) soft.set(n, (soft.get(n) ?? new Set()).add(i)); });
    if (Q.clock !== 'early' || !plain) return; const N = B.N, tries = G('clock').shuffle([[2, 6], [4], [1, 3, 5, 7], [3, 7], [2, 4, 6]]), band = ['chords', 'pads', 'bass'], kicks = !['trance', 'dancepop', 'liquid'].includes(genre), lines = N.filter(x => ['tune', 'double', 'answer'].includes(x.p)).flatMap(x => (x.line ?? [[0, x.d, x.key]]).map(([q, d, key]) => ({ t: x.t + q, d, key })));
    const place = T => { const i = all.findIndex(c => near(c.t, T)), c = all[i], was = all[i - 1]; return !c || was.name === c.name || was.d < 1 || lines.some(x => x.t < T - .05 && x.t + x.d > T - .3 && c.full.some(p => [1, 11].includes(pc(x.key - p))) && !c.full.includes(pc(x.key))) || !N.some(x => band.includes(x.p) && !x.line && near(x.t, T)) ? null : { T, c, was }; };
    const spots = tries.map(bars => secs.filter(s => s.role === 'c').flatMap(s => Array.from({ length: s.bars }, (_, b) => b).filter(b => bars.includes(b % 8)).map(b => place(s.at + b * bar)))).find(L => L.length > 1 && L.every(Boolean)); if (!spots) return;
    for (const { T, c, was } of spots) {
      for (let j = N.length - 1; j >= 0; j--) { const x = N[j]; if (x.line || x.t > T + .03 || x.t < T - 40) continue; const end = x.t + x.d; if (band.includes(x.p)) { if (near(x.t, T)) { x.t -= .5; x.d += .5; } else if (x.t > T - .52) N.splice(j, 1); else if (end > T - .5 && (end < T + .3 || end < T + 1.6 && !c.full.includes(pc(x.key)))) x.d = T - .5 - x.t; } else if (x.p === 'arp' && x.t > T - .52 && x.t < T - .02) { if (!c.full.includes(pc(x.key))) N.splice(j, 1); } else if (x.p === 'drums' && kicks && [35, 36].includes(x.key) && near(x.t, T)) x.t -= .5; }
      was.d -= .5; c.t -= .5; c.d += .5; } did.clock = 'early';
  }
  /** For "What it did": only what is found in the finished song. said: what every section sang. */
  function told(secs, said) {
    const T = secs.filter(s => said.get(s)), top = s => Math.max(...said.get(s).N.map(n => n.key)), last = T.find(s => s.last), first = T.find(s => s.role === kind), story = [];
    if (leans) did.lean = Q.lean; if (leans > 1) story.push(`${Q.lean === 'much' ? 'Again and again' : 'Now and then'} the tune waits on a note beside the chord before it gives way to the right one.`); if (did.hook) story.push(did.hook === 'head' ? 'The hook begins again with its own notes and ends in another way.' : did.hook === 'keys' ? 'The hook comes back note for note, and the chords make room for it.' : 'The hook comes back with all its steps, from another note.');
    if (did.summit === 'peak') { if (!last || T.some(s => s !== last && s.role === 'c' && s.at < last.at && top(s) >= top(last))) delete did.summit; else story.push('The highest note of the choruses is kept for the end of the last one.'); }
    if (did.summit === 'ground') { const six = s => said.get(s).N.filter(n => n.t < 5.8 * bar).map(n => pc(n.key - s.up)).join(), same = last && first && last !== first && six(last) === six(first); story.push(same ? 'The last chorus has the tune of the first, and other chords move under it.' : 'Other chords move under the last chorus.'); }
    if (did.clock) story.push({ early: 'In the choruses everybody comes to some chords half a beat early.', turn: 'The chords move twice as fast just before a phrase starts again.', late: 'Some chords come late and stay for two beats only.' }[did.clock]); return story;
  }
  return { plan, shape, late, told, did, soft };
}
