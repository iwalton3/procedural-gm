// What the six songs of Third Set share: a compact way to write lines, a pianist's left hand, a drummer's grid, and where swing puts each note.
//
// Lines: 'D5e F A C6q. -h | R' : pitch, octave (kept until it changes), length w h q e s, t = triplet eighth, T = triplet quarter, a dot adds half (kept until it changes).
//   r rests, R rests to the end of the bar (R4: four bars), -h holds the last note on, E4+G+B plays together, / is a breath, v80 sets the strength and V95 grows or shrinks to it.
//   After a note: > accent, ' short, ^ both, o ghost, * a grace note crushed into the next. Every bar must add up, or read() throws.
import { sheet } from '../../src/score.js';
import { drummer } from '../../src/kit.js';
import { clamp } from '../../src/dsp.js';
import { SOLOISTS } from '../../src/solo.js';
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, LEN = { w: 4, h: 2, q: 1, e: .5, s: .25, t: 1 / 3, T: 2 / 3 }, pc = s => STEP[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);

export function read(text, bar = 4) {
  const notes = [], marks = []; let oct = 4, dur = 1, t = 0, brk = true;
  for (const [i, m] of text.trim().split('|').entries()) {
    const t0 = t; for (const w of m.trim().split(/\s+/).filter(Boolean)) {
      let x; if (w === '/') { brk = true; continue; } if ((x = w.match(/^([vV])(\d+)$/))) { marks.push([t, +x[2], x[1] === 'V']); continue; }
      if ((x = w.match(/^R(\d*)$/))) { t = +x[1] > 1 ? t0 + bar * x[1] : t0 + bar; brk = true; continue; }
      if (!(x = w.match(/^(r|-|[A-G][b#]?\d?(?:\+[A-G][b#]?\d?)*)([whqestT]\.?)?([>'^o*]*)$/))) throw Error(`cannot read "${w}" in: ${m}`);
      const [, p, l, mark] = x, grace = mark.includes('*'); if (l && !grace) dur = LEN[l[0]] * (l[1] ? 1.5 : 1);
      if (p === 'r') { t += dur; if (dur > .9) brk = true; else if (notes.length) notes.at(-1).open = true; continue; } if (p === '-') { notes.at(-1).d += dur; t += dur; continue; }
      const ks = p.split('+').map(s => { const o = s.match(/\d$/); if (o) oct = +o[0]; return pc(s) + 12 * (oct + 1); }); notes.push({ t, d: grace ? 0 : dur, ks, acc: /[>^]/.test(mark), short: /['^]/.test(mark), ghost: mark.includes('o'), grace, brk }); brk = false; if (!grace) t += dur;
    }
    if (Math.abs(t - t0 - bar) > 1e-3 && !/^R\d+$/.test(m.trim())) throw Error(`bar ${i + 1} has ${+(t - t0).toFixed(3)} beats: ${m.trim()}`); t = t0 + Math.round((t - t0) / bar) * bar;
  }
  return { notes, marks, beats: t };
}

// Rootless voicings as a pianist's left hand knows them, 3rd or 7th at the bottom, in semitones above the root. The third number in each is the note to leave out first.
const F = { '^7': [[4, 7, 11, 14], [11, 14, 16, 19]], '6': [[4, 7, 9, 14], [9, 14, 16, 19]], '^7#11': [[4, 6, 11, 14], [11, 14, 16, 18]], m7: [[3, 7, 10, 14], [10, 14, 15, 19]], m11: [[3, 5, 10, 14], [10, 14, 15, 17]], m6: [[3, 7, 9, 14], [9, 14, 15, 19]], 'm^7': [[3, 7, 11, 14], [11, 14, 15, 19]],
  '7': [[4, 9, 10, 14], [10, 14, 16, 21]], '7#11': [[4, 6, 10, 14], [10, 14, 16, 18]], '7b9': [[4, 7, 10, 13], [10, 13, 16, 19]], '13b9': [[4, 9, 10, 13], [10, 13, 16, 21]], '7alt': [[4, 8, 10, 15], [10, 13, 16, 20]], '7#9': [[4, 7, 10, 15], [10, 16, 19, 27]], m7r: [[3, 7, 10, 12], [10, 12, 15, 19]], '7sus': [[5, 9, 10, 14], [10, 14, 17, 21]], '7susb9': [[5, 7, 10, 13], [10, 13, 17, 19]],
  m7b5: [[3, 6, 10, 12], [10, 12, 15, 18]], o7: [[0, 3, 6, 9], [3, 6, 9, 12], [6, 9, 12, 15], [9, 12, 15, 18]], '5': [[7, 12, 14, 19], [2, 7, 12, 14]] };
const parse = s => { const x = s.match(/^([A-G][b#]?)([^/]*)/), kind = x[2] || '6'; if (!F[kind]) throw Error('unknown chord ' + s); return { name: s, root: pc(x[1]), kind }; };
/** Every spelling of a chord between two keys. */
const spellings = (c, lo, hi) => F[c.kind].flatMap(f => [36, 48, 60, 72].map(o => f.map(i => o + c.root + i))).filter(v => v[0] >= lo && v.at(-1) <= hi);

/** The chart of the last song written, for proofreading: [{ t, d, name, root, kind }]. */
export let chart = [];

export function band(seed, bpm, { bar = 4, swing = .62, up = 0, mix = {} } = {}) {
  const gain = { upright: .6, ...mix };                                         // cymbals are soft even at full strength, so everyone else plays down to them
  const S = sheet(seed), { N, r } = S, ms = bpm / 60000, feel = drummer(seed + 1, bpm), wob = a => (r() - .5) * a, C = chart = [];
  const put = (ch, t, d, key, vel, more) => N.push({ ch, t: Math.max(0, t), d, key: key + (ch === 'acoustic' ? 0 : up), vel: Math.round(clamp(vel * (gain[ch] || 1), 12, 125)), ...more });
  /** Off-beat eighths move late, unless their beat is cut into sixteenths or triplets. */
  const place = (t, even) => { const i = Math.floor(t + 1e-4), f = t - i; return Math.abs(f - .5) < 1e-3 && !even ? i + swing : t; };

  /** A line for one player. lay: how many ms behind the beat its down-beats sit; off-beats stay closer to the ride. */
  function play(ch, at, text, vel = 80, { lay = 18, tr = 0, legato = 0, shape = 1, even = false, seat } = {}) {
    const { notes, marks, beats } = read(text, bar), horn = SOLOISTS.includes(ch), t0 = at * bar, cut = new Set(notes.filter(n => Math.abs((n.t % 1) - .25) < .01 || Math.abs((n.t % 1) - .75) < .01).map(n => Math.floor(n.t + 1e-4))), ev = t => even || cut.has(Math.floor(t + 1e-4));
    const level = t => { let a = [0, vel]; for (const m of marks) { if (m[0] <= t + 1e-6) a = m; else { if (m[2]) return a[1] + (m[1] - a[1]) * (t - a[0]) / (m[0] - a[0]); break; } } return a[1]; };
    // group into breaths
    const groups = []; for (const n of notes) { const g = groups.at(-1), p = g?.at(-1); if (n.brk || !g || (horn && p.open && n.t - g[0].t > 1400 * ms)) groups.push([]); groups.at(-1).push(n); }
    for (const g of groups) {
      const real = g.filter(n => !n.grace), first = g[0].t, end = real.at(-1).t + real.at(-1).d, mid = real.reduce((s, n) => s + Math.max(...n.ks), 0) / real.length, out = [];
      g.forEach((n, i) => {
        const prev = real[real.indexOf(n) - 1], next = real[real.indexOf(n) + 1], top = Math.max(...n.ks), f = n.t % 1, off = f > .4 && f < .6, line = n.d <= .51, x = (n.t - first) / Math.max(.1, end - first);
        let v = level(n.t) + shape * (-5 + 8 * Math.sin(Math.PI * clamp(x, 0, 1) ** .8) + clamp((top - mid) * .5, -6, 7)); if (line && !n.grace) { if (off) v += 3; else v -= 2; if (prev && next && line) { const a = Math.max(...prev.ks), b = Math.max(...next.ks); if (top > a && top > b) v += 5; if (top < a && top < b) v -= 6; } }
        if (n.acc) v += 13; if (n.ghost) v = Math.min(44, v * .52); if (n.grace) v -= 12; v += wob(5);
        const a = place(n.t, ev(n.t)) + (off ? lay * .35 : lay) * ms + wob(9) * ms, z = place(n.t + n.d, ev(n.t + n.d)) + ((n.t + n.d) % 1 > .4 ? lay * .35 : lay) * ms; out.push({ a, z, n, v });
      });
      // grace notes borrow their time from the note before
      for (let i = out.length - 1; i >= 0; i--) if (out[i].n.grace) { const len = (horn ? 62 : 48) * ms; out[i].z = out[i + 1].a; out[i].a = out[i + 1].a - len; if (i && !out[i - 1].n.grace) out[i - 1].z = Math.min(out[i - 1].z, out[i].a); }
      out.forEach((o, i) => { if (o.n.short) o.z = Math.min(o.z, o.a + Math.max(.42 * o.n.d, 95 * ms)); });
      if (horn) {
        const last = out.at(-1); last.z = Math.max(last.a + 60 * ms, last.a + (last.z - last.a) * .94); out.forEach((o, i) => { const nx = out[i + 1]; if (!nx) return; const gap = nx.a - o.z; if (gap < 30 * ms) o.z = nx.a; if (nx.n.acc && !nx.n.grace && !o.n.grace && nx.a - o.a > 210 * ms) o.z = Math.min(o.z, nx.a - 56 * ms); });
        const t = t0 + out[0].a, line = out.map(o => [+(o.a - out[0].a).toFixed(3), +(o.z - o.a).toFixed(3), o.n.ks[0] + tr + up, Math.round(clamp(o.v, 18, 124))]); N.push({ ch, t: Math.max(0, t), d: line.at(-1)[0] + line.at(-1)[1], key: line[0][2], vel: Math.max(...line.map(l => l[3])), line, ...(seat !== undefined && { seat }) });
      } else out.forEach(o => { const extra = o.n.short || o.n.ghost ? 0 : (o.n.d < .9 ? Math.min(legato * .5, .09) : legato) * ms * 1000; o.n.ks.forEach((k, j) => put(ch, t0 + o.a + (o.n.ks.length > 1 ? j * 3 * ms + wob(4) * ms : 0), o.n.grace ? 95 * ms : Math.max(60 * ms, o.z - o.a + extra), k + tr, o.v - (j < o.n.ks.length - 1 ? 5 : 0))); });
    }
    return beats / bar;
  }
  /** The bass player leans a little ahead. Ghosted notes are dead strings, more knock than pitch. */
  function walk(at, text, vel = 84, { ahead = 6, long = .96 } = {}) {
    const { notes, marks } = read(text, bar); let base = vel, mi = 0;
    for (const n of notes) { while (mi < marks.length && marks[mi][0] <= n.t + 1e-6) base = marks[mi++][1]; const next = notes[notes.indexOf(n) + 1], a = place(n.t) - ahead * ms + wob(7) * ms, z = place(n.t + n.d) - ahead * ms, back = bar === 4 && n.t % 2 === 1 ? 3 : 0; let d = (z - a) * long; if (n.grace) { put('upright', at * bar + place(next.t) - ahead * ms - 60 * ms, 70 * ms, n.ks[0], base - 14); continue; } if (n.short) d = Math.min(d, .4); if (n.ghost) d = 70 * ms; put('upright', at * bar + a, d, n.ks[0], (n.ghost ? base * .5 : base) + back + (n.acc ? 11 : 0) + wob(6)); }
  }
  /** Changes: bars split by |, chords in a bar share it equally, or Cm7:3 gives beats. */
  function changes(at, text) { text.trim().split('|').forEach((b, i) => { const w = b.trim().split(/\s+/); let t = (at + i) * bar; for (const s of w) { const [name, len] = s.split(':'), d = +len || bar / w.length; if (name === '%') { C.push({ ...C.at(-1), t, d }); } else C.push({ ...parse(name), t, d }); t += d; } if (Math.abs(t - (at + i + 1) * bar) > 1e-6) throw Error('changes: ' + b); }); C.sort((a, b) => a.t - b.t); }
  const chordAt = t => { let c = C[0]; for (const x of C) if (x.t <= t + 1e-6) c = x; else break; return c; };
  /** Comping. grid: eighths, . nothing, x short, X short and strong, o held until the next mark or the change, O held and strong, ',' lets go. An off-beat before a change already plays the new chord. n: how many voices. */
  function comp(ch, at, grid, vel = 58, { n = 4, lo = 50, hi = 70, aim = 59, lay = 6, roll = 4, long = 1, even = false, first } = {}) {
    vel *= .8; const bars = grid.trim().split('|').map(s => s.trim()), hits = []; bars.forEach((b, i) => { if (b.length !== bar * 2) throw Error(`comp bar ${i + 1} is ${b.length} long: ${b}`); [...b].forEach((c, j) => c !== '.' && hits.push({ t: (at + i) * bar + j / 2, c })); });
    let prev = first; hits.forEach((h, i) => { if (h.c === ',') return; const off = h.t % 1 > .4; let c = chordAt(h.t); const nx = chordAt(h.t + .5); if (off && nx.t !== c.t && nx.name !== c.name) c = nx;
      if (h.t < c.t - .6) return; const all = spellings(c, lo, hi), cost = v => (prev ? v.reduce((s, k) => s + Math.min(...prev.map(p => Math.abs(p - k))), 0) + Math.abs(v.at(-1) - prev.at(-1)) * .7 : 0) + Math.abs((v[0] + v.at(-1)) / 2 - aim) * .35; if (!all.length) throw Error('no room for ' + c.name); const v = all.reduce((a, b) => cost(b) < cost(a) ? b : a); prev = v;
      const drop = F[c.kind][0].map(x => x + c.root), low = [3, 4, 5].includes((v[0] - c.root + 120) % 12), keep = n >= 4 ? v : n === 3 ? v.filter((_, j) => j !== (low ? 1 : 3)) : low ? [v[0], v[2]] : [v[0], v[2]];
      let stop = Math.min(hits[i + 1]?.t ?? c.t + c.d, Math.max(c.t + c.d, h.t + .5)); const strong = h.c === 'X' || h.c === 'O', a = place(h.t, even) + lay * ms + wob(8) * ms, d = /[xX]/.test(h.c) ? clamp(.36, 110 * ms, .5) : (place(stop, even) - place(h.t, even)) * long - .04;
      keep.forEach((k, j) => put(ch, a + j * roll * ms + wob(3) * ms, Math.max(.12, d), k, vel + (strong ? 13 : 0) + (off ? 1 : 0) + (j === keep.length - 1 ? 4 : -2) + wob(6))); });
  }

  // drums: one letter per stroke, small for soft and capital for strong
  const DR = { g: [38, 30], s: [38, 50], S: [38, 80], '!': [38, 106], p: [37, 60], P: [37, 88], h: [50, 56], H: [50, 86], m: [48, 56], M: [48, 86], l: [45, 56], L: [45, 86], f: [41, 58], F: [41, 90], k: [36, 46], K: [36, 82], c: [49, 54], C: [49, 86], y: [57, 54], Y: [57, 82], r: [51, 98], R: [51, 118], b: [53, 68], B: [53, 98], o: [46, 80], O: [46, 106], x: [42, 86], X: [42, 110], t: [44, 82], T: [44, 104], j: [54, 60], w: [56, 60] };
  const hit = (t, key, vel, even) => N.push({ ch: 'acoustic', t: feel(place(t, even), key), d: .1, key, vel: Math.round(clamp(vel + wob(7), 9, 122)) });
  /** A bar's length says how it is cut: 8 letters in 4/4 are swung eighths, 12 triplets, 16 sixteenths. add: louder or softer, all of it. */
  function kit(at, grid, add = 0, { even = false } = {}) { grid.trim().split('|').forEach((b, i) => { b = b.trim().replace(/ /g, ''); const per = b.length / bar; if (![1, 2, 3, 4, 6].includes(per)) throw Error(`kit bar ${i + 1} has ${b.length} strokes: ${b}`); [...b].forEach((c, j) => { if (c === '.') return; if (!DR[c]) throw Error('no drum ' + c); hit((at + i) * bar + j / per, DR[c][0], DR[c][1] + add, per !== 2 || even); }); }); }
  /** The same drum pattern repeated over some bars, taking turns through the list. */
  const loop = (at, bars, list, add = 0, o) => { for (let i = 0; i < bars; i++) kit(at + i, list[i % list.length], add, o); };
  /** Time on the ride. Mostly the plain pattern; now and then a skip note is left out or added, never twice the same way. */
  function ride(at, bars, add = 0, { key = 51, hats = true, kick = true, dense = .5 } = {}) {
    for (let i = 0; i < bars; i++) { const b = (at + i) * bar, q = r(), sw = [0, 13, 2, 14], skip = bar === 4 ? q < .1 ? [1.5] : q < .1 + .14 * dense * 2 ? [.5, 1.5, 3.5] : q > .93 ? [3.5] : q > .86 ? [1.5, 2.5] : [1.5, 3.5] : q < .3 ? [1.5] : q < .55 ? [1.5, 2.5] : q < .7 ? [.5, 1.5] : q < .85 ? [2.5] : [1.5];
      for (let k = 0; k < bar; k++) hit(b + k, key, 103 + add + (bar === 4 ? sw[k] : k ? k === 1 ? 4 : -4 : 12) + (i % 8 === 0 && k === 0 ? 5 : 0)); for (const t of skip) hit(b + t, key, 80 + add);
      if (hats) for (const t of bar === 4 ? [1, 3] : [1]) hit(b + t, 44, 96 + add * .6); if (kick) for (let k = 0; k < bar; k += bar === 4 ? 1 : 3) hit(b + k, 36, 31 + add * .3); }
  }
  return { S, N, r, ms, bar, put, place, play, walk, changes, comp, kit, loop, ride, hit, done: () => S.done() };
}
