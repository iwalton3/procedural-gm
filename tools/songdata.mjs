// A song module as plain data, for stream.js and the library. load('src/night.js') or load('songs/<album>/<song>.js')
import { pathToFileURL } from 'node:url'; import fs from 'node:fs';
const ROOT = new URL('../', import.meta.url), TRIM = JSON.parse(fs.readFileSync(new URL('tools/trim.json', ROOT)));
export async function load(path) { const m = await import(pathToFileURL(path)), name = path.split('/').at(-1).replace('.js', ''), old = path.includes('src/') ? { daisy: { vox: .75, voice: 'low' }, formula: { vox: .85, band: .55, voice: 'idol' }, ballad: { vox: .85, band: .8, voice: 'natural' } }[name] : {};
  return { bpm: m.BPM, beats: m.BEATS, wet: m.WET || 1, trim: m.TRIM ?? TRIM[name === 'song' ? 'band' : name] ?? 1, notes: m.song(), ...(m.MIX && { mix: m.MIX }), ...(m.FX && { fx: m.FX }), ...(m.DOUBLE && { double: m.DOUBLE }), ...(m.lyrics && { words: m.lyrics(), harmony: m.harmony?.(), voice: m.VOICE, vox: m.VOX ?? .85, band: m.BAND ?? .8 }), ...old }; }
