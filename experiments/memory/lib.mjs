// Shared by the scripts here: a song from the library or the radio, rendered with changes.
import path from 'node:path'; import fs from 'node:fs'; import { load } from '../../tools/songdata.mjs'; import { compose } from '../../radio/compose.js'; import { Stream } from '../../src/stream.js'; import { writeWav } from '../../tools/wav.mjs';
export const ROOT = new URL('../../', import.meta.url).pathname, SR = 44100;
/** 'borrowed-piano/fur-elise' or 'lofi:seed' */
export const song = async id => id.includes(':') ? compose({ genre: id.split(':')[0], seed: id.split(':')[1] }) : load(id.startsWith('src/') ? `${ROOT}${id}.js` : `${ROOT}songs/${id}.js`);
export const play = (s, from = 0, secs = 20, E = Stream) => new E(s, { from }).read(Math.round(secs * SR));
export const only = (s, ...chs) => ({ ...s, words: undefined, notes: s.notes.filter(n => chs.includes(n.ch)) });
export const wav = (file, [l, r]) => { fs.mkdirSync(path.dirname(file), { recursive: true }); writeWav(file, l, r); return file; };
export const db = x => 20 * Math.log10(x);
/** Where the foot was, read back from a piano part whose notes were already written as long as the pedal holds them: a lift is where notes end together that began apart. [[down, up], ...] in beats. */
export function footOf(s, ch = 'grand') { const spb = 60 / s.bpm, N = s.notes.filter(n => n.ch === ch).map(n => [n.t * spb, (n.t + n.d) * spb]).sort((a, b) => a[1] - b[1]), lifts = []; for (let i = 0; i < N.length; i++) { const same = N.filter(m => Math.abs(m[1] - N[i][1]) < .045), a = same.map(m => m[0]); if (same.length > 2 && Math.max(...a) - Math.min(...a) > .15 && !(N[i][1] - lifts.at(-1) < .2)) lifts.push(N[i][1]); }
  const all = N.map(m => m[0]).sort((a, b) => a - b); return lifts.map((up, i) => { const from = lifts[i - 1] ?? -1, first = all.find(t => t > from - .06) ?? 0; return [Math.max(from + .09, first + .05) / spb, up / spb]; }).filter(([a, b]) => b - a > .1 / spb); }
