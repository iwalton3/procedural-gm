// node --test : every instrument across the keyboard. One file per process, so subtests are cheap enough to run them all.
import test from 'node:test'; import assert from 'node:assert/strict'; import { phrase, render, BANK, DRUM_KEYS, SR } from '../src/index.js'; import { hz } from '../src/dsp.js';
const only = process.env.INST ? process.env.INST.split(',') : Object.keys(BANK);
/** Strongest frequency within a semitone of f, in cents from f. */
function cents(x, f, from) {
  const n = Math.min(SR, x.length - from); let best = 0, at = 0;
  for (let c = -100; c <= 100; c += 2) { const w = 2 * Math.PI * f * 2 ** (c / 1200) / SR, k = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < n; i++) { const h = .5 - .5 * Math.cos(2 * Math.PI * i / n), y = x[from + i] * h + k * a - b; b = a; a = y; } const p = a * a + b * b - k * a * b; if (p > best) { best = p; at = c; } }
  return at;
}
for (const name of only) test(name, () => {
  const keys = BANK[name].kit ? BANK[name].keys || DRUM_KEYS : Array.from({ length: 27 }, (_, i) => 24 + i * 3), bad = [];
  for (const k of keys) for (const v of BANK[name].kit ? [30, 110] : [100]) {
    const n = render(name, k, v); let pk = 0, dc = 0; for (const b of [n.l, n.r]) for (const x of b) { if (!Number.isFinite(x)) assert.fail(`${name} ${k} not finite`); pk = Math.max(pk, Math.abs(x)); dc += x; }
    if (pk > 1 || pk < .05) bad.push(`${k}: peak ${pk.toFixed(2)}`); if (Math.abs(dc / n.l.length / 2) > .01) bad.push(`${k}: DC ${(dc / n.l.length / 2).toFixed(3)}`);
    if (n.loop) { const [a, b] = n.loop; for (const c of [n.l, n.r]) if (Math.abs(c[b - 1] - c[a - 1]) > 1e-4) bad.push(`${k}: loop seam`); assert.equal(b, n.l.length); }
    else if (Math.abs(n.l.at(-1)) > 1e-3) bad.push(`${k}: ends abruptly`);
    if (!BANK[name].kit && !BANK[name].noise) { const h = k < 50 && !['marimba', 'glock', 'timpani', 'vibes', 'upright', 'crystal', 'cowbell', 'tribass'].includes(name) ? 2 : 1,   // low strings and reeds barely sound their fundamental; bars and skins have no 2nd harmonic
         c = cents(n.l, hz(k) * h, n.loop ? n.loop[0] : 2000), lim = ['strings', 'choir', 'supersaw', 'violin', 'cello', 'flute', 'oboe', 'trumpet', 'viola', 'bass', 'bassoon', 'hyper', 'wire', 'halo', 'fantasy', 'shade', 'scrap', 'reese', 'stab', 'stack', 'poly', 'reed', 'seq', 'vowel', 'chip', 'whistle', 'keys', 'comet', 'phase', 'hoover', 'warm', 'stringer', 'cloud', 'bowed', 'endless', 'breath', 'scream'].includes(name) ? 30 : ['piano', 'grand', 'pluck', 'brass', 'axe'].includes(name) ? 14 : 6; if (Math.abs(c) > lim) bad.push(`${k}: ${c} cents out`); }
  }
  assert.deepEqual(bad, []);
});
for (const name of only) if (!BANK[name].kit) test(name + ' repeats', () => {
  const a = render(name, 60, 90), b = render(name, 60, 90, 1), rms = n => { let e = 0; for (let i = 0; i < SR / 2; i++) e += n.l[i] ** 2; return 10 * Math.log10(e); }; let same = true; for (let i = 0; i < 9000 && same; i++) same = a.l[i] === b.l[i];
  if (BANK[name].takes) { assert.ok(!same, 'a second strike is a copy of the first'); assert.ok(Math.abs(rms(a) - rms(b)) < 2.5, `strikes differ by ${(rms(a) - rms(b)).toFixed(1)} dB`); } else assert.ok(same, 'this one is meant to be consistent');
});
test('renders are repeatable', () => { const a = render('guitar', 60, 90).l, b = render('guitar', 60, 90).l; assert.deepEqual(a, b); });
test('a phrase may begin with a rest of any length', () => { for (const name of ['breath', 'comet', 'flute', 'violin', 'sub808', 'shade']) for (const t of [1 / 44100, 5 / 44100, .0101]) { const { l } = phrase(name, [{ t, d: .2, key: 57, vel: 90 }, { t: t + .3, d: .2, key: 60, vel: 80 }], 1); assert.ok(l.every(Number.isFinite), name); assert.ok(l.some(x => Math.abs(x) > .01), name); } });
