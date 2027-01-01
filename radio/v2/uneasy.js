// What makes a song uneasy. Sadness is mode, chords and tempo; unease is that something is not as it should be: a chord from no key, a chorus that comes back with one chord changed, a bass that will not move, drums that do not come. Every way takes something
// away or changes one thing, so no rule of a song breaks. Which ones an artist has: temper.js. From the study in experiments/persona (docs/research/try-mood.md).
import { dice, isMinor } from './theory.js';
import { isName } from './names.js';
const round = (x, n = 2) => +x.toFixed(n);
/** Two chords that share almost no scale and still lie close to the hand: pole is what late romantic music plays for the uncanny (Cohn 2004), far is what films play for outer space (Murphy 2006), the other two are guesses. [bright modes, dark modes, what to say] */
const BESIDE = { pole: ['1 b6m', '1m 3', 'the chord that shares no note with home'], slide: ['1 b2m', '1m 7', 'a chord a half step away that keeps its middle note'], far: ['1 #4', '1m #4m', 'the chord that is as far from home as a chord can be'], under: ['1 b3m', '1m b6m', 'a minor chord from another key'] };
/** Chords that may change between major and minor, and how gladly. */
const TWIN = [[/^1$/, 5], [/^1m$/, 4], [/^5$/, 3], [/^4$/, 3], [/^b6$/, 3], [/^b7$/, 2], [/^b3$/, 2], [/^4m$/, 2], [/^5m$/, 1.5]];
/** can: where it is possible, asked by record() with { genre, F: the kind, start, seven: what the song begins with, themed, last, sung }. says: for "What it did". */
const plain = x => !x.F.own && !x.start && !x.seven;
export const UNEASY = {
  beside: { can: x => plain(x) && !x.themed, says: d => `Two bars belong to no key: ${d}.` }, twin: { can: plain, says: d => `When the chorus comes back one of its chords has changed sides: ${d}.` }, pedal: { can: plain, says: () => 'The bass stays on the keynote while the chords move away from it.' },
  open: { can: x => !x.F.own && !x.last && !x.themed && !x.start, says: () => null }, seven: { can: x => plain(x) && !x.themed && (x.F.bar || 4) === 4 && x.F.seven !== false, says: () => null }, tape: { can: x => x.genre !== 'arcade', says: () => 'The chords are on a tape that does not run straight.' },
  unsaid: { can: x => !x.sung, says: () => 'Some phrases stop one note before their end, and so does the song.' }, absent: { can: x => x.genre !== 'ambient', says: d => `When the chorus comes back ${d} are missing for a while.` } };
const HARMONIC = ['beside', 'twin', 'pedal'];
/** One to three ways for a song with so much unease, or none. One thing wrong with the chords is enough. */
export function troubles(u, ways, seed, x) { if (u < .12) return []; const r = dice(`${seed}|ways`), many = Math.min(3, Math.round(.4 + 2.3 * u + r.range(-.4, .4)) || 1), got = []; let can = Object.entries(ways).filter(([k]) => UNEASY[k].can(x)).map(([k, w]) => [k, k === 'tape' && isName(String(seed)) ? w * .3 : w]); if (can.length === 1 && can[0][0] === 'unsaid') return []; while (got.length < many && can.length) { const k = r.weigh(can); got.push(k); can = can.filter(([q]) => q !== k && !(HARMONIC.includes(k) && HARMONIC.includes(q)) && !(k === 'open' && q === 'seven') && !(k === 'seven' && q === 'open')); } return got; }
/** Chords that go a third of a half step away from the bass and the tune, for a whole song, are out of tune rather than old. */
const DEEPEST = 25;
/** What compose() asks: idea() for the chords, text() for those of one section, finish() when the song is written. u: how much, ways: from troubles(). */
export function uneasy({ u, ways }, { seed }) {
  const has = k => ways.includes(k), D = name => dice(`uneasy|${seed}|${name}`), did = {};
  const idea = ({ H, mode, plain }) => { if (!has('beside') || !plain) return H; const k = D('beside').pick(Object.keys(BESIDE)), two = BESIDE[k][isMinor(mode) ? 1 : 0].split(' '), at = D('at').pick([2, 6]), put = text => { const w = text.split(' '), n = w.length; if (n !== 8 && n !== 4 || /\+/.test(text)) return text; w.splice(n === 4 ? 2 : at, 2, ...two); return w.join(' '); }, c = put(H.c), a = D('verse too').chance(.5) ? put(H.a) : H.a; if (c === H.c && a === H.a) return H; did.beside = BESIDE[k][2]; return { ...H, c, a }; };
  const text = s => { const w = s.text.split(' '); if (has('pedal') && 'ac'.includes(s.role) && (s.role === 'a' || D('chorus too').chance(.4))) { const L = w.map(x => /^[b#]?\d[a-zA-Z0-9]*$/.test(x) && !/^(1|b2|7)/.test(x) ? x + '/1' : x); if (L.some((x, i) => x !== w[i])) did.pedal = true; return L.join(' '); }
    if (has('twin') && s.role === 'c' && s.n > 1) { const can = w.map((x, i) => [i, i && i < Math.min(8, w.length - 2) ? TWIN.find(([re]) => re.test(x))?.[1] ?? 0 : 0]).filter(([, p]) => p); if (can.length) { const i = D('twin').weigh(can), was = w[i], now = was.endsWith('m') ? was.slice(0, -1) : was + 'm'; for (let k = i; k < w.length - 2; k += 8) if (w[k] === was) w[k] = now; did.twin = was.endsWith('m') ? 'what was minor is major' : 'what was major is minor'; } return w.join(' '); } return s.text; };
  const finish = s => {
    const I = s.info, bar = I.bar, S = I.sections;
    if (has('unsaid') && !s.words) { const tune = n => n.p === 'tune' || n.p === 'double', cuts = [], T = s.notes.filter(tune).flatMap(n => n.line ? n.line.map(l => n.t + l[0]) : [n.t]).sort((a, b) => a - b); for (const x of S) if ('acx'.includes(x.role)) for (let e = 8 * bar; e <= x.d + .1; e += 8 * bar) { const end = x.t + e, L = T.filter(t => t > end - 2.2 * bar && t < end - .05), final = e + 8 * bar > x.d + .1 && x.last; if (L.length > 1 && (final || D('unsaid ' + Math.round(end)).chance(.5))) cuts.push(L.at(-1)); }
      const cut = t => cuts.some(c => Math.abs(c - t) < .12), N = s.notes.flatMap(n => { if (!tune(n)) return [n]; if (!n.line) return cut(n.t) ? [] : [n]; const line = n.line.filter(l => !cut(n.t + l[0])); return !line.length ? [] : line.length === n.line.length ? [n] : [{ ...n, line, d: +(line.at(-1)[0] + line.at(-1)[1]).toFixed(4) }]; }); if (N.length < s.notes.length || cuts.length) { s = { ...s, notes: N }; did.unsaid = cuts.length; } }
    if (has('absent')) { const c = S.filter(x => x.role === 'c'), x = c.length > 1 ? D('which').pick(c.slice(1)) : S.filter(x => x.role === 'a').at(-1), who = D('who').weigh([[['drums', 'perc'], 3], [['bass'], 2]]), end = x && x.t + (x.bars >= 8 ? 4 : 2) * bar, off = n => who.includes(n.p) && n.t > x.t - .1 && n.t < end - .1; if (x && s.notes.some(off)) { s = { ...s, notes: s.notes.filter(n => !off(n)) }; did.absent = who[0] === 'drums' ? 'the drums' : 'the low notes'; } }
    if (has('tape')) { const by = {}; for (const n of s.notes) (by[n.ch] ??= {})[n.p] = (by[n.ch][n.p] || 0) + 1; const L = Object.keys(by).filter(ch => ['chords', 'pads', 'arp'].includes(Object.entries(by[ch]).sort((a, b) => b[1] - a[1])[0][0])); if (L.length) { s = { ...s, fx: { ...s.fx, waver: { ...s.fx.waver, ...Object.fromEntries(L.map(ch => [ch, { hz: round(D('hz').range(.18, .42)), cents: Math.min(isName(seed) ? DEEPEST : 99, Math.round(16 + 16 * u)), flutter: 4 }])) } } }; did.tape = true; } }
    if (has('open') && I.way?.open) did.open = true; if (has('seven') && I.way?.seven) did.seven = true;
    return { ...s, info: { ...s.info, uneasy: did, story: [...I.story.filter(x => !(did.unsaid && /keynote/.test(x))), ...Object.entries(did).map(([k, d]) => UNEASY[k].says(d)).filter(Boolean)] } };
  };
  return { idea, text, finish };
}
