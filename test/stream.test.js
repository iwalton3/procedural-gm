// node --test test/stream.test.js : a song streamed in pieces, from anywhere
import test from 'node:test'; import assert from 'node:assert/strict'; import { Stream } from '../src/stream.js'; import { SR } from '../src/dsp.js'; import { load } from '../tools/songdata.mjs';
const root = new URL('../', import.meta.url).pathname, take = (s, n) => { const L = new Float32Array(n), R = new Float32Array(n); let p = 0; for (let o; p < n && (o = s.read(Math.min(5000, n - p)));) { L.set(o[0], p); R.set(o[1], p); p += o[0].length; } return [L, R, p]; };
for (const [name, at] of [['daisy', 9], ['night', 41.3], ['orchestra', 30], ['prelude', 20]]) test(`${name} from ${at} s is the same as playing up to there`, async () => {
  const song = await load(`${root}src/${name}.js`), n = 3 * SR, a = take(new Stream(song), Math.round((at + 3) * SR)), b = take(new Stream(song, { from: at }), n), off = Math.round(at * SR); let e = 0, d = 0;
  for (let i = 0; i < n; i++) { e += a[0][off + i] ** 2 + a[1][off + i] ** 2; d += (a[0][off + i] - b[0][i]) ** 2 + (a[1][off + i] - b[1][i]) ** 2; } assert.ok(e > 0); assert.ok(10 * Math.log10(d / e) < -30, `differs by ${(10 * Math.log10(d / e)).toFixed(0)} dB`);
});
test('it ends when it says', async () => { const s = new Stream(await load(root + 'src/prelude.js'), { from: 130 }), n = take(s, 60 * SR)[2]; assert.equal(n, s.length - 130 * SR); assert.equal(s.read(), null); });
test('band and singer both sound', async () => { const s = new Stream(await load(root + 'src/daisy.js')), [l] = take(s, 12 * SR), rms = (a, b) => { let e = 0; for (let i = a * SR; i < b * SR; i++) e += l[i] ** 2; return 10 * Math.log10(e / (b - a) / SR); }; assert.ok(rms(0, 3) > -40, 'the intro is silent'); assert.ok(rms(8, 11) > -30, 'the verse is silent'); });
