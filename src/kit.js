// An acoustic kit in one small room. The numbers come from measuring Virtuosity Drums (CC0) with tools/realdrums.py:
// - Pitch hardly moves. Toms settle about 5%, the kick not at all. Big swoops are what makes a drum sound electronic.
// - Kick and toms gain attack when hit hard, far more than they gain level. The snare keeps nearly the same tone at any strength.
// - A hard kick rattles the snare wires. A hard crash swells for 0.1 to 0.2 s, a soft one does not.
// - Hats and rides start with a click about 10 dB above the wash that is gone in 5 ms.
import { SR, dB, buf, rng, ring, clamp } from './dsp.js';
import { bed, plate, drum } from './drums.js';

const tones = (o, r, list, k = 1, long = 1) => { for (const [f, a, t] of list) ring(o, f * k, a * dB((r() - .5) * 4 * r.loose), t * long * (1 + (r() - .5) * .12 * r.loose), { rise: .0007, phase: .3 }); };
const lift = (table, add, k) => table.map((b, i) => b && [b[0] + add[i] * k, b[1]]);
/** 0 = full strength, 1 = barely touched, following loudness in dB as the ear and the measurements do. Attack goes first. */
const softness = v => 1 - Math.exp(-4 * clamp(-40 * Math.log10(v) / 30, 0, 1.2));
const LOSS = [0, 0, -4, -7, -8, -9, -9];
/** The snare wires buzzing because something else shook them. */
const wires = (o, r, level, at = .008) => bed(o, r, [0, 0, 0, [-6, .2], [0, .26], [-1, .24], [-7, .19]], dB(level), { at, rise: .012 });

function kick(o, r, v, f) {
  f *= r.set.kick; const s = softness(v); tones(o, r, [[f, 1, .7], [f * 1.07, .3, .5], [f * 1.62, .34, .55], [f * 2.35, .22, .5], [f * 3.1, .14, .4], [f * 4.2, .09, .34], [f * 5.6, .05, .3]], 1, r.set.long);
  bed(o, r, lift([0, [-18, .14], [-19, .16], [-25, .13], [-28, .06], [-38, .05], [-48, .04]], LOSS, s)); if (v > .5) wires(o, r, -37 + 12 * (v - .5));
}
function snare(o, r, v, k, rim) {
  const s = softness(v), tight = 1 + (r() - .5) * .01 * r.loose; tones(o, r, [[186, .5, .2], [206, .75, .19], [227, 1, .2], [336, .42, .22], [393, .4, .22], [551, .5, .26], [702, .2, .2], [884, .14, .17]], k * tight * r.set.snare, r.set.long);
  bed(o, r, lift([0, [-12, .07], [-10, .13], [-14, .24], [-17, .28], [-22, .28], [-27, .22]], [0, 0, -1, 1, 2, 4, 5], s), dB(r.set.wires)); bed(o, r, [0, 0, [-16, .006], [-10, .005], [-9, .005], [-13, .004], [-18, .004]], 1.05 * (1.1 - .6 * s));
  if (rim) tones(o, r, [[1150, .5, .1], [1730, .4, .08], [2590, .25, .06]]);
}
function tom(o, r, v, f) {
  f *= r.set.toms; const s = softness(v), T = clamp(210 / f, .75, 2.6) * r.set.long, bend = 1 + .045 * (1 - s * .7); // the bend: a second, sharper copy that dies first
  tones(o, r, [[f, 1, T], [f * 1.043, .32, T * .7], [f * bend, .3, .12], [f * 1.7, .2, T * .5], [f * 2.55, .17, T * .42], [f * 3.4, .09, T * .34], [f * 4.6, .05, T * .26]]);
  bed(o, r, lift([0, [-17, .15], [-13, .2], [-16, .17], [-20, .1], [-29, .07], [-39, .05]], LOSS, s)); wires(o, r, -39 + 6 * v, .01);
}
/** table: the wash. click: dB of the stick above it. bloom: seconds each band takes to swell at full strength. */
function cymbal(o, r, v, table, { lo = 320, count = 260, click = 9, bloom, noise = .5 } = {}) {
  lo *= r.set.metal; table = r.set.ring === 1 ? table : longer(table, r.set.ring); const hard = clamp((v - .4) / .6, 0, 1), slow = bloom && hard > .02 && bloom.map(b => b * hard);
  bed(o, r, table, noise, slow ? { bloom: slow } : { rise: .001 }); plate(o, r, table, lo, count, .85, slow);
  if (click > -20) bed(o, r, table.map(b => b && [b[0], .005]), noise * dB(click) * (.75 + .5 * v)); }

const HAT = [0, [-19, .14], [-13, .14], [-13, .14], [-8, .17], [-6, .17], [-4, .11]], HALF = [0, [-24, .5], [-9, .5], [-13, .65], [-7, .75], [-8, .72], [-4, .62]], OPEN = [0, [-31, 1.8], [-11, 1.8], [-10, 2.6], [-9, 2], [-9, 1], [-3, .45]];
const RIDE = [0, [-23, .8], [-19, 2.6], [-18, 3], [-9, 1.7], [-10, .65], [-4, .34]], BELL = [0, [-20, .4], [-20, 1.4], [-23, 2], [-14, 1.5], [-8, .7], [-10, .42]], CRASH = [0, [-13, 1.8], [-7, 2.2], [-8, 3], [-3, 2.9], [-5, 2], [-15, 1.5]];
const CHINA = [0, [-20, .6], [-11, .9], [-5, 1.05], [0, .95], [-4, .8], [-10, .7]], SPLASH = [0, [-30, .5], [-11, .5], [-5, .6], [-2, .7], [0, .7], [-4, .55]], SWELL = [0, .008, .012, .035, .1, .16, .006], longer = (t, k) => t.map(b => b && [b[0], b[1] * k]);

/** A hat anywhere between shut and open. Measured at four places: what changes is how long it rings (0.17, 0.7, 1.3 and 1.9 s for 30 dB), hardly the tone. */
const ajar = x => { const [a, b, u] = x < .5 ? [HAT, HALF, x * 2] : [HALF, OPEN, x * 2 - 1]; return a.map((p, i) => p && [p[0] + (b[i][0] - p[0]) * u, p[1] * (b[i][1] / p[1]) ** u]); };

const KIT = {
  35: [.9, (o, r, v) => kick(o, r, v, 56)], 36: [.8, (o, r, v) => kick(o, r, v, 64)], 38: [.6, (o, r, v) => snare(o, r, v, .97)], 40: [.6, (o, r, v) => snare(o, r, v, 1.06, true)],
  41: [2.2, (o, r, v) => tom(o, r, v, 74)], 43: [2.1, (o, r, v) => tom(o, r, v, 87)], 45: [2, (o, r, v) => tom(o, r, v, 104)], 47: [1.8, (o, r, v) => tom(o, r, v, 122)], 48: [1.6, (o, r, v) => tom(o, r, v, 146)], 50: [1.4, (o, r, v) => tom(o, r, v, 176)],
  42: [.6, (o, r, v) => cymbal(o, r, v, longer(HAT, .75 + .5 * v), { lo: 420, count: 150 })], 44: [.5, (o, r, v) => cymbal(o, r, v, longer(HAT, .8), { lo: 420, count: 140, click: -30 })], 46: [3, (o, r, v, open) => cymbal(o, r, v, open !== undefined ? ajar(open) : v < .45 ? HALF : OPEN, { lo: 380, count: 240 })],
  49: [4.2, (o, r, v) => cymbal(o, r, v, CRASH, { count: 340, click: 1, bloom: SWELL })], 57: [4, (o, r, v) => cymbal(o, r, v, longer(CRASH, .88), { lo: 390, count: 340, click: 1, bloom: SWELL })], 55: [2, (o, r, v) => cymbal(o, r, v, SPLASH, { lo: 600, count: 240, click: 2 })], 52: [2.6, (o, r, v) => cymbal(o, r, v, CHINA, { lo: 420, count: 280, click: 2, bloom: SWELL.map(b => b * .5) })],
  51: [4, (o, r, v) => { cymbal(o, r, v, RIDE, { count: 260, click: 11 }); tones(o, r, [[383, .05, 3], [510, .05, 2.5], [1221, .06, 2.6], [2415, .05, 2], [3289, .07, 1.6], [3465, .06, 1.6]]); }], 59: [4, (o, r, v) => { cymbal(o, r, v, longer(RIDE, .85), { lo: 400, count: 260, click: 10 }); tones(o, r, [[440, .05, 2.8], [1390, .06, 2.4], [2740, .06, 1.8], [3710, .07, 1.5]]); }],
  53: [3.4, (o, r, v) => { cymbal(o, r, v, BELL, { count: 160, click: 6, noise: .35 }); tones(o, r, [[401, .14, .9], [1579, .28, 2.2], [2061, .5, 2.4], [2341, .22, 2], [2715, .22, 1.9], [2970, .32, 1.8], [3171, .36, 1.8], [4122, .42, 1.5], [5002, .2, 1.2]]); }],
};
const LEVEL = { 35: 0, 36: 0, 37: -9, 38: -1, 39: -8, 40: -1, 41: -2, 42: -14, 43: -2, 44: -20, 45: -2, 46: -13, 47: -2, 48: -2, 49: -8, 50: -2, 51: -13, 52: -9, 53: -12, 54: -14, 55: -10, 56: -11, 57: -8, 59: -13 };
/** Where each piece stands: left to right 0..1 as the audience sees it, and metres back from the microphones. */
const PLACE = { 35: [.5, 1.6], 36: [.5, 1.6], 38: [.54, 1.1], 40: [.54, 1.1], 37: [.54, 1.1], 41: [.24, 1.4], 43: [.3, 1.4], 45: [.38, 1.3], 47: [.44, 1.2], 48: [.5, 1.2], 50: [.58, 1.2], 42: [.72, 1.2], 44: [.72, 1.4], 46: [.72, 1.2], 49: [.7, 1.5], 57: [.27, 1.5], 51: [.25, 1.4], 53: [.25, 1.4], 59: [.2, 1.5], 55: [.6, 1.4], 52: [.18, 1.7], 39: [.5, 2], 54: [.6, 1.8], 56: [.42, 1.4] };

/** One room for the whole kit: the same walls for every drum, reached from a different spot. A feedback network of eight delays. */
const WALLS = [521, 617, 743, 859, 1013, 1151, 1327, 1543];
function room(l, r, dry, back, wet, t60 = .42) {
  const n = l.length, line = WALLS.map(w => new Float32Array(w)), g = WALLS.map(w => 10 ** (-3 * w / SR / t60)), lp = new Float32Array(8), s = new Float32Array(8), wait = Math.round((back + 1.9) / 343 * SR), pos = new Int32Array(8);
  for (let i = 0; i < n; i++) { const x = i >= wait ? dry[i - wait] || 0 : 0; let sum = 0; for (let k = 0; k < 8; k++) { lp[k] += (line[k][pos[k]] - lp[k]) * .52; s[k] = lp[k] * g[k]; sum += s[k]; }
    sum *= .25; for (let k = 0; k < 8; k++) { line[k][pos[k]] = s[k] - sum + x * (k & 1 ? -.5 : .5); if (++pos[k] === WALLS[k]) pos[k] = 0; } l[i] += (s[0] - s[2] + s[5] + s[7]) * wet; r[i] += (s[1] + s[3] - s[4] + s[6]) * wet; }
}

/** near: how much of the room is heard, 1 as it was built. set: whose kit it is: { kick, snare, toms: tuning, times; long: how long the skins ring, times; wires: dB; metal, ring: size of the cymbals and how long they ring, times; brass: another set of cymbals, a number; one: 1, the tambourine reaches both overheads at the same moment } */
const BUILT = { kick: 1, snare: 1, toms: 1, long: 1, wires: 0, metal: 1, ring: 1, brass: 0 };
export function acoustic(key, vel, variant = 0, near = 1, open, set) {
  const v = clamp(vel / 127, .05, 1), [side, back] = PLACE[key]; let o;
  if (KIT[key]) { const r = rng(5000 + key + variant * 173); r.set = { ...BUILT, ...set }; r.fixed = rng(4000 + key + r.set.brass * 6007); r.loose = variant ? 1 : .001; o = buf(KIT[key][0]); KIT[key][1](o, r, v, open); }
  else { const d = drum(key, vel, variant); o = d.l.map((x, i) => x + d.r[i]); }                       // stick on rim, clap, tambourine and cowbell are the machine's, played in this room
  let pk = 0; for (const x of o) pk = Math.max(pk, Math.abs(x)); const g = dB(LEVEL[key]) / pk * .8, fade = Math.round(Math.min(.3, o.length / SR * .15) * SR); for (let i = 0; i < o.length; i++) o[i] *= g; for (let i = 0; i < fade; i++) o[o.length - 1 - i] *= i / fade;
  const n = o.length + Math.round(.45 * SR), l = new Float32Array(n), R = new Float32Array(n), gl = Math.cos(side * Math.PI / 2) * 1.2, gr = Math.sin(side * Math.PI / 2) * 1.2, late = key === 54 && set?.one ? 0 : Math.round((side - .5) * 22);   // two overheads: the nearer one hears it first. Two samples are half a turn at 11 kHz, where a tambourine has most of its sound: added up for one loudspeaker it loses 7 dB, hence `one`
  for (let i = 0; i < o.length; i++) { l[i + Math.max(0, late)] += o[i] * gl; R[i + Math.max(0, -late)] += o[i] * gr; } room(l, R, o, back, .3 * near); let top = 0; for (let i = 0; i < n; i++) top = Math.max(top, Math.abs(l[i]), Math.abs(R[i]));
  if (top > .99) for (let i = 0; i < n; i++) { l[i] *= .99 / top; R[i] *= .99 / top; } const end = Math.round(.1 * SR); for (let i = 0; i < end; i++) { l[n - 1 - i] *= i / end; R[n - 1 - i] *= i / end; }
  return { l, r: R, release: 3, oneShot: true, choke: [42, 44, 46].includes(key) ? 1 : 0 };
}

/** A drummer's timing. Errors are not random: the snare sits late, the kick leans early, and the whole feel wanders slowly together. */
export function drummer(seed, bpm) { const r = rng(seed), ms = bpm / 60000, own = { 35: -3, 36: -3, 37: 6, 38: 7, 40: 7, 42: 1, 46: 1 }; let w = 0; return (t, key) => { w = w * .94 + (r() - .5) * 2.4; return Math.max(0, t + (w + (own[key] || 0) + (r() - .5) * 2.5) * ms); }; }
