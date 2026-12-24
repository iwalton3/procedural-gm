// What to sing and when, shared by both singing engines: phonemes in, smooth control tracks out.
// Phoneme names are ARPABET. Nothing in this file makes a sound.
import { SR, TAU, clamp, lerp, rng, gauss } from './dsp.js';

// Vowels: first three resonances in Hz. A second row is where a diphthong ends up.
const VOWELS = {
  IY: [[290, 2230, 2950]], IH: [[400, 1920, 2560]], EH: [[550, 1770, 2490]], AE: [[690, 1660, 2430]], AA: [[740, 1110, 2450]], AO: [[570, 850, 2430]], AH: [[620, 1200, 2480]], UH: [[450, 1050, 2300]], UW: [[310, 900, 2230]], ER: [[480, 1290, 1650]],
  a: [[740, 1230, 2520]], i: [[300, 2220, 2980]], u: [[340, 1230, 2260]], e: [[490, 1880, 2520]], o: [[480, 860, 2450]],                                  // the five Japanese vowels
  EY: [[500, 1900, 2560], [310, 2250, 2900]], AY: [[730, 1180, 2480], [350, 2120, 2700]], OW: [[540, 930, 2350], [350, 780, 2280]],
};
// Consonants. F: resonances. av: voicing. f: noise level in each band of BANDS (see hiss.js). d: seconds.
const C = {
  W: { F: [300, 620, 2200], av: .62, d: .075 }, Y: { F: [270, 2200, 3000], av: .6, d: .075 }, R: { F: [330, 1100, 1480], av: .7, d: .085, cd: .13 }, L: { F: [350, 1080, 2800], av: .6, d: .075, cd: .115, coda: [450, 800, 2650] },
  M: { F: [460, 1080, 2150], av: .5, d: .09, cd: .1, nas: 1, z: 750 }, N: { F: [460, 1550, 2550], av: .5, d: .08, cd: .095, nas: 1, z: 1700 },
  F: { F: [340, 1100, 2100], f: [.07, .08, .08, .1, .14, .17], d: .11 }, V: { F: [250, 1100, 2100], av: .26, f: [.03, .03, .03, .04, .05, .06], d: .07 }, DH: { F: [280, 1350, 2540], av: .24, f: [.02, .03, .03, .04, .06, .08], d: .05 },
  TH: { F: [320, 1300, 2540], f: [.05, .06, .06, .08, .12, .14], d: .1 },
  S: { F: [320, 1450, 2550], f: [0, 0, .01, .05, .38, .85], d: .125 }, Z: { F: [260, 1500, 2550], av: .2, f: [0, 0, .01, .04, .26, .6], d: .11 }, SH: { F: [320, 1850, 2700], f: [0, .02, .3, .62, .38, .16], d: .12 },
  HH: { asp: .8, d: .075 },
  P: { F: [350, 900, 2100], stop: 1, f: [.4, .12, .05, .04, .03, .02] }, T: { F: [350, 1700, 2650], stop: 1, f: [0, .03, .1, .3, .6, .55] }, K: { F: [320, 0, 0], stop: 1, f: [0, .6, .95, .22, .09, .05] },
  B: { F: [220, 900, 2100], stop: 2, f: [.22, .06, .03, .02, .02, .01] }, D: { F: [230, 1700, 2650], stop: 2, f: [0, .02, .06, .16, .3, .22] }, G: { F: [230, 0, 0], stop: 2, f: [0, .35, .3, .06, .03, .02] },
  CH: { F: [330, 1850, 2700], stop: 1, after: 'SH', d: .06 }, TS: { F: [330, 1500, 2600], stop: 1, after: 'S', d: .06 }, DX: { F: [330, 1500, 2450], av: .3, d: .036 }, Q: { F: [350, 1700, 2650], d: .11 },   // DX: the Japanese r, one flick of the tongue. Q: a held consonant, as in natte
  JH: { F: [260, 1850, 2700], stop: 2, after: 'ZH' }, ZH: { F: [280, 1850, 2700], av: .25, f: [0, .02, .2, .42, .25, .1], d: .07 },
};

/** Balance between the parts of speech, as multipliers. Found by tools/tune.py, which asks a speech recognizer. */
export const TUNE = { closure: 1.13, puff: 1.01, puffLen: .8, burst: 1.11, hissLen: .87, softLen: .68, hiss: 1.07, sh: .94, f: .86, buzz: .73, soft: 1.06, nasal: 1.18, glide: 1.66, upper: .85, tilt: .94, even: .87 };

/** The same for the pulse voice. */
export const TUNE_POP = { ...TUNE, glide: 1.3 };

/** Turn a phoneme into one or more timed pieces. near = the vowel it leans on. */
function pieces(TUNE, ph, near, { coda = false, prev } = {}) {
  const c = C[ph]; if (!c) throw Error('unknown phoneme ' + ph);
  if (ph === 'HH') return [{ d: c.d, F: near, asp: c.asp * TUNE.puff }];
  if (!c.stop) return [{ d: (coda ? c.cd || c.d * 1.15 : c.d) * (c.f ? TUNE.hissLen : TUNE.softLen), F: coda && c.coda || c.F, av: (c.av || 0) * (c.f ? TUNE.buzz : c.nas ? TUNE.nasal : TUNE.soft), f: c.f && c.f.map(x => x * TUNE[ph === 'S' || ph === 'Z' ? 'hiss' : ph === 'SH' || ph === 'ZH' ? 'sh' : 'f']), nas: c.nas, z: c.z, hiss: !!c.f }];
  const F = c.F[1] ? c.F : near[1] > 1500 ? [c.F[0], 2250, 2700] : [c.F[0], lerp(near[1], 1500, .4), 2300];      // k and g are made wherever the tongue already is
  const f = F !== c.F && c.f ? (near[1] > 1500 ? [0, .12, .95, .5, .12, .05] : c.f).map(x => x * (c.stop === 2 ? .6 : 1)) : c.f, hit = f && f.map(x => x * TUNE.burst);
  if (c.stop === 2) return [{ d: (coda ? .055 : .05) * TUNE.closure, F, av: .09 }, ...(c.after ? pieces(TUNE, c.after, near) : [{ d: .011, F, av: coda ? 0 : .25, f: hit }])];
  if (c.after) return [{ d: .05 * TUNE.closure, F }, ...pieces(TUNE, c.after, near).map(s => ({ ...s, d: c.d }))];
  const out = [{ d: (coda ? .055 : .06) * TUNE.closure, F }, { d: ph === 'K' ? .022 : .014, F, f: hit }]; if (prev !== 'S') out.push({ d: (coda ? .035 : .05) * TUNE.puffLen, F: F.map((x, i) => lerp(x, near[i], coda ? .2 : .6)), asp: (coda ? .25 : .8) * TUNE.puff }); return out;
}

export const smooth = (x, ms) => { const h = Math.max(1, Math.round(ms / 2)), w = Array.from({ length: 2 * h + 1 }, (_, i) => .5 + .5 * Math.cos(Math.PI * (i - h) / (h + 1))), s = w.reduce((a, b) => a + b), n = x.length, o = new Float32Array(n);
  for (let i = 0; i < n; i++) { let v = 0; for (let j = -h; j <= h; j++) v += x[clamp(i + j, 0, n - 1)] * w[j + h]; o[i] = v / s; } return o; };

/** Pitch habits. w: how fast it moves between notes. lead: how early it sets off. scoop: semitones below the first note of a phrase.
 *  live: 0 to 1 and up, how much of a real phrase there is in it, by tools/phrases.py: no two notes start, sit, swell or shake alike, high notes are louder, phrases sink,
 *  consonants tug at the pitch and vowels lean on their neighbours. long: seconds a note must last to get vibrato. sloppy: seconds of bad timing, for a second take.
 *  steady: 0 to 1, how much of that loudness a studio evens out again. The effort stays audible, as brightness (push in pulse-voice.js). */
const HUMAN = { w: 30, z: .68, lead: .065, scoop: 1.2, depth: .42, delay: .28, grow: .45, rate: 5.35, drift: 1 };

/** What makes each note of a phrase its own. Measured on nine singers with tools/phrases.py. */
function alive(P, live, hb, r) {
  const g = () => clamp(gauss(r), -2, 2); for (let i = 0; i < P.length; i++) { let b = i; while (b < P.length - 1 && P[b + 1].t - P[b].t - P[b].d < .02) b++; const from = P[i].t, len = P[b].t + P[b].d - from, mean = P.slice(i, b + 1).reduce((s, n) => s + n.key, 0) / (b - i + 1), sink = .7 + .6 * r();
    for (let j = i; j <= b; j++) { const n = P[j]; n.lift = clamp((n.key - mean) * .28, -2.5, 2.5) + g() * .9 + (n.d < .22 ? -1.2 : 0) + sink * (1 - 2.4 * (n.t - from) / Math.max(1, len)) * Math.min(1, len / 2); n.sit = g() * .05 * live; if (j > i) { const k = lerp(1, clamp(P[j - 1].d / .36, hb.haste ?? .58, 1), Math.min(1, live)); n.on = n.on.map(s => ({ ...s, d: s.d * k })); n.onD *= k; }   // in fast singing the consonants hurry, not the vowels
      n.shake = 1 + g() * .22 * live; n.quick = g() * .28 * live; n.scoop = hb.scoop * (.35 + .75 * r()) - .25 * r() * live;
      const open = 1 + g() * .035 * live, near = P[j - 1] && j > i ? P[j - 1].vow.at(-1) : null; n.vow = n.vow.map((F, q) => [F[0] * open, F[1] * (1 + g() * .02 * live), F[2]].map((x, k) => near && !q && n.vow.length === 1 && n.d < .3 ? lerp(x, near[k], .1 * live) : x)); }
    i = b; }
  if (hb.sloppy) P.forEach((n, i) => { const by = clamp(g() * hb.sloppy, -.03, .03); const o = P[i - 1], joined = o && n.t - o.t - o.d < .02; n.t = Math.max(o ? o.t + .1 : 0, n.t + by); if (joined) o.d = n.t - o.t; });
}

/**
 * notes: [{ ph: 'D EY', key, t, d }], t and d in seconds; the VOWEL lands on t, consonants come before it.
 * Returns control tracks with one value per millisecond, plus the timeline of sounds.
 */
export function plan(notes, { vibrato = 1, seed = 3, habits = {}, tune = TUNE, vowels = {} } = {}) {
  const V = { ...VOWELS, ...vowels };
  const r = rng(seed), hb = { ...HUMAN, ...habits }, isV = p => p in V, segs = [];
  const parsed = notes.map(n => { const p = n.ph.split(' '), i = p.findIndex(isV); if (i < 0) throw Error('no vowel in ' + n.ph); const vow = V[p[i]], on = [], co = []; p.slice(0, i).forEach((c, j) => { const nx = C[p[j + 1]]; on.push(...pieces(tune, c, j + 1 < i && nx.F && !nx.f && !nx.stop ? nx.F : vow[0], { prev: p[j - 1] })); }); p.slice(i + 1).forEach(c => co.push(...pieces(tune, c, vow.at(-1), { coda: true }))); const sum = a => a.reduce((s, x) => s + x.d, 0); return { ...n, vow, on, co, onD: sum(on), coD: sum(co) }; });
  const live = hb.live || 0, own = rng(seed + 900); if (live) alive(parsed, live, hb, own);
  parsed.forEach((n, i) => {
    const nx = parsed[i + 1], end = Math.min(n.t + n.d, nx ? nx.t - nx.onD : 1e9), room = end - n.t, k = Math.min(1, room * .55 / (n.coD || 1)); let t = n.t - n.onD; n.on0 = t; n.end = end;
    n.legato = !!nx && nx.t - (n.t + n.d) < .02; n.first = !i || !parsed[i - 1].legato;
    for (const s of n.on) { segs.push({ ...s, t0: t, t1: t += s.d }); } segs.push({ t0: n.t, t1: t = end - n.coD * k, vow: n.vow, F: n.vow[0], av: 1, note: n }); for (const s of n.co) segs.push({ ...s, t0: t, t1: t += s.d * k });
  });
  const pad = .35, N = Math.ceil((segs.at(-1).t1 + .4) * 1000), tr = () => new Float32Array(N), F1 = tr(), F2 = tr(), F3 = tr(), av = tr(), asp = tr(), nas = tr(), zf = tr(), fr = Array.from({ length: 6 }, tr), gain = tr(), eased = tr();

  const pull = tr(); if (live) for (const s of segs) if (!s.vow) { const by = s.asp || s.f && !s.av ? .12 : s.nas || s.av > .5 ? -.08 : -.38; for (let i = Math.max(0, Math.round(s.t0 * 1000)); i < s.t1 * 1000; i++) pull[i] = by * live; }   // B D G Z pull the pitch down for a moment, S and T let it jump
  let q = 0; for (let i = 0; i < N; i++) {
    const t = i / 1000; while (q < segs.length - 1 && t >= segs[q + 1].t0) q++; const s = segs[q], on = t >= s.t0 && t < s.t1; let F = s.F;
    if (s.vow && s.vow[1]) { const len = s.t1 - s.t0, g = Math.min(.24, len * .5), u = clamp((t - (s.t1 - g)) / g, 0, 1); F = F.map((x, j) => lerp(x, s.vow[1][j], u * u * (3 - 2 * u))); }   // hold the first half, turn late, as singers do
    F1[i] = F[0]; F2[i] = F[1]; F3[i] = F[2]; zf[i] = s.nas ? s.z : 1000; if (!on) continue;
    av[i] = s.av || 0; asp[i] = s.asp || 0; nas[i] = s.nas ? 1 : 0; if (s.f) { const L = s.t1 - s.t0, u = Math.max(0, Math.min(1, (t - s.t0) / Math.min(.055, L * .5), (s.t1 - t) / Math.min(.04, L * .45))), e = s.hiss ? u * u * (3 - 2 * u) : 1.35 * Math.exp(-(t - s.t0) / (L * .6));   // hiss swells and fades; a burst is all attack
      s.f.forEach((x, j) => { fr[j][i] = x * e; }); }
  }
  const sF = [smooth(F1, 52 * tune.glide), smooth(F2, 62 * tune.glide), smooth(F3, 62 * tune.glide)], sA = smooth(av, 16), sH = smooth(asp, 22), sN = smooth(nas, 45), sZ = smooth(zf, 40), sR = fr.map(x => smooth(x, 5));

  // ---- pitch: a springy glide between notes, vibrato that arrives late, and a little human drift
  const pitch = tr(), vib = tr(); { let j = 0, y = parsed[0].key - (parsed[0].scoop ?? hb.scoop), v = 0; const { w, z } = hb, tug = live && smooth(Float32Array.from({ length: N }, (_, i) => pull[i] || 0), 40); let ph = live ? own() * TAU : 0, d1 = 0, d2 = 0;
    for (let i = 0; i < N; i++) { const t = i / 1000; while (j < parsed.length - 1 && t >= parsed[j + 1].t - (parsed[j + 1].first ? parsed[j + 1].onD + .02 : hb.lead)) { j++; if (parsed[j].first) { y = parsed[j].key - (parsed[j].scoop ?? hb.scoop); v = 0; } }
      const n = parsed[j]; v += (w * w * (n.key + (n.sit || 0) - y) - 2 * z * w * v) / 1000; y += v / 1000; const into = t - n.t, left = n.end - t, dep = n.d > (hb.long ?? .55) ? hb.depth * (n.shake ?? 1) * vibrato * clamp((into - hb.delay) / hb.grow, 0, 1) * clamp(left / .12, .3, 1) : .05; vib[i] = dep;
      ph += TAU * (hb.rate + (n.quick || 0) + .25 * hb.drift * Math.sin(t * 1.7)) / 1000; d1 += (r() - .5) * .02 - d1 * .004; d2 += (r() - .5) * .05 - d2 * .03; pitch[i] = y + dep * Math.sin(ph) + d1 * .5 * hb.drift + d2 * .25 * (hb.flutter ?? hb.drift) + (live ? tug[i] : 0);
      gain[i] = n.first && t < n.on0 || !n.legato && t > n.end + .01 ? 0 : (n.vel ?? .85) * (n.first ? clamp((n.onD ? .55 : .05) + (t - n.on0) / (n.onD ? .16 : .09), 0, 1) : 1) * (n.legato ? 1 : clamp(left / (hb.release ?? .16) + .12, 0, 1)); if (live) { const up = live * (n.lift + (n.d > .35 ? 1.6 * Math.sin(Math.PI * clamp(into / n.d, 0, 1) ** .7) - .8 : 0)); eased[i] = up * (hb.steady || 0); gain[i] *= 10 ** ((up - eased[i]) / 20); } } }
  const sP = smooth(pitch, 8), sG = smooth(gain, 26);

  const n = Math.ceil(N * SR / 1000), at = (x, i) => { const p = i * 1000 / SR, k = Math.min(N - 2, p | 0); return x[k] + (x[k + 1] - x[k]) * (p - k); };   // read a track at sample i
  return { segs, n, at, F: sF, voiced: sA, puff: sH, nasal: sN, zero: sZ, hiss: sR, pitch: sP, gain: sG, eased: live ? smooth(eased, 26) : eased, notes: parsed };
}
