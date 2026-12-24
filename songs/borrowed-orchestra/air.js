import { orchestra, strings, trill } from '../../tools/old-music.mjs';
export const TITLE = 'Air', ARTIST = 'Johann Sebastian Bach', ABOUT = 'From the Orchestral Suite No. 3 in D, BWV 1068, for strings alone: a melody that hangs over a bass which never hurries and never stops.', BPM = 36, BAR = 4, WET = 2;
export const CREDIT = { composer: 'Johann Sebastian Bach', by: 'Jeff Covey', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=242', licence: 'CC BY-SA 3.0' };
const walk = n => n.d < .6 ? .86 : undefined;
const P = orchestra({
  midi: new URL('./midi/air.mid', import.meta.url), bpm: BPM, bar: 4, seed: 1068, form: [[0, 24], [0, 20], [24, 28], [28, 76], [28, 76]],
  fix: T => { trill(T[1], 72.75, 73, { turn: [1, 0, 1, 0], rate: 18 }); trill(T[2], 73, 67, { turn: [2, 0, 2, 0], rate: 18 }); },
  phrases: '1 3 5 7 9 11 13 15 17 19 21 23 25 27 29 31 33 35', rubato: .035, arc: 6,
  tempo: '1 34 2 36 6 ~ 6.9 33 7 36 12 ~ 12.9 32 13 37 23 36 24 ~ 24.6 28 25 36 35 ~ 36.5 25', holds: { 24.9: .6 },
  level: '1 50 2 < 3 62 5.5 > 6.9 50 7 44 8 < 9 56 11.5 > 12.9 46 13 56 14 < 15 72 16 > 17 58 18 < 21 80 22 76 23 > 24.9 52 25 46 26 < 27 62 28 > 29 50 30 < 33 76 34 > 36.9 40',
  parts: strings([1, 2, 3, 4, 4], [{ db: 2.5 }, { db: -3 }, { db: -2.5 }, { db: -1.2, touch: walk }, { db: -3, up: -12, touch: walk }], [5, 3, 3, 3, 2]), after: 2,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
