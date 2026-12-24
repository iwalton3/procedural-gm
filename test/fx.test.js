// node --test test/fx.test.js : the effects of produced songs
import test from 'node:test'; import assert from 'node:assert/strict'; import { Stream } from '../src/stream.js'; import { SR, FFT, hz } from '../src/dsp.js'; import { Desk } from '../src/fx.js';
const take = (s, n) => { const L = new Float32Array(n), R = new Float32Array(n); let p = 0; for (let o; p < n && (o = s.read(Math.min(5000, n - p)));) { L.set(o[0], p); R.set(o[1], p); p += o[0].length; } return [L, R]; };
const level = (x, a, b) => { let e = 0; for (let i = Math.round(a * SR); i < b * SR; i++) e += x[i] ** 2; return 10 * Math.log10(e / ((b - a) * SR) + 1e-15); };
const pads = { bpm: 120, beats: 32, wet: .001, notes: [...[0, 8, 16, 24].flatMap(t => [57, 60, 64].map(key => ({ ch: 'supersaw', t, d: 8, key, vel: 80 }))), ...Array.from({ length: 32 }, (_, t) => ({ ch: 'drums', t, d: .1, key: 36, vel: 100 }))] };
const all = { duck: { by: ['drums.36'], depth: 12, back: .6, on: ['supersaw'] }, sweep: { supersaw: { lp: [[0, 400], [16, 9000]], res: .4 } }, drive: { drums: { by: 6 } }, echo: { beats: .75, feedback: .4, send: { supersaw: -10 } }, glue: { above: -22, ratio: 2 }, send: { supersaw: -3 } };
/** A desk alone, fed with whatever `make` writes into an instrument's group. */
const through = (fx, secs, make, notes = []) => { const d = new Desk({ fx, notes }, .5), B = 4096, n = Math.ceil(secs * SR / B) * B, L = new Float32Array(n), R = new Float32Array(n); for (let t = 0; t < n; t += B) { const g = d.group('x', B); for (let i = 0; i < B; i++) g.l[i] = g.r[i] = make(t + i); const l = L.subarray(t, t + B), r = R.subarray(t, t + B); d.run(t, l, r, new Float32Array(B), new Float32Array(B)); } return [L, R]; };
const spectrum = x => { const N = 32768, f = new FFT(N), re = new Float64Array(N), im = new Float64Array(N); for (let i = 0; i < N; i++) re[i] = x[8192 + i] * (.5 - .5 * Math.cos(2 * Math.PI * i / N)) ** 2; f.forward(re, im); return Float64Array.from({ length: N / 2 }, (_, k) => 20 * Math.log10(Math.hypot(re[k], im[k]) + 1e-9)); };

test('with every effect on, any start gives the same sound', () => {
  for (const at of [5.2, 9.7]) { const n = 2 * SR, a = take(new Stream({ ...pads, fx: all }), Math.round((at + 2) * SR)), b = take(new Stream({ ...pads, fx: all }, { from: at }), n), off = Math.round(at * SR); let e = 0, d = 0; for (let i = 0; i < n; i++) { e += a[0][off + i] ** 2; d += (a[0][off + i] - b[0][i]) ** 2; } const x = 10 * Math.log10(d / e); assert.ok(e > 0 && x < -35, `from ${at} s: differs by ${x.toFixed(0)} dB`); }
});
test('effects that do nothing change nothing', () => { const a = take(new Stream(pads), 3 * SR), b = take(new Stream({ ...pads, fx: { send: { supersaw: 0 } } }), 3 * SR); let d = 0; for (let i = 0; i < 3 * SR; i++) d = Math.max(d, Math.abs(a[0][i] - b[0][i])); assert.ok(d < 1e-6, 'differs by ' + d); });
test('pads duck under the kick and come back', () => {
  const quiet = { ...pads, mix: { drums: -200 } }, fx = { duck: all.duck }, [l] = take(new Stream({ ...quiet, fx }), 6 * SR), [o] = take(new Stream(quiet), 6 * SR), diff = u => level(l, 4 + u, 4.03 + u) - level(o, 4 + u, 4.03 + u);
  assert.ok(diff(.01) < -8, 'right after the kick: ' + diff(.01)); assert.ok(diff(.42) > -.5, 'before the next: ' + diff(.42));
});
test('a sweep opens', () => {
  const f = hz(57), [l] = through({ sweep: { x: { lp: [[0, 300], [8, 10000]] } } }, 5, i => ((i * f / SR) % 1 - .5) * .4), over = (h, a, b) => { let c = 0, s = 0; const A = Math.round(a * SR), Z = Math.round(b * SR); for (let i = A; i < Z; i++) { const w = .5 - .5 * Math.cos(2 * Math.PI * (i - A) / (Z - A)), p = 2 * Math.PI * h * f * i / SR; c += l[i] * w * Math.cos(p); s += l[i] * w * Math.sin(p); } return 20 * Math.log10(Math.hypot(c, s) / (Z - A)); };
  const up = over(14, 3.5, 4) - over(14, .1, .6), low = over(1, 3.5, 4) - over(1, .1, .6); assert.ok(up > 40, 'the 14th harmonic, 3 kHz, up by ' + up); assert.ok(Math.abs(low) < 4, 'the note itself by ' + low);
});
test('distortion adds harmonics and no whistles', () => {
  const f = 1000.1, [l] = through({ drive: { x: { by: 26 } } }, 1.2, i => .25 * Math.sin(2 * Math.PI * f * i / SR)), S = spectrum(l), top = Math.max(...S), at = q => Math.max(...S.slice(Math.round(q * 32768 / SR) - 3, Math.round(q * 32768 / SR) + 4)) - top; assert.ok(at(3 * f) > -14, 'third harmonic at ' + at(3 * f));
  let worst = -999, where = 0; for (let k = 60; k < 9000 * 32768 / SR; k++) { const q = k * SR / 32768, near = Math.abs(q / f - Math.round(q / f)) * f; if (near > 60 && S[k] - top > worst) { worst = S[k] - top; where = q; } } assert.ok(worst < -45, `whistle at ${where.toFixed(0)} Hz, ${worst.toFixed(0)} dB`);
});
test('the echo keeps time and dies away', () => {
  const [l, r] = through({ echo: { beats: .75, feedback: .4, send: { x: 0 } } }, 4, i => i < 400 ? Math.sin(i * .15) * .5 : 0), hit = k => Math.max(level(l, k * .375, k * .375 + .02), level(r, k * .375, k * .375 + .02)), between = level(l, .2, .36); assert.ok(hit(1) > -40 && hit(1) - between > 30, `first echo ${hit(1)}, before it ${between}`); assert.ok(hit(2) < hit(1) - 3 && hit(3) < hit(2) - 3, [1, 2, 3, 4].map(hit).join(' ')); assert.ok(level(l, .375, .395) > level(r, .375, .395) + 6 && level(r, .75, .77) > level(l, .75, .77) + 6, 'from ear to ear');
});
test('the compressor holds loud parts back and leaves quiet ones', () => { const f = g => i => g * Math.sin(i * .05), loud = level(through({ glue: { above: -20, ratio: 2 }, send: { x: 0 } }, 1, f(.5))[0], .5, 1) - level(through({ send: { x: 0 } }, 1, f(.5))[0], .5, 1), soft = level(through({ glue: { above: -20, ratio: 2 }, send: { x: 0 } }, 1, f(.02))[0], .5, 1) - level(through({ send: { x: 0 } }, 1, f(.02))[0], .5, 1); assert.ok(loud < -4 && loud > -7, 'loud ' + loud); assert.ok(Math.abs(soft) < .1, 'soft ' + soft); });
test('width leaves the middle alone, and a level after the distortion does not change its dirt', () => {
  const one = fx => through(fx, .6, i => .2 * Math.sin(i * .05)), a = one({ send: { x: 0 } }), b = one({ wide: { x: 2 } }); assert.ok(a[0].every((x, i) => Math.abs(x - b[0][i]) < 1e-6)); const dirt = out => { const S = spectrum(through({ drive: { x: { by: 20, out } } }, 1.2, i => .2 * Math.sin(2 * Math.PI * 500 * i / SR))[0]), q = f => Math.max(...S.slice(Math.round(f * 32768 / SR) - 3, Math.round(f * 32768 / SR) + 4)); return [q(1500) - q(500), q(500)]; }, [x, u] = dirt(0), [y, v] = dirt(-12); assert.ok(Math.abs(x - y) < .01 && Math.abs(u - v - 12) < .01, [x, y, u, v].join());
});
test('tone filters everything', () => { const [l] = through({ tone: [['hp', 2000, .7]], send: { x: 0 } }, 1, i => .3 * Math.sin(2 * Math.PI * 200 * i / SR)); assert.ok(level(l, .5, 1) < -40 + level(new Float32Array(SR).map((_, i) => .3 * Math.sin(i)), .5, 1) + 6); });
