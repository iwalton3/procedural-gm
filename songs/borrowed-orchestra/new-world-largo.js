import { orchestra, strings } from '../../tools/old-music.mjs';
export const TITLE = 'New World Symphony, Largo', ARTIST = 'Antonín Dvořák', ABOUT = 'The slow movement of the Symphony No. 9, op. 95: dark brass, and a melody people took for a spiritual. The stormy middle is left out, so the tune comes home directly.', BPM = 50, BAR = 4, WET = 2.1;
export const CREDIT = { composer: 'Antonín Dvořák', by: 'Keith OHara', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1793', licence: 'CC BY-SA 3.0' };
const P = orchestra({
  midi: new URL('./midi/new-world-largo.mid', import.meta.url), bpm: BPM, meters: [[1, 4], [34, 2], [35, 4]], seed: 95, marked: true, form: [[0, 178], [398, 504.5]],
  // the melody is the cor anglais's, which our oboe can reach; two clarinet notes below its range go up an octave; the last chord is marked ppp but typeset without it
  fix: T => { for (const n of T[3]) if (n.key < 50) n.key += 12; for (const n of T[13]) if (n.t > 499) n.vel = 50; for (const n of T[12]) if (Math.abs(n.t - 398) < .1) n.vel = 50; },
  phrases: '1 5 7 9 11 13 15 16.5 19 22 24.5 27 29 31 33 35 36.5 39 41 43 46 48 50 52 52.98 54.75 56 57 58.5 60 62 65 67.4 69 71.5', rubato: .035, arc: 6,
  tempo: '1 46 4 ~ 5.6 40 5.6 46 7 50 14 ~ 14.95 45 15 50 21 ~ 22 44 22 50 27 53 34 50 36 ~ 38.6 44 38.6 50 44 ~ 45.95 38 46 48 50 50 52 46 56 48 58 52 60 54 63 ~ 65.95 42 66 46 69 ~ 70 40 70 46 71.5 ~ 73 36',
  level: '1 2 5 0 27 2 38 0 46 0 52 4 55 1 65 2 71 0', holds: { 52.6: .7, 53.7: .9, 54.6: .8, 71.4: .3, 72.5: .8 },
  parts: [{ ch: 'flute', track: 1, lines: 2, seat: -.15 }, { ch: 'oboe', track: 2, lines: 2, seat: .1, db: '1 6 45 1 46 5.5 58 0' }, { ch: 'clarinet', track: 3, lines: 2, seat: -.06, db: -1 }, { ch: 'bassoon', track: 4, lines: 2, seat: .16, db: -1 },
    { ch: 'horn', track: 5, lines: 2, seat: -.42, range: [0, 1], db: '1 0 43 -4 46 0' }, { ch: 'horn', name: 'horns 3 and 4', track: 6, lines: 2, seat: -.3, range: [0, 1] }, { ch: 'trumpet', track: 7, lines: 2, seat: .3, range: [0, 1], db: -3 }, { ch: 'trombone', track: 8, lines: 3, seat: .45, range: [0, 1], db: -1.5, only: n => n.key >= 40 }, { ch: 'horn', name: 'tuba', track: 8, seat: .58, range: [0, 1], db: 0, only: n => n.key < 40 }, { ch: 'timpani', track: 14, range: [0, 1], db: -3 },
    ...strings([9, 10, 11, 12, 13], [{ db: '1 -2 16 0 27 3 38 1 46 -2 55 3' }, { db: '1 -2.5 16 0 46 -2 55 0' }, { db: '1 -2.5 16 0 46 -2 55 0' }, { db: '1 -2 16 0 46 -1.5 55 0 68 2.5' }, { db: 1, lines: 4 }], [5, 3, 3, 3, 2]).map(p => ({ ...p, range: [0, 1] }))], after: 2.5,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
