// node --test test/solo.test.js : whole phrases on the solo instruments
import test from 'node:test'; import assert from 'node:assert/strict'; import { phrase, SR } from '../src/index.js'; import { SOLOISTS, lowest } from '../src/solo.js'; import { hz } from '../src/dsp.js';
/** Strength of pitch f around time t: the first four harmonics, Hann window. */
const power = (x, f, t, w = .09) => { let e = 0; const n = Math.round(w * SR), a = Math.round((t - w / 2) * SR); for (let h = 1; h <= 4; h++) { let c = 0, s = 0; for (let i = 0; i < n; i++) { const g = (.5 - .5 * Math.cos(2 * Math.PI * i / n)) * (x[a + i] || 0), p = 2 * Math.PI * f * h * i / SR; c += g * Math.cos(p); s += g * Math.sin(p); } e += c * c + s * s; } return e; };
const rms = (x, a, b) => { let e = 0; const i0 = Math.round(a * SR), i1 = Math.round(b * SR); for (let i = i0; i < i1; i++) e += x[i] ** 2; return 10 * Math.log10(e / (i1 - i0) + 1e-12); };
test('a held note grows and falls', () => { for (const [name, least] of [['violin', 2], ['cello', 2], ['flute', 1.2], ['trumpet', 1]]) { const { l } = phrase(name, [{ t: 0, d: .5, key: 67, vel: 85 }, { t: .5, d: 2.5, key: 69, vel: 85 }]), v = []; for (let t = .7; t < 2.9; t += .1) v.push(rms(l, t, t + .2)); assert.ok(Math.max(...v) - Math.min(...v) > least, `${name}: only ${(Math.max(...v) - Math.min(...v)).toFixed(1)} dB`); } });
const TUNE = [[0, .5, 0], [.5, .5, 4], [1, .5, 7], [1.5, .25, 5], [1.75, .25, 4], [2, 1.2, 2], [3.2, .4, 2]];
for (const name of SOLOISTS) test(name, () => {
  const base = Math.max(55, lowest(name) + 12), notes = TUNE.map(([t, d, k]) => ({ t, d, key: base + k, vel: 90 })), { l } = phrase(name, notes);
  for (const x of l) if (!Number.isFinite(x)) assert.fail('not finite');
  for (const n of notes) { const at = n.t + n.d * .6, own = power(l, hz(n.key), at); for (const off of [-2, -1, 1, 2]) assert.ok(own > 3 * power(l, hz(n.key + off), at), `${name}: key ${n.key} at ${n.t}s is not clearly itself against ${off}`); }
  for (const t of [.5, 1, 1.5, 2]) assert.ok(rms(l, t - .015, t + .015) > rms(l, t + .1, t + .2) - 9, `${name}: gap in a slur at ${t}`);
  assert.ok(Math.min(...[-.01, 0, .01, .02, .03].map(o => rms(l, 3.2 + o, 3.21 + o))) < rms(l, 3.4, 3.5) - 4, `${name}: the repeated note is not separated`);
  let jump = 0, top = 0; for (let i = 1; i < l.length; i++) { jump = Math.max(jump, Math.abs(l[i] - l[i - 1])); top = Math.max(top, Math.abs(l[i])); } assert.ok(jump < top * .75, `${name}: click`); assert.ok(rms(l, l.length / SR - .03, l.length / SR - .001) < -60, `${name}: ends abruptly`);
});
