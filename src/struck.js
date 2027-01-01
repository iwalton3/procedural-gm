// The plucked and struck instruments: harp, pizzicato strings, jazz bass, vibraphone, glockenspiel, timpani. The jazz bass and the vibraphone are fitted to tools/realstruck.py.
import { SR, hz, clamp, lerp, dB, buf, rng, gauss, ring, together, biquad, noise, mix, astray } from './dsp.js';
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
  together([l, R], () => { for (let h = 1; h < 60; h++) { const f = f0 * h * Math.sqrt(1 + B * h * h); if (f > 13000) break; const a = Math.max(.05, Math.abs(Math.sin(Math.PI * h * place))) / h / (1 + (f / soft) ** 2) * dB(HARP(f) + gauss(r) * 2 + h_(1)), t = 1 / (1 / T + 1.2 * (f / 2600) ** 2); pair(l, R, f, a, t, r, { split: f * .0003 * (1 + r()), pan: (r() - .5) * .3, phase: .2, rise: .0006 }); } });
  together([l, R], () => { for (const [up, h] of [[12, 1], [19, 1], [24, 1], [28, 1], [-12, 2], [7, 2], [36, 1]]) { const f = hz(key + up) * h; if (f > 5000 || key + up < 24) continue; for (const b of [l, R]) ring(b, f * 2 ** (gauss(r) * 1.4 / 1200), dB(-30 - up * .12 + gauss(r) * 2) * (1 + .5 * v), 5, { rise: .1 + .2 * r(), phase: r() * 6.3 }); } });
  const k = noise(r, .2, .07, { rise: .001 }); biquad(k, 'bp', 240, .8); const nail = noise(r, .03, .012); biquad(nail, 'bp', 2600, .6); mix(k, nail, .5 * v); const nk = .2 * (.4 + v) * clamp(2 ** ((key - 60) / 7), .6, 12); mix(l, k, nk); mix(R, k, nk * .9);
  return { l, r: R, release: 2.2 };
}

export function pizz(key, vel, take = 0) {
  // Five players who almost pluck together, and never twice alike. The body swallows the string's energy within a tenth of a second.
  const r = rng(21000 + key + take * 131), v = vel / 127, T = clamp(1.6 * 2 ** (-(key - 60) / 14), .45, 4.5), secs = clamp(T * .9, .7, 3), l = buf(secs), R = buf(secs), low = clamp((60 - key) / 8, 0, 1), soft = lerp(700, 2600, v ** 1.2) * clamp(2 ** ((key - 60) / 13), .22, 2);
  together([l, R], () => { for (let p = 0; p < 5; p++) {
    const f0 = hz(key) * 2 ** (gauss(r) * 3 / 1200), at = p ? r() * .016 : 0, pan = clamp((p - 2) * .3 + (r() - .5) * .2, -.8, .8), spot = .24 + .1 * r(), g = p ? .8 : 1;
    for (let h = 1; h < 45; h++) { const f = f0 * h; if (f > 11000) break; const body = lerp(VIOLIN(f), CELLO(f), low), a = g * Math.max(.06, Math.abs(Math.sin(Math.PI * h * spot))) / h / (1 + (f / soft) ** 1.6) * dB(body * .6 + gauss(r) * 2), t = 1 / (1 / T + (f / 1450) ** 1.9) * (.8 + .4 * r()); ring(l, f, a * (1 - pan * .7), t, { at, phase: .3 + r() * .3, rise: .0007 }); ring(R, f, a * (1 + pan * .7), t, { at, phase: .3 + r() * .6, rise: .0007 }); }
  } });
  const k = noise(r, .2, .06, { rise: .001 }); biquad(k, 'bp', lerp(330, 170, low), .9); const nail = noise(r, .03, .01); biquad(nail, 'bp', 2800, .5); mix(k, nail, .35 * v); const nk = .7 * (.4 + v) * clamp(2 ** ((key - 66) / 14), .6, 2); mix(l, k, nk); mix(R, k, nk * .94); return { l, r: R, release: .25 };
}

/** how: { spot: where it is plucked, times; dark: times; thump: the body, times; long: how long it sings, times; worn, whose: see astray() } */
export function upright(key, vel, take = 0, held = Infinity, { spot: at = 1, dark = 1, thump = 1, long: sings = 1, worn = 0, whose = 0 } = {}) {
  // One bass player, two fingers. A string swings two ways: across the top, which hands its energy to the body at once, and along it, which rings on. So a note thumps, then sings.
  const r = rng(24000 + key), h_ = hand(24000, key, take), f0 = hz(key) * astray(key, worn, whose), v = vel / 127, long = clamp(6.4 * 2 ** (-(key - 36) / 48), 4, 8) * sings, secs = Math.min(clamp(long * .7, 2.5, 5), held + .5), l = buf(secs), soft = lerp(170, 860, v ** 1.2) * (1 + h_(.1)) * dark, spot = (.27 + h_(.015)) * at;
  together([l], () => { for (let h = 1; h < 48; h++) {
    const f = f0 * h * Math.sqrt(1 + 2.4e-4 * h * h); if (f > 7000) break; const a = Math.sqrt(Math.sin(Math.PI * h * spot) ** 2 + .1) / h / (1 + (f / soft) ** 1.4) * dB(BASS(f) + gauss(r) * 1.5 + h_(1)), p = .3 + r() * .5;
    ring(l, f, a, 1 / (1 / 1.2 + (f / 800) ** 1.5), { phase: p, rise: .004 + (h < 3 ? .012 : 0) }); ring(l, f * (1 + .0006 * r()), a * .27 * (1 + h_(.2)) / (1 + (f / 800) ** 1.5), 1 / (1 / long + .5 * (f / 900) ** 1.5), { phase: p + .5 * r(), rise: .04 });
  } });
  const body = noise(r, .5, .45, { rise: .002 }); biquad(biquad(biquad(body, 'bp', 90, 1), 'lp', 400, .5), 'hp', 45, .7); mix(l, body, thump * 1.3 * (.4 + v)); const flesh = noise(r, .3, .25, { rise: .002 }); biquad(biquad(flesh, 'bp', 330, .6), 'lp', lerp(500, 1100, v), .5); mix(l, flesh, .3 * (.3 + v)); return { l, r: l.slice(), release: .14 };
}

export function vibes(key, vel, take = 0, held = Infinity, { motor } = {}) {
  // Aluminium bars tuned 1 : 4 : 10 over tubes, and a motor that turns discs in the tubes. Only the fundamental goes through a tube, so only the fundamental swells and thins.
  const r = rng(25000 + key), h_ = hand(25000, key, take), f = hz(key), v = vel / 127, T = 14 * 2 ** (-(key - 60) / 30), secs = Math.min(clamp(T * .62, 3, 9), held + .7), main = buf(secs), up = Math.max(0, key - 74), hit = dB(lerp(-13, 0, v ** 1.3));
  ring(main, f, 1, T, { rise: clamp(.012 * 2 ** (-(key - 60) / 12), .002, .02) }); const l = buf(secs), R = buf(secs), at = r() * 6.3 + take * 2.4; for (let i = 0; i < main.length; i++) { const p = 6.283185 * 4.8 * i / SR + at; l[i] = main[i] * (motor ? 1 : 1 + .2 * Math.sin(p)); R[i] = main[i] * (motor ? 1 : 1 + .2 * Math.sin(p - .5)); }
  for (const [m, level, t] of [[2, -42, T * .6], [4, -13 - 2.4 * up + h_(1.5), 5 * 2 ** (-(key - 60) / 9)], [10, 2 - 1.9 * Math.max(0, key - 55) + h_(2), .6 * 2 ** (-(key - 60) / 9)], [15.4, -12 - 3 * Math.max(0, key - 53), .5],
    /* the bar twisting */ [3.35 + gauss(r) * .06, -41 + h_(2), .9], [7.9 + gauss(r) * .4, -35 - .6 * Math.max(0, key - 60) + h_(2), .8]]) { const p = r() * 6.3, a = dB(level) * hit; ring(l, f * m, a, t, { phase: p }); ring(R, f * m, a, t, { phase: p + .4 }); }
  for (const b of [l, R]) { const c = noise(r, .4, .24); biquad(biquad(c, 'bp', 1300, .32), 'lp', 3400, .5); mix(b, c, .45 * hit); } return { l, r: R, release: .35, ...(motor && { bar: main }) };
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
