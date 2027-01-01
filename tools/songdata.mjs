// A song module as plain data, for stream.js and the library. load('src/night.js') or load('songs/<album>/<song>.js')
import { pathToFileURL } from 'node:url'; import fs from 'node:fs'; import { touch } from '../src/touch.js';
const ROOT = new URL('../', import.meta.url), TRIM = JSON.parse(fs.readFileSync(new URL('tools/trim.json', ROOT)));
const BOWS = ['violin', 'viola', 'cello', 'bass'];
/** Marks for the bows of a string orchestra, that is at least three kinds of bowed strings (docs/research/try-breath.md). In the radio they won, in the library they lost: too much bounce in Winter, no difference in a slow piece
 *  (listening/README.md, `rework`). So a song has to ask for them with `export const TOUCH = true`. */
export const bowed = (s, bar = 4) => new Set(s.notes.filter(n => n.line && BOWS.includes(n.ch)).map(n => n.ch)).size < 3 ? s : touch(s, { bar, only: BOWS });
export async function load(path) { const m = await import(pathToFileURL(path)), name = path.split('/').at(-1).replace('.js', ''), old = path.includes('src/') ? { daisy: { vox: .75, voice: 'low' }, formula: { vox: .85, band: .55, voice: 'idol' }, ballad: { vox: .85, band: .8, voice: 'natural' } }[name] : {};
  return (m.TOUCH ? s => bowed(s, m.BAR) : s => s)({ bpm: m.BPM, beats: m.BEATS, wet: m.WET || 1, trim: m.TRIM ?? TRIM[name === 'song' ? 'band' : name] ?? 1, notes: m.song(), ...(m.MIX && { mix: m.MIX }), ...(m.FX && { fx: m.FX }), ...(m.DOUBLE && { double: m.DOUBLE }), ...(m.lyrics && { words: m.lyrics(), harmony: m.harmony?.(), voice: m.VOICE, vox: m.VOX ?? .85, band: m.BAND ?? .8 }), ...old }); }
