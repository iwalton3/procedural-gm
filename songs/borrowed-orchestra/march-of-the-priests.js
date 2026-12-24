import { orchestra, strings } from '../../tools/old-music.mjs';
export const TITLE = 'March of the Priests', ARTIST = 'Wolfgang Amadeus Mozart', ABOUT = 'The solemn procession that opens the second act of The Magic Flute, K. 620, in a half voice, with both its repeats.', BPM = 63, BAR = 4, WET = 2;
export const CREDIT = { composer: 'Wolfgang Amadeus Mozart', by: 'Deborah Lowrey', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=260', licence: 'Public Domain' };
const P = orchestra({
  midi: new URL('./midi/march-of-the-priests.mid', import.meta.url), bpm: BPM, bar: 4, seed: 620, form: [[0, 32], [0, 32], [32, 112], [32, 112]],
  phrases: '1 2.75 5 9 10.75 13 17 20.75 25 26.75 29.75 31.1875 33.1875 35.1875 37 40.75 45 46.75 49.75 51.1875 53.1875 55.1875', rubato: .03, arc: 6,
  tempo: '1 61 9 62 17 64 36 ~ 36.75 54 37 64 55 ~ 56.5 48', holds: { 8.75: .15, 16.75: .4, 36.75: .5, 56.75: 1 },
  level: '1 50 4 < 6 62 7.5 > 8.9 52 9 44 12 < 14 58 15.5 > 16.9 46 17 54 19 < 20 66 21 60 23 54 25 58 27 < 29 74 30 60 30.4 82 31 58 32.4 86 33 60 34.4 92 35 64 36 > 36.9 48 37 46 39 < 40 62 41 54 43 48 45 52 47 < 49 78 50 62 50.4 88 51 60 52.4 92 53 62 54.4 100 55 66 56 > 56.9 44',
  parts: [{ ch: 'flute', track: 1, seat: -.15, db: '1 .5 37 1.2' }, { ch: 'clarinet', name: 'basset horns', track: 2, lines: 2, seat: -.05, db: -2.4 }, { ch: 'bassoon', track: 3, lines: 2, seat: .16, db: -2.6 },
    { ch: 'horn', track: 4, up: -12, lines: 2, seat: -.4, db: -3 }, { ch: 'trombone', track: 5, lines: 2, seat: .45, db: '1 -4.5 30.4 -2 37 -4.5 50.4 -1.5 56 -4' }, { ch: 'trombone', name: 'bass trombone', track: 6, seat: .55, db: '1 -4 30.4 -1.5 37 -4 50.4 -1 56 -4' },
    ...strings([7, 8, 9, 10, 11], [{ db: 1.4 }, { db: -2.6 }, { db: -2.4 }, { db: -2 }, { db: -1.6 }], [4, 3, 3, 3, 2])], after: 2,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
