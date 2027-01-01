// A shout cut out of a record that never existed: two syllables that mean nothing, spoken and not sung, so the pitch falls, played too slowly, through the band of a telephone and an old sampler.
// A sample is a photograph: the same slice sounds the same to the last bit whenever it comes back.
import { SR, clamp, lerp, rng, biquad } from './dsp.js';
import { sing } from './singer.js';
import { whoIs } from './mouths.js';

/** What can be on the record, checked by hand to mean nothing: consonants that begin at once, open vowels, no word in between. */
export const SAID = ['HH EY,Y a', 'Y OW,W a', 'D AH,R EY', 'B AH,D OW', 'G OW,D a', 'Y EY,W OW', 'K EY,R OW', 'B EY,L a', 'W AH,T EY', 'R OW,D EY', 'HH a,Y OW', 'D EY,B OW', 'M OW,R a', 'L a,D OW', 'B OW,W EY', 'D a,Y EY'];
const cut = new Map();
/** One slice, `secs` long, around `key`. Kept, because songs repeat the few they have. */
function slice(key, secs, said, { down = 8, fall = 6, low = 360, high = 3200, dirt = 2.6, hiss = .02 }, voice) {
  const id = [whoIs(voice), key, secs.toFixed(3), said, down, fall, low, high, dirt, hiss].join(); let o = cut.get(id); if (o) return o;
  const by = 2 ** (-down / 12), before = .3, [one, two] = said.split(','), D = secs * by, K = key + down, first = D * .44, tail = Math.min(.09, D * .25), t0 = before, N = [{ ph: one, t: t0, d: first, key: K + fall * .55 }, { ph: two, t: t0 + first, d: D - first - tail, key: K + fall * .1 }, { ph: two.split(' ').at(-1), t: t0 + D - tail, d: tail, key: K - fall * .75 }];
  const { x, segs } = sing(N.map(n => ({ ...n, vel: .9 })), { ...voice, seed: 77, light: .4, gasp: 0, husky: 1, habits: { ...voice.habits, w: 62, z: .85, lead: .03, scoop: -1.5, long: 9, drift: 1.5, live: .5, release: .03 } });
  // the slice begins with the end of its consonant, so that the vowel is on the beat, and stops where the knife was
  const from = Math.max(segs[0].t0, segs.find(s => s.vow).t0 - .03) * SR, n = Math.round(secs * SR), hum = rng(9), y = new Float32Array(n + 900); for (let i = 0; i < y.length; i++) { const p = from + i * by, k = p | 0; y[i] = (x[k] || 0) + ((x[k + 1] || 0) - (x[k] || 0)) * (p - k); } let e = 0; for (const v of y) e = Math.max(e, Math.abs(v)); for (let i = 0; i < y.length; i++) y[i] = y[i] / (e || 1) + (hum() - .5) * hiss * 2;
  for (const q of [.54, 1.3]) biquad(y, 'hp', low, q); for (let i = 0; i < y.length; i++) y[i] = Math.tanh(y[i] * dirt); for (let i = 0; i < y.length; i++) y[i] = y[i - i % 4]; for (const q of [.54, 1.3]) biquad(y, 'lp', high, q); biquad(y, 'hp', low * .8, .7);
  for (let i = 0; i < 90; i++) y[i] *= i / 90; for (let i = 0; i < 260; i++) y[n - 1 - i] *= i / 260; o = y.slice(0, n); if (cut.size > 40) cut.delete(cut.keys().next().value); cut.set(id, o); return o;
}
/** notes [{ t, d, key, vel }] in seconds. seed: the slice of the record that the first of them plays, the others play the next ones. how: { said: [numbers in SAID], down: half steps it was slowed by, fall: half steps the voice falls, low and high: Hz that the sampler lets through, dirt, hiss }. */
export function shout(notes, seed, voice, how = {}) {
  const last = notes.at(-1), out = new Float32Array(Math.ceil((last.t + last.d + .02) * SR)), said = how.said ?? [0, 1, 2, 3];
  for (const [i, n] of notes.entries()) { const s = slice(n.key, clamp(n.d, .09, .6), SAID[said[(seed + i) % said.length] % SAID.length], how, voice), at = Math.round(n.t * SR), g = (n.vel / 127) ** 2; for (let i = 0; i < s.length && at + i < out.length; i++) out[at + i] += s[i] * g; }
  return { l: out, r: out.slice() };
}
