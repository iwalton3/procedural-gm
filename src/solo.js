// Solo instruments of the orchestra. Every harmonic is drawn separately, so each can waver by itself and pass through the body's resonances
// as the vibrato moves it. note() makes one looped note for a keyboard; line() plays a whole phrase in one breath or bow, sliding between notes.
// The tone formulas are fitted by eye to tools/realsolo.py. d = how hard it is played: 0 very soft, 1 very loud.
import { fast } from './fast.js';
import { SR, TAU, hz, clamp, lerp, dB, buf, rng, gauss, biquad, filterPair, body, resound } from './dsp.js';

const oct = Math.log2, above = (f, at) => Math.max(0, (f - at) / 1000), hill = (f, c, w) => Math.exp(-(((f - c) / w) ** 2)), pow = x => 10 ** (x / 10), ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
/** A curve through [Hz, dB] points, straight on a log scale. */
export const through = pts => f => { let i = 1; while (i < pts.length - 1 && pts[i][0] < f) i++; const [a, x] = pts[i - 1], [b, y] = pts[i]; return x + (y - x) * clamp(oct(f / a) / oct(b / a), 0, 1.6); };
/** A wooden body: the broad curve plus dozens of narrow resonances, which turn vibrato into a shimmer that differs for every harmonic. */
function wood(seed, pts, ripple) {
  const r = rng(seed), base = through(pts), grid = []; for (let f = 50; f < 16000; f += Math.max(48, f / 22)) grid.push([f, gauss(r) * ripple]); const fine = through(grid), T = new Float32Array(2400); for (let i = 0; i < 2400; i++) { const f = 40 * 2 ** (i / 270); T[i] = base(f) + fine(f); }
  return f => { const x = clamp(oct(f / 40) * 270, 0, 2398), i = x | 0; return T[i] + (T[i + 1] - T[i]) * (x - i); };
}
export const VIOLIN = wood(21, [[180, -24], [262, 0], [330, -3], [440, 2], [560, 2], [700, -2], [1000, -8], [1400, -8], [1700, -4], [2100, 5], [2600, 4], [3200, 3], [4000, -2], [5200, -4], [6500, -8], [8000, -12], [10000, -18], [13000, -28]], 3.6);
export const CELLO = wood(22, [[60, -20], [98, -2], [130, 3], [180, 5], [220, 2], [300, -2], [400, 3], [500, -2], [650, 1], [800, -6], [1000, -2], [1300, -3], [1700, -2], [2100, 3], [2600, -2], [3300, -4], [4500, -11], [6500, -15], [9000, -21], [13000, -32]], 3.6);

export const VIOLA = wood(259, [[100, -30], [131, -26], [180, -19], [200, -4], [225, 2], [290, 1], [400, 0], [600, -1], [800, -3], [1050, -3], [1400, -1], [1800, 0], [2200, -1], [2800, -4], [3600, -9], [4700, -12], [6500, -16], [10000, -21], [13000, -28]], 2.6);
export const BASS = wood(413, [[30, -30], [41, -25], [55, -7], [75, 1], [100, 1], [130, -1], [170, -3], [220, -6], [290, -8], [480, -11], [1000, -12], [1300, -13], [1700, -15], [2200, -18], [2800, -21], [3600, -23], [6000, -26], [12000, -33]], 3.2);
const REED = wood(157, [[40, -10], [60, -7], [150, -6], [260, -3], [340, 0], [440, 2], [560, 1], [700, -8], [850, -12], [1000, -15], [1200, -17], [1450, -23], [1750, -30], [2100, -33], [2600, -39], [4000, -46], [8500, -56]], 2.6);   // the bassoon's tube, uneven from note to note like the real one

// The same bodies under a bow, where body() adds ripples of its own. The curves above also serve the plucked strings in struck.js.
const BOWED = { violin: wood(21, [[180, -24], [262, 0], [330, -3], [440, 2], [560, 2], [700, -2], [1000, -8], [1400, -8], [1700, -4], [2100, 1.5], [2600, 1], [3200, 1], [4000, -1], [5200, -2.5], [6500, -7], [8000, -11], [10000, -16], [13000, -25]], 2.6), cello: wood(22, [[60, -20], [98, -2], [130, 3], [180, 5], [220, 2], [300, -2], [400, 3], [500, -2], [650, 1], [800, -6], [1000, -2], [1300, -3], [1700, -2], [2100, 3], [2600, -2], [3300, -4], [4500, -11], [6500, -15], [9000, -21], [13000, -32]], 2.6), bass: wood(413, [[30, -30], [41, -25], [55, -7], [75, 1], [100, 1], [130, -1], [170, -3], [220, -6], [290, -8], [480, -11], [1000, -12], [1300, -13], [1700, -15], [2200, -18], [2800, -21], [3600, -23], [6000, -26], [12000, -33]], 2.4) };

// tone(h, f, d, key) -> dB. vib: Hz, cents, seconds before it starts. shake: how much vibrato moves the strength instead. waver: dB for low and high
// harmonics. bend: how much it moves the hardness. most: hardness at full strength. speak: seconds to sound, soft and loud. late: how much longer the bright part takes. noise: level and filters. chiff: extra noise at the start.
// box: the wooden body, see body() in dsp.js.
// swell: dB a held note grows and falls, measured on real players. Without it a line is in tune, in time and lifeless.
const PLAYERS = {
  violin: { box: [[900, .22, .85], [2500, .17, 1], [6000, .12, 1.1], [16000, .08, 1.1]], swell: 4.5, id: 11, lo: 55, tone: (h, f, d, key) => -20 * Math.log10(h) + BOWED.violin(f) - (1 - d) * 1.8 * above(f, 900) + .11 * (key - 70) * Math.min(4, above(f, 2800)), vib: [5.5, 16, .16], shake: .05, waver: [.9, 2.4], speak: [.3, .16], late: 1.6, noise: [-34, [['hp', 420, .7], ['peak', 1900, .8, 5], ['lp', 3600, .6]]], chiff: 3.2, glide: .05, scoop: 12, tail: .16, drift: 3 },
  cello: { box: [[500, .28, .75], [1500, .2, .85], [4000, .14, 1], [16000, .09, 1]], swell: 5, id: 12, lo: 36, tone: (h, f, d) => -20 * Math.log10(h) + BOWED.cello(f) - (1 - d) * 2.2 * above(f, 700), vib: [5.1, 15, .2], shake: .05, waver: [.9, 2.4], speak: [.34, .19], late: 1.5, noise: [-34, [['hp', 220, .7], ['peak', 1500, .7, 6], ['lp', 3600, .7]]], chiff: 3, glide: .06, scoop: 12, tail: .2, drift: 3 },
  flute: { swell: 3, id: 13, lo: 59, tone: (h, f, d, key) => (h === 1 ? -9 * clamp((67 - key) / 7, 0, 1) : -15 * clamp((key - 71) / 6, 0, 1) - 17 * (1 - d) ** 1.2) - 11 * Math.min(3.2, above(f, 1500)) - 3 * above(f, 4700) - 4.5 * Math.log2(h), vib: [5, 14, .22], shake: .6, bend: .42, most: .84, waver: [.5, 2.4], speak: [.15, .09], late: 2.4, noise: [-38, [['hp', 420, .7], ['peak', 1200, .6, 7], ['lp', 4000, .6]]], chiff: 4, glide: .022, scoop: 14, tail: .13, drift: 2.4 },
  oboe: { swell: 1.2, id: 14, lo: 58, tone: (h, f, d, key) => { const soft = 22 * (1 - d) ** 1.3 + clamp((72 - key) * 1.1, 0, 14), tail = f > 3e3 ? -7.5 * above(f, 2900) - 3 : -60; return 10 * Math.log10(pow(-11 - 24 * above(f, 1450)) + pow(-7 * (1 - d)) * hill(f, 1200, 330) + pow(-6 - soft) * hill(f, 3000, 480) + pow(-8 - soft + tail) + pow(-24 - soft * .6) * hill(f, 2200, 900) + 1e-9); }, vib: [5.2, 8, .25], shake: .2, waver: [.25, 1.2], speak: [.12, .045], late: 1.8, noise: [-35, [['hp', 600, .7], ['lp', 3800, .6]]], chiff: 2, glide: .018, scoop: 10, tail: .09, drift: 2 },
  clarinet: { swell: 1.6, id: 15, lo: 49, tone: (h, f, d, key) => { const up = clamp((key - 68) / 5, 0, 1); return -(13 + 32 * (1 - d) ** 2.6) * above(f, lerp(250, 620, Math.min(1, d * 2.4))) * (1 - .3 * up) - (h % 2 ? 0 : 36 * Math.max(0, 1 - f / 1700) * (1 - .7 * up)) - (h > 1 ? 9 * up : 0); }, vib: [4.6, 1.2, .4], shake: .03, waver: [.2, 1.1], speak: [.17, .08], late: 2, noise: [-36, [['hp', 500, .7], ['lp', 3000, .6]]], chiff: 1.6, glide: .016, scoop: 6, tail: .1, drift: 1.8 },
  trumpet: { swell: 2.4, id: 16, lo: 52, tone: (h, f, d) => (f < 1250 ? -10 * oct(1250 / f) : -(7.2 + 8.5 * (1 - d) ** 1.2) * (f - 1250) / 1000), vib: [4.9, 7, .35], shake: .07, waver: [.25, 1], speak: [.08, .035], late: 7.5, noise: [-34, [['hp', 700, .7], ['lp', 3500, .6]]], chiff: 2.4, glide: .02, scoop: 26, tail: .11, drift: 2.2 },
  horn: { swell: 1.8, id: 17, lo: 34, tone: (h, f, d) => (f < 450 ? -7 * oct(450 / f) : -12 * oct(f / 450) + 8 * hill(f, 2100, 600) - 30 * (1 - d) ** 2.2 * (f - 450) / 1000), vib: [4.7, 2, .4], shake: .04, waver: [.25, 1.1], speak: [.14, .07], late: 5, noise: [-34, [['hp', 250, .7], ['lp', 1800, .6]]], chiff: 2, glide: .03, scoop: 22, tail: .16, drift: 2 },
  viola: { box: [[700, .24, .75], [2000, .18, .85], [5000, .13, 1], [16000, .08, 1]], swell: 4.5, id: 18, lo: 48, tone: (h, f, d, key) => -20 * Math.log10(h) + VIOLA(f) - (1 - d) * 1.8 * above(f, 900) + .1 * (key - 66) * Math.min(5, above(f, 2200)), vib: [5.3, 16, .18], shake: .05, waver: [.9, 2.4], speak: [.36, .2], late: 1.4, noise: [-34, [['hp', 320, .7], ['peak', 1700, .8, 5], ['lp', 3600, .6]]], chiff: 3, glide: .055, scoop: 12, tail: .18, drift: 3 },
  bass: { box: [[300, .35, .55], [1000, .25, .7], [3000, .16, .85], [16000, .1, .9]], swell: 4, id: 19, lo: 24, tone: (h, f, d, key) => -20 * Math.log10(h) + BOWED.bass(f) - (1 - d) * 1.6 * above(f, 500) + .15 * (key - 46) * Math.min(5, above(f, 900)), vib: [4.6, 9, .3], shake: .04, waver: [.9, 2.2], speak: [.4, .22], late: 1.2, noise: [-38, [['hp', 120, .7], ['peak', 900, .7, 5], ['lp', 2600, .7]]], chiff: 3, glide: .07, scoop: 10, tail: .24, drift: 2.6 },
  bassoon: { swell: 2.2, id: 20, lo: 34, tone: (h, f, d, key) => REED(f * 2 ** (-Math.max(0, key - 58) / 26)) - (h === 1 ? (3 + 5 * d) * clamp((71 - key) / 4, 0, 1) : 0) - 13 * (1 - d) ** 1.5 * ease((f - 700) / 1100), vib: [4.5, 6, .3], shake: .12, waver: [.3, 1.3], speak: [.12, .055], late: 2.8, noise: [-39, [['hp', 350, .7], ['lp', 2600, .6]]], chiff: 1.8, glide: .02, scoop: 9, tail: .1, drift: 2 },
  trombone: { swell: 2.8, id: 21, lo: 40, tone: (h, f, d, key) => (f < 440 ? -(1 + 4 * d) * oct(440 / f) : 0) - (h === 1 ? 3.5 * clamp((69 - key) / 6, 0, 1) : 0) - (8 + 34 * (1 - d) ** 2.6) * above(f, 850) ** .85, vib: [4.8, 4, .4], shake: .05, waver: [.25, 1.1], speak: [.17, .09], late: 4.5, noise: [-34, [['hp', 350, .7], ['lp', 3000, .6]]], chiff: 2.2, glide: .035, scoop: 24, tail: .14, drift: 2.2 },
};
const bodies = new Map();   // three of each instrument, by different makers, so the players of a section do not all own the same one
const STEP = 64, hard = vel => clamp((vel / 127 - .24) / .68, 0, 1.08);

/** The sound itself. at(i, o) fills in pitch (Hz), loudness (1 = full) and hardness at sample i. period: samples after which every slow movement repeats. */
function sound(P, key, n, at, r, period, maker = 0) {
  const K = Math.ceil(n / STEP), f = new Float64Array(K + 1), loud = new Float32Array(K + 1), d = new Float32Array(K + 1), ph = new Float64Array(K + 1), o = {}, l = new Float32Array(n), R = new Float32Array(n); let low = 1e9, top = 0;
  for (let k = 0; k <= K; k++) { at(k * STEP, o); f[k] = o.f; loud[k] = o.loud; d[k] = clamp(o.d, 0, 1); if (o.own) { o.own.dark[k] = o.dark; o.own.hiss[k] = o.hiss; } if (k) ph[k] = ph[k - 1] + (f[k - 1] + f[k]) / 2 * STEP / SR; low = Math.min(low, o.f); }
  const cyc = o.cycles; if (cyc) { const s = cyc / (ph[K] - ph[K - period / STEP]); for (let k = 0; k <= K; k++) ph[k] *= s; }   // land on a whole number of cycles, so the loop closes
  const room = fast.fits((n + 64) * 8 + K * 12 + 256) && fast.enter(), F = room && { l: fast.f32(n + 64).fill(0), r: fast.f32(n + 64).fill(0), ph: fast.f64(K + 1), amp: fast.f32(K + 1) }; if (F) F.ph.set(ph);
  const amp = F ? F.amp : new Float32Array(K + 1), own = o.own, slow = (lo, hi) => TAU * Math.max(1, Math.round(lerp(lo, hi, r()) * period / SR)) * STEP / period;
  for (let h = 1; h * low < 14500 && h < 150; h++) {
    const w = lerp(P.waver[0], P.waver[1], Math.min(1, (h - 1) / 9)) * 1.41, m = [[slow(.5, 1.4), r() * TAU, w * .5], [slow(1.6, 3.6), r() * TAU, w * .62], [slow(4, 9), r() * TAU, w * .6]], start = r(), pan = (r() - .5) * .5 * Math.min(1, h / 5), turn = (r() - .5) * 1.7 * Math.min(1, h * low / 900), gl = 1 - pan, gr = 1 + pan, ct = Math.cos(turn), st = Math.sin(turn); let best = 0;
    for (let k = 0; k <= K; k++) { let q = 0; if (loud[k] > 1e-5 && h * f[k] < 15000) { q = own ? P.tone(h, h * f[k], d[k], key) - own.dark[k] * above(h * f[k], 800) : P.tone(h, h * f[k], d[k], key); for (const [a, b, c] of m) q += c * Math.sin(a * k + b); q = dB(q) * loud[k]; } amp[k] = q; if (q > best) best = q; }
    top = Math.max(top, best); if (best < top * 3e-5) continue;
    if (F) { fast.run.partial(F.l.byteOffset, F.r.byteOffset, F.ph.byteOffset, amp.byteOffset, K, n, h, start, gl, gr, ct, st); continue; }
    for (let k = 0; k < K; k++) {
      let a = amp[k]; const da = (amp[k + 1] - a) / STEP; if (a < 1e-7 && da <= 0) continue; const p = (ph[k] * h + start) % 1 * TAU, w = (ph[k + 1] - ph[k]) * h * TAU / STEP, cw = Math.cos(w), sw = Math.sin(w), end = Math.min(n, (k + 1) * STEP); let c = Math.cos(p), s = Math.sin(p);
      for (let i = k * STEP; i < end; i++) { l[i] += s * a * gl; R[i] += (s * ct + c * st) * a * gr; const t = c * cw - s * sw; s = s * cw + c * sw; c = t; a += da; }
    }
  }
  if (F) { l.set(F.l.subarray(0, n)); R.set(F.r.subarray(0, n)); fast.leave(room); }
  if (own) for (let k = 0; k <= K; k++) if (own.hiss[k] > 0) loud[k] = (loud[k] ** .7 + own.hiss[k]) ** (1 / .7);   // the scrape or puff of a new note, only for the noise from here on
  // breath or bow: noise that repeats with the same period, shaped once and then following the loudness
  const [level, filters] = P.noise, N = Math.min(period, n), g = dB(level) * top * 3;
  if (fast.fits(N * 16 + n * 8 + K * 4 + 512)) { const at = fast.enter(), Z = [0, 1].map(() => fast.f32(2 * N)), O = [l, R].map(o => { const x = fast.f32(n + 2); x.set(o); return x; }), E = fast.f32(K + 1); E.set(loud); for (const z of Z) for (let i = 0; i < N; i++) z[i] = z[i + N] = r() * 2 - 1;
    for (const [t, fr, q, gain] of filters) filterPair(...Z, t, fr * clamp(2 ** ((key - 66) / 40), .7, 1.5), q, gain); fast.run.breath(O[0].byteOffset, O[1].byteOffset, Z[0].byteOffset + N * 4, Z[1].byteOffset + N * 4, N, n + 1 & ~1, E.byteOffset, K, g, P.chiff, Math.exp(-1 / SR / .035)); l.set(O[0].subarray(0, n)); R.set(O[1].subarray(0, n)); fast.leave(at); } else
  for (const out of [l, R]) { const z = new Float32Array(2 * N); for (let i = 0; i < N; i++) z[i] = z[i + N] = r() * 2 - 1; for (const [t, fr, q, gain] of filters) biquad(z, t, fr * clamp(2 ** ((key - 66) / 40), .7, 1.5), q, gain); for (let i = 0; i < n; i++) { const k = i / STEP, j = k | 0, u = k - j, e = loud[j] + (loud[Math.min(K, j + 1)] - loud[j]) * u; out[i] += z[N + i % N] * g * e ** .7 * (1 + P.chiff * Math.exp(-i / SR / .035)); } }
  if (P.box) { const id = P.id * 10 + maker; if (!bodies.has(id)) bodies.set(id, body(P.id * 77 + 5 + maker * 1009, P.box)); resound(bodies.get(id), [l, R]); }
  return { l, r: R };
}

export function note(name, key, vel) {
  const P = PLAYERS[name], r = rng(P.id * 1000 + key), f = hz(key), d0 = hard(vel); let period = 0, best = 1; for (let k = Math.round(3.2 * SR / STEP); k < 4 * SR / STEP; k++) { const c = f * k * STEP / SR, e = Math.abs(c - Math.round(c)) / c; if (e < best * .7) { best = e; period = k * STEP; } }
  const A = Math.round((P.box ? 1.4 : 1.25) * SR / STEP) * STEP, n = A + period, whole = x => TAU * Math.max(1, Math.round(x * period / SR)) / period, speak = lerp(P.speak[0], P.speak[1], clamp(d0, 0, 1)) * clamp(2 ** ((60 - key) / 40), .7, 1.6), [rate, cents, wait] = P.vib, w = whole(rate), w2 = whole(.6), w3 = whole(1.7), a = r() * TAU, b = r() * TAU, cycles = Math.round(f * period / SR);
  const o = sound(P, key, n, (i, o) => {
    const t = i / SR, grown = ease((t - wait) / .7), v = Math.sin(w * i + a) * grown, wander = P.drift * (.7 * Math.sin(w2 * i + b) + .5 * Math.sin(w3 * i + a * 2)), rest = 1 - ease(t / 1.2), up = 1 - rest * Math.exp(-3 * (t / speak) ** 1.4), bright = 1 - rest * Math.exp(-3 * (t / speak / P.late) ** 1.2);
    o.f = f * 2 ** ((v * cents + wander - P.scoop * Math.exp(-t / .03)) / 1200); const grow = P.swell * .22 * Math.sin(w2 * i + a * 3) * (1 - rest); o.loud = up * dB(v * P.shake * 2.2 + grow); o.d = grow * .03 + d0 * (P.most || 1) * (.3 + .7 * bright) + v * (P.bend || P.shake * .3); o.cycles = cycles;
  }, r, period);
  return { ...o, loop: [A, n], release: P.tail };
}

// How bows, reeds, flutes and lips start and end a note, measured with experiments/breath/measure.py. gap: seconds the note before stops early. on: seconds until a new note sounds. keep: seconds in which
// what is left of the old note dies. hiss: scrape or puff at the start, against the steady noise. grip: seconds it takes to come (a bow needs about 30 ms, and sounds grainy without). brief: `on` of a short note, times this. kick: dB an accent stands out. late: how much later the treble comes.
// hold: longest a short note is kept up, seconds. ring: dB a second it then loses, 0 where the breath simply stops. dark: treble it loses meanwhile, dB per kHz. to: dB a note fades by before it is let go.
const TOUCH = { bow: { gap: .034, on: .09, keep: .014, hiss: 1.8, grip: .03, brief: 1.1, kick: 5, late: 1, hold: .05, ring: 95, dark: 6, to: 15 }, reed: { gap: .026, on: .065, keep: .004, hiss: 3.5, kick: 4, late: 1.3, hold: .085, ring: 0, dark: 0, to: 13 }, flute: { gap: .024, on: .1, keep: .005, hiss: .8, kick: 4.5, late: 1.4, hold: .1, ring: 0, dark: 0, to: 13 }, brass: { gap: .036, on: .075, keep: .004, hiss: 2, kick: 6, late: 2.4, hold: .13, ring: 0, dark: 0, to: 10 } };
export const HANDS = { flute: 'flute', oboe: 'reed', clarinet: 'reed', bassoon: 'reed', trumpet: 'brass', horn: 'brass', trombone: 'brass' }, familyOf = name => HANDS[name] || 'bow', touchOf = name => TOUCH[familyOf(name)];
/** Marks to numbers. '-' a new bow or tongue. '.' short: a bow that leaves the string, a tongue that stops the air. '>' accent. '<' from nothing. 'o' fading away. '/' the bow turns around in the middle. '_' joined on purpose, so that touch() leaves it alone. */
function marked(name, P, notes) {
  const T = touchOf(name), low = clamp(2 ** ((60 - P.lo) / 40), .8, 1.6), N = notes.map(q => ({ ...q }));
  N.forEach((q, i) => {
    const m = q.m || '', has = c => m.includes(c), prev = N[i - 1], touching = prev && q.t - prev.t - prev.d < .05, loud = clamp(hard(q.vel), 0, 1); q.fresh = !touching || /[-.><]/.test(m); if (!m) return;
    if (has('<')) { q.rise = Math.min(.55 * q.d, 1.1); q.on = .02; } else if (/[-.>]/.test(m)) { q.on = T.on * low * lerp(1.25, .8, loud) * (has('>') ? .65 : has('.') ? T.brief ?? .55 : 1) * clamp(q.d / .3, .55, 1); q.hiss = T.hiss * (has('>') ? 1.3 : has('.') ? 1.2 : .7) * lerp(.6, 1, loud); q.late = T.late; q.kick = has('>') ? T.kick : has('.') ? 0 : T.kick * .25; q.bite = has('>') ? 1 : 0; if (touching) { prev.d = Math.max(prev.d * .6, prev.d - Math.min(T.gap * (T.ring ? 1 : low * lerp(.55, 1, loud)), prev.d * .2)); } }
    if (has('.')) { q.hold = Math.min(T.hold * low, q.d * .8); if (T.ring) { q.ring = T.ring / low; const next = N[i + 1]; q.d = Math.min(q.hold + .45, next ? next.t - q.t : 9); } else q.d = Math.min(q.d, Math.max(T.hold * .6, Math.min(q.d * .6, q.hold * 1.6))); }
    if (has('o')) q.fade = Math.min(.5 * q.d, 1.2); if (has('/')) q.turn = q.d * (.46 + .1 * ((i * 7 + q.key) % 3) / 2);
  }); return N;
}

/** What the marks do to the sound at `u` seconds into note q: loudness, hardness, and what sound() only asks for in a phrase with marks. */
function touched(o, q, u, own, T) {
  o.own = own; o.dark = 0; o.hiss = 0; u = Math.max(0, u);
  if (q.hiss) o.hiss = q.hiss * Math.min(1, u / (T.grip ?? .008)) * Math.exp(-((u / .055) ** 1.6)) * o.top;
  if (q.kick) { const k = Math.min(1, u / .02) * Math.exp(-((u / .13) ** 1.5)); o.loud *= dB(q.kick * k); if (q.bite) { o.dark -= 1.1 * k; } }
  if (q.rise && u < q.rise) { const x = 1 - ease(u / q.rise); o.loud *= dB(-36 * x ** 1.4); o.d -= .3 * x; }
  if (q.ring) o.dark += .8; if (q.ring && u > q.hold) { const x = u - q.hold; o.loud *= dB(-q.ring * x); o.dark += T.dark * (1 - Math.exp(-x / .07)); }
  if (q.fade && u > q.d - q.fade) { const x = Math.min(1, (u - q.d + q.fade) / q.fade); o.loud *= dB(-T.to * x ** 1.6); o.d -= .3 * x; }
  if (q.turn) { const x = Math.exp(-(((u - q.turn) / .028) ** 2)); o.loud *= 1 - .55 * x; o.hiss += T.hiss * .5 * x * o.top; }
}

/** A phrase: notes [{ t, d, key, vel, m }] in seconds from its start, played without letting go. Same pitch twice is tongued or bowed again; a step slides. m: marks, see marked(). */
/** flow: 0 to 1, how much of the vibrato, and how gently the pitch, crosses from one slurred note into the next. 0: every note begins its vibrato anew, as in all songs before. */
export function line(name, notes, seed = 1, { flow = 0 } = {}) {
  const plain = notes, P = PLAYERS[name], T = notes.some(q => q.m) && touchOf(name); if (T) notes = marked(name, P, notes);
  const r = rng(P.id * 1000 + 500 + seed), end = Math.max(...notes.map(q => q.t + q.d)), n = Math.ceil((end + P.tail * 1.6 + .1) * SR), period = Math.ceil(7.3 * SR / STEP) * STEP, [rate, cents, wait] = P.vib, mid = notes.reduce((s, q) => s + q.key, 0) / notes.length, peak = Math.max(...notes.map(q => q.vel));
  const top = notes.map(q => (q.vel / peak) ** 2), a = r() * TAU, b = r() * TAU, own = notes.map(q => { const apex = .4 + .3 * r(); return [gauss(r) * 2.2, .9 + .2 * r(), .7 + .6 * r(), Math.log(.5) / Math.log(apex), P.swell * (.6 + .7 * r()) * clamp((q.d - .3) / 1.1, 0, 1)]; }); const extra = T && Object.fromEntries(['dark', 'hiss'].map(x => [x, new Float32Array(Math.ceil(n / STEP) + 1)]));
  const player = (notes, T) => { let j = 0, phase = a, vr = rate, was = 0, left = 0, on = 0; const slurred = i => i > 0 && !notes[i].fresh && notes[i].t - notes[i - 1].t - notes[i - 1].d < .05; return (i, o) => {
    const t = i / SR; while (j < notes.length - 1 && t >= notes[j + 1].t) j++; const q = notes[j], tied = slurred(j), u = t - q.t, prev = notes[j - 1], speak = q.on ?? lerp(P.speak[0], P.speak[1], clamp(hard(q.vel), 0, 1)) * clamp(2 ** ((60 - q.key) / 40), .7, 1.6) * clamp(q.d / .4, .3, 1);
    const slide = tied && prev.key !== q.key ? ease(u / (flow ? P.glide * (1 + flow * clamp((q.d - .2) / .8, 0, 1) * clamp(1.6 - Math.abs(q.key - prev.key) / 6, .3, 1.3)) : P.glide)) : 1, pitch = slide < 1 ? lerp(prev.key + own[j - 1][0] / 100, q.key + own[j][0] / 100, slide) : q.key + own[j][0] / 100, k = clamp(q.d / .5, .25, 1);
    phase += TAU * vr * own[j][1] * STEP / SR; let grown = ease((u - wait * k) / .45) * clamp((q.d - .12) / .4, 0, 1) * own[j][2]; if (flow && tied) { const p = ease((prev.d - wait * clamp(prev.d / .5, .25, 1)) / .45) * clamp((prev.d - .12) / .4, 0, 1) * own[j - 1][2]; grown = Math.max(grown, flow * p * (1 - ease(u / .5) * (1 - clamp((q.d - .12) / .4, 0, 1)))); } const v = Math.sin(phase) * grown, wander = P.drift * (Math.sin(4.1 * t + a) + .6 * Math.sin(9.7 * t + b));
    // loudness: speak at the start, breathe on long notes, a small dip where notes join
    const [, , , bend, deep] = own[j], arc = deep * (Math.sin(Math.PI * clamp(u / q.d, 0, 1) ** bend) - .5), join = tied ? -own[j - 1][4] / 2 : arc, grow = lerp(join, arc, ease(u / .07)) + P.swell * .11 * (Math.sin(2.3 * t + a) + .7 * Math.sin(5.1 * t + b)), from = tied ? lerp(top[j - 1], top[j], ease(u / .07)) : top[j], dip = tied ? 1 - (prev.key === q.key ? .85 : .22) * Math.exp(-(((u - .012 * (1 + flow)) / (.02 * (1 + flow))) ** 2)) : 1 - Math.exp(-3 * (Math.max(0, u) / speak) ** 1.4);
    const last = !notes[j + 1] || !slurred(j + 1), off = last && u > q.d ? 10 ** (-3 * (u - q.d) / P.tail / 1.6) : 1, bright = tied ? 1 : 1 - Math.exp(-3 * (Math.max(0, u) / speak / (q.late ?? P.late)) ** 1.2);
    o.f = hz(pitch) * 2 ** ((v * cents + wander - (tied ? 0 : P.scoop * Math.exp(-Math.max(0, u) / .03))) / 1200); o.loud = t < notes[0].t ? 0 : from * dB(grow) * dip * off * dB(v * P.shake * 2.2); o.d = hard(q.vel) * (P.most || 1) * (.3 + .7 * bright) * (off < 1 ? .4 + .6 * off : 1) + grow * .035 + v * (P.bend || P.shake * .3);
    if (T) { o.top = top[j]; touched(o, q, u, extra, T); if (j > on) { on = j; left = tied ? 0 : was; } was = o.loud += left * Math.exp(-Math.max(0, u) / T.keep); }   // what is left of the old note does not vanish at once
  }; };
  const out = sound(P, mid, n, player(notes, T), r, period, seed % 3);
  if (T) { const most = f => { const o = {}, W = Math.round(.25 * SR / STEP), e = []; let s = 0, best = 0; for (let k = 0; k * STEP < n; k++) { f(k * STEP, o); s += e[k] = o.loud ** 2; if (k >= W) s -= e[k - W]; best = Math.max(best, s); } return best; }; out.level = Math.sqrt(most(player(plain)) / most(player(notes, T))); }   // short notes are not louder because there is less of them
  return out;
}
export const SOLOISTS = Object.keys(PLAYERS), lowest = name => PLAYERS[name].lo;
export const violin = (k, v) => note('violin', k, v), cello = (k, v) => note('cello', k, v), flute = (k, v) => note('flute', k, v), oboe = (k, v) => note('oboe', k, v), clarinet = (k, v) => note('clarinet', k, v), trumpet = (k, v) => note('trumpet', k, v), horn = (k, v) => note('horn', k, v), viola = (k, v) => note('viola', k, v), bass = (k, v) => note('bass', k, v), bassoon = (k, v) => note('bassoon', k, v), trombone = (k, v) => note('trombone', k, v);
