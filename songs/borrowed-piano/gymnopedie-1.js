import { pianist } from '../../tools/old-music.mjs';
export const TITLE = 'Gymnopédie No. 1', ARTIST = 'Erik Satie', ABOUT = 'Slow and mournful, says the score, and it says little else.', BPM = 72, BAR = 3, WET = 1.4;
export const CREDIT = { composer: 'Erik Satie', by: 'Evin Robertson', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=37', licence: 'Public Domain' };
const P = pianist({
  midi: new URL('./midi/gymnopedie-1.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 3, seed: 1888, form: [[0, 117], [0, 93], [117, 141]],
  phrases: '1 5 9 13 17 22 27 32 37 40 44 48 52 56 61 66 71 76', rubato: .045,
  tempo: '1 70 5 73 19 ~ 21 68 22 75 30 ~ 31 70 32 71 37 ~ 39.9 56 40 67 44 71 58 ~ 60 66 61 73 69 ~ 70.5 66 71 70 75 ~ 78 44',
  level: '1 40 5 < 7 54 8 > 9 46 9 40 13 < 15 56 16 50 17 < 18 58 19 > 21 44 22 < 25 62 26 52 27 < 28 66 29 > 31 50 32 < 33 62 34 56 36 > 37 48 38 50 40 36 44 < 46 50 47 > 48 40 48 37 52 < 54 52 56 < 57 55 58 > 60 40 61 < 64 58 65 48 66 < 67 62 68 > 70 46 71 < 72 58 73 50 75 > 76 40 77 42 78 34',
  arc: 4, parts: { tune: { up: 3.6, sing: true, lead: .02 }, chord: { up: -5.5 }, bass: { up: -1.5 } },
  part: n => { const b = n.bar > 39 ? n.bar - 39 : n.bar; return n.hand ? n.low && n.pos < .1 ? 'bass' : 'chord' : n.top && b > 4 && !(n.pos > .5 && b > 8 && b < 13) && !(n.pos > .5 && n.key === 67 && b === 37) ? 'tune' : 'chord'; },
  beat: n => n.part === 'chord' ? -1 : 0, pedal: b => [37, 76].includes(b) ? [0, 1, 2] : [0], rolls: '39 78', spread: .07,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
