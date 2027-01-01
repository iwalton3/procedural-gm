import { pianist } from '../../tools/old-music.mjs';
export const TITLE = 'Für Elise', ARTIST = 'Ludwig van Beethoven', ABOUT = 'A bagatelle in A minor that Beethoven never published, with all its repeats.', BPM = 63, BAR = 1.5, WET = 1.3;
export const CREDIT = { composer: 'Ludwig van Beethoven', by: 'Stelios Samelis', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=931', licence: 'Public Domain' };
const P = pianist({
  midi: new URL('./midi/fur-elise.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 1.5, pickup: .5, seed: 1810,
  form: [[0, 12], [0, 11], [12, 34.5], [13.5, 33], [34.5, 156.5]],
  phrases: '0 5 9 13 17 21 27 31 35 41 45 49 52 57 61 65 68 71 75 79 82 86 90 94 99 104 109 112 115 119',
  tempo: '0 61 17 64 21 ~ 23 58 25 ~ 26 63 35 ~ 37 57 40 63 45 60 52 56 56 ~ 58 52 59 ~ 61 60 68 64 72 ~ 73 57 76 62 80 ~ 81.7 52 82 66 88 ~ 89.9 60 90 66 96 ~ 98.9 52 99 58 100 ~ 102 70 103 ~ 104 44 104.3 ~ 106 60 112 63 116 ~ 117 56 119 62 122 ~ 126 38',
  rubato: .06, holds: { 104: .12, 82: .15 },
  level: '0 p 5 54 9 50 17 60 19 ~ 21 54 21 ~ 26 48 27 52 31 56 35 ~ 40 46 41 48 45 64 47 < 50 74 52 66 56 ~ 60 50 61 50 68 60 71 ~ 74 46 75 52 82 66 84 < 85 78 86 ~ 89 62 90 68 92 < 94 84 95 ~ 98 58 99 46 100 < 102 66 102 > 104 50 105 48 112 58 115 ~ 118 42 119 46 123 ~ 126 38',
  parts: { tune: { up: 2.5, sing: true, lead: .012 }, held: { up: -3.5 }, left: { up: -6 }, bass: { up: -3 }, drum: { up: -8, ring: 'key' }, run: { up: 1 } },
  part: n => n.bar >= 99 && n.bar < 104 ? n.hand ? 'left' : 'run' : n.bar >= 82 && n.bar < 98 && n.hand ? n.low ? 'drum' : 'left' : n.hand ? n.low && n.pos < .1 ? 'bass' : 'left' : n.top ? 'tune' : 'held',
  pedal: b => { if (b === 0 || [4, 12, 26, 40, 64, 74, 78, 103, 104, 108, 118, 122].includes(b) || b >= 52 && b < 61) return null; if (b >= 45 && b < 52) return b === 45 ? [0] : b < 49 && b > 46 ? [0, .5, 1] : b === 46 ? [0, .5] : [0, 1]; return b >= 82 && b < 98 ? [0, 1] : b === 100 || b === 101 ? [] : b === 102 ? null : [0]; },
  touch: n => n.hand && n.bar >= 82 && n.bar < 98 && n.low ? .7 : undefined, rolls: '36.67',
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
