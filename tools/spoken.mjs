// The same words at talking speed on a gentle speech melody, to test the consonants and vowels on their own. -> out/voice_<v>_spoken.wav
import { sing } from '../src/singer.js'; import { LINES } from '../src/daisy.js'; import { VOICES, LAB } from '../src/index.js'; import { writeWav } from './wav.mjs';
const ALL = { ...VOICES, ...LAB }, v = process.argv[2] || 'low', LONG = /AY|EY|OW|AE|AO|IY|UW/; let t = .5; const notes = [];
for (const l of LINES) { l.forEach((n, i) => { const cons = n.ph.split(' ').length - 1, d = (LONG.test(n.ph) ? .2 : .13) + cons * .065 + (i === l.length - 1 ? .12 : 0) + (/,|!/.test(n.text) ? .04 : 0); notes.push({ ph: n.ph, t, d, key: 47 - i / l.length * 4 + (n.d >= 2 ? 2 : 0) + ALL[v].up * .75, vel: .85 }); t += d; }); t += .55; }
const s = sing(notes, { ...ALL[v], vibrato: 0 }); writeWav(new URL(`../out/voice_${v}_spoken.wav`, import.meta.url).pathname, s.x, s.x);
