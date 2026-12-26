// Effects for songs that are produced rather than performed: groups of instruments that duck under the kick, filters that open over bars, distortion, an echo in
// time with the song, and a gentle compressor over all of it. A song without `fx` never comes here. Times are in beats, levels in dB.
// A note with desk: 'name' is treated as the instrument 'name' here, if any effect is meant for it: three guitars through three amplifiers, or the cymbals of a kit in another room than its drums.
//   duck:  { by: ['dance.36'], depth: 9, back: .45, on: ['supersaw', 'synbass'] }     how far they duck, and how many beats until they are back
//   sweep: { supersaw: { lp: [[0, 400], [16, 9000]], res: .3 } }                       lp or hp, [beat, Hz], straight on a log scale between the points
//   drive: { crunch: { by: 28, cab: 1 }, dance: { by: 5 } }                            distortion of everything that instrument plays at once. cab: through a guitar speaker,
//                                                                                   out: dB after it, since the level before it is what decides how dirty it gets
//                                                                                   eq: filters after it, as in tone. cab: 2: a darker loudspeaker for guitars at the back, cone: which one. In front it sounds muffled
//                                                                                   mix: .4: only so much of it, beside the clean sound. above: distort only what lies over so many Hz
//   echo:  { beats: .75, feedback: .4, cut: 3600, send: { lead: -9, voice: -17 } }     from ear to ear
//   glue:  { above: -20, ratio: 2 }                                                    the compressor, against the level before the song's own volume
//   wide:  { supersaw: 1.6 }                                                            what differs between left and right, times this
//   tone:  [['peak', 11000, .5, 3]]                                                    filters over everything: lp, hp or peak, Hz, width, dB
//   send:  { supersaw: -4 }                                                            more or less of the room, voice included
//   waver: { crunch: { beats: 2, cents: 35 }, halo: { hz: .6, cents: 9, flutter: 3 } }   its pitch wavers: a hand on the tremolo arm, or an uneven tape. Before the distortion
//   space: { secs: 6, cut: 2600, send: { choir: -8 }, by: 9, out: -3 }                  a second, much bigger room (see rooms.js). by: and then distortion, for the room alone
//   reverse: { secs: .9, send: { crunch: -4 }, by: 12, out: -4 }                        a room heard backwards: swells and stops
//   halls: { far: { secs: 7, pre: .03, send: { lead: -8, '*near': -10 }, feed: 'strings', by: 14, cab: 2, out: -4, waver: {} } }   as many rooms as needed, computed, see response() in halls.js for
//                                                                                   what can be set. '*near': what comes out of the room `near`, which must stand before it. feed: 'strings': fed before drive
//   side:  { sub808: { g: .7, above: 140 } }                                            width for a sound that has none, gone again on a small speaker
//   dry:   { ghost: -99 }                                                               more or less of the sound itself, its rooms and echoes stay as they are
//   fuzz:  { by: 7, out: 0 }                                                            distortion of everything together, before tone and glue
import { SR, TAU, clamp } from './dsp.js';
import { Space, Swell, Waver } from './rooms.js';
import { Cabinet, Hall, Side } from './halls.js';
const amp = x => 10 ** (x / 20), STEP = 32, IDLE = 2 * SR;   // an instrument that has been silent for so long has nothing left in its filters
/** The value of a [[beat, value], ...] curve, straight on a log scale. */
const read = (pts, b) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < b) i++; const [a, x] = pts[i - 1], [c, y] = pts[i] || pts[i - 1]; return c === a ? y : x * (y / x) ** clamp((b - a) / (c - a), 0, 1); };
/** A state variable filter that may be moved while it runs. Two in a row, 24 dB per octave. */
class Sweep {
  constructor({ lp, hp, res = .2 }, spb) { this.pts = lp || hp; this.high = !lp; this.k = 2 - 1.8 * res; this.spb = spb; this.s = new Float64Array(8); }
  run(t0, chans) {
    const { s, k, high } = this, n = chans[0].length; for (let a = 0; a < n; a += STEP) {
      const g = Math.tan(Math.PI * clamp(read(this.pts, (t0 + a) / SR / this.spb), 20, 18000) / SR), end = Math.min(n, a + STEP);
      for (let c = 0; c < chans.length; c++) { const x = chans[c]; for (let q = 0; q < 2; q++) { const j = c * 4 + q * 2, kk = q ? 1.6 : k, h = 1 / (1 + g * (g + kk)); let u = s[j], v = s[j + 1]; for (let i = a; i < end; i++) { const hi = (x[i] - (g + kk) * u - v) * h, b = g * hi, bp = b + u, l = g * bp, lo = l + v; u = bp + b; v = lo + l; x[i] = high ? hi : lo; } s[j] = u; s[j + 1] = v; } }
    }
  }
}
/** A filter that keeps its state from block to block. */
class Fixed {
  constructor(type, f, q = .707, gain = 0) { const d = new Float64Array(3); d[0] = 1; const w = TAU * f / SR, cs = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (gain / 40), a0 = type === 'peak' ? 1 + al / A : 1 + al; this.a1 = -2 * cs / a0; this.a2 = (type === 'peak' ? 1 - al / A : 1 - al) / a0;
    [this.b0, this.b1, this.b2] = (type === 'lp' ? [(1 - cs) / 2, 1 - cs, (1 - cs) / 2] : type === 'hp' ? [(1 + cs) / 2, -1 - cs, (1 + cs) / 2] : [1 + al * A, -2 * cs, 1 - al * A]).map(b => b / a0); this.p = this.r = 0; }
  step(v) { const y = this.b0 * v + this.p; this.p = this.b1 * v - this.a1 * y + this.r; this.r = this.b2 * v - this.a2 * y; return y; }
  run(x) { for (let i = 0; i < x.length; i++) x[i] = this.step(x[i]); return x; }
}
const soft = x => { const a = Math.abs(x); return a + Math.log1p(Math.exp(-2 * a)) - Math.LN2; };   // the integral of tanh
/** Distortion without the whistling of folded-back harmonics: each sample is the average of the curve between two inputs, not the curve at one. */
class Drive {
  constructor({ by = 6, cab = 0, cone = 1, out = 0, eq = [], bias = cab ? .15 : 0, mix = 1, above }) { this.mix = mix; this.over = above && [0, 1].map(() => [new Fixed('hp', above, .54), new Fixed('hp', above, 1.3)]); this.cone = cab === 2 && new Cabinet(cone); this.g = amp(by); this.back = (cab ? .32 : 1 / Math.tanh(this.g * .5) * .5) * amp(out); this.bias = bias; this.x = [bias, bias]; this.pre = [0, 1].map(() => cab ? [new Fixed('hp', 110), new Fixed('peak', 750, .7, 5)] : []);
    this.post = [0, 1].map(c => this.cone ? [new Fixed('hp', 78), new Fixed('peak', 420, .9, -2), ...eq.map(f => new Fixed(...f))] : cab ? [new Fixed('hp', 85), new Fixed('peak', 2300 + 260 * c, 1.1, 5), new Fixed('peak', 420, .9, -3), new Fixed('lp', 4700 - 350 * c, .8), new Fixed('lp', 5600, .7), ...eq.map(f => new Fixed(...f))] : [new Fixed('hp', 18), ...eq.map(f => new Fixed(...f))]); }
  run(chans) { const plain = this.mix < 1 && chans.map(x => x.slice()); if (this.over) chans.forEach((x, c) => { for (const f of this.over[c]) f.run(x); }); chans.forEach((x, c) => { for (const f of this.pre[c]) f.run(x); let a = this.x[c], A = soft(a); const { g, back, bias } = this; for (let i = 0; i < x.length; i++) { const b = x[i] * g + bias, B = soft(b), d = b - a; x[i] = (Math.abs(d) > 1e-4 ? (B - A) / d : Math.tanh((a + b) / 2)) * back; a = b; A = B; } this.x[c] = a; for (const f of this.post[c]) f.run(x); }); if (this.cone) this.cone.run(chans); if (plain) chans.forEach((x, c) => { const p = plain[c], m = this.mix; for (let i = 0; i < x.length; i++) x[i] = p[i] * (1 - m) + x[i] * m; }); }
}
class Echo {
  constructor({ beats = .75, feedback = .38, cut = 3800 }, spb) { this.n = Math.max(64, Math.round(beats * spb * SR)); this.d = [new Float32Array(this.n), new Float32Array(this.n)]; this.at = 0; this.fb = feedback; this.f = [0, 1].map(() => [new Fixed('hp', 320), new Fixed('lp', cut)]); }
  /** Adds the echoes of `x` to l and r. The first comes from the left, the next from the right. */
  run(x, l, r, sl, sr, room) { const { n, d: [a, b], fb, f } = this; let p = this.at; for (let i = 0; i < x.length; i++) { const u = a[p], v = b[p]; a[p] = f[0][1].step(f[0][0].step(x[i] + v * fb)); b[p] = f[1][1].step(f[1][0].step(u * fb)) ; l[i] += u + v * .25; r[i] += v + u * .25; sl[i] += u * room; sr[i] += v * room; if (++p === n) p = 0; } this.at = p; }
}
export class Desk {
  constructor(song, spb) {
    const fx = song.fx, kicks = new Set(fx.duck?.by); this.spb = spb; this.fx = fx; this.groups = new Map(); this.kicks = Float64Array.from(song.notes.filter(n => kicks.has(`${n.ch}.${n.key}`)).map(n => n.t * spb * SR).sort((a, b) => a - b)); this.k = 0;
    const names = new Set([...(fx.duck?.on || []), ...Object.keys(fx.sweep || {}), ...Object.keys(fx.drive || {}), ...Object.keys(fx.wide || {}), ...Object.keys(fx.echo?.send || {}), ...Object.keys(fx.send || {}), ...Object.keys(fx.waver || {}), ...Object.keys(fx.space?.send || {}), ...Object.keys(fx.reverse?.send || {}), ...Object.keys(fx.side || {}), ...Object.keys(fx.dry || {}), ...Object.values(fx.halls || {}).flatMap(h => Object.keys(h.send).filter(k => k[0] !== '*'))]);
    this.rooms = [['space', Space], ['reverse', Swell]].filter(([k]) => fx[k]).map(([k, Kind]) => ({ k, room: new Kind(fx[k]), drive: fx[k].by !== undefined && new Drive(fx[k]), out: fx[k].by === undefined ? amp(fx[k].out ?? 0) : 1, send: fx[k].send || {} }));
    for (const [k, h] of Object.entries(fx.halls || {})) this.rooms.push({ k: '*' + k, room: new Hall(h), drive: h.by !== undefined && new Drive(h), out: h.by === undefined ? amp(h.out ?? 0) : 1, send: h.send, strings: h.feed === 'strings', waver: h.waver && new Waver(h.waver, spb) }); this.fuzz = fx.fuzz && new Drive(fx.fuzz);
    for (const ch of names) this.groups.set(ch, { idle: IDLE, l: null, r: null, room: 1, duck: !!fx.duck?.on.includes(ch), sweep: fx.sweep?.[ch] && new Sweep(fx.sweep[ch], spb), drive: fx.drive?.[ch] && new Drive(fx.drive[ch]), waver: fx.waver?.[ch] && new Waver(fx.waver[ch], spb), into: this.rooms.map(({ send }) => send[ch] === undefined ? 0 : amp(send[ch])), dry: amp(fx.dry?.[ch] ?? 0), side: fx.side?.[ch] && new Side(fx.side[ch], spb), echo: fx.echo?.send[ch] === undefined ? 0 : amp(fx.echo.send[ch]), more: amp(fx.send?.[ch] || 0), wide: fx.wide?.[ch] ?? 1 });
    this.echo = fx.echo && new Echo(fx.echo, spb); this.level = 0; this.tone = [0, 1].map(() => (fx.tone || []).map(f => new Fixed(...f)));
  }
  /** Seconds it takes until nothing of the past is heard any more. */
  get memory() { const e = this.fx.echo, own = e ? Math.min(6, (e.beats ?? .75) * this.spb * (1 + Math.ceil(-40 / (20 * Math.log10(e.feedback ?? .38))))) : .4; return this.rooms.length ? Math.max(own, ...this.rooms.map(r => r.room.memory)) + .4 : own; }
  /** Where an instrument's sound goes in this block, or null for straight to the mix. */
  group(ch, n) { const g = this.groups.get(ch); if (!g) return null; if (!g.l) { g.l = new Float32Array(n); g.r = new Float32Array(n); g.sl = new Float32Array(n); g.sr = new Float32Array(n); g.used = true; } return g; }
  /** How far the ducking has things down at sample t, 0 to 1. */
  down(t) { const K = this.kicks; while (this.k < K.length && K[this.k] <= t) this.k++; while (this.k && K[this.k - 1] > t) this.k--; if (!this.k) return 0; const u = (t - K[this.k - 1]) / SR, back = (this.fx.duck.back ?? .45) * this.spb; return u < .004 ? u / .004 : (1 - clamp((u - .004) / back, 0, 1)) ** 1.6; }
  /** Everything after the instruments: from the groups into l and r, and into the room (sl, sr). */
  run(t0, l, r, sl, sr) {
    const { fx, echo } = this, n = l.length, into = echo && new Float32Array(n), far = this.rooms.map(() => [new Float32Array(n), new Float32Array(n)]); let curve = null;
    if (fx.duck) { const D = fx.duck.depth ?? 8; curve = new Float32Array(n); for (let a = 0, x = amp(-D * this.down(t0)); a < n; a += STEP) { const y = amp(-D * this.down(t0 + a + STEP)); for (let i = 0; i < STEP && a + i < n; i++) curve[a + i] = x + (y - x) * i / STEP; x = y; } }
    for (const [ch, g] of this.groups) { if (g.l) g.idle = 0; else { if (g.idle >= IDLE || (!g.sweep && !g.drive && !g.waver && !g.side)) continue; g.idle += n; this.group(ch, n); } const { l: x, r: y } = g; g.waver?.run(t0, [x, y]); const early = this.rooms.some((o, q) => o.strings && g.into[q]) && [x.slice(), y.slice()]; g.drive?.run([x, y]); g.sweep?.run(t0, [x, y]); g.side?.run(t0, [x, y]);
      for (let i = 0; i < n; i++) { const d = g.duck ? curve[i] : 1, side = (x[i] - y[i]) * (g.wide - 1) / 2, u = (x[i] + side) * d, v = (y[i] - side) * d; l[i] += u * g.dry; r[i] += v * g.dry; sl[i] += u * g.room * g.more; sr[i] += v * g.room * g.more; if (g.echo) into[i] += (u + v) * .5 * g.echo; for (let q = 0; q < far.length; q++) if (g.into[q]) { const e = this.rooms[q].strings; far[q][0][i] += (e ? early[0][i] * d : u) * g.into[q]; far[q][1][i] += (e ? early[1][i] * d : v) * g.into[q]; } } g.l = g.r = null; }
    if (echo) echo.run(into, l, r, sl, sr, .5);
    this.rooms.forEach(({ k, room, drive, out, waver }, q) => { const [x, y] = far[q]; room.run(t0, x, y); if (drive) drive.run([x, y]); waver?.run(t0, [x, y]); if (k[0] === '*') this.rooms.forEach((o, p) => { const w = p > q && o.send[k] !== undefined && amp(o.send[k]) * out; if (w) for (let i = 0; i < n; i++) { far[p][0][i] += x[i] * w; far[p][1][i] += y[i] * w; } }); for (let i = 0; i < n; i++) { l[i] += x[i] * out; r[i] += y[i] * out; } }); this.fuzz?.run([l, r]);
    [l, r].forEach((x, c) => { for (const f of this.tone[c]) f.run(x); });
    if (fx.glue) { const top = 10 ** ((fx.glue.above ?? -20) / 10), p = (1 / (fx.glue.ratio ?? 2) - 1) / 2, up = 1 - Math.exp(-1 / (.012 * SR)), fall = 1 - Math.exp(-1 / (.16 * SR)); let e = this.level; for (let i = 0; i < n; i++) { const x = (l[i] * l[i] + r[i] * r[i]) / 2; e += (x - e) * (x > e ? up : fall); const g = e > top ? (e / top) ** p : 1; l[i] *= g; r[i] *= g; sl[i] *= g; sr[i] *= g; } this.level = e; }
  }
}
