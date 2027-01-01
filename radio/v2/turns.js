// What keeps a song from repeating itself: something happens in the last chorus, and the second verse is not the first one again. Four readers of scores missed both (docs/research/reviews/songs), experiments/events.mjs counts them.
// Rules and dice: not every song, not the same thing each time, and hardly ever in music that is made of loops. Only for artists who are found by name, the others stay as they were met. A second verse can also be shorter: that is decided with the album (shorter() in record.js), because the length of a song is printed there.
import { hush, kitOf } from './artist.js';
import { motif, tune } from './melody.js';
import { isName } from './names.js';
/** globalThis.TURNS, for tests and to compare with: false turns all of it off, { last: 'stop', second: null } asks for something instead of the dice. */
const off = id => !isName(id) || globalThis.TURNS === false;
/** How often something happens in the last chorus, and in the second verse. */
const ODDS = { house: [.2, .2], acid: [.15, .15], pulse: [.1, .1], ambient: [.1, .1], postrock: [.3, .3], hard: [.35, .35], phonk: [.4, .45], lofi: [.35, .5], altrock: [.4, .6], breakcore: [.75, .6], shoegaze: [.75, .6], arcade: [.7, .65], liquid: [.75, .6], dancepop: [.75, .65] }, USUAL = [.65, .65];
export const odds = genre => ODDS[genre] ?? USUAL;
/** high: a note that no chorus before it reached. slow: its last line at half speed. stop: the band is silent for a bar under the tune, and then comes the slow line: a stop after which everything went on as before was heard as odd. bare: it begins with the tune and the chords alone. In blind listening bare, slow and this stop won, and high was hard to notice (TODO.md, "Second time around" and "Light and heavy"). stop is often refused, see band(). */
const LAST = { high: 1, slow: 2.6, stop: 3, bare: 3 }, OTHER = { easy: { stop: 1.5 }, postrock: { stop: 0, bare: 0 }, ambient: { stop: 0, bare: 0 }, pulse: { stop: 0 }, trance: { bare: .8 }, hard: { bare: .6 }, breakcore: { bare: .8 }, lofi: { slow: 1 } };
/** fresh: the second half of every eight bars is a new idea. answer: another player fills the empty bars. */
const SECOND = { fresh: 4, answer: 1.5 };
const SAYS = { shorter: 'The second verse is half as long as the first.', high: 'Just before its end the last chorus climbs to a note that none before it has reached.', slow: 'The last line of the last chorus comes at half speed.', stop: 'In the last chorus the band stops for a bar and leaves the tune alone, and then its last line comes at half speed.', bare: n => `The last chorus begins with only the tune and the chords, for ${n === 2 ? 'two' : 'four'} bars, and then everybody comes in.`, fresh: 'The second verse begins like the first one and goes on in another way.', answer: 'In the second verse another player answers wherever the tune leaves room.' };
const RHYTHM = ['drums', 'perc', 'bass', 'arp'], TUNE = ['tune', 'double', 'answer', 'air'], CRASH = 49, SNARE = [38, 40];
const top = N => Math.max(-1e9, ...N.map(n => n.key));

/** How often a second verse of sixteen bars is played as eight. Not where verses are the song. */
const SHORT = { house: 0, acid: 0, pulse: 0, ambient: 0, postrock: 0, lofi: .1, shoegaze: .15 };
/** A form with a second verse that is half as long as the first, or null if this song has none. D: dice of the album. */
export const shorter = (id, genre, form, D) => { if (off(id) || !D.chance(SHORT[genre] ?? .25)) return null; const S = form.split(' '), [i, k] = S.flatMap((x, i) => /^a\d+$/.test(x) ? [i] : []); if (k === undefined || S[i] !== S[k] || +S[k].slice(1) !== 16) return null; S[k] = 'a8'; return S.join(' '); };
/** Asked by compose.js. id: the artist's. G: the dice of the song. held: what the genre keeps for the last chorus. absent: the drums will be missing there anyway (uneasy.js). free: the song has a motif, a verse and a chorus of the usual kind, so its tune may be changed. leaves: the players leave one by one there (rise.js), and that is enough. */
export function turns({ id, genre, G, R, secs, held, style, bar, shorter, absent, free, artist, M, V2, kind, leaves }) {
  if (off(id)) return null; const [p, q] = odds(genre), end = secs.findLast(s => s.role === 'c' && s.last && s.n > 1), two = secs.find(s => s.role === 'a' && s.n === 2), L = G('last chorus'), W = G('second verse'), ask = globalThis.TURNS ?? {};
  const list = Object.entries({ ...LAST, ...OTHER[genre] }).filter(([k, w]) => w && !(absent && ['stop', 'bare'].includes(k)) && (free || !['high', 'slow', 'stop'].includes(k))), order = []; while (list.length) { const k = L.weigh(list); order.push(k); list.splice(list.findIndex(x => x[0] === k), 1); }
  let before = [], last = end && !['key', 'climb'].includes(held) && L.chance(p) ? order.shift() ?? null : null, second = two && free && W.chance(q) ? W.weigh(Object.entries(SECOND)) : null, bars = 4, raise = 3; if (leaves) last = null; if (ask.last !== undefined) last = end && ask.last; if (ask.second !== undefined) second = two && ask.second; const tops = [], did = shorter ? ['shorter'] : [];
  const idea = () => { const own = kind === 'a' ? M : V2, beat = m => m.notes.map(n => n.t).join(); let x; for (let i = 0; i < 6; i++) { x = motif(G(`second verse idea ${i}`), R(`second verse contour ${i}`), style, bar, artist && { ...artist, finger: null }); if (beat(x) !== beat(own)) break; } return x; }, V3 = second === 'fresh' ? idea() : null;
  /** Other notes from beat a to b of these bars. Whatever rang into them ends there. */
  const put = (X, a, b, N, how) => ({ ...X, notes: [...X.notes.filter(n => n.t < a - .01 || n.t >= b - .01).map(n => n.t < a && n.t + n.d > a ? { ...n, d: a - n.t } : n), ...N.filter(n => n.t < b - .01).map(n => ({ ...n, d: Math.min(n.d, b - n.t) }))].sort((x, y) => x.t - y.t), marks: [...X.marks.filter(m => m.t < a - .01 || m.t >= b - .01), { t: a, d: b - a, how }].sort((x, y) => x.t - y.t) });
  const WAYS = {
    high: (X, len) => { const a = len / 2, b = len * .75, here = n => n.t >= a - .01 && n.t < b - .01, W = X.notes.filter(here); if (!W.length) return X; const by = Math.max(2, Math.max(...X.notes.map(n => n.s)) + raise - Math.max(...W.map(n => n.s))); return put(X, a, b, W.map(n => ({ ...n, s: n.s + by })), 'higher than ever before'); },
    slow: (X, len) => { const a = len - 2 * M.len; if (a < 0) return X; const N = M.notes.map(n => ({ t: a + 2 * n.t, d: 2 * n.d, s: n.s, own: true })); N.at(-1).last = true; N.at(-1).s = 0; return put(X, a, len, N, 'at half speed, for the last time'); },
    fresh: (X, len) => { const h = len / 2; if (h < V3.len) return X; const Y = tune(V3, h > V3.len * 1.5 ? [['same', 1], ['close', 0]] : [['close', 0]], G('second verse line')); return put(X, h, len, Y.notes.map(n => ({ ...n, t: n.t + h })), 'a new idea'); },
  };
  WAYS.stop = WAYS.slow;
  return {
    /** What to do with the notes of these bars, or nothing: (X, len, ends) => X. */
    tune: (s, what) => { if (s === end && what === 'theme' && WAYS[last]) return (X, len, ends) => ends ? WAYS[last](X, len) : X; if (s.role === 'a' && s.n === 2 && s.at + s.len <= two.at + two.len + .01 && ['theme', 'verse'].includes(what) && second === 'fresh') return (X, len) => WAYS.fresh(X, len); return null; },
    /** Did it work? If not, tune() may know something else. A chord can keep a tune from getting higher, then it reaches for more. was: the same bars without it. */
    kept: (s, N, was) => { const k = s === end ? last : second, ok = JSON.stringify(N) !== JSON.stringify(was) && (k !== 'high' || top(N) > Math.max(...tops)); if (!ok && s !== end) second = 'answer'; if (!ok && s === end && !(k === 'high' && ++raise < 6)) last = order.shift() ?? null; before = was; if (ok && !did.includes(k)) did.push(k); return ok; },
    /** The notes as they are in the end. plan: as they were meant here. craft.js may have put its own notes there since, then nothing is claimed. */
    said: (s, N, plan) => { if (plan) { const k = s === end ? last : second, at = L => new Set(L.map(n => `${n.t} ${n.key}`)), have = at(N), mine = [...at(plan)].filter(x => !at(before).has(x)); if (k === 'high' ? top(N) <= Math.max(...tops) : mine.filter(x => have.has(x)).length < mine.length * .7) { did.splice(did.indexOf(k), 1); if (s === end) last = order.find(k => !WAYS[k]) ?? null; } } if (s.role === 'c') tops.push(top(N)); },
    /** After everybody has played: what the band does. */
    band: ({ B, said, answer, inst }) => {
      const N = B.N, inside = (n, a, b) => n.t >= a - .01 && n.t < b - .01;
      if (second === 'answer' && said.get(two) && !N.some(n => n.p === 'answer' && inside(n, two.at, two.at + two.len))) { const n = N.length; answer(two, { ch: inst.other, v: .85 }); if (N.length > n + 2) did.push('answer'); else N.length = n; }
      if (last === 'stop' && did.includes('stop')) did[did.indexOf('stop')] = 'slow'; if (!['stop', 'bare'].includes(last)) return; const S = said.get(end), here = N.filter(n => inside(n, end.at, end.at + end.len)), kit = kitOf(N, end, SNARE), [ch, snare] = kit ? [kit[0], +kit[1]] : [], back = (t, soft) => { if (!kit) return; B.hit(ch, t, CRASH, .9); if (!N.some(n => n.p === 'drums' && inside(n, t - 1, t))) for (let i = 0; i < 4; i++) B.hit(ch, t - 1 + i / 4, snare, (soft ? .5 : .62) + .12 * i); };
      if (!S || !here.some(n => n.p === 'drums') || !here.some(n => n.p === 'bass') || here.some(n => ['thrown', 'record'].includes(n.desk))) return;   // a loop from a record does not stop
      if (last === 'stop') { // a bar in which the tune has something to say, otherwise it is only a hole
        const busy = b => { const a = b * bar, z = a + bar; return S.N.filter(n => n.t >= a - .01 && n.t < z - .6).length + (S.N.some(n => n.t < a && n.t + n.d > a + 1.5) ? .5 : 0); }, b = end.bars - 2 * M.len / bar - 1; if (b < 2 || busy(b) < 2 || !S.N.some(n => n.t < b * bar + bar - .5 && n.t + n.d > b * bar + 1.5) || !did.includes('slow')) return; const t0 = end.at + b * bar, t1 = t0 + bar;
        hush(N, t0 + .75, t1, n => TUNE.includes(n.p) || n.p === 'drums' || n.p === 'perc'); hush(N, t0 + .5, t1 - 1, n => n.p !== 'drums' && n.p !== 'perc'); if (kit) B.hit(ch, t0, CRASH, .8); back(t1); did[did.indexOf('slow')] = 'stop'; }
      else { bars = end.bars >= 12 ? 4 : 2; const t1 = end.at + bars * bar; const first = p => here.filter(n => p.includes(n.p) && n.t < t1 - .1).length; if (first(['chords', 'pads']) < 3 || !here.some(n => ['chords', 'pads'].includes(n.p) && n.t < end.at + bar - .1) || first(['drums']) < 4 * bars || first(['bass']) < 2 || S.N.filter(n => n.t < bars * bar).length < 3) return; hush(N, end.at, t1, n => !RHYTHM.includes(n.p)); back(t1, true); did.push('bare'); }
    },
    told: () => did.map(k => typeof SAYS[k] === 'function' ? SAYS[k](bars) : SAYS[k]), did,
  };
}
