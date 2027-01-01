// node --test test/touch.test.js : marks on a phrase's notes (solo.js), and the planner that deals them (touch.js)
import test from 'node:test'; import assert from 'node:assert/strict'; import { phrase, SR } from '../src/index.js'; import { SOLOISTS, lowest } from '../src/solo.js'; import { touch } from '../src/touch.js'; import { sheet, rubato } from '../src/score.js'; import { Stream } from '../src/stream.js'; import { compose } from '../radio/compose.js';
const rms = (x, a, b) => { let e = 0; const i0 = Math.round(a * SR), i1 = Math.round(b * SR); for (let i = i0; i < i1; i++) e += (x[i] || 0) ** 2; return 10 * Math.log10(e / (i1 - i0) + 1e-12); };
for (const name of SOLOISTS) test(`${name}: the marks do what they say`, () => {
  const k = lowest(name) + 14, play = m => phrase(name, [{ t: 0, d: .6, key: k, vel: 92, m: '_' }, { t: .6, d: .8, key: k + 2, vel: 92, m }, { t: 1.4, d: 1.6, key: k + 4, vel: 92, m: '_' }], 4).l, drop = l => Math.min(rms(l, .35, .5), rms(l, .75, .9)) - rms(l, .585, .635);
  const slur = play('_'); assert.ok(drop(play('-')) > drop(slur) + 2, `a new note is not heard: ${drop(slur).toFixed(1)} -> ${drop(play('-')).toFixed(1)} dB`);
  const dot = play('.'); assert.ok(rms(dot, .62, .7) - rms(dot, 1.25, 1.38) > 15, 'a short note goes on'); const hit = play('>'); assert.ok(rms(hit, .63, .73) - rms(hit, 1.1, 1.3) > rms(slur, .63, .73) - rms(slur, 1.1, 1.3) + 1.5, 'an accent does not stand out');
  const one = m => phrase(name, [{ t: 0, d: 2.4, key: k, vel: 80, m }], 4).l, from = one('<'), to = one('o'); assert.ok(rms(from, 1.2, 1.6) - rms(from, .05, .15) > 9, 'it does not grow from nothing'); const held = one('_'); assert.ok(rms(held, 2.2, 2.35) - rms(to, 2.2, 2.35) > 5, 'it does not fade');
  for (const m of ['-', '.', '>', '.>', '<o', '/']) for (const l of [play(m), one(m)]) { let jump = 0, top = 0; for (let i = 1; i < l.length; i++) { assert.ok(Number.isFinite(l[i])); jump = Math.max(jump, Math.abs(l[i] - l[i - 1])); top = Math.max(top, Math.abs(l[i])); } assert.ok(jump < top * .75, `${m}: click`); assert.ok(rms(l, l.length / SR - .03, l.length / SR - .001) < -55, `${m}: ends abruptly`); }
});
const lines = s => s.notes.filter(n => n.line && SOLOISTS.includes(n.ch));
test('the planner: a repeated note is always new, marks that are there stay, and nothing else changes', () => {
  for (const lead of ['trumpet', 'violin', 'clarinet', 'flute']) for (let i = 0; i < 12; i++) { const s = compose({ genre: 'easy', seed: 'touch' + i, lead }), was = JSON.stringify(s), t = touch(s); assert.equal(JSON.stringify(s), was, 'the song itself was changed'); assert.deepEqual(touch(s), t);
    assert.deepEqual(t.notes.map(n => n.line ? { ...n, line: n.line.map(l => l.slice(0, 4)) } : n), s.notes); for (const n of lines(t)) n.line.forEach((l, i) => { const p = n.line[i - 1]; if (p?.[2] === l[2]) assert.match(l[4], /[-.>]/); }); }
  const S = sheet(1); S.solo('oboe', 0, 'C5:1 D5:1 E5:1', 80); S.N[0].line[1][4] = '>'; assert.equal(touch({ bpm: 90, beats: 4, notes: S.done() }).notes[0].line[1][4], '>');
});
test('the planner: the players of a section agree, and a tune that comes back is played the same way', () => {
  const S = sheet(3); for (const t of [0, 16]) S.section('violin', t, 'D5:1 E5:.5 F#5:.5 A5:1 A5:1 / G5:1.5 F#5:.5 E5:2 / D5:.5 E5:.5 F#5:1 B4:2', 80, { desks: 4 }); const said = {}; for (const n of touch({ bpm: 100, beats: 32, notes: S.done() }).notes) (said[Math.round(n.t) % 16] ??= new Set()).add(n.line.map(l => (l[4] ?? '').replace('o', '')).join(' ')); for (const [t, v] of Object.entries(said)) assert.equal(v.size, 1, `beat ${t}: ${[...v].join(' | ')}`);
});
test('marks survive a bent tempo, and a song with marks can be entered anywhere', () => {
  const S = sheet(2); S.solo('trumpet', 0, 'C5:.5 D5:.5 E5:1 G5:1 E5:1 / D5:.5 E5:.5 C5:3', 90); const song = touch({ bpm: 100, beats: 9, notes: S.done() }), marks = song.notes.map(n => n.line.map(l => l[4])); rubato(song.notes, 9, [[0, 1], [9, .7]]); assert.deepEqual(song.notes.map(n => n.line.map(l => l[4])), marks);
  const [all] = new Stream(song).read(4 * SR), [later] = new Stream(song, { from: 2 }).read(SR); let e = 0, d = 0; for (let i = 0; i < SR; i++) { e += all[2 * SR + i] ** 2; d += (all[2 * SR + i] - later[i]) ** 2; } assert.ok(d < e * 1e-4, `differs by ${(10 * Math.log10(d / e)).toFixed(0)} dB`);   // the room's oldest echoes are missing, as in stream.test.js
});
