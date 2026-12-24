// The keyboards every studio had around 2000: bright, wide, a little glassy. A hammered dulcimer, two pads, a crystal bell, synth brass, and a table of hand percussion.
import { SR, TAU, hz, clamp, lerp, dB, buf, rng, gauss, ring, noise, biquad, mix } from './dsp.js';
import { ensemble, harmonics, bump } from './instruments.js';
import { cycle, read, closing } from './club.js';
import { bed, plate } from './drums.js';

/** Two light wooden hammers on courses of three steel strings, with nothing to damp them. Between a harpsichord and a piano: struck, but near the end of the string and with something hard. */
export function dulcimer(key, vel, take = 0) {
  const r = rng(51000 + key + take * 977), f0 = hz(key), v = vel / 127, T = clamp(5.5 * 2 ** (-(key - 60) / 17), .9, 9), secs = clamp(T * .8, 1.2, 6), l = buf(secs), R = buf(secs), hit = .105 + .02 * (r() - .5), B = 9e-5 * 2 ** ((key - 60) / 14), soft = lerp(2300, 6800, v);
  const tuned = [0, 1.7, -2.3].map(c => c + gauss(r) * .5);                             // cents. The three strings of a course never quite agree, and that is the shimmer
  for (let h = 1; h < 60; h++) { const f = f0 * h * Math.sqrt((1 + B * h * h) / (1 + B)); if (f > 15000) break;
    const a = Math.abs(Math.sin(Math.PI * h * hit)) / h ** .62 / Math.sqrt(1 + (260 / f) ** 2) / (1 + (f / soft) ** 2) ** .8 * dB(gauss(r) * 2.2); if (a < 1e-4) continue; const t = T * (.8 + .4 * r()) / (1 + (f / 3300) ** .9);
    tuned.forEach((c, s) => { const pan = clamp(.5 + (key - 72) * .007 + (s - 1) * .2, .1, .9), g = a * (s ? .75 : 1), ph = r() * .6; ring(l, f * 2 ** (c / 1200), g * Math.sqrt(1 - pan), s ? t * 1.25 : t, { phase: ph, rise: .0004 }); ring(R, f * 2 ** (c / 1200), g * Math.sqrt(pan), s ? t * 1.25 : t, { phase: ph + .4, rise: .0004 }); }); }
  const k = noise(r, .09, .028); for (const [f, q, g] of [[310, 5, 6], [540, 6, 5], [1150, 4, 4]]) biquad(k, 'peak', f, q, g); biquad(k, 'hp', 180, .7); biquad(k, 'lp', 2500 + 4500 * v, .7); mix(l, k, .22 * (.5 + v)); mix(R, k, .2 * (.5 + v)); return { l, r: R, release: 1.6 };
}

/** One more turn of the loop in front of it, so that something can ring over the pad for as long as that. */
function longer({ l, r, loop: [A, n] }) { const add = b => { const o = new Float32Array(2 * n - A); o.set(b); o.set(b.subarray(A), n); return o; }; return { l: add(l), r: add(r), loop: [n, 2 * n - A] }; }
const glass = (l, R, f, g, t, r) => { for (const [q, a, k] of [[1, 1, 1], [2, .3, .7], [3.53, .55, .5], [5.93, .3, .3], [8.21, .2, .2], [11.4, .1, .12]]) for (const [o, c] of [[l, -2.5], [R, 2.5]]) ring(o, f * q * 2 ** (c / 1200), g * a, t * k, { phase: r() * TAU, rise: .0015 }); };
/** A bell on top, a warm pad underneath. */
export function fantasy(key, vel) {
  const f = hz(key), v = vel / 127, r = rng(52000 + key), warm = c => harmonics(f, (h, fr) => (h % 2 ? 1 : .6) / h ** 1.05 / (1 + (fr / c) ** 2), 9000);
  const p = longer(ensemble(key, { seed: 52000 + key, voices: 8, spread: 7, vibHz: [.6, 1.1], vib: 5, drift: 2.5, attack: .28, width: 1.25, secs: 4, amps: () => warm(lerp(1300, 2600, v)), soft: () => warm(700) })), n = p.loop[0], l = p.l.subarray(0, n), R = p.r.subarray(0, n); glass(l, R, f * 2, 1.5 * (.4 + v), clamp(3.6 * 2 ** (-(key - 60) / 24), 1, 4), r); return { ...p, release: .7 };
}
/** Voices, strings and air, always slowly turning. */
export function halo(key, vel) {
  const f = hz(key), v = vel / 127, open = (c, a) => harmonics(f, (h, fr) => h ** -.75 * (.4 + a * bump(fr, 780, 240) + .7 * a * bump(fr, 1180, 300) + .55 * bump(fr, 2900, 700) + .5 * bump(fr, 6200, 2200)) / (1 + (fr / c) ** 3), 14000);
  const p = ensemble(key, { seed: 53000 + key, voices: 14, spread: 9, vibHz: [.4, 5], vib: 7, drift: 5, attack: .55, width: 1.3, secs: 5, amps: (r, k) => open(lerp(3800, 7500, v), k % 2 ? 1.6 : .3), soft: (r, k) => open(1600, k % 2 ? 1.6 : .3), breath: { level: .035, filters: [['hp', 3500, .7], ['lp', 11000, .7]] } });
  const L = p.loop[1] - p.loop[0]; for (const [b, z] of [[p.l, 0], [p.r, 1.9]]) for (let i = 0; i < b.length; i++) b[i] *= 1 + .16 * Math.sin(TAU * 2 * i / L + z) + .08 * Math.sin(TAU * 5 * i / L + z * 2); return { ...p, release: .9 };
}
export function crystal(key, vel) { const r = rng(54000 + key), v = vel / 127, l = buf(3.2), R = buf(3.2), f = hz(key); glass(l, R, f, .6 + .4 * v, clamp(3.4 * 2 ** (-(key - 72) / 20), .7, 4), r); for (const [o, s] of [[l, 1], [R, -1]]) ring(o, f * 4.01 * 2 ** (s * 4 / 1200), .3 * v, .5, { rise: .001 }); const t = noise(r, .02, .006); biquad(t, 'hp', 5000, .7); mix(l, t, .3 * v); mix(R, t, .3 * v); return { l, r: R, release: .8 }; }
/** Synth brass for stabs: every note opens, then settles. */
export function brass(key, vel) {
  const f = hz(key), v = vel / 127, r = rng(55000 + key), l = buf(3), R = buf(3), t = cycle(f); for (const [c, g, seat] of [[-9, .55, .15], [-3, .45, .7], [0, 1.2, .5], [4, .45, .3], [10, .55, .85]]) { const w = f * 2 ** (c / 1200) / SR, p = r(); let q = p; for (let i = 0; i < l.length; i++) { q += w * (1 - .012 * Math.exp(-i / SR / .02)); const y = read(t, q) * g; l[i] += y * Math.sqrt(1 - seat); R[i] += y * Math.sqrt(seat); } }
  const top = lerp(2600, 8500, v), rest = top * .42; for (const b of [l, R]) { closing(b, s => f + (s < .045 ? top * (s / .045) ** .7 : rest + (top - rest) * Math.exp(-(s - .045) / .16)), .22); for (let i = 0; i < b.length; i++) b[i] *= Math.min(1, i / 500) * Math.min(1, (b.length - i) / 9000); } return { l, r: R, release: .13 };
}

const skin = (o, r, f, t, slap) => { ring(o, f, 1, t, { rise: .0006 }); ring(o, f * 1.02, .4, t * .4); ring(o, f * 1.59, .32, t * .45); ring(o, f * 2.3, .2, t * .3); ring(o, f * 3.1, .1, t * .2); const n = noise(r, .05, .018); biquad(n, 'bp', slap ? 2600 : 1100, .7); mix(o, n, slap ? 1.1 : .5); }, bar = (o, f, g, t, at = 0) => { ring(o, f, g, t, { at }); ring(o, f * 2.756, g * .4, t * .5, { at }); ring(o, f * 5.4, g * .15, t * .25, { at }); };
const JINGLE = [0, 0, 0, [-34, .2], [-12, .22], [-2, .24], [0, .22]], BEADS = [0, 0, 0, [-30, .1], [-9, .1], [0, .1], [-3, .09]];
const chimes = down => (l, r, R) => { const n = 32; for (let i = 0; i < n; i++) { const u = down ? i / n : 1 - i / n, f = 6200 * 2 ** (-u * 1.75) * (1 + .012 * gauss(r)), at = (i + .5 * r()) * .042 * (1 + .5 * i / n), g = (.6 + .5 * r()) * .5, p = .15 + .7 * u; bar(l, f, g * Math.sqrt(1 - p), 2.4 - u * .3, at); bar(R, f, g * Math.sqrt(p), 2.4 - u * .3, at); } };
/** key: [seconds, make(left, random, right), level dB, seat 0..1]. A piece that fills only the left buffer is panned to its seat. */
const HANDS = {
  54: [.5, (o, r) => { bed(o, r, JINGLE, .8); bed(o, r, JINGLE, .35, { at: .018 }); plate(o, r, JINGLE, 4600, 60, 1); }, -11, .62], 70: [.18, (o, r) => bed(o, r, BEADS, 1, { rise: .016 }), -13, .32], 82: [.2, (o, r) => { bed(o, r, BEADS, .6, { rise: .02 }); bed(o, r, BEADS, 1, { at: .045, rise: .004 }); }, -13, .32],
  60: [.4, (o, r) => skin(o, r, 392, .22), -6, .6], 61: [.45, (o, r) => skin(o, r, 294, .26), -6, .66], 62: [.3, (o, r) => skin(o, r, 262, .1, true), -5, .4], 63: [.7, (o, r) => skin(o, r, 247, .42), -5, .4], 64: [.8, (o, r) => skin(o, r, 175, .5), -4, .34],
  65: [.9, (o, r) => { skin(o, r, 415, .45, true); bar(o, 1240, .2, .25); }, -6, .3], 66: [1, (o, r) => { skin(o, r, 311, .55, true); bar(o, 930, .2, .28); }, -6, .36], 75: [.2, o => bar(o, 2450, 1, .09), -9, .55], 76: [.2, o => { ring(o, 1180, 1, .08); ring(o, 2120, .4, .05); }, -8, .58], 77: [.25, o => { ring(o, 790, 1, .1); ring(o, 1480, .4, .06); }, -8, .46],
  81: [2.6, o => { for (const [f, a] of [[3860, .5], [5230, 1], [7480, .7], [9900, .5], [12400, .3]]) ring(o, f, a, 2.4); }, -14, .7], 83: [1, (o, r) => { for (const at of [0, .03, .07]) for (let i = 0; i < 9; i++) ring(o, 5200 * (1 + i * .13 + .02 * r()), .3, .4, { at }); }, -15, .64], 84: [3.9, chimes(true), -9], 85: [3.9, chimes(false), -9],
};
export const HAND_KEYS = Object.keys(HANDS).map(Number);
export function hands(key, vel, variant = 0) {
  const [secs, make, level, seat] = HANDS[key], r = rng(56000 + key + variant * 131), v = vel / 127, o = buf(secs), R = buf(secs); r.fixed = rng(57000 + key); r.loose = variant ? 1 : 0; make(o, r, R); let l = o, rr = R; if (seat !== undefined) { l = o.map(x => x * Math.sqrt(1 - seat) * 1.18); rr = o.map(x => x * Math.sqrt(seat) * 1.18); }
  let pk = 0; for (const b of [l, rr]) { if (v < .75) biquad(b, 'lp', 3000 + 18000 * v, .6); for (const x of b) pk = Math.max(pk, Math.abs(x)); } const g = dB(level) * .84 / pk, n = o.length, fade = Math.round(Math.min(.3, secs * .15) * SR); for (const b of [l, rr]) for (let i = 0; i < n; i++) b[i] *= g * clamp((n - 1 - i) / fade, 0, 1); return { l, r: rr, release: 3, oneShot: true, choke: 0 };
}
