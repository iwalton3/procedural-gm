// What the pieces of Soft Furnishings share: a way to write lines, chords that lead their own voices, divided violins, and a drummer with light hands.
//
// Lines: 'D5e F A C6q. -h | R' : pitch, octave (kept until it changes), length w h q e s, a dot adds half (kept until it changes).
//   r rests, R rests to the end of the bar (R4: four bars), -h holds the last note on, E4+G+B plays together, / is a breath, v80 sets the strength and V95 grows or shrinks to it.
//   After a note: > accent, ' short, ~ rolled. Every bar must add up, or read() throws.
// Bars count from 0. unit: beats in a quarter (2 where a piece is counted in eighths). bar: beats per bar, or a list of them.
import { sheet, rubato } from '../../src/score.js';
import { drummer } from '../../src/kit.js';
import { clamp } from '../../src/dsp.js';
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, LEN = { w: 4, h: 2, q: 1, e: .5, s: .25 }, pc = s => (STEP[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? 11 : 0)) % 12;
// chord kinds in semitones above the root: first what must be heard, then what may be
const KIND = { '': [[4], [0, 7]], '6': [[4, 9], [7, 0]], '69': [[4, 9, 2], [7]], '^7': [[4, 11], [7]], '^9': [[4, 11, 2], [7]], '^7#11': [[4, 11, 6], [2, 7]], add9: [[4, 2], [7, 0]], m: [[3], [0, 7]], m6: [[3, 9], [7, 0]], m69: [[3, 9, 2], [7]], m7: [[3, 10], [7, 0]], m9: [[3, 10, 2], [7]], m11: [[3, 10, 5], [2, 7]], 'm^7': [[3, 11], [7]], 'm^9': [[3, 11, 2], [7]],
  '7': [[4, 10], [7, 0]], '9': [[4, 10, 2], [7]], '13': [[4, 10, 9], [2]], '7b9': [[4, 10, 1], [7]], '13b9': [[4, 10, 9], [1]], '7#5': [[4, 10, 8], [0]], '9#5': [[4, 10, 8], [2]], '7#9': [[4, 10, 3], [7]], '7#11': [[4, 10, 6], [2]], '9#11': [[4, 10, 6], [2]], '7alt': [[4, 10, 8], [1, 3]], '7sus': [[5, 10], [7, 0]], '9sus': [[5, 10, 2], [7]], '13sus': [[5, 10, 9], [2]], '7susb9': [[5, 10, 1], [7]], m7b5: [[3, 6, 10], [0]], m9b5: [[3, 6, 10], [2]], m11b5: [[3, 6, 10], [5, 0]], o7: [[3, 6, 9], [0]], '+': [[4, 8], [0]], sus: [[5, 7], [0]], '5': [[7], [0, 2]] };
const parse = (s, up = 0) => { const x = s.match(/^([A-G][b#]?)([^/]*)(?:\/([A-G][b#]?))?$/); if (!x || !KIND[x[2]]) throw Error('unknown chord ' + s); const root = (pc(x[1]) + up + 120) % 12; return { name: s, root, bass: x[3] ? (pc(x[3]) + up + 120) % 12 : root, must: KIND[x[2]][0].map(i => (root + i) % 12), may: KIND[x[2]][1].map(i => (root + i) % 12) }; };

export function orchestra(seed, bpm, { bar = 4, unit = 1 } = {}) {
  const S = sheet(seed), { N, r } = S, ms = bpm / 60000, wob = a => (r() - .5) * a, feel = drummer(seed + 1, bpm), edge = [0];
  for (let i = 0; i < 400; i++) edge.push(edge[i] + (Array.isArray(bar) ? bar[i] ?? bar.at(-1) : bar));
  /** The beat where a bar starts. 3.5 is the middle of bar 3. */
  const at = b => edge[Math.floor(b)] + (b % 1) * (edge[Math.floor(b) + 1] - edge[Math.floor(b)]);
  const put = (ch, t, d, key, vel, more) => N.push({ ch, t: Math.max(0, t), d, key, vel: Math.round(clamp(vel, 12, 126)), ...more });

  function read(text, from) {
    const notes = [], marks = []; let oct = 4, dur = 1, b = from, brk = true;
    for (const m of text.trim().split('|')) {
      let t = at(b), x; const t0 = t, size = at(b + 1) - t0; let skip = 0;
      for (const w of m.trim().split(/\s+/).filter(Boolean)) {
        if (w === '/') { brk = true; continue; } if ((x = w.match(/^([vV])(\d+)$/))) { marks.push([t, +x[2], x[1] === 'V']); continue; }
        if ((x = w.match(/^R(\d*)$/))) { skip = +x[1] || 1; t = t0 + size; brk = true; continue; }
        if (!(x = w.match(/^(r|-|[A-G][b#]?\d?(?:\+[A-G][b#]?\d?)*)([whqes]\.?)?([>'~]*)$/))) throw Error(`cannot read "${w}" in: ${m}`);
        const [, p, l, mark] = x; if (l) dur = LEN[l[0]] * (l[1] ? 1.5 : 1) * unit;
        if (p === 'r') { t += dur; if (dur * 60 / bpm > .33) brk = true; continue; } if (p === '-') { if (!notes.length) throw Error('nothing to hold in: ' + m); notes.at(-1).d += dur; t += dur; continue; }
        const ks = p.split('+').map(s => { const o = s.match(/\d$/); if (o) oct = +o[0]; return STEP[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0) + 12 * (oct + 1); });
        notes.push({ t, d: dur, ks, acc: mark.includes('>'), short: mark.includes("'"), roll: mark.includes('~'), brk }); brk = false; t += dur;
      }
      if (Math.abs(t - t0 - size) > 1e-3) throw Error(`bar ${b} has ${+(t - t0).toFixed(3)} beats, not ${size}: ${m.trim()}`); b += skip || 1;
    }
    return { notes, marks };
  }
  const levels = (marks, vel) => t => { let a = [0, vel]; for (const m of marks) { if (m[0] <= t + 1e-6) a = m; else { if (m[2]) return a[1] + (m[1] - a[1]) * (t - a[0]) / (m[0] - a[0]); break; } } return a[1]; };

  /** Nobody can play for ever: a long phrase gets a new bow after one of its longer notes, and every desk (p) picks another one. */
  const breathe = (g, p, most = 10) => {
    const end = g.at(-1).t + g.at(-1).d, len = (end - g[0].t) * 60 / bpm; if (len <= most) return [g]; if (g.length === 1) { const d = g[0].d * (.5 + .06 * (p % 3)); return [...breathe([{ ...g[0], d }], p, most), ...breathe([{ ...g[0], t: g[0].t + d, d: g[0].d - d }], p, most)]; }
    const c = g.map((n, i) => ({ i, x: (n.t - g[0].t) / (end - g[0].t), s: i ? g[i - 1].d : 0 })).filter(c => c.i && c.s).map(c => ({ ...c, s: c.s / unit - 5 * Math.abs(c.x - .5) })).sort((a, b) => b.s - a.s), at = c[p % Math.min(c.length, 2)].i; return [...breathe(g.slice(0, at), p, most), ...breathe(g.slice(at), p, most)];
  };
  /** Bows and winds: one player, or several desks who agree on the music and on nothing else. lay: ms behind the beat. */
  function line(ch, from, text, vel = 80, { desks = 1, seat, wide = .3, up = 0, lay = 8 } = {}) {
    const { notes, marks } = read(text, from), level = levels(marks, vel), groups = []; for (const n of notes) { if (n.brk || !groups.length) groups.push([]); groups.at(-1).push(n); }
    for (let p = 0; p < desks; p++) for (const g of groups.flatMap(g => breathe(g, p))) {
      const first = g[0].t, end = g.at(-1).t + g.at(-1).d, mid = g.reduce((s, n) => s + n.ks[0], 0) / g.length, own = (lay + (desks > 1 ? r() * 22 : wob(8))) * ms;
      if ((end - first) * 60 / bpm > 13.5) throw Error(`${ch}: ${((end - first) * 60 / bpm).toFixed(1)} s without a breath from beat ${first}`);
      const out = g.map(n => { const x = clamp((n.t + n.d / 2 - first) / (end - first), 0, 1), L = level(n.t) - (desks > 1 ? 7 + (p ? 2 : 0) : 0); return { n, a: n.t + own + wob(16) * ms, z: n.t + n.d + own, v: L * (.9 + .18 * Math.sin(Math.PI * x)) + clamp((n.ks[0] - mid) * .55, -7, 8) + (n.acc ? 13 : 0) + wob(4) }; });
      out.forEach((o, i) => { const nx = out[i + 1]; if (o.n.short) o.z = Math.min(o.z, o.a + Math.max(.45 * o.n.d, 95 * ms)); else if (!nx) o.z = o.a + (o.z - o.a) * .95; else if (nx.n.acc && o.z - o.a > 190 * ms) o.z = Math.min(o.z, nx.a - 60 * ms); else if (nx.a - o.z < 40 * ms) o.z = nx.a; });
      const t = out[0].a, notesOut = out.map(o => [+(o.a - t).toFixed(3), +Math.max(.05, o.z - o.a).toFixed(3), o.n.ks[0] + up, Math.round(clamp(o.v, 18, 126))]), place = seat === undefined ? {} : { seat: +clamp(seat + (desks > 1 ? (p / (desks - 1) - .5) * wide : 0), -1, 1).toFixed(2) };
      N.push({ ch, t: Math.max(0, t), d: notesOut.at(-1)[0] + notesOut.at(-1)[1], key: notesOut[0][2], vel: Math.max(...notesOut.map(n => n[3])), line: notesOut, ...place, ...(desks > 1 && { seed: 1000 * (p + 1) + N.length }) });
    }
  }
  /** Notes of the tune passed round divided violins. Each group holds on to its note, fading, while the next ones play on, so that the tune trails its own echo.
   *  hold: beats. chart: a held note lets go when the harmony no longer wants it. */
  function cascade(from, text, vel, { groups = 5, desks = 1, hold = 3, drop = 13, seats = [-.85, .05], up = 0, chart } = {}) {
    const { notes, marks } = read(text, from), level = levels(marks, vel), mid = notes.reduce((s, n) => s + n.ks[0], 0) / notes.length, C = chart || [];
    notes.forEach((n, i) => {
      const g = (i * 2) % groups, seat = seats[0] + (seats[1] - seats[0]) * g / (groups - 1); let z = Math.max(n.d, hold); const nx = notes.slice(i + 1).find(m => m.t >= n.t + n.d - .01 && m.ks[0] === n.ks[0]); if (nx) z = Math.min(z, Math.max(n.d, nx.t - n.t));
      const end = n.t + z, bad = C.find(c => c.t > n.t + .05 && c.t < end && ![...c.must, ...c.may, c.root].includes(n.ks[0] % 12)), home = C.findLast?.(c => c.t <= n.t + .05), stray = home && ![...home.must, ...home.may, home.root].includes(n.ks[0] % 12); if (bad) z = Math.max(n.d, bad.t - n.t); if (stray) z = Math.min(z, n.d + .5);
      for (let p = 0; p < desks; p++) { const t = n.t + (6 + r() * 16) * ms, k = n.ks[0] + up, v = Math.round(clamp(level(n.t) + (n.ks[0] - mid) * .5 - (p ? 3 : 0) + wob(4), 18, 126)); N.push({ ch: 'violin', t, d: z, key: k, vel: v, line: [[0, +z.toFixed(3), k, v]], seat: +(seat + p * .06).toFixed(2), seed: 7000 + N.length * 3, swell: [0, -drop * Math.min(1, z / hold) * (n.d >= hold ? .4 : 1)] }); }
    });
  }
  /** Everything that is struck or plucked. ring: beats a note is left to sound on. roll: ms between the notes of a chord. */
  function pluck(ch, from, text, vel = 70, { ring = 0, roll = 0, up = 0, lay = 0, inner = 7, seat, loose = 12 } = {}) {
    const { notes, marks } = read(text, from), level = levels(marks, vel);
    notes.forEach((n, i) => { const ks = [...n.ks].sort((a, b) => a - b), top = ks.at(-1), nx = notes[i + 1], pv = notes[i - 1], high = nx && pv ? (top > pv.ks.at(-1) && top >= nx.ks.at(-1) ? 3 : top < pv.ks.at(-1) && top < nx.ks.at(-1) ? -3 : 0) : 0, step = (n.roll ? Math.max(roll, 38) : roll) * ms, t = n.t + (lay + wob(loose)) * ms - (n.roll ? step * (ks.length - 1) * .6 : 0);
      const v = level(n.t) + high + (n.t % 1 < .01 ? 1 : -2) + (n.acc ? 13 : 0) + wob(6); ks.forEach((k, j) => put(ch, t + j * step + wob(5) * ms, n.short ? Math.max(.42 * n.d, 80 * ms) : n.d + ring, k + up, v - (k === top ? 0 : inner), seat !== undefined && { seat })); });
  }
  /** Chords by name: bars split by |, chords in a bar share it equally, or Cm7:3 gives beats. % repeats the last chord. up: semitones. */
  function chart(from, text, up = 0) { const C = []; text.trim().split('|').forEach((b, i) => { const w = b.trim().split(/\s+/).map(s => s.split(':')), size = at(from + i + 1) - at(from + i), left = (size - w.reduce((s, x) => s + (+x[1] || 0), 0)) / w.filter(x => !x[1]).length; let t = at(from + i); for (const [name, len] of w) { const d = +len || left; if (name === '%') C.at(-1).d += d; else C.push({ ...parse(name, up), t, d }); t += d; } if (Math.abs(t - at(from + i + 1)) > 1e-6) throw Error('chart: ' + b); }); return C; }
  /** Gives every chord of a chart n keys between lo and hi so that each voice moves as little as it can, no two march in fifths or octaves, and none rubs against the tune.
   *  top: the tune, as a line. cross: how much a key above the tune costs. twice: the tune is doubled an octave down. aim: where the middle of the chord should lie. */
  function voices(C, { n = 3, lo = 48, hi = 72, aim = (lo + hi) / 2, top, from = 0, up = 0, wide = 9, cross = 7, twice } = {}) {
    const tune = top ? read(top, from).notes.map(x => ({ ...x, k: Math.max(...x.ks) + up })) : [], sung = c => tune.filter(x => x.t < c.t + c.d - .05 && x.t + x.d > c.t + .05 && x.d >= .9 * unit).flatMap(x => twice ? [x.k, x.k - 12] : [x.k]); let beam = [{ cost: 0, path: [] }];
    for (const c of C) {
      const tones = [...new Set([...c.must, ...c.may])], pool = []; for (let k = lo; k <= hi; k++) if (tones.includes(k % 12)) pool.push(k); const all = [], over = sung(c), first = over[0];
      const grow = (v, i) => { if (v.length === n) { const have = new Set(v.map(k => k % 12)); let q = 0; c.must.forEach((m, j) => { if (!have.has(m)) q += over.some(k => k % 12 === m) ? 3 : j < 2 ? 16 : 5; }); q += (n - have.size) * 5; for (let j = 1; j < n; j++) { const g = v[j] - v[j - 1]; if (g === 1) q += 14; if (g === 2) q += 1.5; for (let i = 0; i < j; i++) if (v[j] - v[i] === 13) q += 9; } q += Math.abs(v.reduce((s, k) => s + k, 0) / n - aim) * .5; for (const m of over) for (const k of v) { const g = Math.abs(m - k); if (g === 1 || g === 13) q += 26; if (k > m && !(twice && k <= over[0])) q += cross; if (k === m) q += 5; } if (v[0] < 52 && v[1] - v[0] < 5) q += 5; all.push([v, q]); return; } for (let j = i; j < pool.length; j++) { if (v.length && pool[j] - v.at(-1) > wide) break; grow([...v, pool[j]], j + 1); } };
      grow([], 0); if (!all.length) throw Error('no room for ' + c.name); const next = [];
      for (const [v, q] of all) { let best; for (const b of beam) { let s = b.cost + q; const p = b.path.at(-1); if (p) { for (let i = 0; i < n; i++) { const m = Math.abs(v[i] - p[i]); s += m + (m > 4 ? (m - 4) * 1.5 : 0); } const P = [b.low, ...p, b.first], V = [c.bass, ...v, first]; for (let i = 0; i < V.length; i++) for (let j = i + 1; j < V.length; j++) { if (P[j] == null || V[j] == null) continue; const g = (V[j] - V[i] + 120) % 12; if ((g === 0 || g === 7) && (P[j] - P[i] + 120) % 12 === g && V[j] !== P[j] && V[i] !== P[i]) s += g ? 3 : 6; } } if (!best || s < best.s) best = { s, b }; } next.push({ cost: best.s, path: [...best.b.path, v], low: c.bass, first }); }
      beam = next.sort((a, b) => a.cost - b.cost).slice(0, 40);
    }
    return C.map((c, i) => ({ ...c, ks: beam[0].path[i] }));
  }
  /** Voiced chords as held lines for bowed players: who = [[instrument, seat, desks, strength], ...] from the lowest voice up. A key that stays is held. every: beats after which they may take a new bow. */
  function bowed(V, who, { every = 8 } = {}) {
    who.forEach(([ch, seat, desks, vel, up = 0], i) => { if (!ch) return; const notes = []; for (const c of V) { const l = notes.at(-1); if (l && l.k === c.ks[i] && l.t + l.d > c.t - .01 && (c.t - l.t) * 60 / bpm < 7) l.d += c.d; else notes.push({ t: c.t, d: c.d, k: c.ks[i] }); }
      const groups = []; for (const n of notes) { const g = groups.at(-1); if (!g || n.t + n.d - g[0].t > every + .01 || g.at(-1).t + g.at(-1).d < n.t - .05) groups.push([n]); else g.push(n); }
      for (let p = 0; p < desks; p++) for (const g of groups) { const own = (10 + r() * 24) * ms, t0 = g[0].t, L = g.map((n, j) => { return [+(n.t - t0 + (j ? wob(18) * ms : 0)).toFixed(3), n.d, n.k + up, Math.round(clamp(vel - (desks > 1 ? 7 : 0) - (p ? 2 : 0) + wob(4), 18, 126))]; }); L.forEach((l, j) => l[1] = +(j < L.length - 1 ? L[j + 1][0] - l[0] : l[1] * .97).toFixed(3));
        N.push({ ch, t: t0 + own, d: L.at(-1)[0] + L.at(-1)[1], key: L[0][2], vel: Math.max(...L.map(l => l[3])), line: L, seat: +clamp(seat + (desks > 1 ? (p / (desks - 1) - .5) * .24 : 0), -1, 1).toFixed(2), seed: 1000 * (p + 1) + N.length }); } });
  }
  /** Voiced chords as a soft bed. */
  const bed = (V, vel, { ch = 'strings', up = 0, deep = 3 } = {}) => V.forEach((c, i) => c.ks.forEach((k, j) => put(ch, c.t + r() * 14 * ms, c.d + .12, k + up, vel - (j === 1 ? 3 : 0) + wob(4), { swell: i % 2 ? [.5, -deep] : [-deep, .5] })));
  /** Voiced chords broken up. order counts through [bass, the voices, the voices an octave up], one step every div beats.
   *  tune, from, tuneUp: a line to keep out of the way of: a key that would rub against it gives way to its neighbour in the chord. */
  const arp = (ch, V, vel, { div = .5, order = [0, 1, 2, 3, 4, 3, 2, 1], lo = 36, ring = 1.5, first = 5, tune, from = 0, tuneUp = 0 } = {}) => { const sung = tune ? read(tune, from).notes.map(n => ({ t: n.t, z: n.t + n.d, k: Math.max(...n.ks) + tuneUp })) : [], rubs = (k, t, end) => sung.some(n => n.t < end && n.z > t && [1, 11, 13].includes(Math.abs(n.k - k))); V.forEach(c => { const K = [lo + (c.bass - lo + 120) % 12, ...c.ks, ...c.ks.map(k => k + 12)]; for (let i = 0; i < Math.round(c.d / div); i++) { let j = order[i % order.length]; const t = c.t + i * div; if (j > 0 && rubs(K[j], t, t + div + ring + .4 * unit)) j = K[j + 1] && !rubs(K[j + 1], t, t + div + ring + .4 * unit) ? j + 1 : j - 1; if (j >= 0) put(ch, c.t + i * div + wob(14) * ms, div + ring, K[j], vel + (i % order.length === 0 ? first : 0) + (i % 2 ? -4 : 0) + wob(6)); } }); };
  /** Voiced chords in a rhythm, one grid per bar: . nothing, x short, X short and strong, o held until the next mark, O held and strong, i held and softer, ',' lets go. A bar's length says how it is cut. An off-beat just before a change already plays the new chord if push is on. */
  function comp(ch, V, from, grid, vel = 58, { roll = 5, up = 0, push = true, long = 1, stab = 150 } = {}) {
    const hits = []; grid.trim().split('|').forEach((g, i) => { g = g.trim().replace(/ /g, ''); const a = at(from + i), size = at(from + i + 1) - a; [...g].forEach((c, j) => c !== '.' && hits.push({ t: a + j * size / g.length, c, cut: size / g.length })); }); const now = t => V.findLast(c => c.t <= t + 1e-6);
    hits.forEach((h, i) => { if (h.c === ',') return; let c = now(h.t); const nx = now(h.t + h.cut + 1e-3); if (push && nx && nx !== c && Math.abs(h.t % unit) > .01) c = nx; if (!c || h.t > c.t + c.d) return; const stop = Math.min(hits[i + 1]?.t ?? 1e9, c.t + c.d), strong = /[XO]/.test(h.c), a = h.t + wob(10) * ms, d = /[xX]/.test(h.c) ? Math.min(stab * ms, .9) : Math.max(.2, (stop - h.t) * long - .03);
      const ks = c.ks; ks.forEach((k, j) => put(ch, a + (j * roll + wob(3)) * ms, d, k + up, vel + (strong ? 12 : h.c === 'i' ? -7 : 0) + (j === ks.length - 1 ? 3 : -3) + wob(6))); });
  }
  // drums: one letter per stroke, small for soft and capital for strong. A bar's length says how it is cut
  const DR = { g: [38, 26], s: [38, 46], S: [38, 62], p: [37, 56], P: [37, 84], a: [50, 44], A: [50, 74], b: [48, 44], B: [48, 74], c: [47, 46], C: [47, 76], d: [45, 48], D: [45, 78], f: [43, 50], F: [43, 80], k: [36, 38], K: [36, 50], x: [42, 80], X: [42, 108], o: [46, 74], t: [44, 80], T: [44, 102], r: [51, 92], R: [51, 112], l: [53, 66], j: [54, 40], J: [54, 66], w: [56, 38], W: [56, 60], z: [49, 46], Z: [49, 66], y: [55, 60] };
  const kit = (from, grid, add = 0) => grid.trim().split('|').forEach((g, i) => { g = g.trim().replace(/ /g, ''); const a = at(from + i), size = at(from + i + 1) - a; [...g].forEach((c, j) => { if (c === '.') return; if (!DR[c]) throw Error('no drum ' + c); put('acoustic', feel(a + j * size / g.length, DR[c][0]), .1, DR[c][0], DR[c][1] + add + wob(7)); }); });
  const loop = (from, bars, list, add = 0) => { for (let i = 0; i < bars; i++) kit(from + i, list[i % list.length], add); };
  /** A harp sweeping over seven strings tuned to a scale: 'C D E F G A B'. */
  function gliss(t, d, a, b, scale, v0 = 40, v1 = 70, { ring = 2 } = {}) { const set = new Set(scale.split(' ').map(pc)), ks = []; for (let k = Math.min(a, b); k <= Math.max(a, b); k++) if (set.has(k % 12)) ks.push(k); if (b < a) ks.reverse(); ks.forEach((k, i) => put('harp', t + d * (i / ks.length) ** .92 + wob(5) * ms, ring, k, v0 + (v1 - v0) * i / ks.length + wob(4))); }
  /** The end: bends time at the given points [bar, factor], sorts, and gives [notes, length in beats]. */
  const finish = (bars, tempo = [[0, 1], [400, 1]]) => { const len = rubato(N, at(bars), tempo.map(([b, x]) => [at(b), x])); return [S.done(), Math.ceil(len)]; };
  return { S, N, r, ms, at, put, read, line, cascade, pluck, chart, voices, bowed, bed, arp, comp, kit, loop, gliss, roll: S.roll, finish };
}
