// One synthesizer, many patches: oscillators, a filter that closes, a chorus, and as many settings as a song wants to turn. The basses and the leads that hold their notes come from here.
// Like all machines in this bank they never vary within a song. Between songs they do: `how` turns the knobs of a patch, { cut: 1.3, env: .8, res: .1, dec: 1.2, det: .7, drive: 1.5, mix: [1, 0, 1] }.
import { SR, TAU, hz, clamp, lerp, rng, noise, biquad, mix } from './dsp.js';
import { cycle, read, closing, seam, juno } from './club.js';

// osc: [shape, semitones, cents, strength, seat 0 to 1]; a pulse is ['pulse', semis, cents, strength, seat, width, how far the width moves, turns per loop]
// cut: Hz at middle C, [semitones it follows the key per semitone, octaves the envelope lifts it, octaves more at full strength, seconds to close]
// amp: [attack, decay, what stays, release]; what stays 0: the note dies away by itself. fm: [ratio, index, seconds to fall, what stays]. four: four sines in a row, as in the famous digital bass
// 'cz': a sine that begins anew with every cycle, bent by sweep: [from, to, seconds]; it sounds like an oscillator forced into step. fall: [semitones, seconds], begins too high and settles
// how: { dry: 1 } leaves the chorus out, for songs that put one behind the whole instrument (CHORUS, fx.js): inside a note it begins anew with every stroke, and some keys always begin thin.
// start: where in its cycle each oscillator begins then, nearly the same for every key, so that all keys are equally full (tools/starts.mjs finds them). Without dry every key has a start of its own, as before
// how: { ends: [how, how] } gives the same oscillators through two settings of the filter, { ...the first, other: the second }
// vib: [turns per loop, cents, delay]; juno: turns per loop, much: how much of it (a pure sine would come and go with the full one); ensemble: [slow, fast], three delays of a string machine, turns per loop; puff: noise at the start, [strength, Hz, seconds]; loop: seconds
const PATCH = {
  // ---- basses
  roundbass: { osc: [['sine', 0, 0, 1, .5], ['tri', 0, 0, .6, .5], ['saw', 0, 0, .34, .5]], cut: [1500, .5, 1.1, 1.2, .16], res: .1, amp: [.003, .5, .7, .06], drive: 2.8, puff: [.12, 900, .012] },
  sawbass: { osc: [['saw', 0, 0, .8, .5], ['square', -12, 0, .5, .5], ['saw', 0, 7, .4, .5]], cut: [900, .4, 1.8, 1.3, .2], res: .32, amp: [.002, .4, .62, .07], drive: 1.4 },
  rubber: { osc: [['saw', 0, 0, .7, .5], ['saw', 0, -6, .5, .5], ['tri', -12, 0, .5, .5]], cut: [560, .35, 2.7, 1.2, .2], res: .35, amp: [.002, .28, .35, .05], drive: 1.7 },
  fmbass: { osc: [['sine', 0, 0, 1, .5]], four: true, cut: [9000, .2, 0, 1, .3], res: 0, amp: [.0015, .55, .3, .05], drive: 1.1 },
  pulsebass: { osc: [['pulse', 0, 0, .9, .5, .32, 0, 1], ['square', -12, 0, .4, .5]], cut: [1500, .4, 1.6, 1.2, .15], res: .2, amp: [.002, .3, .6, .04], drive: 1.2 },
  reese: { osc: [['saw', 0, -21, .7, .32], ['saw', 0, 22, .7, .68], ['saw', 0, 1, .45, .5], ['sine', -12, 0, .5, .5]], cut: [1250, .3, .7, .9, .5], res: .12, amp: [.006, 1, .9, .08], drive: 1.6, loop: 4 },
  organbass: { osc: [['sine', 0, 0, 1, .5], ['sine', 12, 0, .55, .5], ['sine', 19, 0, .28, .5], ['sine', 24, 0, .24, .5], ['sine', 31, 0, .16, .5], ['sine', 36, 0, .12, .5]], cut: [5200, .3, .6, .8, .1], res: 0, amp: [.002, .22, .5, .04], drive: 2.2, puff: [.3, 1800, .01] },
  tribass: { osc: [['steps', 0, 0, 1, .5]], cut: [12000, 0, 0, 0, .1], res: 0, amp: [.001, 1, 1, .012], loop: 2 },   // a console's triangle, in 16 steps, without any volume
  // ---- leads, keys and stabs
  poly: { osc: [['saw', 0, 0, .7, .5], ['pulse', 0, 3, .6, .5, .4, .1, 2], ['square', -12, 0, .22, .5]], start: [.79, .57, .22], cut: [2900, .5, 1.1, 1.4, .5], res: .18, amp: [.006, .9, .72, .16], juno: 1, loop: 2 },
  reed: { osc: [['pulse', 0, 0, 1, .42, .3, .16, 1], ['pulse', 0, 5, .5, .62, .42, .1, 2]], start: [.49, .35], cut: [4200, .55, .7, 1.2, .35], res: .15, amp: [.012, .6, .8, .1], vib: [11, 14, .35], juno: 1, loop: 2 },
  seq: { osc: [['saw', 0, -4, .7, .4], ['pulse', 0, 4, .6, .6, .36, 0, 1]], cut: [900, .55, 2.5, 1.5, .14], res: .5, amp: [.002, .2, 0, .06], secs: 1 },
  keys: { osc: [['sine', 0, -2.5, .6, .28], ['sine', 0, 2.5, .6, .72]], start: [.49, .57], fm: [1, 1.5, 1.1, .1], fm2: [14, .22, .12, 0], cut: [9000, .3, 0, .8, .5], res: 0, amp: [.002, 1.5, 0, .14], secs: 4.5, juno: 2.3 },
  whistle: { osc: [['sine', 0, 0, 1, .5], ['tri', 0, 3, .35, .4], ['sine', 12, -2, .1, .6]], start: [.69, .02, .94], cut: [5200, .6, .4, .8, .4], res: 0, amp: [.03, .8, .85, .14], vib: [11, 18, .3], puff: [.1, 2400, .06], juno: 1, much: .3, loop: 2 },
  stab: { osc: [['saw', 0, -9, .6, .25], ['saw', 0, 9, .6, .75], ['square', 0, 0, .4, .5], ['saw', 12, 4, .25, .5]], start: [.15, .19, .73, .49], cut: [2100, .4, 2, 1.2, .17], res: .3, amp: [.002, .3, 0, .08], secs: 1.4, drive: 1.3, juno: .7 },
  vowel: { osc: [['pulse', 0, -5, .8, .35, .28, .06, 1], ['saw', 0, 6, .5, .65]], start: [.69, .29], talk: [[520, 1050], [760, 1240], .16], cut: [6200, .4, .4, .8, .4], res: 0, amp: [.012, .5, .75, .09], vib: [11, 16, .3], juno: 1, loop: 2 },
  chip: { osc: [['pulse', 0, 0, 1, .5, .25, 0, 1]], cut: [9000, .2, 0, .6, .5], res: 0, amp: [.001, .5, .6, .03], vib: [12, 16, .25], loop: 2 },
  stack: { osc: [['saw', 0, -7, .6, .3], ['saw', 0, 8, .6, .7], ['square', 7, 0, .22, .5], ['saw', 12, 0, .3, .5]], start: [.37, .49, .95, .57], cut: [3400, .5, 1.3, 1.3, .3], res: .22, amp: [.004, .5, .7, .1], vib: [11, 10, .4], drive: 1.2, juno: 2, loop: 2 },
  phase: { osc: [['cz', 0, -3, .9, .4], ['cz', 0, 3, .9, .6], ['square', -12, 0, .15, .5]], start: [.57, .51, .69], sweep: [6, 2.2, .3], cut: [7000, .3, 0, .6, .5], res: 0, amp: [.003, .6, .7, .06], vib: [11, 14, .3], juno: 1, loop: 2 },
  hoover: { osc: [['pulse', 0, -8, .8, .35, .5, .38, 10], ['saw', -12, 0, .6, .5], ['pulse', 12, 9, .4, .65, .5, .38, 11], ['saw', 0, 12, .5, .6]], start: [.99, .47, .71, .61], fall: [5, .06], cut: [4200, .3, .5, .6, .4], res: .1, amp: [.004, 1, .95, .1], drive: 1.3, juno: 2, loop: 2 },
  // ---- pads
  warm: { osc: [['saw', 0, 0, .7, .5], ['pulse', 0, 4, .55, .5, .5, .22, 2], ['square', -12, 0, .15, .5]], start: [.84, .84, .15], cut: [2100, .4, .8, .8, 1.6], res: .1, amp: [.4, 1, .9, .7], juno: 2, loop: 4 },
  stringer: { osc: [['saw', 0, 0, .6, .5], ['saw', 12, 0, .4, .5]], cut: [6500, .25, 0, .3, 1], res: 0, amp: [.12, 1, .95, .55], hp: 220, ensemble: [3, 30], loop: 5 },
};
export const PATCHES = Object.keys(PATCH);
/** The chorus that a patch has of its own, for fx.js: { hz: turns a second, much }. */
export const CHORUS = Object.fromEntries(Object.entries(PATCH).filter(([, P]) => P.juno).map(([k, P]) => [k, { hz: +(P.juno / (P.loop ?? 2)).toFixed(3), much: P.much ?? .75 }]));
const wave = (shape, p, tabs, q) => shape === 'saw' ? read(tabs[0], p) : shape === 'square' ? read(tabs[1], p) : shape === 'tri' ? (4 * Math.abs(p - Math.floor(p) - .5) - 1) * .9 : shape === 'sine' ? Math.sin(TAU * p) : shape === 'steps' ? Math.round((4 * Math.abs(p - Math.floor(p) - .5) - 1) * 7.5) / 7.5 : shape === 'cz' ? bent(p - Math.floor(p), q) : read(tabs[0], p) - read(tabs[0], p + q), bent = (u, q) => (1 - u) * Math.sin(TAU * q * u) * 1.6;
export function analog(name, key, vel, how = {}) {
  const P = PATCH[name], f = hz(key), v = vel / 127, r = rng(63000 + key), dies = !P.amp[2], loop = Math.round(f * (P.loop ?? 2) / 4) * 4 / f, A = Math.round(1.3 * SR), L = Math.round(loop * SR), n = dies ? Math.round(P.secs * SR * clamp(how.dec ?? 1, .6, 1.6)) : A + L, l = new Float32Array(n), R = new Float32Array(n), low = key < 48;
  const det = how.det ?? 1, whole = (hzz, x = 1) => dies ? hzz * x : Math.round(hzz * x * loop) / loop;   // a whole number of turns fits into the loop
  const deep = (how.fm ?? 1) * lerp(.55, 1.2, v) * (low ? 2 ** ((48 - key) / 20) : 1);   // two sines have few harmonics to reach the treble with, so low notes need a higher index
  // the pitch, shared by all oscillators: vibrato that comes late
  let bend = null; if (P.vib) { const [turns, cents, late] = P.vib, w = TAU * turns / loop, k = cents / 1200 * Math.LN2 * f / w; bend = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / SR; bend[i] = k * clamp((t - late) / .4, 0, 1) * (1 - Math.cos(w * t)); } }
  if (P.fall) { bend ??= new Float32Array(n); let a = 0; for (let i = 0; i < n; i++) { bend[i] += a; a += f / SR * (2 ** (P.fall[0] / 12 * Math.exp(-i / SR / P.fall[1])) - 1); } }
  P.osc.forEach(([shape, semis, cents, g, seat, width = .5, moves = 0, turns = 1], j) => {
    g *= how.mix?.[j] ?? 1; if (!g) return; const x = 2 ** ((semis + cents * det / 100) / 12), w = whole(f, x) / SR, tabs = [cycle(f * x * 1.05), cycle(f * x * 1.05, true)], z0 = low || shape === 'sine' ? 0 : r(), start = how.dry && !low && (how.start === null ? null : how.start ?? P.start), p0 = start ? start[j] + (z0 - .5) * .12 : z0, gl = g * Math.sqrt(1 - seat), gr = g * Math.sqrt(seat), z = r() * TAU;
    let own = 0; for (let i = 0; i < n; i++) { let p = p0 + w * i + (bend ? bend[i] * x : 0); if (P.four) { const t = i / SR, a = TAU * w * i, d = x => Math.exp(-t / x / (how.dec ?? 1)); own = Math.sin(2 * a + .9 * own); p += deep * 1.5 * (.25 + .75 * d(.5)) * Math.sin(a + deep * (1.1 * d(.16) * Math.max(0, Math.sin(2 * a)) + 2.2 * (.1 + .9 * d(.2)) * own)) / TAU; } if (P.fm) { const t = i / SR; for (const [ratio, index, fall, stay] of P.fm2 ? [P.fm, P.fm2] : [P.fm]) p += index * deep * (stay + (1 - stay) * Math.exp(-t / fall)) * Math.sin(TAU * w * ratio * i) / TAU; }
      const q = P.sweep ? P.sweep[1] + (P.sweep[0] - P.sweep[1]) * Math.exp(-i / SR / P.sweep[2]) : moves ? width + moves * Math.sin(TAU * turns / loop * i / SR + z) : width, y = wave(shape, p, tabs, q); l[i] += y * gl; R[i] += y * gr; } });
  if (!how.ends) return through(P, key, v, loop, f, r, l, R, how); const [one, two] = how.ends.map(h => through(P, key, v, loop, f, r, l.slice(), R.slice(), { ...how, ...h })); return { ...one, other: two };
}
/** The rest of the way: filter, amplifier, chorus. */
function through(P, key, v, loop, f, r, l, R, how) {
  const n = l.length, A = Math.round(1.3 * SR), [, dec, rest] = P.amp, d2 = dec * (how.dec ?? 1), [base, follow, lift, more, close] = P.cut, open = base * (how.cut ?? 1) * 2 ** ((key - 60) / 12 * follow), up = (lift + (v - .7) * more) * (how.env ?? 1), res = clamp((P.res ?? 0) + (how.res ?? 0), 0, .85), c2 = close * (how.dec ?? 1), hot = (P.drive ?? 0) * (how.drive ?? 1);
  if (P.puff) { const [g, at, t] = P.puff, x = noise(r, t * 6, t * 3); biquad(x, 'bp', at, .7); mix(l, x, g * (.4 + v)); mix(R, x, g * (.4 + v)); }
  for (const b of [l, R]) {
    if (P.talk) { const [[a1, b1], [a2, b2], secs] = P.talk, one = b.slice(), two = b; for (const [x, from, to, q] of [[one, a1, a2, .9], [two, b1, b2, .93]]) band(x, t => { const u = 1 - Math.exp(-t / secs); return (from + (to - from) * u) * (how.say ?? 1); }, q); for (let i = 0; i < n; i++) b[i] = one[i] * 1.3 + two[i]; }
    closing(b, t => clamp(Math.max(open, f * .9) * 2 ** (up * Math.exp(-t / c2)), 60, 17000), res);
    for (let i = 0; i < n; i++) { const t = i / SR, a = t < P.amp[0] ? t / P.amp[0] : rest + (1 - rest) * Math.exp(-(t - P.amp[0]) / d2); b[i] = (hot ? Math.tanh(b[i] * hot) / Math.sqrt(hot) : b[i]) * a; } if (hot) biquad(b, 'lp', 11000, .7); biquad(b, 'hp', P.hp ?? 22, .7);
  }
  if (P.juno && !how.dry) juno(l, R, P.juno / loop, P.much);
  if (P.ensemble) { const [slow, quick] = P.ensemble.map(x => TAU * x / loop / SR), m = l.map((x, i) => (x + R[i]) * .5); l.fill(0); R.fill(0); for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const at = i - (.0055 + .0022 * Math.sin(slow * i + TAU * k / 3) + .00032 * Math.sin(quick * i + TAU * k / 3)) * SR, j = Math.floor(at), z = at - j, y = j < 0 ? 0 : m[j] + (m[j + 1] - m[j]) * z; l[i] += y * [.8, .5, .2][k]; R[i] += y * [.2, .5, .8][k]; } }
  if (!rest) return { l, r: R, release: P.amp[3] }; return seam(l, R, A, P.amp[3]);
}
/** A band of a voice: a narrow peak that may move. */
function band(x, hzAt, q) { let u = 0, v = 0; const k = 2 - 2 * q; for (let a = 0; a < x.length; a += 16) { const g = Math.tan(Math.PI * clamp(hzAt(a / SR), 60, 9000) / SR), h = 1 / (1 + g * (g + k)), z = Math.min(x.length, a + 16); for (let i = a; i < z; i++) { const hi = (x[i] - (g + k) * u - v) * h, b = g * hi, bp = b + u, l = g * bp, lo = l + v; u = bp + b; v = lo + l; x[i] = bp * k * 2.2 + .12 * x[i]; } } }
