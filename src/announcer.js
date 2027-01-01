// Somebody who speaks on a small radio, too far away to be understood. A pulse through three moving resonances, with syllables and pauses as in speech, but no words: vowels and consonants are dealt by the key.
// Every key is another announcement, 4 to 6 seconds long. Below 60 a deep voice, from 60 on a light one.
import { SR, TAU, buf, rng, biquad, clamp, gauss } from './dsp.js';
import { cycle, read } from './club.js';
/** Three resonances of a throat, and how often each vowel comes. */
const VOWEL = [[[690, 1220, 2450], 5], [[470, 1750, 2500], 4], [[300, 2150, 2850], 3], [[480, 860, 2400], 4], [[320, 760, 2250], 2], [[350, 1480, 2350], 2]], SHUT = [260, 1300, 2300];
export function announcer(key) {
  const r = rng(71000 + key), light = key >= 60, size = light ? 1.15 : 1, base = (light ? 196 : 112) * 2 ** ((r() - .5) / 4), secs = 4 + 2 * r(), o = buf(secs + .3), n = o.length, pick = L => { let x = r() * L.reduce((s, [, w]) => s + w, 0); for (const [v, w] of L) if ((x -= w) <= 0) return v; return L[0][0]; };
  // syllables: { t, d, vowel, onset: 'stop' | 'hiss' | 'hum', loud, tone: semitones over the line of the phrase }
  const S = []; let t = .12; while (t < secs - .5) { const many = 4 + Math.floor(r() * 8), from = S.length; for (let i = 0; i < many && t < secs - .25; i++) { const d = (.13 + .09 * r()) * (i === many - 1 ? 1.7 : 1); S.push({ t, d, vowel: pick(VOWEL).map(f => f * size), onset: pick([['stop', 5], ['hiss', 3], ['hum', 4]]), loud: .65 + .35 * r(), tone: r() < .3 ? 2 + 2.5 * r() : 0, u: i / many }); t += d; } const last = S.at(-1); if (last && S.length > from) last.tone = -3; t += .22 + .3 * r(); }
  const saw = cycle(base * 1.6), F = [...SHUT], z = [0, 0, 0, 0, 0, 0], want = S.length; let p = 0, k = 0, air = 0, tune = base;
  for (let a = 0; a < n; a += 32) {
    const now = a / SR; while (k < want - 1 && now >= S[k + 1].t) k++; const s = S[k], u = (now - s.t) / s.d, speaks = now >= s.t && u < 1, closed = clamp(1 - (now - s.t - .035) / .02, 0, 1), aim = !speaks || closed > .5 ? SHUT : s.vowel; for (let i = 0; i < 3; i++) F[i] += (aim[i] - F[i]) * .055;
    const voiced = !speaks ? 0 : s.onset === 'hum' ? 1 - .6 * closed : 1 - closed, hiss = !speaks ? 0 : s.onset === 'hiss' ? .5 * clamp(1 - (now - s.t) / .075, 0, 1) : s.onset === 'stop' && now - s.t > .036 && now - s.t < .05 ? .7 : 0, loud = speaks ? s.loud * Math.min(1, (1 - u) * 5) : 0;
    tune += (base * 2 ** (((speaks ? s.tone : 0) + 2 - 5 * (speaks ? s.u : 1)) / 12) - tune) * .007; const w = tune / SR, C = F.map((f, i) => { const g = Math.tan(Math.PI * f / SR), q = [.13, .1, .1][i]; return [g, q, 1 / (1 + g * (g + q))]; });
    for (let i = a; i < Math.min(n, a + 32); i++) { p += w; air += (voiced * loud - air) * .004; const x = read(saw, p) * air + gauss(r) * hiss * loud * .5; let y = 0; for (let j = 0; j < 3; j++) { const [g, q, h] = C[j], hi = (x - (g + q) * z[2 * j] - z[2 * j + 1]) * h, b = g * hi, bp = b + z[2 * j], l = g * bp, lo = l + z[2 * j + 1]; z[2 * j] = bp + b; z[2 * j + 1] = lo + l; y += bp * q * [1, .75, .5][j] * 3; } o[i] = y + gauss(r) * hiss * loud * .22; }
  }
  // the radio: a small loudspeaker, driven too hard, and a station that comes and goes
  for (const f of [['hp', 420, .8], ['hp', 330, .7], ['peak', 1500, .8, 5], ['lp', 2700, .8], ['lp', 3100, .7]]) biquad(o, ...f); let most = 0; for (const x of o) most = Math.max(most, Math.abs(x)); const slow = .35 + .3 * r(), q = r() * TAU;
  for (let i = 0; i < n; i++) o[i] = Math.tanh(o[i] / most * 3) * (.78 + .22 * Math.sin(TAU * slow * i / SR + q)) * Math.min(1, i / 900, (n - 1 - i) / 4000); return { l: o, r: o.slice(), release: .2 };
}
