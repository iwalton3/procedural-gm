import { pianist } from '../../tools/old-music.mjs';
export const TITLE = 'Impromptu in G flat, D. 899 no. 3', ARTIST = 'Franz Schubert', ABOUT = 'A melody in long notes that has all the time in the world, over water that never stops moving.', BPM = 118, BAR = 8, WET = 1.4;
export const CREDIT = { composer: 'Franz Schubert', by: 'Ph. Raynaud', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1193', licence: 'Public Domain' };
const P = pianist({
  midi: new URL('./midi/impromptu-in-g-flat.mid', import.meta.url), right: [1, 2], left: [3, 4, 5], bpm: BPM, bar: 8, seed: 899, form: [[8, 696]],
  phrases: '1 3 5 7 9 11 13 15 17 19 21 23 25 28 31 34 37 40 44 48 51 55 57 59 61 63 65 67 69 71 73 75 78 81 83 85', rubato: .05,
  tempo: '1 114 3 120 8 ~ 8.9 108 9 120 16 ~ 16.9 106 17 122 24 ~ 24.8 104 25 128 31 122 35 118 36 124 40 132 47 126 48 122 53 ~ 54.4 104 54.45 ~ 54.95 66 55 114 62 ~ 62.9 108 63 120 70 ~ 70.9 112 71 122 74 ~ 74.9 104 75 124 77 ~ 77.9 104 78 120 80 124 81 ~ 81.9 104 82 114 84 ~ 86 88',
  level: '1 50 4 > 4.9 45 5 48 7 < 7.4 56 8 > 8.9 46 9 50 10 62 10.9 50 11 < 11.9 60 12 64 12.9 > 13 48 14 > 15 42 17 < 17.9 56 18 68 18.9 56 19 < 20 82 20.9 > 21 50 22 > 23 42 24.6 < 25 88 26 > 27 58 28 92 29 > 30 56 31 48 33 42 36 < 37 50 39 < 40 90 42 62 43 < 44 94 46 > 47 56 48 50 49 58 51 48 53 < 54 78 54.4 > 55 46 58 > 58.9 42 59 46 61 < 61.4 56 62 > 63 46 64 60 65 < 66 66 67 50 68 > 69 40 70 < 71 86 71.8 > 72 50 73 40 75 < 76 90 76.7 102 77 56 78 48 79 < 80 104 80.9 70 81 54 82 48 83 > 84 42 85 38 86 36',
  arc: 4, parts: { tune: { up: 4.2, sing: true, lead: .018 }, wave: { up: -5.2 }, bass: { up: -1.6 } },
  part: n => n.hand === 0 ? n.voice ? 'wave' : 'tune' : n.voice === 2 ? 'wave' : 'bass',
  beat: n => n.part === 'wave' ? (n.pos % 2 < .1 ? 2 : 0) : n.part === 'bass' && n.bar > 35 && n.bar < 48 ? 4 : n.pos === 0 ? 2 : 0,
  pedal: (b, N) => [...new Set([0, 4, ...N.filter(n => n.bar === b && n.part === 'bass' && n.d >= .95 && n.d < 7).map(n => Math.round(n.pos))])].sort((x, y) => x - y), spread: .08, rolls: '86', hang: 2.5,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
