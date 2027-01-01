// Mixes a tune's notes to stereo the way the page does, for the other tools. Returns [L, R].
import { render, phrase, layerOf, BANK, SR } from '../src/index.js';
export function play(song, bpm, secs, { from, to, shift = 0, only } = {}) {
  const b = 60 / bpm, n = Math.ceil(secs * SR), L = new Float32Array(n), R = L.slice(), cache = new Map(), turn = {};
  for (const s0 of song) {
    if (s0.t * b > secs) break; const s = s0.ch === from ? { ...s0, ch: to } : s0, drum = BANK[s.ch].kit, key = s.key + (drum ? 0 : shift); if (only && s.ch !== only) continue; let o;
    if (s.line) o = phrase(s.ch, s.line.map(([t, d, k, vel]) => ({ t: t * b, d: d * b, key: k + shift, vel })), Math.round(s.t * 8));
    else { const hit = s.ch + s.key, x = turn[hit] = ((turn[hit] ?? -1) + 1) % (drum ? 4 : BANK[s.ch].takes || 1), vel = layerOf(s.ch, s.vel), id = [s.ch, key, vel, x].join(); if (!cache.has(id)) cache.set(id, render(s.ch, key, vel, x)); o = cache.get(id); }
    const g = (s.vel / 127) ** 2, x = BANK[s.ch].seat || 0, far = Math.cos(Math.abs(x) * Math.PI / 2), into = Math.sin(Math.abs(x) * Math.PI / 2), mono = !!s.line, ml = Math.cos((x + 1) * Math.PI / 4), mr = Math.sin((x + 1) * Math.PI / 4), at = Math.round(s.t * b * SR), hold = o.oneShot ? 1e9 : s.d * b * SR;
    for (let j = 0; at + j < n; j++) { let p = j; if (o.loop && p >= o.loop[1]) p = o.loop[0] + (p - o.loop[0]) % (o.loop[1] - o.loop[0]); if (p >= o.l.length) break; const e = j < hold ? g : g * 10 ** (-3 * (j - hold) / SR / o.release); if (e < 1e-5) break; const a = o.l[p] * e, c = o.r[p] * e; if (mono) { L[at + j] += a * ml; R[at + j] += a * mr; } else if (x > 0) { L[at + j] += a * far; R[at + j] += c + a * into; } else { L[at + j] += a + c * into; R[at + j] += c * far; } }   // as the browser's StereoPanner does it
  }
  return [L, R];
}
