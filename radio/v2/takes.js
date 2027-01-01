// What a studio does with the takes of a singer once she has gone home: a second voice under her, the ends of lines thrown into the echo, and songs where the singer herself is missing and only an echo of the singing is left.
// The last thing that happens to a sung song, after styles.js, so that every take is sung as she sings. Nothing here touches the band. Only genres that ask for it: takes: { under: [[where, how likely], ...], throws: [shares], echoes: [[way, how likely], ...] }. Why: docs/research/v2-jtrance.md
//   where   'none', 'last' (the last chorus), 'ends' (the second half of every chorus), 'after' (every chorus but the first), 'all'
//   way     'quiet'    she sings every word, 7 to 9 dB under the band, never in the middle: at one side, or slowly from one to the other. "a better way of describing the echo is the singer is just singing much more quietly and not center panned"; then "needs to be about 2 dB louder or so", and it is
//           'cut'      held vowels that a gate cuts into the rhythm
// Four other ways were dropped: her second voice alone was "not a good fit for this genre", and the last words of lines, a far hall and long vowels are less of what was asked for.
// The desk has to know the names thrown, aside and cut: desks() gives them.
import { pc } from './theory.js';
const OPEN = { a: 'a', o: 'o', e: 'e' }, round = (x, n = 4) => +x.toFixed(n);
/** Effects for those takes, to be spread into those of a genre. The names say where a take goes: into the echo alone, to the side with more room and echo, through the gate. steps: the rhythm of the gate. */
export const desks = (fx, { steps = 'x.xx.xx.x.xx.xx.' } = {}) => ({ ...fx, echo: { ...fx.echo, send: { ...fx.echo?.send, thrown: 0, aside: -7, cut: -9 } }, dry: { ...fx.dry, thrown: -99 }, send: { ...fx.send, thrown: -3, aside: 3, cut: 1 }, gate: { ...fx.gate, cut: { steps } }, duck: { ...fx.duck, on: [...fx.duck?.on ?? [], 'cut'] } });

/** One line for every breath: [[word, word], ...]. */
const lined = (words, spb) => { const L = []; for (const w of words) { const l = L.at(-1), z = l?.at(-1); if (z && w.t - z.t - z.d < .3 / spb && (w.line === undefined || w.line === z.line)) l.push(w); else L.push([w]); } return L; };
/** The last word of a line, all its syllables. */
const lastWord = L => { let i = L.length - 1; while (i > 0 && !L[i - 1].text.endsWith(' ')) i--; return L.slice(i); };
/** The second voice: a third below in the scale, or the nearest note of the chord below that where a note is long enough to be noticed. */
export function under(words, at, spb) {
  let was = 0; return words.map(w => { const k = w.key + 12, c = at(w.t + .05), heavy = w.d * spb > .33 || w.t % 1 < .05, fits = [3, 4, 5, 7, 8, 9].filter(d => c.full.includes(pc(k - d)) && !(d === 5 && k - d === was + 2)), d = heavy && fits.length ? fits[0] : [3, 4].find(d => c.scale.includes(pc(k - d))) ?? fits[0] ?? 5; was = k - d; return { ...w, key: w.key - d, vel: round(w.vel * .93) }; });
}

/** What sounds at a beat of the finished song, whose bars may have moved since it was written: { full, scale }. */
const sounding = (song, written) => { const seen = new Map(); return t => { const c = song.info.chords.findLast(c => c.t <= t + .03) ?? song.info.chords[0]; if (!seen.has(c)) { const same = written.filter(w => w.name === c.name); seen.set(c, { full: c.notes, scale: (same.length ? same : written).reduce((a, b) => Math.abs(b.t - c.t) < Math.abs(a.t - c.t) ? b : a).scale }); } return seen.get(c); }; };
/** song: finished, with its words. chords: as they were written. ghost: the singer is not there. */
export function takes(song, { D, chords, ghost, how }) {
  if (!song.words?.length) return song; const spb = 60 / song.bpm, at = sounding(song, chords), W = song.words, S = song.info.sections, inside = (w, s) => w.t >= s.t - .75 && w.t < s.t + s.d - .75, of = f => W.filter(w => S.some(s => f(s) && inside(w, s))), chorus = S.filter(s => s.role === 'c'), story = [], double = [...song.double ?? []], seed = song.singer?.seed ?? 3, all = { from: -9, to: 1e9 };
  const lines = lined(W, spb), gap = L => { const z = L.at(-1), next = W.find(w => w.t > z.t + .01); return (next?.t ?? 1e9) - z.t - z.d; }, before = z => S.some(s => s.role === 'c' && s.t > z.t && s.t - z.t < 8);
  /** The ends of some lines, where nobody sings for a moment, and always the one that a chorus follows. */
  const thrown = (share, least = 1.2) => { const r = D('throws'), T = lines.filter(L => gap(L) >= least && (before(L.at(-1)) || r.chance(share))).map(lastWord); if (T.length) double.push({ ...all, words: T.flat(), gain: 0, seat: 0, seed, desk: 'thrown' }); return T.length; };
  const done = (more, says) => ({ ...song, ...more, double, info: { ...song.info, takes: more.takes, story: [...song.info.story, ...(says ? [says] : [])], ...(ghost && { lines: undefined, sung: [] }) } });
  if (!ghost) {
    const where = D('second voice').weigh(how.under), n = thrown(D('how many throws').pick(how.throws)), own = s => where === 'all' || where === 'last' && s.last || where === 'after' && (s.n > 1 || s.last) || where === 'ends', H = where === 'none' ? [] : under(of(s => s.role === 'c' && own(s)).filter(w => where !== 'ends' || chorus.some(s => inside(w, s) && w.t >= s.t + s.d / 2 - .75)), at, spb);
    if (H.length) double.push(...[-1, 1].map((side, i) => ({ ...all, words: H, second: true, gain: -8, seat: .6 * side, seed: seed + 71 + 12 * i })));
    if (H.length) story.push(`A second voice sings under her ${{ last: 'in the last chorus', after: 'in every chorus but the first', ends: 'in the second half of every chorus', all: 'in every chorus' }[where]}.`); if (n) story.push(`The echo has the last word of ${n === 1 ? 'one line' : n + ' lines'}.`);
    return { ...done({}), info: { ...song.info, takes: { under: where, thrown: n }, story: [...song.info.story, ...story] } };
  }
  const way = D('echo of singing').weigh(how.echoes); double.length = 0; let says;
  if (way === 'quiet') { const r = D('where she stands'), side = r.pick([-1, 1]), still = r.chance(.4), wide = r.range(.5, .8), turn = r.range(40, 72), at0 = r(), gain = -r.range(9, 13), S = lined(W, spb), away = x => +(Math.sign(x || side) * Math.max(.2, Math.abs(x))).toFixed(2); S.forEach((words, i) => double.push({ ...all, words, gain: +gain.toFixed(1), seat: away(still ? side * wide : wide * Math.sin(2 * Math.PI * (words[0].t / turn + at0))), seed, desk: 'aside' })); thrown(.3); says = `The singer is not in front. She sings all of it much more quietly, ${still ? `on the ${side < 0 ? 'left' : 'right'}` : 'and wanders slowly from side to side'}.`; }
  if (way === 'cut') { const C = lined(of(s => 'cx'.includes(s.role)), spb).map(L => held(L, D)).flat(); double.push(...[-1, 1].map((side, i) => ({ ...all, words: C, gain: -7, seat: .45 * side, seed: seed + 41 + i, desk: 'cut' }))); thrown(.2); says = 'What is left of the singer are vowels, and a gate cuts them into the rhythm.'; }
  return done({ lead: false, trim: +(song.trim * 1.15).toFixed(3), takes: { echo: way } }, says);   // without her the same band is 3 to 4 dB softer
}
/** A line without its words: the notes that last, on one vowel, without a consonant between them. */
function held(L, D) { const v = D('vowel of the gate').pick(Object.keys(OPEN)), out = []; for (const w of L) { const z = out.at(-1); if (z && (w.d < .7 || w.key === z.key)) z.d = round(w.t + w.d - z.t); else out.push({ ...w, text: out.length ? '- ' : v + ' ', ph: OPEN[v], ...(out.length && { held: true }) }); } return out.map((w, i) => ({ ...w, d: round(out[i + 1] ? out[i + 1].t - w.t : w.d), vel: .62 })); }
