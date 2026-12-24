// The orchestra's plucked and struck instruments: harp, pizzicato strings, glockenspiel, timpani.
import { SR, hz, clamp, lerp, dB, buf, rng, gauss, ring, biquad, noise, mix } from './dsp.js';
import { VIOLIN, CELLO, BASS, through } from './solo.js';

const pair = (l, R, f, a, t, r, { split = .5, pan = 0, rise = 0, phase = 0 } = {}) => {     // every string and skin swings two ways at slightly different pitch
  ring(l, f, a * (1 - pan), t, { phase, rise }); ring(R, f, a * (1 + pan), t, { phase: phase + (r() - .5) * .8, rise });
  ring(l, f + split, a * .3, t * 1.6, { phase: r() * 6.3, rise }); ring(R, f + split, a * .3, t * 1.6, { phase: r() * 6.3, rise });
};
const HARP = through([[60, -18], [110, -8], [200, 0], [400, 2], [800, 0], [1500, 3], [3000, 0], [6000, -8], [12000, -20]]);
/** Every take after 0 is the same string or skin, struck in a slightly different place and way. */
const hand = (id, key, take) => { const q = rng(id + 500 + key * 8 + take); return a => take ? gauss(q) * a : 0; };
export function harp(key, vel, take = 0) {
  const h_ = hand(20000, key, take), place = .455 + h_(.012), flesh = 1 + h_(.09);
  // Plucked near the middle, so even harmonics are weak. No dampers: every other string is free to join in.
  const r = rng(20000 + key), f0 = hz(key), v = vel / 127, T = clamp(5.6 * 2 ** (-(key - 60) / 40), 2.4, 8.5), secs = clamp(T * .95, 2.4, 7), l = buf(secs), R = buf(secs), soft = flesh * lerp(300, 950, v ** 1.3) * clamp(2 ** ((key - 60) / 13), .75, 4), B = 5e-5 * 2 ** ((key - 60) / 12);
  for (let h = 1; h < 60; h++) { const f = f0 * h * Math.sqrt(1 + B * h * h); if (f > 13000) break; const a = Math.max(.05, Math.abs(Math.sin(Math.PI * h * place))) / h / (1 + (f / soft) ** 2) * dB(HARP(f) + gauss(r) * 2 + h_(1)), t = 1 / (1 / T + 1.2 * (f / 2600) ** 2); pair(l, R, f, a, t, r, { split: f * .0003 * (1 + r()), pan: (r() - .5) * .3, phase: .2, rise: .0006 }); }
  for (const [up, h] of [[12, 1], [19, 1], [24, 1], [28, 1], [-12, 2], [7, 2], [36, 1]]) { const f = hz(key + up) * h; if (f > 5000 || key + up < 24) continue; for (const b of [l, R]) ring(b, f * 2 ** (gauss(r) * 1.4 / 1200), dB(-30 - up * .12 + gauss(r) * 2) * (1 + .5 * v), 5, { rise: .1 + .2 * r(), phase: r() * 6.3 }); }
  const k = noise(r, .2, .07, { rise: .001 }); biquad(k, 'bp', 240, .8); const nail = noise(r, .03, .012); biquad(nail, 'bp', 2600, .6); mix(k, nail, .5 * v); const nk = .2 * (.4 + v) * clamp(2 ** ((key - 60) / 7), .6, 12); mix(l, k, nk); mix(R, k, nk * .9);
  return { l, r: R, release: 2.2 };
}

export function pizz(key, vel, take = 0) {
  // Five players who almost pluck together, and never twice alike. The body swallows the string's energy within a tenth of a second.
  const r = rng(21000 + key + take * 131), v = vel / 127, T = clamp(1.6 * 2 ** (-(key - 60) / 14), .45, 4.5), secs = clamp(T * .9, .7, 3), l = buf(secs), R = buf(secs), low = clamp((60 - key) / 8, 0, 1), soft = lerp(700, 2600, v ** 1.2) * clamp(2 ** ((key - 60) / 13), .22, 2);
  for (let p = 0; p < 5; p++) {
    const f0 = hz(key) * 2 ** (gauss(r) * 3 / 1200), at = p ? r() * .016 : 0, pan = clamp((p - 2) * .3 + (r() - .5) * .2, -.8, .8), spot = .24 + .1 * r(), g = p ? .8 : 1;
    for (let h = 1; h < 45; h++) { const f = f0 * h; if (f > 11000) break; const body = lerp(VIOLIN(f), CELLO(f), low), a = g * Math.max(.06, Math.abs(Math.sin(Math.PI * h * spot))) / h / (1 + (f / soft) ** 1.6) * dB(body * .6 + gauss(r) * 2), t = 1 / (1 / T + (f / 1450) ** 1.9) * (.8 + .4 * r()); ring(l, f, a * (1 - pan * .7), t, { at, phase: .3 + r() * .3, rise: .0007 }); ring(R, f, a * (1 + pan * .7), t, { at, phase: .3 + r() * .6, rise: .0007 }); }
  }
  const k = noise(r, .2, .06, { rise: .001 }); biquad(k, 'bp', lerp(330, 170, low), .9); const nail = noise(r, .03, .01); biquad(nail, 'bp', 2800, .5); mix(k, nail, .35 * v); const nk = .7 * (.4 + v) * clamp(2 ** ((key - 66) / 14), .6, 2); mix(l, k, nk); mix(R, k, nk * .94); return { l, r: R, release: .25 };
}

export function upright(key, vel, take = 0) {
  // One bass player, two fingers. The string growls against the fingerboard as it starts and blooms before it fades.
  const r = rng(24000 + key), h_ = hand(24000, key, take), f0 = hz(key), v = vel / 127, T = clamp(3.4 * 2 ** (-(key - 36) / 18), .9, 5), secs = clamp(T * .8, .9, 3.6), l = buf(secs), soft = lerp(260, 900, v ** 1.2) * (1 + h_(.1)), spot = .27 + h_(.015);
  for (let h = 1; h < 40; h++) { const f = f0 * h * Math.sqrt(1 + 6e-5 * h * h); if (f > 6000) break; const a = Math.max(.07, Math.abs(Math.sin(Math.PI * h * spot))) / h / (1 + (f / soft) ** 1.7) * dB(BASS(f) * .55 + gauss(r) * 1.5 + h_(1)), t = 1 / (1 / T + (f / 1300) ** 1.7); ring(l, f, a, t, { phase: .3 + r() * .5, rise: .004 + (h < 3 ? .012 : 0) }); }
  const k = noise(r, .15, .05, { rise: .001 }); biquad(k, 'bp', 150, .9); mix(l, k, .5 * (.4 + v)); const nail = noise(r, .03, .012); biquad(nail, 'bp', 1500, .6); mix(l, nail, .2 * v); return { l, r: l.slice(), release: .14 };
}

export function vibes(key, vel, take = 0) {
  // Aluminium bars tuned 1 : 4 : 10 over tubes whose turning discs open and close, so the note swells and thins 5 times a second.
  const r = rng(25000 + key), h_ = hand(25000, key, take), f = hz(key), v = vel / 127, T = clamp(9 * 2 ** (-(key - 60) / 16), 2, 12), secs = clamp(T * .75, 2, 6.5), l = buf(secs), low = 2 ** (-(key - 60) / 12);
  ring(l, f, 1, T, { rise: .0015 }); ring(l, f * 1.0006, .12, T * 1.3, { rise: .002, phase: r() * 6 }); ring(l, f * 3.99, dB(lerp(-30, -14, v) + h_(1.5)) * clamp(low, .3, 1.5), T * .22, { phase: 1 }); ring(l, f * 10.1, dB(lerp(-40, -20, v) + h_(2)) * clamp(low, .2, 1.6), T * .06, { phase: 2 });
  const c = noise(r, .04, .012); biquad(c, 'bp', clamp(500 + key * 12, 700, 1800), .7); mix(l, c, .12 * (.3 + v)); const R = l.slice(), at = r() * 6.3; for (let i = 0; i < l.length; i++) { const m = .16 * Math.sin(6.283185 * 5.1 * i / SR + at); l[i] *= 1 + m; R[i] *= 1 + m * .8; } return { l, r: R, release: .35 };
}

export function glock(key, vel, take = 0) {
  // A steel bar held at its two still points. Real bars put the overtones near 2.93, 5.6 and 9.4 times the pitch (measured on the Iowa bells).
  const r = rng(22000 + key), h_ = hand(22000, key, take), f = hz(key), v = vel / 127, T = clamp(9 * 2 ** (-Math.max(0, key - 95) / 7), 1, 9), secs = clamp(T * .7, 1.2, 5), l = buf(secs), R = buf(secs);
  pair(l, R, f, 1, T, r, { split: .35, rise: .0004 }); for (const [m, soft, loud, t] of [[2.93, -36, -19, .45], [5.6, -34, -7, .24], [9.4, -52, -27, .12]]) pair(l, R, f * m, dB(lerp(soft, loud, v) + h_(2.2)), t * clamp(2 ** (-(key - 88) / 24), .5, 2), r, { split: 2, pan: (r() - .5) * .3, phase: r() * 6 });
  const c = noise(r, .02, .006); biquad(c, 'bp', 5200, .6); mix(l, c, .16 * v); mix(R, c, .16 * v); return { l, r: R, release: 1.6 };
}

export function timpani(key, vel, take = 0) {
  // A skin over a kettle. The air inside pulls its first modes to nearly 1 : 1.5 : 2 : 2.44 : 2.9, which is why a drum can carry a pitch.
  const r = rng(23000 + key), h_ = hand(23000, key, take), f = hz(key), v = vel / 127, k = clamp(2 ** (-(key - 45) / 24), .6, 1.6), l = buf(4.2 * k), R = buf(4.2 * k), bright = lerp(-9, 0, v ** .8);
  for (const [m, a, t] of [[1, 0, 2.9], [1.5, -3, 3.1], [1.985, -7, 2.4], [2.44, -11, 2], [2.89, -14, 1.7], [3.36, -18, 1.3], [.85, -3, .32], [1.72, -8, .22], [2.72, -11, .16], [3.8, -15, .14], [4.6, -18, .12]]) pair(l, R, f * m, dB(a + bright * clamp(m - 1, 0, 3) + gauss(r) * .8 + h_(1.6)), t * k, r, { split: .18 + .3 * r(), pan: (r() - .5) * .35, rise: .0012, phase: .2 });
  ring(l, f * 1.012, .35 * v, .16); ring(R, f * 1.012, .35 * v, .16);                                                            // a hard blow stretches the skin for a moment
  const n = noise(r, .5, .2, { rise: .0015 }); biquad(n, 'lp', lerp(260, 900, v), .7); biquad(n, 'hp', 60, .7); mix(l, n, 1.1 * (.3 + v)); const n2 = noise(r, .5, .2, { rise: .0015 }); biquad(n2, 'lp', lerp(260, 900, v), .7); biquad(n2, 'hp', 60, .7); mix(R, n2, 1.1 * (.3 + v));
  return { l, r: R, release: 1.1 };
}
