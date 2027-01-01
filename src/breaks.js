// A break as a record, not as single hits: a drummer plays two bars, they go onto a worn record that is far too loud, and a sampler plays pieces of it, faster, backwards, stretched or as a roll that ends as a tone.
// What rings between the hits comes along with every piece, which is what makes cut breaks sound cut. Also a singer on such a record.
import { SR, dB, rng, biquad, clamp } from './dsp.js';
import { acoustic } from './kit.js';
import { sing } from './singer.js';
import { whoIs } from './mouths.js';

/** Letters of a groove: [piece of the kit, how hard it is struck, how loud it is on the record, seconds after which it is damped]. */
const HIT = { K: [36, 118, .62, .06], k: [36, 84, .42, .04], S: [38, 120, 1.15, .12], s: [38, 82, .6, .07], g: [38, 44, .42, .05], x: [42, 104, 2.4, .08], o: [42, 104, 1.3, .06], O: [46, 104, 1.9, .3], R: [51, 108, 2.6, .5], r: [51, 108, 1.5, .4], C: [49, 112, 1.3, .7] };
const last = (map, most) => (id, make) => { let o = map.get(id); if (o) map.delete(id); else o = make(); map.set(id, o); if (map.size > most) map.delete(map.keys().next().value); return o; }, struck = last(new Map(), 14), pressed = last(new Map(), 6), sung = last(new Map(), 4);

/** Two bars on a record. lines: { any name: 32 sixteenths of letters from HIT }. fast: how much faster than it was played, wash: how far what lies between the hits is lifted (0 to 1), by: how hard it is driven, top: no treble above so many Hz, room: how much of the drummer's room. */
function press({ lines, bpm, fast = 1.25, wash = .8, by = 2.4, top = 14000, room = .5, thin = 135, bite = 9, seed = 1 }) {
  const step = 15 / bpm * SR, n = Math.round(32 * step), r = rng(61000 + seed), L = new Float32Array(n), R = new Float32Array(n), late = Array.from({ length: 32 }, () => (3 + 3 * r()) * SR / 1000);   // never early, or a cut would lose the attack
  for (const text of Object.values(lines)) [...text.replace(/ /g, '')].forEach((c, i) => {
    if (c === '.') return; const [key, vel, g, damp] = HIT[c], s = struck(`${key}.${vel}.${room}`, () => acoustic(key, vel, 0, room)), at = Math.round(i * step + late[i]), len = Math.min(Math.floor((s.l.length - 2) / fast), Math.round((key > 48 ? 1.1 : .7) * SR)), a = g * (.94 + .12 * r());
    for (let j = 0, q = at % n; j < len; j++) { const p = j * fast, k = p | 0, f = p - k, e = Math.min(1, (len - j) / 4000, Math.exp(1 - j / SR / damp)) * a; L[q] += (s.l[k] + (s.l[k + 1] - s.l[k]) * f) * e; R[q] += (s.r[k] + (s.r[k + 1] - s.r[k]) * f) * e; if (++q === n) q = 0; } });
  for (const o of [L, R]) { biquad(o, 'hp', thin, .7); biquad(o, 'peak', 3400, .4, bite); }   // the low end belongs to the kick and the bass beside it
  let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); const down = Math.exp(-1 / (.055 * SR)); let e = 0, dust = 0;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) { const x = L[i] / pk, y = R[i] / pk; e = Math.max(Math.abs(x), Math.abs(y), e * down); if (!pass) continue; dust += ((r() - .5) * .012 - dust) * .7; const g = by / Math.max(.05, e) ** wash; L[i] = Math.tanh((x + dust) * g); R[i] = Math.tanh((y + dust * .6) * g); }   // twice, because the record goes round
  for (const o of [L, R]) { biquad(o, 'hp', 60, .7); biquad(o, 'lp', top, .7); }
  let m = 0, s = 0; for (const o of [L, R]) for (const x of o) { m = Math.max(m, Math.abs(x)); s += x * x; } const g = Math.min(1.6 / m, .16 / Math.sqrt(s / 2 / n)); for (const o of [L, R]) for (let i = 0; i < n; i++) o[i] = Math.round(.6 * Math.tanh(o[i] * g / .6) * 420) / 420; return { ears: [L, R], step };
}

/** One piece of a record. records: what press() needs, for each; record: which one. from: the sixteenth it begins at, steps: how long it is. pitch: half steps, to: where they have gone by its end. back: backwards, so that it ends with the stroke.
 *  slow: so many times longer at the same pitch, in grains, as old samplers did it. gate: only this share of it is heard. hold: read only so many times a second. roll: [a, b]: begun again every a sixteenths at first and every b at the end, louder and louder. */
export function piece({ records, bpm, record = 0, from = 0, steps = 1, pitch = 0, to = pitch, back, slow, gate = 1, hold, roll, room, wash, fast = 1, by = 1, top = 1 }) {
  const q = records[record % records.length], how = { room, wash, ...q, bpm, fast: +((q.fast ?? 1.25) * fast).toFixed(3), by: (q.by ?? 2.4) * by, top: clamp((q.top ?? 14000) * top, 3000, 18000) }, { ears, step } = pressed(JSON.stringify(how), () => press(how)), n = Math.max(200, Math.round(steps * step)), size = ears[0].length, on = Math.round(n * gate), rise = 40, fall = Math.min(on >> 2, 130), out = [new Float32Array(n), new Float32Array(n)], pos = new Float64Array(on), amp = new Float32Array(on).fill(1), a0 = from * step, grain = .038 * SR;
  let p = 0, k = 0, since = 0, every = roll ? roll[0] * step : 0; for (let i = 0; i < on; i++) { const v = 2 ** ((pitch + (to - pitch) * i / n) / 12); if (roll) { if (since >= every) { since = 0; p = 0; every = Math.max(60, roll[0] * step * (roll[1] / roll[0]) ** (i / n)); } amp[i] = (.5 + .5 * i / n) * Math.min(1, since / 30, Math.max(0, every - since) / 50 + .02); since++; } else if (slow) { const j = Math.floor(i / grain); if (j > k) { k = j; p = j * grain / slow; } const u = i - j * grain; amp[i] = Math.min(1, .25 + u / 90, .25 + (grain - u) / 90); } pos[i] = p; p += v; }
  const end = back && pos[on - 1]; ears.forEach((x, c) => { const o = out[c]; let kept = 0, wait = 0; for (let i = 0; i < on; i++) { let at = a0 + (back ? end - pos[i] : pos[i]); at -= Math.floor(at / size) * size; const j = at | 0, f = at - j, v = x[j] + (x[j + 1 === size ? 0 : j + 1] - x[j]) * f; if (hold && (wait -= hold / SR) > 0) o[i] = kept; else { kept = o[i] = hold ? Math.round(v * 20) / 20 : v; wait += 1; } o[i] *= amp[i] * Math.min(1, (i + 1) / rise, (on - i) / fall); } });
  return { l: out[0], r: out[1], release: 3, oneShot: true, choke: 30 + (record % 2) };
}

/** Pieces of a singer, played at another speed: throat and pitch go up together. syllable: which of the four, skip: seconds into it. */
const WORD = ['a', 'N o', 'Y a', 'M e'], EACH = .8, AT = [57, 64, 71];
export function scrap(key, vel, how = {}, voice) {
  const { syllable = 0, skip = 0, lift = 4, words = WORD, hold } = how, base = AT.reduce((b, k) => Math.abs(k - key + lift) < Math.abs(b - key + lift) ? k : b), x = sung(`${base}.${words}.${whoIs(voice)}`, () => { const y = sing(words.map((ph, i) => ({ ph, t: .3 + i * EACH, d: EACH, key: base, vel: .62 })), { ...voice, seed: 31 }).x; return { y }; }).y, by = 2 ** ((key - base) / 12), a = (.3 + (syllable % words.length) * EACH + skip) * SR, n = Math.floor(Math.min(EACH + .1 - skip) * SR / by), o = new Float32Array(n);
  let kept = 0, wait = 0; for (let i = 0; i < n; i++) { const p = a + i * by, k = p | 0, v = (x[k] || 0) + ((x[k + 1] || 0) - (x[k] || 0)) * (p - k); if (hold && (wait -= hold / SR) > 0) o[i] = kept; else { kept = o[i] = v; wait += 1; } o[i] *= Math.min(1, i / 180, (n - i) / 900); } biquad(o, 'hp', 160, .7); return { l: o, r: o, release: .03 };
}
