// Each instrument: (key, vel) -> { l, r, loop?: [start, end], release }.
// `vel` changes the TIMBRE only. The caller applies loudness, as a SoundFont player does.
import { fast } from './fast.js';
import { SR, TAU, hz, clamp, lerp, dB, buf, rng, gauss, ring, together, biquad, noise, mix, wavetable, astray } from './dsp.js';
import { glide, gut, lefthand } from './frets.js';

const seedOf = (id, key) => id * 1000 + key;

// ---------------------------------------------------------------- struck and plucked: additive, modal, waveguide

export function piano(key, vel) {
  const r = rng(seedOf(1, key)), f0 = hz(key) * 2 ** ((key - 60) * .2 / 1200), v = vel / 127;
  const B = 3.1e-4 * 2 ** ((key - 60) * .14) + 7e-5 * 2 ** (-(key - 33) / 9);      // stiffness: partials run sharp
  const T1 = clamp(2.6 * 2 ** (-(key - 60) / 18), .35, 8), T2 = T1 * 5;             // fast decay, then the slow "aftersound"
  const secs = clamp(T2 * .7, 1.2, 9), l = buf(secs), R = buf(secs);
  const slope = lerp(21, 6.2, v ** .8), strings = key < 32 ? 1 : key < 44 ? 2 : 3, tail = dB(-13 - clamp((60 - key) * .1, -4, 4));
  const rise = clamp(.0035 * 2 ** (-(key - 48) / 24), .0008, .006);
  together([l, R], () => { for (let n = 1; n < 90; n++) {
    const f = f0 * n * Math.sqrt((1 + B * n * n) / (1 + B)); if (f > 14000) break;
    const comb = .13 + .87 * Math.abs(Math.sin(Math.PI * n / 8.3));                  // hammer strikes ~1/8 along the string
    const board = 1 / Math.sqrt(1 + (120 / f) ** 4);                                // the soundboard barely moves at very low f
    const roll = f < 3000 ? -slope * f / 1000 : -slope * (3 + 1.9 * Math.log(f / 3000));
    const a = comb * board * dB(roll + gauss(r) * 2.4) / n ** clamp(.25 + (key - 48) * .035, .25, 1); if (a < 2e-5) continue;
    const t = T1 * (.75 + .7 * r()) / (1 + f / 5200), pan = .5 + clamp((key - 64) * .004, -.14, .14) + (r() - .5) * .22, ph = r() * TAU;
    for (let s = 0; s < strings; s++) {
      const det = 2 ** ((s ? (s === 1 ? 1 : -1) * (.35 + .5 * r()) : 0) / 1200), main = s === 0;
      const g = a * (main ? 1 : tail * (.7 + .6 * r())), d = main ? t : t * T2 / T1, p = ph + (main ? 0 : (r() - .5) * 1.2);
      ring(l, f * det, g * Math.sqrt(1 - pan), d, { phase: p, rise }); ring(R, f * det, g * Math.sqrt(pan), d, { phase: p + (r() - .5) * .7, rise });
    }
  } });
  // the knock: hammer, key bed and soundboard, much more obvious in the treble
  const k = noise(r, .25, .11, { rise: .001 }); biquad(k, 'lp', 700 + 1500 * v, .6); biquad(k, 'hp', 90, .7); biquad(k, 'peak', 135, 1.4, 9);
  const kg = .13 * (.5 + v) * clamp(2 ** ((key - 60) / 18), .5, 3); mix(l, k, kg); mix(R, k, kg * .92);
  return { l, r: R, release: key > 88 ? 1.2 : .22 };
}

/** how: { side: how far the tine stands beside the pickup, times; hit: how hard the hammer drives it, times; bell: how much of the short high partials; dark: where the treble ends, times; worn: cents by which some keys are off } */
export function epiano(key, vel, take, held, { side = 1, hit = 1, bell = 1, dark = 1, worn = 0, whose = 0 } = {}) {
  // A tine swinging in front of a magnetic pickup. The tone is nearly a pure sine; the uneven magnetic field
  // is what adds harmonics, so harder playing barks and every note mellows as it fades.
  const r = rng(seedOf(2, key)), f = hz(key) * astray(key, worn, whose), v = vel / 127, T = clamp(12 * 2 ** (-(key - 60) / 15), 1.4, 15);
  const secs = clamp(T * .55, 1.5, 7), n = Math.ceil(secs * SR), x = new Float32Array(n), l = new Float32Array(n);
  const swing = (.42 + .6 * v ** 1.4) * clamp(2 ** (-(key - 60) / (key > 60 ? 11 : 15)), .1, 3.2) * hit, off = (.4 + .1 * (r() - .5)) * side;
  ring(x, f, swing, T, { rise: .0012 });
  ring(x, f * 6.27, bell * .035 * (.3 + v) * clamp(2 ** (-(key - 60) / 9), .02, 1.6), .55); ring(x, f * 17.55, bell * .012 * v * clamp(2 ** (-(key - 60) / 9), .02, 1.6), .16);
  let last = 1 / (1 + off * off);
  for (let i = 0; i < n; i++) { const d = x[i] + off, y = 1 / (1 + d * d); l[i] = (y - last) * SR / (TAU * f); last = y; }
  const th = noise(r, .08, .035); biquad(th, 'lp', 900, .7); biquad(th, 'hp', 120, .7); mix(l, th, .05 * (.4 + v));
  biquad(l, 'lp', 5200 * dark, .6); biquad(l, 'peak', 220, .7, 2);
  return { l, r: l.slice(), release: .18 };
}

export function marimba(key, vel, take = 0) {
  const r = rng(seedOf(3, key) + take * 977), stray = a => take ? (r() - .5) * 2 * a : 0, f = hz(key), v = vel / 127, T = clamp(1.6 * 2 ** (-(key - 60) / 14), .25, 4.5);
  const secs = clamp(T * 1.1, .5, 4), l = buf(secs), low = 2 ** (-(key - 60) / 12);
  const build = clamp(.006 * low, .001, .02);                                        // the tube under the bar takes a moment to speak
  ring(l, f, 1, T, { rise: build });
  ring(l, f * 3.98, dB(lerp(-24, -11, v) + stray(3)) * clamp(low, .35, 1.6), T * .4, { phase: .6 });
  ring(l, f * 9.9, dB(lerp(-29, -13, v) + stray(3.5)) * clamp(low ** 1.2, .2, 2.2), T * .17, { phase: 1.1 });
  ring(l, f * 17.6, dB(-36 + 8 * v) * clamp(low, .1, 2), T * .05);
  const c = noise(r, .06, .022); biquad(c, 'bp', clamp(420 + key * 9, 500, 1500), .8); mix(l, c, .16 * (.4 + v));
  return { l, r: l.slice(), release: .5 };
}

export function guitar(key, vel, take = 0, held, how) {
  // Digital waveguide: a pluck shape circulating in a delay line, losing a little treble on every trip.
  const r = rng(seedOf(4, key) + take * 977), flesh = take ? .85 + .3 * r() : 1, f0 = hz(key), v = vel / 127, secs = clamp(6.5 * 2 ** (-(key - 40) / 26), 1.6, 6.5), n = Math.ceil(secs * SR), out = new Float32Array(n);
  const left = !!lefthand[how?.touch], e = gut(key, how), hit = .23 + .03 * r() + (take ? (r() - .5) * .05 : 0), beta = e ? Math.min(hit * e.near, 1 - hit * e.near) : hit, fHi = 2600, tLo = clamp(5.6 * 2 ** (-(key - 40) / 38), 1, 6), tHi = .75 * clamp(2 ** (-(key - 60) / 40), .6, 1.4);
  for (let pol = 0; pol < 2; pol++) {                                                 // the string swings in two planes that decay differently
    const f = f0 * 2 ** ((pol ? .8 : 0) / 1200); let T = tLo * (pol ? 1.7 : .75);
    if (e) T = e.longer(f, T); const want = 10 ** (-3 / (f * (e ? e.longer(fHi, tHi) : tHi))) / 10 ** (-3 / (f * T)), mag = (a, w) => (1 - a) / Math.sqrt(1 + a * a - 2 * a * Math.cos(w));
    const w0 = TAU * f / SR, w1 = TAU * Math.max(fHi, f * 3) / SR; let lo = 0, hi = .98;
    for (let i = 0; i < 40; i++) { const a = (lo + hi) / 2; mag(a, w1) / mag(a, w0) > want ? lo = a : hi = a; }
    const a = lo, g = 10 ** (-3 / (f * T)) / mag(a, w0), delay = Math.atan2(a * Math.sin(w0), 1 - a * Math.cos(w0)) / w0;
    const len = SR / f - delay, N = Math.floor(len - .3), fr = len - N, ap = (1 - fr) / (1 + fr);
    const line = new Float32Array(N), W = Math.max(2, Math.round(beta * N));
    for (let i = 0; i < N; i++) line[i] = (i < W ? 1 - W / N : -W / N) + (r() - .5) * .12;
    // finger flesh rounds the corners; run the smoother twice round so the period stays seamless
    const sm = 1 - Math.exp(-TAU * flesh * (left ? .45 : 1) * lerp(800, 2800, v) * clamp(f0 / 220, .5, 4.5) / SR); for (let k = 0; k < 2; k++) { let s = 0; for (let i = 0; i < 2 * N; i++) { s += (line[i % N] - s) * sm; if (i >= N) line[i - N] = s; } }
    let p = 0, z = 0, xi = 0, yo = 0; const G = pol ? .38 : 1;
    for (let i = 0; i < n; i++) { const o = line[p]; out[i] += o * G; z = (1 - a) * o * g + a * z; const y = ap * z + xi - ap * yo; xi = z; yo = y; line[p] = y; if (++p === N) p = 0; }
  }
  const dry = out.slice(); for (let i = 0; i < n; i++) out[i] *= .35;                  // body: air, top plate and back resonances
  for (const [f, q, g] of [[104, 9, .75], [196, 11, 1], [262, 12, .5], [398, 10, .55], [560, 9, .32], [780, 7, .25], [1150, 4, .2]]) mix(out, biquad(dry.slice(), 'bp', f, q), g);
  const t = noise(r, .3, .16); biquad(t, 'bp', 125, 1.3); mix(out, t, (left ? .15 : .55) * (.3 + v)); const nail = noise(r, .05, .02); biquad(nail, 'bp', 3400, .5); if (!left) mix(out, nail, .16 * v * clamp(2 ** ((key - 60) / 12), .5, 3));
  if (left) { for (let i = 0; i < 220; i++) out[i] *= i / 220; if (how.from) out.set(glide(out, how.from, how.over)); }
  biquad(out, 'hp', 70, .7); const R = out.slice(); biquad(R, 'peak', 700, .8, 1.2); biquad(out, 'peak', 1500, .8, .8);
  return { l: out, r: R, release: .16 };
}

// ---------------------------------------------------------------- sustained: exactly periodic, so the loop has no seam

export function organ(key, vel) {
  const r = rng(seedOf(5, key)), f = hz(key), cycles = 2 * Math.round(f * 2.7 / 2), L = Math.round(cycles / f * SR), A = Math.round(.75 * SR), n = A + L;
  // drawbar -> [harmonic, level 0..8]. Upper drawbars fold back an octave when they would run off the top, as on the real thing.
  const bars = [[.5, 7], [1.5, 6], [1, 8], [2, 5], [3, 3], [4, 3], [6, 1], [8, 2]], horn = new Float32Array(L + 1), drum = new Float32Array(L + 1);
  const each = (h, amp, to) => { const c = Math.round(cycles * h), p = r() * TAU, w = TAU * c / L; for (let i = 0; i < L; i++) to[i] += amp * Math.sin(w * i + p); };
  for (let [h, lev] of bars) { while (h * f > 5900) h /= 2; const a = dB((lev - 8) * 3); each(h, a, h * f > 700 ? horn : drum); each(h * 2, a * .012, horn); each(h * 3, a * .008, horn); }
  horn[L] = horn[0]; drum[L] = drum[0];
  const l = new Float32Array(n), R = new Float32Array(n), at = (b, x) => { x = ((x % L) + L) % L; const i = x | 0; return b[i] + (b[i + 1] - b[i]) * (x - i); };
  for (let i = 0; i < n; i++) for (const [o, mic] of [[l, 0], [R, 1.75]]) {             // rotating speaker, slow: 2 horn turns per loop, 1 drum turn
    const h = TAU * 2 * i / L + mic, d = -TAU * i / L + mic;
    o[i] = at(horn, i + 15 * Math.sin(h)) * (1 + .26 * Math.cos(h)) + at(drum, i + 7 * Math.sin(d)) * (1 + .12 * Math.cos(d));
  }
  const pc = new Float32Array(A); ring(pc, f * 2, .55 * vel / 127, .42, { rise: .001 });
  const click = noise(r, .02, .007); biquad(click, 'bp', 2200, .6); mix(pc, click, .5);
  const q = Math.round(.004 * SR); for (let i = 0; i < q; i++) { l[i] *= i / q; R[i] *= i / q; }
  mix(l, pc, 1); mix(R, pc, .9);
  for (const b of [l, R]) for (let i = 0; i < n; i++) b[i] = Math.tanh(b[i] * .33) * 3;   // a warm valve preamp
  for (const b of [l, R]) { let m = 0; for (let i = A; i < n; i++) m += b[i] / L; for (let i = 0; i < n; i++) b[i] -= m * Math.min(1, i / q); }   // which leaves a DC offset
  return { l, r: R, loop: [A, n], release: .05 };
}

/** A section of players or singers. Every wobble completes whole cycles in L samples, which is what makes the loop seamless. */
export function ensemble(key, { seed, voices, spread, vibHz, vib, drift, amps, soft, attack, width, secs = 4, breath }) {
  const r = rng(seed), f = hz(key), L = Math.round(secs * SR), A = Math.round(Math.max(.9, attack * 3.2) * SR), n = A + L, l = new Float32Array(n), R = new Float32Array(n);
  const room = fast.fits(n * 8 + A * 4 + 20000) && fast.enter(), F = room && { l: fast.f32(n).fill(0), r: fast.f32(n).fill(0), full: fast.f32(2049), dull: fast.f32(2049), rot: fast.f64(40), env: fast.f32(A + 2) };
  for (let k = 0; k < voices; k++) {
    const cyc = Math.round(f * 2 ** (gauss(r) * spread / 1200) * secs), full = wavetable(amps(r, k), r), dull = wavetable(soft(r, k), r), M = 2048;
    const wob = []; const add = (rate, cents) => { const m = Math.max(1, Math.round(rate * secs)); wob.push([TAU * m / L, f * secs * (2 ** (cents / 1200) - 1) / (TAU * m), r() * TAU]); };
    const vr = lerp(vibHz[0], vibHz[1], r()), vd = vib * (.6 + .8 * r()); add(vr, vd * .75); add(vr + .5, vd * .35); add(vr - .5, vd * .35); add(.5, drift); add(1.25, drift * .7); add(2.5, drift * .4);
    const am = [TAU * Math.round(lerp(1, 4, r())) / L, TAU * Math.round(lerp(5, 11, r())) / L, r() * TAU, r() * TAU];
    const pan = clamp(.5 + ((k + .5) / voices - .5) * width, .04, .96), gl = Math.sqrt(1 - pan), gr = Math.sqrt(pan), t0 = r() * .05, at = attack * (.7 + .6 * r()), p0 = r();
    // eight slow sines, as pointers that turn a little with every sample: computing the sines themselves took most of the time of a whole song
    const N = 8, all = [...wob, [am[0], .13, am[2]], [am[1], .09, am[3]]], first = Math.floor(t0 * SR) + 1, si = new Float64Array(N), co = new Float64Array(N), sw = new Float64Array(N), cw = new Float64Array(N), deep = new Float64Array(N); all.forEach(([w, a, q], j) => { si[j] = Math.sin(w * first + q); co[j] = Math.cos(w * first + q); sw[j] = Math.sin(w); cw[j] = Math.cos(w); deep[j] = a; });
    if (F) { F.full.set(full); F.dull.set(dull); for (let j = 0; j < 8; j++) { F.rot[j] = si[j]; F.rot[8 + j] = co[j]; F.rot[16 + j] = sw[j]; F.rot[24 + j] = cw[j]; F.rot[32 + j] = deep[j]; } fast.run.speak(F.env.byteOffset, first, A, 1 / SR / at, -t0 / at);
      fast.run.pad(F.l.byteOffset, F.r.byteOffset, F.full.byteOffset, F.dull.byteOffset, F.rot.byteOffset, F.env.byteOffset, first, A, n, p0, cyc / L, gl, gr); continue; }
    for (let i = first; i < n; i++) {
      let e = 1; if (i < A) { const t = (i / SR - t0) / at; e = 1 - Math.exp(-4 * t * Math.sqrt(t)); } const b = e * e;
      let p = p0 + cyc * i / L; for (let j = 0; j < 6; j++) { const x = si[j], y = co[j]; p += deep[j] * x; si[j] = x * cw[j] + y * sw[j]; co[j] = y * cw[j] - x * sw[j]; } const x6 = si[6], x7 = si[7], m = 1 + deep[6] * x6 + deep[7] * x7; si[6] = x6 * cw[6] + co[6] * sw[6]; co[6] = co[6] * cw[6] - x6 * sw[6]; si[7] = x7 * cw[7] + co[7] * sw[7]; co[7] = co[7] * cw[7] - x7 * sw[7];
      p = (p - Math.floor(p)) * M; const q = p | 0, u = p - q; let s = full[q] + (full[q + 1] - full[q]) * u; if (b < 1) s = s * b + (dull[q] + (dull[q + 1] - dull[q]) * u) * (1 - b);
      const y = s * e * m; l[i] += y * gl; R[i] += y * gr;
    }
  }
  if (F) { l.set(F.l); R.set(F.r); fast.leave(room); }
  if (breath) for (const o of [l, R]) {                                                // looped noise: filter two copies and keep the second, so its ends meet
    const z = new Float32Array(2 * L); for (let i = 0; i < L; i++) z[i] = z[i + L] = r() * 2 - 1;
    for (const [t, fr, q] of breath.filters) biquad(z, t, fr, q);
    for (let i = 0; i < n; i++) o[i] += z[L + i % L] * breath.level * (i < A ? 1 - Math.exp(-5 * i / SR / attack) : 1);
  }
  return { l, r: R, loop: [A, n] };
}
export const harmonics = (f, fn, top = 13000) => { const a = [0]; for (let h = 1; h * f < top && h < 220; h++) a[h] = fn(h, h * f); return a; };
export const bump = (f, c, w) => Math.exp(-(((f - c) / w) ** 2));

/** how: { many: players, times; loose: how far they are apart in pitch, times; vib: times; dark: times; slow: how long they take to begin, times; seats: another section, a number; bows: dB more of the hair on the strings; mute: 0 to 1, a mute on the bridge } */
export function strings(key, vel, take, held, { many = 1, loose = 1, vib = 1, dark = 1, slow = 1, seats = 0, bows = 0, mute = 0 } = {}) {
  const f = hz(key), v = vel / 127, damp = fr => dB(mute * (2.5 * bump(fr, 520, 260) - 11 * clamp((fr - 750) / 1500, 0, 1))), cut = dark * lerp(2700, 3800, v) * clamp(2 ** ((key - 60) / 17), .33, 2.3);
  const shape = (c, j) => (h, fr) => h ** -.8 * (.55 + .5 * bump(fr, 290, 90) + .55 * bump(fr, 480, 130) + .5 * bump(fr, 1150, 420) + .75 * bump(fr, 2500, 800)) / (1 + (fr / c) ** 4) * damp(fr) * dB(j());
  const res = ensemble(key, { seed: seedOf(6, key) + seats * 7919, voices: Math.round(11 * many), spread: 5 * loose, vibHz: [5, 6.6], vib: 13 * vib, drift: 3 * loose, attack: lerp(.3, .16, v) * slow, width: 1.1,
    amps: r => harmonics(f, shape(cut * (.85 + .3 * r()), () => gauss(r) * 2.6)), soft: r => harmonics(f, shape(cut * .4, () => gauss(r) * 2)),
    breath: { level: .03 * dB(bows - 8 * mute) * Math.min(1, dark) * clamp(2 ** ((key - 60) / 20), .4, 2), filters: [['hp', 1200, .7], ['lp', 5200, .7]] } });
  return { ...res, release: .35 };
}

// "ah" for bass, tenor, alto and soprano: [centre Hz, level dB, bandwidth Hz]
const AH = [[[560, 0, 80], [960, -7, 60], [2150, -14, 90], [2450, -15, 100], [2750, -24, 120]], [[640, 0, 80], [1020, -5, 70], [2600, -12, 110], [2900, -13, 120], [3250, -22, 140]],
  [[780, 0, 90], [1130, -3, 90], [2800, -23, 130], [3500, -26, 150], [4950, -40, 200]], [[800, 0, 90], [1150, -4, 90], [2900, -15, 300], [3900, -15, 300], [4950, -22, 400]]];
// other vowels, from the same published table of sung formants as "ah" (docs/research/instruments.md)
const SUNG = { ah: AH, oo: [[[350, 0, 50], [600, -18, 80], [2400, -32, 100], [2675, -28, 120], [2950, -36, 120]], [[350, 0, 50], [640, -16, 70], [2700, -24, 100], [2900, -26, 120], [3300, -34, 120]], [[340, 0, 60], [700, -13, 70], [2530, -32, 170], [3500, -40, 180], [4950, -60, 200]], [[330, 0, 60], [700, -15, 70], [2700, -35, 170], [3800, -40, 180], [4950, -60, 200]]],
  oh: [[[410, 0, 60], [750, -10, 80], [2400, -21, 100], [2600, -21, 120], [2900, -38, 120]], [[430, 0, 70], [800, -9, 80], [2600, -15, 100], [2800, -17, 130], [3000, -28, 135]], [[450, 0, 70], [810, -9, 80], [2830, -20, 110], [3500, -28, 130], [4950, -52, 135]], [[460, 0, 70], [820, -10, 80], [2830, -22, 110], [3800, -24, 120], [4950, -48, 120]]],
  eh: [[[430, 0, 60], [1620, -12, 90], [2400, -11, 100], [2800, -14, 120], [3100, -20, 120]], [[440, 0, 70], [1700, -13, 90], [2600, -13, 110], [3200, -16, 120], [3580, -22, 130]], [[480, 0, 80], [1720, -16, 100], [2700, -20, 120], [3300, -28, 150], [4950, -50, 200]], [[500, 0, 80], [1900, -17, 110], [2800, -18, 130], [3600, -32, 150], [4950, -50, 200]]] };
/** how: { size: of their throats, times; many, loose, vib, slow, seats: as for strings, vowel: ah, oh, oo or eh } */
export function choir(key, vel, take, held, { size: throat = 1, many = 1, loose = 1, vib = 1, slow = 1, seats = 0, vowel = 'ah', secs = 4 } = {}) {
  const f = hz(key), v = vel / 127, AH = SUNG[vowel], pos = clamp((key - 42) / 12, 0, 3), i = Math.min(2, Math.floor(pos)), u = pos - i;
  const F = AH[i].map((a, j) => a.map((x, m) => lerp(x, AH[i + 1][j][m], u)));
  const shape = (size, bright, j) => (h, fr) => {
    let s = 0; F.forEach(([c, lev, bw], m) => { const cc = Math.max(c * size * throat, m ? 0 : f * .95), w = bw * 1.15; s += dB(lev + (m ? bright : 0)) / (1 + ((fr - cc) / w) ** 2) ** .8; });
    s += .3 * (pos / 3) ** 6 * bump(fr, 2150, 500);
    return s * (1 + (fr / 500) ** 2) ** -.3 / (1 + (fr / lerp(3600, 6500, pos / 3)) ** 6) ** .5 * dB(j());                                 // voice source gets weaker with frequency
  };
  const res = ensemble(key, { seed: seedOf(7, key) + seats * 7919, voices: Math.round(12 * many), spread: 8 * loose, vibHz: [4.7, 6], vib: 16 * vib, drift: 7 * loose, attack: lerp(.26, .14, v) * slow, width: 1.2, secs,
    amps: r => harmonics(f, shape(.93 + .14 * r(), lerp(-5, 0, v), () => gauss(r) * 1.6), 9000), soft: r => harmonics(f, shape(.8 + .1 * r(), -16, () => gauss(r)), 9000),
    breath: { level: .012, filters: [['bp', 1500, .5], ['lp', 4500, .7]] } });
  return { ...res, release: .4 };
}

// ---------------------------------------------------------------- synthesizers: no real instrument to match, so these are tuned by taste

export function synbass(key, vel) {
  // A filter closing after each note, done by letting every harmonic fade at its own speed.
  const r = rng(seedOf(8, key)), f = hz(key), v = vel / 127, l = buf(2.4);
  together([l], () => { for (let h = 1; h * f < 9000 && h < 90; h++) { const fr = h * f, a = (h === 1 ? 1.25 : 1) / h ** .95 / (1 + (fr / lerp(1800, 4200, v)) ** 2) ** .5, t = clamp(3.2 / (1 + (fr / 420) ** 1.1), .09, 3); for (const d of [-3, 3]) ring(l, fr * 2 ** (d / 1200), a * .5, t, { phase: h % 2 ? 0 : Math.PI, rise: .0015 }); } });
  const c = noise(r, .012, .005); biquad(c, 'bp', 2400, .7); mix(l, c, .15 * v); return { l, r: l.slice(), release: .07 };
}
export function square(key, vel) {
  const r = rng(seedOf(9, key)), f = hz(key), v = vel / 127, l = buf(1.8), R = buf(1.8);
  together([l, R], () => { for (let h = 1; h * f < 12000 && h < 80; h++) { const w = Math.abs(Math.sin(Math.PI * h * .42)) / h; if (w < .004) continue; const fr = h * f, t = clamp(2.2 / (1 + fr / 2600), .16, 1.6), a = w / (1 + (fr / lerp(3500, 8000, v)) ** 2); ring(l, fr * 1.0012, a, t, { rise: .001 }); ring(R, fr * .9988, a, t, { rise: .001, phase: r() * .3 }); } });
  return { l, r: R, release: .09 };
}
/** how: { cut: times } */
export function supersaw(key, vel, take, held, how) {
  const f = hz(key), v = vel / 127, cut = lerp(3200, 9000, v) * (how?.cut ?? 1), saw = c => harmonics(f, (h, fr) => 1 / h / (1 + (fr / c) ** 2) ** .75, 15000);
  const res = ensemble(key, { seed: seedOf(10, key), voices: 7, spread: 9, vibHz: [4, 5], vib: .3, drift: 1.2, attack: .02, width: 1.15, secs: 3, amps: () => saw(cut), soft: () => saw(cut * .5) }); return { ...res, release: .14 };
}
