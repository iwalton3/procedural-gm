// What a song must obey whoever writes it. problems(module) -> list of sentences, empty when all is well.
import { BANK, DRUM_KEYS, VOICES } from '../src/index.js'; import { SOLOISTS, lowest } from '../src/solo.js'; import { plan } from '../src/plan.js';
export const HIGH = { violin: 100, viola: 88, cello: 81, bass: 67, flute: 96, oboe: 91, clarinet: 94, bassoon: 74, trumpet: 86, horn: 77, trombone: 74 };
const COMFORT = { harp: [24, 103], pizz: [28, 96], timpani: [36, 60], glock: [72, 108], marimba: [36, 100], vibes: [53, 89], upright: [26, 67], guitar: [38, 88], grand: [21, 108], piano: [21, 108], epiano: [28, 100], strings: [28, 100], choir: [40, 86], synbass: [21, 64] };
export function problems(m) {
  const bad = [], say = s => bad.length < 25 && bad.push(s), a = m.song(), spb = 60 / m.BPM, secs = m.BEATS * spb; let last = 0;
  if (JSON.stringify(a) !== JSON.stringify(m.song())) say('song() gives different notes the second time: use the seeded random numbers of sheet(), never Math.random()');
  if (!(secs > 20 && secs < 900)) say(`it lasts ${secs.toFixed(0)} s`);
  for (const n of a) { const at = `${n.ch} at beat ${(+n.t).toFixed(1)}`; if (!BANK[n.ch]) { say(at + ': no such instrument'); continue; } if (n.t < last) say(at + ': out of order (end song() with S.done())'); last = n.t;
    if (!(n.d > 0) || !(n.t >= 0) || n.t + Math.min(n.d, .5) > m.BEATS + 1) say(at + ': bad length, or after the end'); if (!(n.vel >= 1 && n.vel <= 127)) say(at + ': strength ' + n.vel); if (BANK[n.ch].kit && !(BANK[n.ch].keys || DRUM_KEYS).includes(n.key)) say(at + ': no drum ' + n.key);
    if (SOLOISTS.includes(n.ch) && !n.line) say(at + ': soloists play phrases, use solo() or section()'); if (n.line && n.d * spb > 14) say(at + `: a phrase of ${(n.d * spb).toFixed(0)} s is too long for one breath, put a / in it`);
    for (const [q, d, k] of n.line || []) { if (HIGH[n.ch] && (k < lowest(n.ch) || k > HIGH[n.ch])) say(`${at}: key ${k} is off the instrument (${lowest(n.ch)} to ${HIGH[n.ch]})`); if (!(d > .04) || q < 0) say(`${at}: a note of length ${d}`); } const c = COMFORT[n.ch]; if (c && !n.line && (n.key < c[0] || n.key > c[1])) say(`${at}: key ${n.key} is outside ${c[0]} to ${c[1]}`); }
  if (m.lyrics) { if (!VOICES[m.VOICE]) say('VOICE must be one of ' + Object.keys(VOICES)); else for (const [who, w] of [['singer', m.lyrics()], ['second singer', m.harmony?.()]]) if (w) { for (const [i, n] of w.entries()) { const k = n.key + VOICES[m.VOICE].up, [lo, hi] = m.VOICE === 'low' ? [45, 69] : [55, 86]; if (k < lo || k > hi) say(`${who}, "${n.text}": sings key ${k}, comfortable is ${lo} to ${hi}`); if (n.d * spb < .11) say(`${who}, "${n.text}" lasts ${(n.d * spb * 1000).toFixed(0)} ms`); if (i && n.t < w[i - 1].t + w[i - 1].d - .01) say(`${who}, "${n.text}" starts before the last syllable ends`); }
      try { plan(w.map(n => ({ ...n, t: n.t * spb, d: n.d * spb })), VOICES[m.VOICE]); } catch (e) { say(who + ': ' + e.message); } } }
  return bad;
}
