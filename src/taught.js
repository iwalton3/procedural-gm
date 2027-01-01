// What singing teachers tell people to do, as far as a computed singer can do it: phrases that begin and end in different ways, vowels that change with height and weight, long notes that go somewhere,
// a light register, and how big all of that is in a verse, in the last chorus and in a mood. Who says so, what is measured and what is a guess: docs/research/how-to-sing.md. A voice does nothing of this unless habits.taught asks for it.
import { clamp, hz, lerp, rng } from './dsp.js';
import { ceiling, phrases } from './inflect.js';
/** The settings of `singer` in stream.js that end up here. */
export const TAUGHT = ['edges', 'shape', 'swell', 'flip', 'feel'];
/** What somebody likes to do, 1 = as much as others, 0 = never. Singers differ in which of these things they do, more than in how much. */
export function leanings(who) { const r = rng(who * 211 + 29), one = never => { const a = r(), b = r(); return a < never ? 0 : 2 ** (2 * b - 1); }; return { strong: one(0), airy: one(.15), breath: one(.2), stop: one(0), fade: one(0), fall: one(.25), swell: one(.2), grow: one(.1), away: one(0), flip: one(.35) }; }
/** Dice that belong to the words and to who sings them: a line that comes back, or is sung twice at once, is sung the same way. */
const diceOf = (P, L, who) => { let h = who + 7; for (const s of L) for (const c of P[s.i].ph + P[s.i].key) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return rng(h); };
const weigh = (r, table) => { const E = Object.entries(table), sum = E.reduce((s, [, w]) => s + Math.max(0, w), 0); let x = r() * sum; for (const [k, w] of E) if ((x -= Math.max(0, w)) < 0) return k; return E.at(-1)[0]; };
const middle = a => a.toSorted((x, y) => x - y)[a.length >> 1];

/** A voice from ofSinger() in stream.js that knows how high this song lies for it: a stretch of three seconds does not. */
export const forSong = (v, words) => (v?.habits?.taught && words?.length ? { ...v, habits: { ...v.habits, taught: { ...v.habits.taught, mid: middle(words.map(w => w.key)) + v.up + (v.shift ?? 0) } } } : v);

/** How big the small movements are here (n.big, inflect.js asks for it too) and how much more effort there is, in dB (n.more). arc, on a note: how far the song has got, 0 = first verse, 1 = last chorus.
 *  feel: { build: how much verses and choruses differ, 1 = as designed, and the mood of the song on the axes of radio/v2/temper.js, each -1 to 1: light, drive, near, unease (0 to 1) }. */
export function feeling(P, { build = 0, drive = 0, near = 0 }) { for (const n of P) { const a = n.arc ?? .5; n.big = clamp(1.4 ** drive * .85 ** near * lerp(1, lerp(.6, 1.35, a), build), .25, 2); n.more = 4 * build * (a - .5) + 1.2 * drive - near; } }

/** The vowel next to it with a more open mouth. Above the lowest resonance of the mouth a note has to be sung on that one, or it is a flute. Open vowels need no help. */
const OPENER = { IY: 'IH', i: 'IH', IH: 'EH', EY: 'EH', e: 'EH', EH: 'AE', UW: 'UH', u: 'UH', UH: 'AH', OW: 'AO', o: 'AO', AO: 'AA', ER: 'AH', AH: 'AA' };
/** dB of a long note against itself, at u from its beginning (0) to its end (1). swell: grows and gives way. grow: leads to the next one. away: is let go. */
export const course = (kind, u) => kind === 'swell' ? (u < .65 ? lerp(-2, 2, .5 - .5 * Math.cos(Math.PI * u / .65)) : lerp(2, -1.5, .5 - .5 * Math.cos(Math.PI * (u - .65) / .35))) : kind === 'grow' ? lerp(-1.5, 2, u) : lerp(1.5, -2.5, u);

/**
 * P: the notes of plan.js after inflect.js, changed in place. V: the vowels of this mouth, size: of the throat, push: how much brighter the voice gets with effort. 1 = as designed, 0 = nothing, for each of
 * edges: beginnings (strong: sudden, with a longer consonant; airy: breath before the voice) and ends of phrases (breath, stop, fade, fall, or level as the style has it), chosen by the word, the time until the next line, style, mood and singer. Out-breath and in-breath need .8 s between two notes, or they are one long wheeze.
 * shape: vowels open where the note is higher than their lowest resonance, light short syllables have small ones, and a bright mood smiles.
 * swell: the mouth opens and the trembling grows with effort, and long notes go somewhere.
 * flip: some high notes, once in a while, in a light register (n.thin), and back.
 */
export function taught(P, { edges = 0, shape = 0, swell = 0, flip = 0, feel, who = 3, mid: usual }, hb, V, size, push) {
  const { light = 0, drive = 0, near = 0, unease = 0, build = 0 } = feel ?? {}, dark = Math.max(0, -light), me = leanings(who), sure = clamp(Math.log2((hb.firm ?? 1) / 1.3) / 3, -.35, .35) + .7 * drive - .3 * near, { list, gap } = phrases(P), all = list.flat(), mid = usual ?? middle(all.map(s => s.top));
  if (feel) for (const n of P) { n.lift = (n.lift ?? 0) + n.more; n.shake = (n.shake ?? 1) * clamp(n.big, .4, 1.25) * (1 - .8 * clamp(unease, 0, 1)); if (dark) n.w = (n.w ?? hb.w) * (1 - .2 * dark); }
  const even = middle(all.map(s => P[s.i].lift ?? 0)); const was = {}, fresh = (kind, table) => { for (const k in table) if (k === was[kind]) table[k] *= .35; return table; };   // the same trick on every line is a tic
  list.forEach((L, at) => {
    const r = diceOf(P, L, who), first = P[L[0].i], bold = sure + .5 * build * ((first.arc ?? .5) - .5), soft = -bold + .5 * Math.max(0, near), s = L.at(-1), e = P[s.last], next = list[at + 1], on = next && P[next[0].i].quiet, rest = next ? next[0].t - P[next[0].i].onD - s.t - s.d : 1.5, top = Math.max(...L.map(s => s.top)), goal = L.reduce((a, x) => x.heavy !== 0 && x.d >= .3 && (x.top >= a.top || a.d < .3) ? x : a, L[0]);
    if (flip) { const throws = [r(), r()], can = L.map((x, k) => [x, k]).filter(([x, k]) => x.top >= mid + 3 && x.top >= top - 1 && x.d > .16 && x.d < 1.4 && (!k || x.key - P[L[k - 1].last].key >= 3)), odds = .45 * flip * me.flip * (1 + .7 * near + .5 * dark - .5 * drive) * (first.arc > .9 ? .7 : 1);   // nothing but the words decides, or two takes of a line would change register in different places
     
      if (can.length && throws[0] < odds) { const [x, k] = can[Math.floor(throws[1] * can.length)]; let long = 0; for (let j = k; j < L.length && L[j].top >= x.top - 2 && j < k + 3 && long + L[j].d < 1.6; j++) { long += L[j].d; for (let i = L[j].i; i <= L[j].last; i++) { const n = P[i]; n.thin = 1; n.lift = Math.min(n.lift ?? 0, even + 1) - 1; n.shake = (n.shake ?? 1) * .4; n.bend = n.drop = undefined; } } P[x.i].w = 85; P[x.i].z = .62; P[x.i].lead = .03; const back = P.findIndex((n, i) => i > x.i && !n.thin); if (back > 0 && gap(back) < .02) { P[back].w = 75; P[back].z = .65; P[back].lead = .03; } } }
    if (edges) {
      const open = !first.on.length, voiced = open || first.on.every(x => x.av > .3 && !x.f) || first.on[0].asp, how = weigh(r, fresh('begins', { strong: (first.quiet ? .4 : 1) * edges * me.strong * (.2 + .35 * (L[0].heavy ?? .5) + .9 * bold), airy: voiced && !first.quiet ? edges * me.airy * (.5 + 1.2 * soft - .2 * (L[0].heavy ?? .5)) : 0, plain: .6 })); was.begins = how === 'plain' ? null : how; first.begins = how;
      if (how === 'strong' && open) { first.firm = 4; first.scoop = 0; first.bend = undefined; } else if (how === 'strong') { const before = at ? L[0].t - list[at - 1].at(-1).t - list[at - 1].at(-1).d : 9; first.firm = 1.5 * (first.firm ?? hb.firm ?? 1); if (before > first.onD * 1.25 + .05) first.on = first.on.map(x => ({ ...x, d: x.d * 1.25 })), first.onD *= 1.25; } else if (how === 'airy') { first.firm = open ? 1 : .8; if (open) first.airy = .5 * Math.min(1.6, edges) * Math.sqrt(hb.sighing ?? 1); }
      const long = clamp((s.d - .4) / .8, 0, 1), shut = e.co.some(x => x.f || !x.av), end = weigh(r, fresh('ends', { breath: on || shut || rest < .8 || s.d < .3 ? 0 : edges * me.breath * (1.1 + 1.2 * soft - .2 * light), stop: edges * me.stop * (.3 + .8 * bold + (rest < .5 ? .6 : 0)) * (1 - .8 * long), fade: on ? 0 : edges * me.fade * long * (.8 - bold - .2 * light), fall: !on && s.d > .25 && !P[s.i].thin ? edges * me.fall * (s.heavy ?? .5) * (.14 + .3 * Math.max(0, bold)) : 0, level: on ? 1 : .45 })); was.ends = end === 'level' ? null : end; e.ends = end; e.drop = undefined;
      if (end === 'breath') { e.over = clamp((rest - .1) / 2.5, .04, .14); e.tail = [Math.min(.07, e.d * .25) + e.over, .7 * Math.min(1.6, edges) * (hb.sighing ?? 1)]; e.out = .05; }   // the voice lasts to the end of its note, then the breath: a fade before that was heard as premature
      else if (end === 'stop') e.out = .05; else if (end === 'fade') { e.over = e.coD ? 0 : clamp((rest - .1) / 2.5, 0, .16); e.out = Math.min(.3, .3 * e.d) + e.over; } else if (end === 'fall') { e.drop = [lerp(1.2, 2.2, r()), Math.min(.16, e.d * .4)]; e.out = Math.min(.1, e.d * .4); } if (e.coD) e.keep = .6;   // "finish the ends of your lines": a last consonant is not part of the fade
    }
    if (swell) for (const x of L) { const last = x === s, to = x.d < .85 ? 'still' : weigh(r, fresh('goes', { swell: me.swell * (x === goal ? 1.2 : .15) * clamp((x.d - .7) / .6, 0, 1), grow: last ? 0 : .7 * me.grow, away: last ? me.away * (1 + .4 * soft) : .1, still: .5 })); if (x.d >= .85) was.goes = to; if (to !== 'still') { P[x.i].goes = to; P[x.i].far = swell * clamp(P[x.i].big ?? 1, .5, 1.3); } }
  });
  for (const s of all) { const n = P[s.i], name = n.ph.split(' ').find(p => p in V), effort = clamp((n.lift ?? 0) - even, -4, 4), L = list.find(L => L.includes(s)); let F = n.vow;
    if (shape) { const over = 12 * Math.log2(hz(s.top) / (F[0][0] * size)), a = .9 * shape * clamp((over + 4) / 12, 0, 1), one = V[OPENER[name]]?.[0], two = V[OPENER[OPENER[name]]]?.[0] ?? one, to = one?.map((x, k) => lerp(x, two[k], clamp(1 - 1 / a, 0, 1))); if (a > 0) F = F.map((row, q) => { const aim = q ? V[row[1] > 1500 ? 'IH' : 'UH'][0] : to; return aim ? row.map((x, k) => lerp(x, aim[k], Math.min(1, q ? a * .7 : a))) : row; });
      const small = s.heavy === 0 && s !== L[0] && s !== L.at(-1) && s.top < Math.max(...L.map(x => x.top)) ? .35 * shape * clamp((.4 - s.d) / .2, 0, 1) : 0; if (small) { const rest = V.EH[0].map((x, k) => .9 * (x + V.UH[0][k]) / 2); F = F.map(row => row.map((x, k) => lerp(x, rest[k], small))); }
      if (light) F = F.map(row => row.map((x, k) => x * (1 + shape * light * [.02, .03, .03][k]))); n.shaped = a > .05 ? 'open' : small > .05 ? 'small' : undefined; }
    if (swell) { F = F.map(([x, ...more]) => [x * (1 + .01 * swell * effort), ...more]); for (let i = s.i; i <= s.last; i++) P[i].shake = (P[i].shake ?? 1) * clamp(1 + .11 * swell * effort, .5, 1.45); }
    n.vow = F; }
  if (swell || feel || hb.inflect) ceiling(P, push);
}
