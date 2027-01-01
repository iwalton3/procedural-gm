import { pianist } from '../../tools/old-music.mjs';
export const TITLE = 'Intermezzo in A, op. 118 no. 2', ARTIST = 'Johannes Brahms', ABOUT = 'Andante teneramente: a tender tune from 1893, stood on its head halfway through, with a darker song in the middle.', BPM = 63, BAR = 3, WET = 1.3;
export const CREDIT = { composer: 'Johannes Brahms', by: 'Aron Fay', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=535', licence: 'Public Domain' };
const wide = new Set([1, 2, 5, 9, 10, 13, 17, 18, 21, 22, 25, 26, 27, 35, 54, 62, 85, 86, 89, 93, 94, 97, 98, 101, 102, 103, 111]), tenor = b => b >= 49 && b < 57 || b >= 57 && b < 65 || b >= 73 && b < 78;
const P = pianist({
  midi: new URL('./midi/intermezzo-in-a.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 3, pickup: 1, seed: 118,
  phrases: '0.667 4.667 8.667 12.667 16.667 20.667 25 30 34.667 38.667 42.667 46.667 49.2 53 57.2 61 65.2 69.2 73.2 77.2 81.4 84.667 88.667 92.667 96.667 101 106 110.667 114.667 118.667 122.667', rubato: .08,
  tempo: '0 56 1 63 4 60 12 63 16 ~ 16.7 54 16.7 62 22 66 25 62 28 66 30 58 33 ~ 34.7 50 34.7 60 38.7 66 44 72 45 64 46 ~ 48.9 48 49.1 68 55 68 56 ~ 56.99 52 57.1 69 63 69 64 ~ 64.99 48 65.1 56 72 ~ 72.99 40 73.1 68 77 74 80 72 81 ~ 84.5 44 84.7 60 92 62 98 66 101 61 104 66 106 58 109 ~ 110.7 48 110.7 60 114.7 66 120 72 121 62 122 ~ 125 40',
  holds: { 72.6: .8, 84.4: .5 },
  level: '0 54 2.7 < 3.1 64 3.3 > 4.6 54 6.7 < 7.1 66 7.3 > 8.6 48 10.7 < 11.1 62 11.7 > 12.7 54 14.7 < 15.1 68 15.7 > 16.7 50 18.7 < 19.3 58 20 52 21 50 22 < 23.1 84 24 > 25 60 26 < 29 92 30 88 31 74 32.6 58 33.6 > 34.6 44 34.7 52 35.2 58 35.6 52 38.6 < 40 64 43 < 45 94 45.7 > 46.6 56 47 > 48.6 46 49 58 52 64 53 < 53.4 72 54 > 57 54 57 52 61 < 61.4 78 62 > 65 48 65.2 40 68 < 68.9 50 69 42 71 < 71.7 60 72 > 73 46 73.2 48 77 90 79 82 81 > 82 54 82.6 46 84 50 84.7 44 86.6 72 87.6 > 88.7 54 90 < 91.1 72 91.7 > 93 50 97 50 98 < 99.1 86 100 > 101 60 102 < 105 94 106 88 107 74 108.6 58 109.6 > 110.6 44 110.7 52 114.6 < 116 64 119 < 121 94 121.7 > 122.6 56 123 > 125 38',
  arc: 5, parts: { tune: { up: 2.6, sing: true, lead: .018 }, tenor: { up: -.8, sing: true }, under: { up: -5 }, bass: { up: -2.4 } },
  part: n => n.hand === 0 ? n.top ? 'tune' : 'under' : tenor(n.bar) && n.d > .9 && n.key >= 57 ? 'tenor' : n.low && n.key < 57 && n.pos % 1 < .02 ? 'bass' : 'under',
  beat: n => n.pos < .02 && n.part !== 'under' ? 2 : 0, pedal: b => wide.has(b) ? [0, 2] : [0, 1, 2], rolls: '2 10 30 48 86 106 124', spread: .05, hang: 2.5,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
