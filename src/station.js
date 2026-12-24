// The keyboards every studio had around 2000: bright, wide, a little glassy. A hammered dulcimer, two pads, a crystal bell, synth brass, and a table of hand percussion.
import { SR, TAU, hz, clamp, lerp, dB, buf, rng, gauss, ring, noise, biquad, mix, body, resound } from './dsp.js';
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

/** The same instrument closer to the real one. touch: how long the push on the string lasts, in seconds. A hammer rests there for 2 to 4 ms, most of it hardly pressing. The longer, the rounder the treble. */
let board; function struck(key, vel, take, { touch, hit, sharp, fade, courses, knock }) {
  const r = rng(58000 + key), q = rng(58500 + key * 8 + take), hand = a => take ? gauss(q) * a : 0, f0 = hz(key), v = vel / 127, T = clamp(4.6 * 2 ** (-(key - 60) / 20), .9, 7.5) * fade, secs = clamp(T, 1.4, 6), l = buf(secs), R = buf(secs), B = 9e-5 * 2 ** ((key - 60) / 14), rest = touch * (1.35 - .6 * v) * 2 ** (-(key - 66) / 30), place = hit + hand(.006);
  for (let h = 1; h < 50; h++) { const f = f0 * h * Math.sqrt((1 + B * h * h) / (1 + B)); if (f > 13000) break; const x = f * rest, push = Math.abs(Math.abs(1 - 4 * x * x) < .02 ? Math.PI / 4 : Math.cos(Math.PI * x) / (1 - 4 * x * x)) + .05 / (1 + (x / 5) ** 2);   // a half-sine push, never quite as clean as the formula
    const a = Math.max(.06, Math.abs(Math.sin(Math.PI * h * place))) * push / h ** .35 / Math.sqrt(1 + (170 / f) ** 2) * dB(gauss(r) * 2.6 + hand(1.2)) * sharp ** Math.log2(h); if (a < 1e-4) continue; const t = 1 / (1 / T + 1.1 * (f / 3000) ** 1.4) * (.75 + .5 * r());
    for (let s = 0; s < courses; s++) { const c = s ? gauss(r) * .55 + (s % 2 ? .5 : -.5) : 0, g = a * (s ? .55 : 1), pan = clamp(.5 + (key - 72) * .006 + (r() - .5) * .35, .12, .88), p = r() * .5; ring(l, f * 2 ** (c / 1200), g * Math.sqrt(1 - pan), s ? t * 1.5 : t, { phase: p, rise: rest * .3 }); ring(R, f * 2 ** (c / 1200), g * Math.sqrt(pan), s ? t * 1.5 : t, { phase: p + (r() - .5) * .8, rise: rest * .3 }); } }
  const k = noise(q, .16, .05, { rise: .0008 }); for (const [f, w, g] of [[205, 4, 8], [330, 5, 7], [610, 5, 5], [1080, 4, 4]]) biquad(k, 'peak', f, w, g); biquad(k, 'lp', 1500 + 2600 * v, .7); biquad(k, 'hp', 120, .7); mix(l, k, knock * (.4 + v)); mix(R, k, knock * .9 * (.4 + v));
  resound(board ||= body(233, [[700, .16, .5], [2500, .11, .7], [16000, .06, .6]], 180), [l, R]); return { l, r: R, release: 1.5 };
}
const WOOD = { touch: .001, hit: .12, sharp: 1, fade: 1, courses: 3, knock: .2 }, PLUCKED = { touch: .0007, hit: .27, sharp: .86, fade: .85, courses: 2, knock: .13 };
export const dulcimer2 = (key, vel, take = 0) => struck(key, vel, take, WOOD);
/** With the pluck of a harp: struck further up the string, two strings to a note. */
export const dulcimer3 = (key, vel, take = 0) => struck(key, vel, take, PLUCKED);
/** As a sampler of the time played it: one recording for every five keys, sped up or slowed down for those between, so the wood changes size with the note. */
export function dulcimer4(key, vel) { const root = Math.round((key - 2) / 5) * 5 + 2, fast = 2 ** ((key - root) / 12), o = struck(root, vel > 80 ? 110 : 70, 0, { ...PLUCKED, touch: .0009, hit: .2, knock: .2 }), n = Math.floor(o.l.length / fast) - 2, at = x => { const y = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * fast, k = p | 0; y[i] = x[k] + (x[k + 1] - x[k]) * (p - k); } biquad(y, 'lp', 13500, .8); return y; }; return { l: at(o.l), r: at(o.r), release: 1.2 }; }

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

/** Brass without the beating of detuned copies. players: each wanders by itself, a few cents and never in circles. wood: a little of the bell's own colour. */
function horns(key, vel, { players, stray, air, attack }) {
  const f = hz(key), v = vel / 127, r = rng(59000 + key), n = 3 * SR, l = new Float32Array(n), R = new Float32Array(n), t = cycle(f * 1.03);
  for (let k = 0; k < players; k++) { const seat = players > 1 ? .2 + .6 * k / (players - 1) : .5, late = k * .004 * r() * SR, g = 1 / Math.sqrt(players); let p = r(), w = 0, z = 0; for (let i = 0; i < n; i++) { if (!(i & 63)) { w += (r() - .5) * .5 - w * .012; z += (w - z) * .05; } const s = i - late; if (s < 0) continue; p += f / SR * 2 ** ((z * stray - 45 * Math.exp(-s / SR / attack)) / 1200); const y = read(t, p) * g * Math.min(1, s / 300); l[i] += y * Math.sqrt(1 - seat); R[i] += y * Math.sqrt(seat); } }
  const top = lerp(1900, 6800, v); for (const b of [l, R]) { closing(b, s => f * .8 + top * (s < attack * 2 ? (s / attack / 2) ** .8 : .5 + .5 * Math.exp(-(s - attack * 2) / .22)), .08); biquad(b, 'peak', 1250, .9, 3.5); if (air) { const x = noise(r, .3, .12, { rise: .004 }); biquad(x, 'bp', 2200, .6); mix(b, x, air); } for (let i = 0; i < n; i++) b[i] *= Math.min(1, (n - i) / 9000); } return { l, r: R, release: .12 };
}
export const brass2 = (key, vel) => horns(key, vel, { players: 1, stray: 2, air: 0, attack: .018 });
export const brass3 = (key, vel) => horns(key, vel, { players: 3, stray: 5, air: .12, attack: .026 });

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
