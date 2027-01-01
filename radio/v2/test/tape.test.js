// Who is on the tape that a song cuts up or slows down
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../people.js';
import { taped } from '../styles.js';
import { render, phrase } from '../../../src/index.js';
import { dice } from '../theory.js';
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), notes = [{ t: 0, d: 1, ch: 'scrap', key: 69, vel: 90 }, { t: 1, d: 1, ch: 'shade', key: 60, vel: 90 }];
test('everybody else is on the tape of every song, and the settings of the instrument stay', () => {
  const who = n => taped({ notes, how: { scrap: { hold: 9000 } } }, dice(`${n}|tape`)).how, a = who(1); assert.equal(a.scrap.hold, 9000); assert.deepEqual(a, who(1));
  const all = Array.from({ length: 40 }, (_, n) => who(n)); assert.equal(new Set(all.map(h => h.scrap.who.seed)).size, 40); assert.ok(all.some(h => h.scrap.who.kind === 'high') && all.some(h => h.scrap.who.kind === 'warm')); assert.ok(all.every(h => h.shade.who.kind === 'warm'));
});
test('a woman who sings in the song is on its tape as well, a man is not', () => {
  const as = kind => taped({ notes, singer: { as: { mouths: { kind, seed: 7, breath: 2 } } } }, dice('x|tape')).how; assert.deepEqual(as('high').scrap.who, { kind: 'high', seed: 7, breath: 2 }); assert.deepEqual(as('high').shade.who, as('high').scrap.who); assert.notEqual(as('man').scrap.who.kind, 'man');
});
test('a song without a tape is left alone', () => { const s = { notes: [{ t: 0, d: 1, ch: 'grand', key: 60, vel: 80 }] }; assert.equal(taped(s, dice('x')), s); });
test('another person sounds different, the same one the same, although the pieces are kept', () => {
  const [a, b] = [3, 4].map(seed => ({ who: { kind: 'high', seed, breath: 2.2 } })), one = h => render('scrap', 69, 100, 0, 1, h).l.slice(); assert.ok(!same(one(a), one(b))); assert.ok(same(one(a), one(a)));
  const line = [{ t: 0, d: 1, key: 60, vel: 90 }], slow = h => phrase('shade', line, 1, h).l; assert.ok(!same(slow({ who: { kind: 'warm', seed: 3 } }), slow({ who: { kind: 'warm', seed: 4 } })));
});
test('without the switch the voice that was set by hand comes back', () => { const now = render('shade', 60, 100, 0, 1).l.slice(); globalThis.CUTUPS = false; try { assert.ok(!same(now, render('shade', 60, 100, 0, 1).l)); } finally { delete globalThis.CUTUPS; } });
