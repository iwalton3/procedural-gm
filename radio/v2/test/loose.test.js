import test from 'node:test'; import assert from 'node:assert/strict'; import { english, loose, looseness } from '../loose.js'; import { breaths } from '../../../src/stream.js'; import { peopled } from '../styles.js';
const line = (ph, heavy, t0 = 8) => ph.map((p, i) => ({ t: t0 + i * .5, d: .5, key: 60, ph: p, text: 'x ', heavy: heavy[i], vel: .8 }));
const WORDS = line(['AY', 'W AO SH T', 'DH AH', 'K AH P', 'AH N D', 'S AE T'], [0, 1, 0, 1, 0, 1]), LINES = [{ t: 8, d: 3, text: 'I washed the cup and sat' }, { t: 20, d: 1, text: 'and you' }, { t: 24, d: 1, text: 'the end' }];
test('small words come where talk has them, at most 80 ms from their note; heavy ones, the first and the last stay', () => {
  const out = loose(WORDS, LINES, .5, 3); assert.deepEqual(out.map(w => [w.t, w.d]), WORDS.map(w => [w.t, w.d])); assert.deepEqual(out.flatMap((w, i) => w.loose ? [i] : []), [2, 4]);
  for (let seed = 1; seed < 40; seed++) { const most = looseness(seed); assert.ok(most >= .04 && most <= .08); for (const w of loose(WORDS, LINES, .5, seed)) assert.ok(Math.abs(w.loose ?? 0) <= most + .001); } assert.ok(new Set(Array.from({ length: 20 }, (_, s) => looseness(s + 1).toFixed(3))).size > 12);
});
test('not in a language that only sounds like English', () => { const L = [{ t: 8, d: 3, text: 'Thu kran an it flay u dander' }, { t: 12, d: 3, text: 'Yoo sow in my wee bowl' }, { t: 16, d: 3, text: 'It pleeun nortu my uwayk' }]; assert.equal(english(L), false); assert.equal(loose(WORDS, L, .5, 3), WORDS); assert.equal(english(LINES), true); });
test('the singer moves, what is around it gives way, and nothing gets lost', () => {
  const w = loose(WORDS, LINES, .5, 3), [a] = breaths(WORDS, .5, 0), [b] = breaths(w, .5, 0); assert.equal(a.notes.length, b.notes.length);
  w.forEach((x, i) => { const by = x.loose ?? 0; assert.ok(Math.abs(b.notes[i].t - a.notes[i].t - by) < 1e-9); }); for (let i = 1; i < b.notes.length; i++) assert.ok(Math.abs(b.notes[i - 1].t + b.notes[i - 1].d - b.notes[i].t) < 1e-9); assert.equal(b.notes.at(-1).t + b.notes.at(-1).d, a.notes.at(-1).t + a.notes.at(-1).d);
});
test('on for everybody who sings English, with the second voice and the takes beside them; LOOSE = false: off', () => {
  const song = () => ({ vox: 1, bpm: 120, words: WORDS, harmony: WORDS.map(w => ({ ...w, key: w.key + 4 })), fx: {}, singer: { seed: 4, style: 'belt', says: true, as: {} }, info: { genre: 'synthpop', sections: [], lines: LINES } }), moved = L => L.flatMap((w, i) => w.loose ? [[i, w.loose]] : []);
  const s = peopled(song()); assert.ok(moved(s.words).length === 2); assert.deepEqual(moved(s.harmony), moved(s.words)); assert.deepEqual(s.words.map(w => [w.t, w.d]), WORDS.map(w => [w.t, w.d])); assert.equal(moved(peopled(song(), true).words).length, 0);
  try { globalThis.LOOSE = false; assert.equal(moved(peopled(song()).words).length, 0); } finally { delete globalThis.LOOSE; }
});
