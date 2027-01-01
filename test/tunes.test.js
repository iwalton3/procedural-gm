// node --test test/tunes.test.js : the written music makes sense before anyone plays it
import test from 'node:test'; import assert from 'node:assert/strict'; import { BANK, DRUM_KEYS } from '../src/index.js'; import { SOLOISTS, lowest } from '../src/solo.js';
const HIGH = { violin: 100, cello: 81, flute: 96, oboe: 91, clarinet: 94, trumpet: 86, horn: 77 };
for (const name of ['song', 'daisy', 'formula', 'prelude', 'orchestra', 'night', 'ballad', 'moon']) test(name, async () => {
  const { song, BPM, BEATS } = await import(`../src/${name}.js`), a = song(), bad = []; let last = 0; assert.deepEqual(a, song(), 'the same every time');
  for (const n of a) { const at = `${n.ch} at beat ${n.t.toFixed(1)}`; if (!BANK[n.ch]) bad.push(at + ': no such instrument'); if (n.t < last) bad.push(at + ': out of order'); last = n.t; if (!(n.d > 0) || n.t + Math.min(n.d, .5) > BEATS + 1) bad.push(at + ': bad length or after the end'); if (!(n.vel >= 1 && n.vel <= 127)) bad.push(at + ': strength ' + n.vel);
    if (BANK[n.ch]?.kit && !DRUM_KEYS.includes(n.key)) bad.push(at + ': no drum ' + n.key); if (n.line && n.d * 60 / BPM > 14) bad.push(at + ': a phrase too long for one breath');
    for (const [q, d, k] of n.line || []) { if (k < lowest(n.ch) || k > HIGH[n.ch]) bad.push(`${at}: ${k} is off the instrument`); if (!(d > .05) || q < 0) bad.push(`${at}: note length ${d}`); } if (SOLOISTS.includes(n.ch) && !n.line) bad.push(at + ': soloists play phrases'); }
  assert.deepEqual(bad, []);
});
