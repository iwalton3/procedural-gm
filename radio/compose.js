// compose({ seed, genre, ...options }) -> a song for src/stream.js, plus `info` about what was done. The same seed and options always give the same song, and every
// question has its own dice (named after it), so changing one option changes only what depends on it.
import { MODES, chords, dice, during, isMinor, keyName, nearest, pc, speller, voice, clamp } from './theory.js';
import { harmony, home } from './harmony.js';
import { AGAIN, PLANS, crowd, fit, gaps, lift, motif, rubs, thread, tune } from './melody.js';
import { VOICES, band } from './band.js';
import { GENRES } from './genres.js';
import { BALANCE, TRIM } from './balance.js';
import { SINGER, lexicon, sing } from './words.js';
import { title } from './title.js';
export { GENRES, MODES, VOICES };
export const PARTS = { tune: 'Tune', voice: 'Singer', answer: 'Answers', chords: 'Chords', pads: 'Pads', arp: 'Arpeggios', bass: 'Bass', drums: 'Drums', perc: 'Percussion', air: 'Noise and crashes' };
export const SINGERS = { clear: 'a high, light voice', natural: 'a warm voice' };
export const LENGTHS = ['short', 'normal', 'long'];
const NAME = { in: 'Intro', a: 'Verse', l: 'Lift', c: 'Chorus', b: 'Bridge', x: 'Breakdown', t: 'Turn', out: 'Ending' }, OWN = { trance: { a: 'Groove', l: 'Build', c: 'Drop', b: 'Breakdown' }, dancepop: { l: 'Build', x: 'Hands only' }, easy: { a: 'Tune', c: 'Tune, all together' }, lofi: { a: 'Tune', c: 'Second tune' }, liquid: { c: 'Drop', b: 'Breakdown', l: 'Build' }, arcade: { a: 'Level', c: 'Theme', l: 'Stairs', b: 'Night level', x: 'Last life' }, anime: { x: 'Quiet chorus', t: 'Solo' }, ambient: { in: 'Tide in', a: 'Drift', b: 'Elsewhere', c: 'High water', out: 'Tide out' }, pulse: { in: 'Put together', a: 'Slipping', b: 'Other chords', c: 'Everybody', out: 'Taken apart' }, acid: { a: 'Groove', l: 'Build', c: 'Drop', b: 'Breakdown' }, house: { in: 'Put together', a: 'Groove', l: 'Filter closes', c: 'Everything', b: 'Only chords', x: 'Drums', out: 'Taken apart' }, sovietwave: { in: 'Signal', b: 'Orbit', l: 'Lift', out: 'Signing off' }, breakcore: { a: 'Break', c: 'Drop', b: 'No gravity', l: 'Build' }, phonk: { a: 'Cruising', c: 'Drop', l: 'Build', x: 'Only the bell' }, postrock: { in: 'One guitar', a: 'Climbing', b: 'A look back', l: 'The last slope', c: 'The top', out: 'One guitar again' }, shoegaze: { x: 'Without guitars', t: 'Noise' }, witchhouse: { in: 'Fog', c: 'Procession', b: 'Chapel', out: 'Fog' } };
/** How loud the singer is: about 5 dB over the whole band, which is thinner in the slow genres. */
const VOX = { lofi: .7, easy: .75, arcade: .9, ambient: .7, pulse: .8, house: .95, sovietwave: .9, postrock: .9, shoegaze: .85, witchhouse: .9 };
const LEVEL = { in: 1, a: 2, l: 3, c: 4, t: 3, b: 1.4, x: 2, out: 2 };
const HELD = { octave: 'a second voice an octave above the tune', answer: 'the voice that answers the tune', climb: 'the highest notes of the tune', counter: 'a slow second melody', key: 'a change of key', perc: 'most of the percussion', low: 'the low notes', second: 'a second line that answers the acid' };
const say2 = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'][n] ?? n;
const STEP = ['stays', 'a half step', 'a step', 'a minor third', 'a third', 'a fourth', 'a tritone', 'a fifth', 'a minor sixth', 'a sixth', 'a seventh', 'a seventh', 'an octave'];

/** Every instrument is set to the level it needs in the part where it plays most; where it plays another part too, the difference goes into those notes. */
function balance(notes, table) {
  const count = {}, mix = {}, main = {}; for (const n of notes) { const c = count[n.ch] ??= {}; c[n.p] = (c[n.p] || 0) + 1; } for (const [ch, c] of Object.entries(count)) { main[ch] = Object.entries(c).sort((a, b) => b[1] - a[1])[0][0]; mix[ch] = table[`${main[ch]}/${ch}`] ?? 0; }
  for (const n of notes) { const by = (table[`${n.p}/${n.ch}`] ?? 0) - mix[n.ch]; if (Math.abs(by) > .2) n.swell = (n.swell ?? [0, 0]).map(x => +(x + by).toFixed(1)); } return mix;
}
export function compose({ seed = 'a', genre = 'synthpop', tempo, energy, key, mode, rich, density, swing, length = 'normal', lead, chords: box, bass, voice: singer, mute = [], raw, feel } = {}) {
  const g = GENRES[genre]; if (!g) throw Error('no genre ' + genre); seed = String(seed); const calm = g.calm ?? ['easy', 'lofi'].includes(genre), R = name => dice(`${seed}|${name}`), G = name => dice(`${seed}|${genre}|${name}`), near = (list, x) => list.includes(x) ? x : null;
  // ---- the frame
  const some = g.feels && G('feel').weigh(Object.entries(g.feels).map(([k, f]) => [k, f.w])); feel = g.feels?.[feel] ? feel : some; const F = { ...g, ...(feel && g.feels[feel]) }, bar = F.bar || 4, grid = F.grid ?? .5, T = G('tempo');
  const bpm = tempo ? clamp(Math.round(tempo), 50, 200) : Math.round(T.range(...F.tempo)), own = G('mode').weigh(g.modes); mode = MODES[mode] ? mode : own; const root = R('key').int(0, 11), tonic = key ?? root; energy ??= +G('energy').range(.35, .75).toFixed(2); rich ??= +G('rich').range(...g.rich).toFixed(2); density ??= +G('density').range(.42, .7).toFixed(2);
  const swung = swing === undefined ? G('swing').range(...F.swing) : swing * 1.3; swing ??= +(swung / 1.3).toFixed(2);
  const I = G('band'), favourite = list => I.weigh(list.map((x, i) => [x, 1 / (1 + i * .45)])), i1 = favourite(g.lead), i2 = favourite(g.verse), i3 = favourite(g.other), i4 = favourite(g.chords), i5 = favourite(g.bass), other = (list, ...not) => list.find(x => !not.includes(x)) ?? list[0];
  const inst = { lead: near([...g.lead, ...g.verse, ...g.other], lead) ?? i1 }; inst.verse = i2 === inst.lead && genre !== 'arcade' ? other(g.verse, inst.lead) : i2; inst.other = i3 === inst.lead ? other(g.other, inst.lead, inst.verse) : i3; inst.chords = near(g.chords, box) ?? (i4 === inst.lead || (['easy', 'lofi'].includes(genre) && i4 === inst.other) ? other(g.chords, inst.lead, inst.other) : i4); inst.bass = near(g.bass, bass) ?? i5;
  const keys = G('held'), held = keys.pick(g.held);

  // ---- the idea
  const r = G('motif'), style = bar === 3 && genre === 'easy' ? 'waltz' : g.style, M = motif(r, R('contour'), style, bar), V2 = motif(G('verse'), R('contour'), style, bar), P = G('plans'), bold = ['sentence', 'arch', 'insist', 'question', 'falling', ...(calm ? ['calling'] : [])], planC = P.pick(bold), planA = P.pick(['calling', 'question', 'sentence', 'insist'].filter(x => x !== planC)), planB = P.pick(['mirror', 'wide']);
  const H = harmony(G('harmony'), g.harmony, mode), kind = calm ? 'a' : 'c';

  // ---- the form
  const L = clamp(LENGTHS.indexOf(length), 0, 2), sets = feel === 'ballad' ? g.slowForms : F.forms, form = G('form').pick(sets)[L].split(' ').map(w => /^([a-z]+?)(\d+)$/.exec(w)).map(([, role, n]) => ({ role, bars: +n })), final = form.findLastIndex(s => s.role === 'c'), count = {}, up2 = held === 'key' ? G('up').pick([1, 2, 2, 3]) : 0; let at = 0;
  const words = (text, n, from = 0) => { const w = text.split(' '); return Array.from({ length: n }, (_, i) => w[(i + from) % w.length]).join(' '); }, HO = G('home');
  const secs = form.map((s, i) => {
    const n = count[s.role] = (count[s.role] || 0) + 1, last = i === final, { role, bars } = s, len = bars * bar, up = up2 && i >= final ? up2 : 0, closed = last || (genre === 'easy' && (role === 'c' || (role === 'a' && n % 2 === 0)));
    let text = role === 'l' ? words(H.lift, bars, H.lift.split(' ').length - bars % 8 || 0) : role === 'b' ? words(H.bridge, bars, bars === 4 ? 4 : 0) : role === 'a' ? words(H.a, bars) : words(genre === 'lofi' && (last || role !== 'c') ? H.a : role === 'out' && kind === 'c' ? H.a : H[kind === 'c' || role === 'c' ? 'c' : 'a'], bars);
    if (closed || role === 'out') text = home(bars > 2 ? text : '1 1', HO, mode, rich, g.home);
    const o = { ...s, i, n, last, closed, at, len, up, text, e: LEVEL[role] + (energy - .5) * 2.4 + Math.min(1, (n - 1) * .3) + (last ? .8 : 0) }; at += len; return o;
  });
  secs.forEach((s, i) => { s.next = secs[i + 1]; }); const beats = at;
  for (const s of secs) { s.list = chords(s.text, { tonic, mode, bar, rich, at: s.at, up: s.up }); if (s.next && s.next.up !== s.up) { const l = s.list.at(-1), d = l.d / 2; l.d = d; s.list.push(...chords('5sus+5', { tonic, mode, bar: d, rich: Math.min(rich, .6), at: l.t + d, up: s.next.up })); } }
  const all = voice(secs.flatMap(s => s.list), { n: 4, mid: genre === 'lofi' || genre === 'easy' ? 60 : 61 }); for (const s of secs) s.V = all.filter(c => c.t >= s.at - 1e-6 && c.t < s.at + s.len - 1e-6);

  // ---- the players
  const B = band({ bpm, bar, seed: G('hands').int(1, 1e6), r: G('slips'), swing: swung, grid, steps: bar * 4 }), marks = [], said = new Map(); B.near = (p, k) => nearest(p, k); B.at = t => during(all, t - 1e-3);
  const verses = [], lex = SINGERS[singer] && lexicon(G('words'), M.notes); let lines = 0;
  const write = (s, what, V, { bars = s.bars, shift = 0, closed = s.closed, climb, vary } = {}) => {
    const out = [], mid = V.solo && isMinor(mode) ? V.mid - 1 : V.mid, base = nearest(tonic + s.up, mid + .5, V.lo, V.hi), chunk = 8 * bar;
    for (let from = 0; from < bars * bar; from += chunk) {
      const len = Math.min(chunk, bars * bar - from), ends = from + chunk >= s.len, half = len < chunk; let X, down = shift; const D = G('say ' + what);
      if (what === 'theme') X = tune(M, from ? AGAIN : planC, D); else if (what === 'verse') { X = tune(V2, planA, D); down -= 3; } else if (what === 'bridge') { X = tune(M, planB, D); down += from ? 1 : -1; } else if (what === 'lift') { const p = lift(M, 0), a = p.notes.filter(n => n.t < bar).map(n => ({ ...n, d: Math.min(n.d, bar - n.t) })), k = len / bar, N = []; for (let i = 0; i < k - 1; i++) N.push(...a.filter(n => i < k - 2 || n.t < bar / 2).map(n => ({ ...n, t: n.t + i * bar, s: n.s - 2 + Math.floor(i * 4 / k) }))); X = { notes: [...N, { t: (k - 1) * bar, d: bar * .7, s: 3, last: true }], marks: [{ t: 0, d: len, how: 'only its beginning, climbing' }], len }; }
      else X = { notes: [...M.notes, ...(len > 4 * bar ? M.notes.filter(n => n.t < bar).map(n => ({ ...n, t: n.t + 4 * bar })) : [])].filter(n => n.t < len - bar), marks: [{ t: 0, d: M.len, how: 'one last time' }], len };
      if (half && what !== 'echo' && what !== 'lift') { const cut = tune(M, 'sentence', D); if (what === 'theme') X = { notes: [...X.notes.filter(n => n.t < M.len), ...cut.notes.filter(n => n.t >= 3 * M.len).map(n => ({ ...n, t: n.t - 2 * M.len }))].filter(n => n.t < len), marks: X.marks.slice(0, 1), len }; else X = { notes: X.notes.filter(n => n.t < len), marks: X.marks.filter(m => m.t < len), len }; }
      X = crowd(X, clamp(density + (vary ? .22 : 0) + (what === 'verse' ? -.04 : 0), 0, 1), G('crowd ' + what)); if (climb && from + chunk >= bars * bar) down += 2;
      const N = fit(X.notes.map(n => ({ ...n, t: n.t + s.at + from, s: n.s + down, d: Math.min(n.d, len - n.t) })), s.V, { base, lo: V.lo, hi: V.hi, tonic: tonic + s.up, mode, bar, end: s.closed && ends && closed ? 'home' : 'open' });
      out.push(...N.map(n => ({ ...n, t: n.t - s.at }))); marks.push(...X.marks.map(m => ({ t: s.at + from + m.t, d: m.d, how: climb && down > shift ? m.how + ', two steps higher than ever before' : m.how, what })));
    } return out;
  };
  const say = (s, what, { ch, bars, v = 1, octave, less, climb, close, vary, up = 0 }) => { const V = VOICES[ch], sung = lex && ['theme', 'verse'].includes(what) && ['a', 'c', 'x'].includes(s.role), was = marks.length, N = write(s, what, sung ? SINGER : V, { bars: bars ?? (what === 'lift' ? Math.min(8, s.bars) : undefined), climb, closed: close, vary }); if (sung) { verses.push(...sing(N.map(n => ({ ...n, t: n.t + s.at })), marks.slice(was), lex, { spb: 60 / bpm * (g.snap ?? 1), vel: s.role === 'a' && kind === 'c' ? .55 : s.last ? .72 : .66, line: lines })); lines += 20; said.set(s, { N, ch: 'voice' }); if (s.role === 'a' && kind === 'c') return N; for (const h of [0, 12, -12]) if (N.every(n => n.key + h >= V.lo && n.key + h <= V.hi)) { B.say('double', ch, s.at, N, v * .9, { up: h }); break; } return N; }
    B.say('tune', ch, s.at, N, v * (.94 + energy * .12), { octave, less, up, gate: { hyper: .88, brass: .7, pluck: .9 }[ch] ?? .92 }); said.set(s, { N, ch }); return N; };
  const answer = (s, { ch, v = .8 }) => { const S = said.get(s); if (!S || ch === S.ch && ch !== 'square') return; const V = VOICES[ch], A = G('answer ' + s.role), avoid = S.N.map(n => ({ ...n, t: n.t + s.at })), base = nearest(tonic + s.up, V.mid + (ch === 'square' ? -9 : 0), V.lo, V.hi), out = []; for (const q of gaps(S.N, s.len, 1.75)) { const room = q.d - .5; let a = M.notes.slice(0, 4), span = a.at(-1).t + Math.min(1, a.at(-1).d) - a[0].t, k = span > room ? .5 : 1; a = a.map(n => ({ t: (n.t - a[0].t) * k, d: Math.min(1, n.d * k), s: n.s + (A.chance(.5) ? 0 : 1) })).filter(n => n.t + .25 <= room && n.t % .25 === 0); if (a.length < 2) continue; const t0 = Math.ceil((q.t + (q.d > 3 ? 1 : .5)) * 2) / 2; out.push(...a.filter(n => t0 + n.t + n.d <= q.t + q.d + .25).map(n => ({ ...n, t: t0 + n.t + s.at }))); }
    if (out.length) B.say('answer', ch, 0, fit(out, s.V, { base, lo: V.lo, hi: V.hi, tonic: tonic + s.up, mode, bar, avoid }), v); };
  const counter = (s, ch, at0, vel) => { const S = said.get(s), avoid = S.N.map(n => ({ ...n, t: n.t + s.at })), V = VOICES[ch], N = thread(s.V, { lo: at0 - 9, hi: at0 + 10, near: at0, avoid }); if (V) B.say('answer', ch, 0, N, vel / V.vel); else N.forEach((n, i) => B.put('answer', ch, n.t, n.d, n.key, vel, { swell: i % 2 ? [0, -3] : [-4, 0] })); };
  /** A second voice below a tune, on notes of the chord. */
  B.under = (N, V) => N.map(n => { const c = during(V, n.t + V[0].t + Math.min(.5, n.d / 2)), e = during(V, n.t + V[0].t + Math.max(0, n.d - .3)); let k = n.key - 3; while ((!c.full.includes(pc(k)) || rubs(c, k) || rubs(e, k)) && k > n.key - 13) k--; return { ...n, key: k }; });
  /** The last chord. */
  B.end = ({ pads, keys: box2, bass: low, top, drum, long = .5, short }) => { const c = all.at(-1), t = c.t, d = bar * (short ? .5 : 1 + long), E = G('end'); if (pads) c.keys.forEach(k => B.put('pads', pads[0], t, d, k, pads[1], { swell: [0, -14] })); if (box2) { const up = ['piano', 'vibes'].includes(box2[0]) ? 12 : 0; c.keys.forEach((k, i) => up && c.keys.some(x => [1, 13].includes(Math.abs(x - k - up))) || B.put('chords', box2[0], t + i * .03, box2[2] ?? d, k + up, box2[1])); } if (low) B.put('bass', low[0], t, d * .8, nearest(c.root, 34, 28, 42), low[1]); if (drum) B.hit(drum[0], t, drum[1], .8);
    if (top) { const V = VOICES[top[0]], k0 = nearest(c.root, V.mid + 3, V.lo, V.hi), k = E.chance(.5) ? [[bar / 4, k0]] : [[bar / 4, nearest(c.full[2] ?? c.root, k0 - 4, V.lo, V.hi)], [bar / 2, k0]]; if (!V.solo && !V.mono) k.forEach(([q, x], i) => B.put('tune', top[0], t + q, d - q, x, V.vel * top[1] * (i ? .94 : 1))); } };
  const gap = G('hole'); if (!(g.steady ?? calm) && gap.chance(.45)) B.stop(secs[final].at, gap.pick([1, 1, 2, .5]));
  const told = g.play({ B, secs, G, held, say, answer, counter, inst, feel, bar, density, energy, bpm, motif: M, seed });

  // ---- time, and what the page wants to know
  const list = all.map(c => ({ t: c.t, d: c.d, name: c.name, notes: c.full })), sections = secs.map(s => ({ t: s.at, d: s.len, role: s.role, name: OWN[genre]?.[s.role] ?? NAME[s.role], n: s.n, bars: s.bars, last: s.last, e: s.e })), ring = g.ring ?? { arcade: 1.3, easy: 2.6, lofi: 3 }[genre] ?? 3.4, tail = genre === 'arcade' ? all.at(-1).t + ring * bpm / 60 : Math.max(beats, all.at(-1).t + ring * bpm / 60), slow = genre === 'easy' ? [[0, 1], [beats - 2.2 * bar, 1], [beats - bar, .8], [tail, .72]] : null;
  const { notes, beats: length2 } = B.finish(tail, { slow, words: verses, objects: [...list, ...sections, ...marks] });
  const fx = g.fx ? g.fx(secs, inst, G) : { glue: { above: -14, ratio: 1.6 } }, duck = new Set(fx.duck?.by), off = new Set(mute), kept = off.size ? notes.flatMap(n => !off.has(n.p === 'double' ? 'tune' : n.p) ? [n] : duck.has(`${n.ch}.${n.key}`) ? [{ ...n, vel: 1 }] : []) : notes;
  const mix = balance(kept, raw ? {} : { ...BALANCE.any, ...BALANCE[genre], ...BALANCE[genre + ' ' + feel] });
  const first = said.get(secs.find(s => s.role === (kind === 'c' ? 'c' : 'a'))).N.slice(0, M.notes.length), jumps = first.slice(1).map((n, i) => n.key - first[i].key), when = t => { const s = Math.round(t * 60 / bpm); return `${s / 60 | 0}:${String(s % 60).padStart(2, 0)}`; }, peak = sections.find(s => s.last), stated = marks.filter(m => m.what === 'theme').length;
  const story = [`The motif has ${say2(first.length)} notes: ${jumps.map(j => j === 0 ? 'again' : (j > 0 ? 'up ' : 'down ') + (STEP[Math.abs(j)] ?? 'a wide leap')).join(', ')}.`, `${sections.find(s => s.role === (kind === 'c' ? 'c' : 'a')).name}: ${PLANS[planC].map(x => x[2]).filter((x, i, a) => a.indexOf(x) === i).join(', ')}.`, ...(told ?? [`The ${kind === 'c' ? 'verse has the same contour in another rhythm' : 'middle part takes the motif apart'}: ${PLANS[kind === 'c' ? planA : planB].map(x => x[2]).slice(0, 2).join(', then ')}.`]), `Kept back until ${when(peak.t)}: ${HELD[held]}.`, ...(lex ? [`The singer has two words that mean nothing: ${lex[0].slice(0, M.notes.length).map(x => x.text).join('')} and ${lex[1].slice(0, 5).map(x => x.text).join('')}.`] : []), `The tune ends on its keynote ${genre === 'easy' ? 'only when a verse closes' : 'once, at the very end'}.`];
  return { bpm, beats: Math.ceil(length2 * 4) / 4, notes: kept, trim: TRIM[feel ? genre + ' ' + feel : genre] ?? .5, wet: g.wet, mix, fx: { ...fx, ...(fx.echo && { echo: { ...fx.echo, send: { ...fx.echo.send, voice: -19 } } }) }, ...(verses.length && !off.has('voice') && { words: verses, voice: singer, vox: VOX[genre] ?? 1, band: 1 }),
    info: { seed, genre, genreName: g.name, feel, title: title(R('title')), key: keyName(tonic, mode), names: Array.from({ length: 12 }, (_, k) => speller(tonic, mode)(k)), bar, held, sections, chords: list, marks: marks.filter(m => m.d > 0).sort((a, b) => a.t - b.t).map(({ t, d, how, what }) => ({ t, d, how, what })), motif: { notes: M.notes.map((n, i) => ({ t: n.t, d: n.d, key: first[i]?.key ?? 60 })), len: M.len }, parts: Object.keys(PARTS).filter(p => notes.some(n => n.p === p) || (p === 'voice' && verses.length)), sung: verses.map(w => ({ t: w.t, d: w.d, key: w.key + 12 })), story, inst, stated,
      set: { tempo: bpm, energy, key: pc(tonic), mode, rich, density, swing: +swing.toFixed(2), length: LENGTHS[L], lead: inst.lead, chords: inst.chords, bass: inst.bass, voice: lex ? singer : 'none' } } };
}
