// Electric guitars by physics: every string with its own stiffness and tension, a pick and a pickup at real distances from the bridge, and strings that ring as long as real ones. Clean and thin:
// the amplifier, the loudspeaker and the rooms are in fx.js. The older `crunch` and `clean` stay as they are. Numbers and sources: docs/research/space-and-guitars.md, section 7.
import { SR, TAU, FFT, hz, clamp, lerp, buf, rng, gauss, ring, together, noise, biquad, mix, wavetable } from './dsp.js';
import { GUITAR, STIFF, glide, lefthand, stringOf } from './frets.js';
const OPEN = GUITAR;
export { stringOf };
/** How far the tremolo arm moves each string, against the third. That they differ is what makes a chord loosen on the way down and lock on the way home. */
export const ARM = [1.19, .95, .74, 1, .62, .35];
/** Reads a sound a little late or early: late(seconds) in samples. */
const bent = (x, late) => { const o = new Float32Array(x.length); for (let i = 0; i < o.length; i++) { const p = i - late(i / SR), k = Math.floor(p), f = p - k; if (k < 1 || k + 2 >= x.length) { o[i] = x[Math.max(0, Math.min(x.length - 1, k))] || 0; continue; } const u = x[k - 1], v = x[k], w = x[k + 1], z = x[k + 2]; o[i] = v + .5 * f * (w - u + f * (2 * u - 5 * v + 4 * w - z + f * (3 * (v - w) + z - u))); } return o; };

/** One stroke. Below strength 75 the palm rests on the strings. how: { apart: how many cents each take is off, one flat, the next sharp, long: how long the strings ring, against real ones, neck: 0 for the pickup at the bridge, 1 for the one at the neck,
 *  string, fret: where the hand is, see frets.js, slack: half steps that the string is tuned down, touch: hammer, pull, slide (from: half steps, over: seconds) or dead, tone: Hz of the pickup's resonance, rise: seconds, for a volume knob that opens after the stroke } */
export function axe(key, vel, take = 0, held = 6, { apart = 3, long = 1, neck = 0, tone = 3300, rise = 0, string: s = stringOf(key), fret = Math.max(0, key - OPEN[s]), slack = 0, touch, from, over } = {}) {
  const v = vel / 127, mute = vel < 75, r = rng(61000 + Math.round(key) + take * 977), f = hz(key + ((take % 2 ? 1 : -1) + clamp(gauss(r), -2, 2) * .4) * apart / 100), cm = 64.8 * 2 ** (-fret / 12), secs = mute ? .7 : clamp(held + .4, .6, 14), l = buf(secs);
  const pick = (lerp(11, 6, v) + (r() - .5) * 3) / cm, pickup = lerp(4.5, 15.5, neck) / cm, B = STIFF[s] * 4 ** (fret / 12) * 2 ** (slack / 6), dead = lerp(.75, 1.15, rng(700 + Math.round(key))()), edge = lerp(2600, 6500, v), wound = s < 3 ? 2600 : 5200;
  const soft = lefthand[touch], T = fr => touch === 'dead' ? .1 / (1 + (fr / 900) ** 1.2) : mute ? .34 / (1 + (fr / 380) ** 1.2) : Math.min(18, 2.2 * 3000 / (1 + 180 / fr) / (1 + (fr / 4800) ** 2) / fr) * long * dead;
  together([l], () => { for (let h = 1; h * f < 7800; h++) { const fr = h * f * Math.sqrt(1 + B * h * h), a = (Math.abs(Math.sin(Math.PI * h * pick)) + .02) * (Math.abs(Math.sin(Math.PI * h * pickup)) + .05) / h ** .9 / (1 + (fr / edge) ** 2) / (1 + (fr / wound) ** 1.3) * 10 ** (gauss(r) * 1.5 / 20) * (soft ? soft(h, fr) : 1); ring(l, fr, a, T(fr), { rise: .0005, phase: h % 2 ? 0 : 1 }); if (!mute) ring(l, fr * 1.0004, a * .3, T(fr) * .75, { rise: .0005 }); } });
  if (!rise && !soft) { const click = noise(r, .02, .009); biquad(click, 'bp', 2900, .6); let pk = 0; for (let i = 0; i < 2000; i++) pk = Math.max(pk, Math.abs(l[i])); mix(l, click, pk * .3 * v); if (mute) ring(l, 108, pk * .5, .09, { rise: .002 }); }
  biquad(l, 'peak', tone, 2, 6); biquad(l, 'lp', 5600, .8); biquad(l, 'hp', 55, .7);
  const up = 12 * v * v / 1731 * .25 * SR, o = mute ? l : from ? glide(l, from, over) : bent(l, t => -up * (1 - Math.exp(-t / .25)));                 // a string struck hard starts sharp
  if (rise) for (let i = 0; i < o.length; i++) o[i] *= 1 - Math.exp(-((i / SR / rise) ** 2) * 3);
  return { l: o, r: o, release: rise ? .25 : .07 };
}

const tables = new Map();
/** One cycle of a string as the pickup hears it. kind: how the string is kept going. Three sizes an octave. */
function cycle(f, kind) {
  const zone = Math.ceil(Math.log2(f / 20) * 3), id = kind + zone; let t = tables.get(id); if (t) return t; const top = 9000 / (20 * 2 ** (zone / 3)), a = new Float64Array(Math.max(3, Math.min(400, Math.floor(top))) + 1);
  for (let h = 1; h < a.length; h++) { const fr = h * f, comb = Math.abs(Math.sin(Math.PI * h * .17)) + .12; a[h] = { bow: comb / h ** .75 / (1 + (fr / 4200) ** 2), soft: 1 / h ** 1.9 / (1 + (fr / 1500) ** 2), loop: comb / h ** 1.25 / (1 + (fr / 2600) ** 2), high: h === 2 ? 1 : h === 4 ? .3 : h === 1 ? .25 : .1 / h }[kind]; }
  let e = 0; for (const x of a) e += x * x; for (let h = 0; h < a.length; h++) a[h] /= Math.sqrt(e / 2); t = wavetable(a, rng(zone)); tables.set(id, t); return t;
}
const look = (t, p) => { p = (p - Math.floor(p)) * 2048; const i = p | 0; return t[i] + (t[i + 1] - t[i]) * (p - i); };
/** kinds of guitar notes that do not die: [dark table, bright table, seconds to come in, noise of the hair, how far the brightness wanders] */
const KEPT = { bowed: ['soft', 'bow', .24, .05, .35], endless: ['soft', 'loop', .34, 0, .3] };
export const HELD = Object.keys(KEPT);
/** A whole phrase on one string that is bowed, or kept going by a magnet. notes [{ t, d, key, vel }] in seconds; a note that begins where the last one ends is slid to. how: { rise, bright, feed: how readily a long note turns into its octave } */
export function kept(name, notes, seed = 1, { rise = 1, bright = 1, feed = 0 } = {}) {
  const [dark, light, come, hair, wander] = KEPT[name], last = notes.at(-1), off = .3, n = Math.ceil((last.t + last.d + off * 2.2) * SR), x = new Float32Array(n), r = rng(62000 + seed % 9973), w = Array.from({ length: 4 }, () => [r() * TAU, r() * .5 + .25]), slur = 1 - Math.exp(-1 / (.05 * SR)); let j = -1, pitch = notes[0].key, start = 0, since = 0, amp = 0, p = 0, dip = 0, A = null, C = null, H = null, seen = null, y1 = 0, y2 = 0;
  const e1 = 1 - Math.exp(-1 / (come * rise * SR / 2)), e2 = 1 - Math.exp(-1 / (off * SR / 3)); let slow = 0;
  for (let i = 0; i < n; i++) { const t = i / SR; while (j < notes.length - 1 && t >= notes[j + 1].t) { j++; const was = notes[j - 1]; since = t; if (!was || notes[j].t - was.t - was.d > .012) { start = t; pitch = notes[j].key; } else dip = 1; } if (j < 0) continue;
    const q = notes[j], on = t < q.t + q.d, age = t - since; pitch += (q.key - pitch) * slur; dip *= 1 - 1 / (.05 * SR);
    if (!(i & 15) || seen === null) { const c = pitch + (.045 * Math.sin(TAU * w[0][1] * t + w[0][0]) + .03 * Math.sin(TAU * 2.3 * w[1][1] * t + w[1][0])) + .09 * clamp((age - .5) / .6, 0, 1) * Math.sin(TAU * 4.9 * age); y1 = hz(c) / SR; y2 = .5 + wander * Math.sin(TAU * .6 * w[2][1] * t + w[2][0]); if (seen === null || Math.abs(c - seen) > .9) { const f = hz(c) * 1.06; A = cycle(f, dark); C = cycle(f, light); H = cycle(f, 'high'); seen = c; } }
    p += y1; if (p >= 1) p -= 1; const want = on ? (.35 + .65 * q.vel / 127) * (1 - .3 * dip) : 0; slow += (want - slow) * (on ? e1 : e2); amp += (slow - amp) * (on ? e1 * 2 : e2 * 2);
    const m = clamp(y2 * bright * amp * 1.3, 0, 1), turn = feed ? feed * clamp((age - 1.1) / 1.6, 0, 1) : 0; x[i] = (look(A, p) * (1 - m) + look(C, p) * m) * amp * (1 - .75 * turn) + (turn ? look(H, p) * amp * turn : 0); }
  if (hair) { const z = noise(r, n / SR, 1e6); biquad(z, 'bp', 2600, .5); let e = 0, k = 0; for (let i = 0; i < n; i++) { e += (Math.abs(x[i]) - e) * .002; k += (r() - .5) * .02 - k * .0004; x[i] += z[i] * e * hair * 9 * (1 + clamp(k, -.6, .6)); } }
  biquad(x, 'peak', 2400, 1.4, 4); biquad(x, 'lp', 5200, .8); biquad(x, 'hp', 70, .7); for (let i = 0; i < 400; i++) x[n - 1 - i] *= i / 400; return { l: x, r: x.slice() };
}
export const alone = name => (key, vel) => ({ ...kept(name, [{ t: 0, d: 3, key, vel }], 1), release: .3 });

/** A chord on many guitars that never dies: every harmonic is a narrow band of noise, so nothing in it repeats and nothing beats. how: { cents: how wide the bands are, 12 for one player, 25 for a crowd, 50 for fog, bright: Hz, rise: seconds } */
export function cloud(key, vel, take, held, { cents = 25, bright = 1500, rise = .5 } = {}) {
  const n = 1 << 17, f0 = hz(key), r = rng(63000 + key), re = new Float64Array(n), im = new Float64Array(n), top = bright * lerp(.7, 1.15, vel / 127);
  for (let h = 1; h * f0 < 9000; h++) { const c = h * f0, bw = (2 ** (cents / 1200) - 1) * c / 2 + .5, a = (Math.abs(Math.sin(Math.PI * h * .14)) + .25) / h ** .7 / (1 + (c / top) ** 2), lo = Math.max(1, Math.floor((c - 3 * bw) * n / SR)), hi = Math.ceil((c + 3 * bw) * n / SR), g = []; let e = 0; for (let k = lo; k <= hi; k++) { const x = (k * SR / n - c) / bw, y = Math.exp(-x * x); g.push(y); e += y * y; }
    for (let k = lo; k <= hi; k++) { const y = a * g[k - lo] / Math.sqrt(e), p = TAU * r(), q = TAU * r(), lr = y * Math.cos(p), li = y * Math.sin(p), rr = y * Math.cos(q), ri = y * Math.sin(q); re[k] += lr - ri; im[k] += li + rr; re[n - k] += lr + ri; im[n - k] += rr - li; } }
  new FFT(n).inverse(re, im); const A = Math.round(rise * SR), l = new Float32Array(A + n), R = new Float32Array(A + n); for (let i = 0; i < n; i++) { l[A + i] = re[i]; R[A + i] = im[i]; } for (let i = 0; i < A; i++) { const u = i / A, g = u * u * (3 - 2 * u); l[i] = re[n - A + i] * g; R[i] = im[n - A + i] * g; }
  return { l, r: R, loop: [A, A + n], release: 1.1 };
}
