// node tools/voice-only.mjs <song.js> <out.wav> [voice or -] ['{"stir":0,"habits":{"live":1}}'] [secs]   the singer of a song alone and dry, with another voice or changed settings.
// What tools/phrases.py, locked.py, fry.py and hear.py want to be fed. For hear.py add "gasp": 0, breaths confuse it.
import path from 'node:path'; import { load } from './songdata.mjs'; import { VOICES } from '../src/index.js'; import { Stream } from '../src/stream.js'; import { writeWav } from './wav.mjs';
const [song, out, voice = '-', json = '{}', secs = 45] = process.argv.slice(2), s = await load(path.resolve(song)), o = JSON.parse(json), base = VOICES[voice === '-' ? s.voice : voice]; VOICES.test = { ...base, ...o, habits: { ...base.habits, ...o.habits } };
const st = new Stream({ ...s, notes: [], harmony: null, double: null, fx: null, wet: 1e-6, trim: 1, voice: 'test' }, { from: Math.max(0, s.words[0].t * 60 / s.bpm - 1) }); writeWav(path.resolve(out), ...st.read(secs * 44100));
