import test from 'node:test'; import assert from 'node:assert/strict'; import { sing } from '../src/singer.js'; import { lyrics, song, BPM, BEATS } from '../src/daisy.js'; import * as formula from '../src/formula.js'; import { render, VOICES, BANK, SR } from '../src/index.js'; import { hz, biquad } from '../src/dsp.js';
const b = 60 / BPM, words = lyrics();
test('the melody has the right shape', () => { assert.equal(words.length, 51); assert.equal(words[0].t, 12); const end = words.at(-1); assert.equal(end.t, 102); assert.ok(end.t + end.d < BEATS); });
for (const v in VOICES) test(`${v} voice: clean, in tune, never drops out mid-phrase`, () => {
  const notes = words.map(n => ({ ...n, t: n.t * b, d: n.d * b, key: n.key + VOICES[v].up })), { x } = sing(notes, VOICES[v]); for (const s of x) if (!Number.isFinite(s) || Math.abs(s) > 1) assert.fail('bad sample ' + s);
  // Average pitch over two vibrato cycles, tracked in 40 ms steps. The strongest frequency of the whole stretch will not do: a voice with
  // deep vibrato spends most of its time near the edges of the swing.
  const len = Math.round(.04 * SR), step = Math.round(.0125 * SR), W = Array.from({ length: len }, (_, i) => Math.sin(Math.PI * i / len) ** 2);
  for (const n of notes.filter(n => n.d > .8)) {
    const f = hz(n.key) * 2; let sum = 0, m = 0; for (let s = Math.round((n.t + .35) * SR), e = s + Math.round(.375 * SR); s < e; s += step) { let best = 0, at = 0;
      for (let c = -160; c <= 160; c += 10) { const w = 2 * Math.PI * f * 2 ** (c / 1200) / SR; let a = 0, q = 0; for (let i = 0; i < len; i++) { const h = W[i] * x[s + i]; a += h * Math.cos(w * i); q += h * Math.sin(w * i); } if (a * a + q * q > best) { best = a * a + q * q; at = c; } } sum += at; m++; }
    assert.ok(Math.abs(sum / m) <= 30, `${n.text} is ${(sum / m).toFixed(0)} cents out`);
  }
  // Vowel-first words once had a 65 ms hole in front of them
  words.forEach((n, i) => { if (!i || words[i - 1].rest || !/^(A|E|I|O|U)/.test(n.ph)) return; const t = notes[i].t; let e = 0, m = 0; for (let j = Math.round((t - .05) * SR); j < t * SR; j++) { e += x[j] ** 2; m++; } assert.ok(Math.sqrt(e / m) > .01, `silence before "${n.text}"`); });
});
test('every note in the band part exists', () => { const seen = new Set(); for (const n of song()) { assert.ok(n.ch in BANK); assert.ok(n.t >= 0 && n.t < BEATS); const id = n.ch + n.key; if (!seen.has(id)) { seen.add(id); render(n.ch, n.key, 95, 1); } } });
test('drum variants differ but stay at a similar level', () => { for (const k of [36, 38, 42]) { const L = [0, 1, 2, 3].map(v => render('drums', k, 100, v).l), rms = L.map(a => 10 * Math.log10(a.slice(0, 8820).reduce((s, q) => s + q * q, 0) / 8820)); for (let i = 1; i < 4; i++) { assert.notDeepEqual(L[0], L[i]); assert.ok(Math.abs(rms[i] - rms[0]) < 3.5, `key ${k} variant ${i}: ${(rms[i] - rms[0]).toFixed(1)} dB`); } } });
test('Song of a Formula: every syllable is pitched, in order, and inside its line', () => {
  const w = formula.lyrics(); assert.equal(w.length, 114); w.forEach((n, i) => { assert.ok(n.key > 40 && n.key < 80 && n.d > 0, n.text); if (w[i + 1]) assert.ok(n.t + n.d <= w[i + 1].t + 1e-6, `${n.text} runs into ${w[i + 1].text}`); }); assert.ok(w.at(-1).t + w.at(-1).d < formula.BEATS);
  const h = formula.harmony(); assert.ok(h.length > 30); for (const n of h) assert.ok(n.key < w.find(q => q.t === n.t).key);
});
test('Song of a Formula: sings cleanly, and its band notes all exist', () => {
  const b = 60 / formula.BPM, { x } = sing(formula.lyrics().map(n => ({ ...n, t: n.t * b, d: n.d * b, key: n.key + 12 })), VOICES.pop); for (const s of x) if (!Number.isFinite(s) || Math.abs(s) > 1) assert.fail('bad sample ' + s);
  const seen = new Set(); for (const n of formula.song()) { assert.ok(n.t >= 0 && n.t < formula.BEATS && n.vel > 0 && n.vel < 128); const id = n.ch + n.key; if (!seen.has(id)) { seen.add(id); render(n.ch, n.key, 95); } }
});
test('the top octave is voice, not hiss', () => {                                        // how well each cycle above 7.5 kHz repeats the one before: 1 = all voice, 0 = all hiss
  for (const [name, v] of Object.entries(VOICES)) { const still = { ...v, habits: { ...v.habits, depth: 0, drift: 0, flutter: 0 } }, x = sing([{ ph: 'a', key: 69, t: .3, d: 1.6 }], still).x.slice(.7 * SR | 0, 1.7 * SR | 0); for (let k = 0; k < 3; k++) biquad(x, 'hp', 7500, .7); let sum = 0, m = 0;
    for (let a = 0; a + 1300 < x.length; a += 1100) { let best = 0; for (let lag = 94; lag < 107; lag++) { let p = 0, q = 0, s = 0; for (let i = a; i < a + 1100; i++) { p += x[i] * x[i + lag]; q += x[i] ** 2; s += x[i + lag] ** 2; } best = Math.max(best, p / Math.sqrt(q * s + 1e-30)); } sum += best; m++; } assert.ok(sum / m > .4, `${name}: ${(sum / m).toFixed(2)}`); }
});
test('no click on each vocal cycle', () => { const x = sing([{ ph: 'a', key: 67, t: .3, d: 1.6 }], { ...VOICES.natural, husky: 0, veiled: 0, sheen: 0 }).x, y = x.slice(); for (let k = 0; k < 4; k++) biquad(y, 'hp', 12000, .7); let e = 0, h = 0; for (let i = .6 * SR | 0; i < 1.7 * SR; i++) { e += x[i] ** 2; h += y[i] ** 2; } assert.ok(10 * Math.log10(h / e) < -72, `${(10 * Math.log10(h / e)).toFixed(0)} dB above 12 kHz`); });
