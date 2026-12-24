import { orchestra } from '../../tools/old-music.mjs';
export const TITLE = 'Clarinet Quintet, Larghetto', ARTIST = 'Wolfgang Amadeus Mozart', ABOUT = 'The slow movement of K. 581, written for a friend who played the clarinet: five players, and hardly ever a raised voice.', BPM = 46, BAR = 3, WET = 1.7;
export const CREDIT = { composer: 'Wolfgang Amadeus Mozart', by: 'Maurizio Tomasi', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=337', licence: 'Public Domain' };
const P = orchestra({
  midi: new URL('./midi/larghetto.mid', import.meta.url), bpm: BPM, bar: 3, seed: 581,
  // the clarinet in A goes a half step lower than ours: this little descent is played an octave up
  phrases: '1 3 5 7 9 10.833 13 14 16 18.333 20.167 22.167 24 26 28 30 32 34 36 38 41 43 45 47 49 51 53 55 57 59 60.833 63 64 66 68.333 70.167 72.167 74 76 78 80 82.99', rubato: .045, arc: 6,
  tempo: '1 44 5 47 9 ~ 9.7 40 10 45 18 47 19 ~ 19.9 40 20 47 27 45 30 48 37 ~ 37.9 42 38 46 45 48 49 44 50 ~ 50.98 32 51 44 55 47 59 ~ 59.7 40 60 45 68 47 69 ~ 69.9 40 70 47 78 44 83 ~ 84 34 85 30',
  level: '1 52 5 < 7 62 8.3 > 9.8 50 11 56 14 < 15.2 70 16 > 17.6 50 18 62 19.4 > 20 54 22 < 24 68 26 > 29 48 30 < 30.8 64 32 60 34 66 36 > 38 52 39 < 42 64 44 60 45 62 47 < 48.9 78 49 82 50 > 51 44 55 < 57 56 58.3 > 59.8 44 61 50 64 < 65.2 66 66 > 67.6 48 68 60 69.4 > 70 54 72 < 74 70 76 > 79 46 80 < 81 62 82 > 84 46 85 40',
  parts: [{ ch: 'clarinet', track: 1, seat: -.05, db: '1 3.4 23 1.5 24 3.4 27.4 1 30 3.4 45 1.8 49 3.4 73 1.5 74 3.4' }, { ch: 'violin', name: 'violin 1', track: 2, seat: -.55, lines: 2, db: '1 -3.6 20 2.6 24 0 27 1.5 30 -4 31.3 -1 32 -4 33.3 -1 38 2.6 40.99 -3.4 45 -1.6 49 -3.6 70 2.6 74 0 77 1.5 80 -3' },
    { ch: 'violin', name: 'violin 2', track: 3, seat: -.2, lines: 2, db: '1 -4.3 20 -3.4 38 -3.8 51 -4.6' }, { ch: 'viola', track: 4, seat: .25, lines: 2, db: '1 -3.8 38 -3.4 51 -4.2' }, { ch: 'cello', track: 5, seat: .55, db: '1 -3.6 24 -2.6 38 -3.4 51 -4' }], after: 2,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
