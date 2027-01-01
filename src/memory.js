// What an instrument remembers between two notes, worked out from the score before anything is played, so that a jump into the middle finds it too.
// The sounds themselves stay as they are and stay on the shelf. A pass over the events moves the end of a stroke, or lays a second sound beside it: the strings that answer a piano note, or
// the part of a vibraphone bar that the motor moves. Nothing here happens unless a song asks for it (times in beats):
//   song.foot: [[down, up], ...]          the pedal of the acoustic piano: notes let go while it is down ring until it comes up, and the free strings answer
//   song.how.grand: { strings: .3 }       how strongly they answer, 0 not at all
//   song.how.vibes: { motor: 4.8 }        one motor for the whole instrument, turns a second
//   note.open: 0 to 1                     how far open a hi-hat is (key 46). It rings on until a later stroke finds it further closed
//   note.stop: .5                         a hand on the cymbal, so many beats after the stroke
// docs/research/try-memory.md says where the numbers come from, and what was tried and left out.
import { SR, TAU, clamp, lerp, hz, rng, gauss, buf, ring, together } from './dsp.js';

/** The strings of a key as grand.js has them: every partial with its own losses and what the bridge takes from it, in e-folds a second. */
const known = new Map(); function strings(key) {
  if (known.has(key)) return known.get(key); const f0 = hz(key) * 2 ** (((key - 60) * .13 + ((key - 62) / 24) ** 3 * .9) / 1200), B = 3.1e-4 * 2 ** ((key - 60) * .15) + 7e-5 * 2 ** (-(key - 33) / 9), P = [], off = gauss(rng(700 + key)) * .4;
  for (let n = 1; n < 60; n++) { const f = f0 * n * Math.sqrt((1 + B * n * n) / (1 + B)) * 2 ** (off / 1200); if (f > 5000) break; P.push({ f, lose: 6.9 * (.025 + f * 4.5e-5 * lerp(.55, 1, clamp((key - 36) / 36, 0, 1)) * (1 + clamp((key - 72) / 24, 0, 1) * .6)), give: 6.9 * .22 * (f0 / 262) ** .15 / (1 + Math.max(0, 40 - key) / 10) * (1 + f / 1500) / (1 + f / 6000) * lerp(.27, 1, clamp((key - 28) / 44, 0, 1)) }); }
  known.set(key, P); return P;
}
/** How strong a partial is just after the stroke, and its phase. */
function heard(x, f, at, n) { const c1 = Math.cos(TAU * f / SR), s1 = Math.sin(TAU * f / SR), hc = Math.cos(TAU / n), hs = Math.sin(TAU / n); let c = Math.cos(TAU * f * at / SR), s = Math.sin(TAU * f * at / SR), a = 1, b = 0, p = 0, q = 0; for (let i = 0; i < n; i++) { const v = (x[at + i] || 0) * (.5 - .5 * a); p += v * c; q += v * s; const t = c * c1 - s * s1; s = s * c1 + c * s1; c = t; const u = a * hc - b * hs; b = b * hc + a * hs; a = u; } return [Math.hypot(p, q) * 4 / n, Math.atan2(p, q)]; }
/** Everything that rings along with this note while the dampers are up, and is not the note itself. o: the note as rendered. A struck partial a pushes every string that has a partial b near it, d apart:
 *  b' = -(lose + give + i d) b - give a, which is two rings, one at each pitch, that begin against each other. The answer to a chord is the sum of the answers to its notes, so nothing needs to be shared while they sound. */
export function answer(o, key, held) {
  const secs = Math.min(held + .5, 6), r = rng(31000 + key), out = [buf(secs), buf(secs)], w = Math.round(clamp(8 / hz(key), .06, .25) * SR), at = Math.round(.015 * SR), jobs = [];
  for (const a of strings(key)) { const la = a.lose + a.give, near = [0, 0, 0, 0], q = [o.l, o.r].map(x => { const [amp, ph] = heard(x, a.f, at, w); return [amp * Math.exp(la * (at + w / 2) / SR), ph]; });
    for (let k = 21; k <= 108; k++) if (k !== key) for (const b of strings(k)) { const d = (b.f - a.f) * TAU; if (Math.abs(d) > 25 * TAU) continue; const lb = b.lose + b.give, x = lb - la, m = x * x + d * d + 1e-6, sign = r() < .5 ? -1 : 1;
      for (const e of [0, 1]) { const g = sign * (.5 + r()) * b.give / m, u = -g * x, v = g * d; near[e * 2] += u; near[e * 2 + 1] += v; jobs.push([e, b.f, -Math.hypot(u, v) * q[e][0], 6.908 / lb, q[e][1] + Math.atan2(v, u)]); } }
    for (const e of [0, 1]) jobs.push([e, a.f, Math.hypot(near[e * 2], near[e * 2 + 1]) * q[e][0], 6.908 / la, q[e][1] + Math.atan2(near[e * 2 + 1], near[e * 2])]); }
  const least = jobs.reduce((m, j) => Math.max(m, Math.abs(j[2])), 0) * .006; together(out, () => { for (const [e, f, g, t60, phase] of jobs) if (Math.abs(g) > least) ring(out[e], f, g, t60, { phase }); }); for (const x of out) for (let i = 0; i < 900; i++) x[i] *= .5 - .5 * Math.cos(Math.PI * i / 900);   // the rings that were left out would have made it begin at zero
  return { l: out[0], r: out[1], release: .4 };
}
const TONES = [38, 62, 86, 118], close = vel => TONES.reduce((a, b) => Math.abs(b - vel) < Math.abs(a - vel) ? b : a);   // four strengths are enough for an answer

/** events: the struck and plucked notes that stream.js will play. sound(e, held): the tone of one of them. Changes their ends and returns what has to sound beside them. */
export function remember(song, events, spb, sound) {
  const more = [], how = song.how || {}, all = [...events].sort((a, b) => a.at - b.at), of = ch => all.filter(e => e.n.ch === ch);
  if (song.foot) {
    const F = song.foot.map(([a, b]) => [Math.round(a * spb * SR), Math.round(b * spb * SR)]).sort((x, y) => x[0] - y[0]), next = {}, level = how.grand?.strings ?? .3, own = how.grand ? '~' + JSON.stringify(how.grand) : '';
    for (const e of of('grand').reverse()) { const { key, at } = e, again = next[key] ?? Infinity, up = at + e.hold * SR; next[key] = at;
      const span = up < again && F.find(([a, b]) => a <= up + .03 * SR && b > up), last = span ? Math.min(again, span[1]) : up; e.hold = (last - at) / SR;
      const free = level && F.find(([a, b]) => b > at + .1 * SR && a < last); if (!free) continue; const from = Math.max(at, free[0]), vel = close(e.vel), gone = 60 * (from - at) / SR / clamp(9 * 2 ** (-(key - 48) / 22), 1, 12);   // a pedal that comes after the stroke finds the note already softer
      more.push({ ...e, at: from, hold: (free[1] - from) / SR, id: `answer.${key}.${vel}`, gain: e.gain * level * 10 ** (-gone / 20), sound: held => answer(sound({ ...e, vel, take: 0, id: `grand.${key}.${vel}.0${own}` }, .5), key, held) }); }
  }
  if (how.vibes?.motor) for (const e of of('vibes')) more.push({ ...e, id: e.id + '.bar', sway: [how.vibes.motor * TAU / SR, .2, 0, -.5], sound: held => { const { bar, release } = sound(e, held); return { l: bar, r: bar, release }; } });   // the right ear hears the discs a little later
  const kit = of('acoustic'), hats = kit.filter(e => [42, 44, 46].includes(e.key)); if (hats.some(e => e.n.open !== undefined)) {
    for (const e of hats) { e.open = e.key === 46 ? e.n.open ?? 1 : 0; if (e.key === 46 && e.n.open !== undefined) { const o = Math.round(clamp(e.open, 0, 1) * 8) / 8; e.id += '.open' + o; e.how = { ...how.acoustic, open: o }; } }
    hats.forEach((e, i) => { if (!e.open) return; e.loose = true; const c = hats.find((x, j) => j > i && x.open < e.open - .1), shut = c && hats.find(x => x.at >= c.at && !x.open); if (c) e.stop = [c.at, c === shut ? .05 : Math.min(.34 * 11 ** (c.open ** .6), shut ? Math.max(.05, 1.5 * (shut.at - c.at) / SR) : 9)]; });   // the foot stops a hat at once, half way it only shortens the ringing
  }
  for (const e of kit) if (e.n.stop !== undefined) e.stop = [e.at + Math.round(e.n.stop * spb * SR), .35];
  return more;
}
/** Where a pianist would change the pedal: with every chord, and wherever a new note would rub against one that only the pedal still holds. The foot comes up with the new note and is down again a moment later.
 *  notes: [{ t, d, key }], chords: [{ t, d }]. Gives song.foot. From key `blur` up neighbours may mix, they die soon. */
export function footing(notes, chords, spb, { late = .11, blur = 79 } = {}) {
  const N = [...notes].sort((a, b) => a.t - b.t), eps = .03 / spb, L = chords.filter(c => N.some(n => n.t > c.t - .5 && n.t < c.t + c.d)).map(c => N.find(n => Math.abs(n.t - c.t) < .12 / spb)?.t ?? c.t).sort((a, b) => a - b), rubs = []; let from = -1, i = 0;
  for (const n of N) { while (i < L.length && L[i] <= n.t + eps) from = L[i++]; if (N.some(m => m.t >= from - eps && m.t < n.t - eps && m.t + m.d < n.t + eps && Math.min(m.key, n.key) < blur && [1, 2, 11, 13].includes(Math.abs(m.key - n.key)))) rubs.push(from = n.t); }
  const all = [...L, ...rubs].sort((a, b) => a - b).filter((t, k, a) => !k || t - a[k - 1] > .15 / spb), end = Math.max(...N.map(n => n.t + n.d), ...chords.map(c => c.t + c.d)); return all.map((t, k) => [t + late / spb, all[k + 1] ?? end]).filter(([a, b]) => b > a);
}
