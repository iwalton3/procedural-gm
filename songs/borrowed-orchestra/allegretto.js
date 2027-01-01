import { orchestra, strings } from '../../tools/old-music.mjs';
export const TITLE = 'Symphony No. 7, Allegretto', ARTIST = 'Ludwig van Beethoven', ABOUT = 'One rhythm, from the lowest strings to the whole orchestra and back. Of its two sunlit episodes in A major only the second is played here, which leaves out some fifty bars.', BPM = 75, BAR = 2, WET = 2;
export const CREDIT = { composer: 'Ludwig van Beethoven', by: 'Stelios Samelis', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=595', licence: 'Public Domain' };
const tread = n => { const same = [n.prev, n.next].some(m => m && m.key === n.key && Math.abs(m.t - n.t) < 1.1); return n.d > .9 && n.d < 1.1 ? same ? .84 : .95 : n.d > .4 && n.d < .6 ? same ? .6 : .82 : n.d < .3 ? undefined : n.d < .4 ? same ? .7 : undefined : undefined; };
const plucked = n => { const b = n.bar + n.pos / 2; return b >= 101 && b < 134.2 || b >= 175 && b < 194 || b >= 206 && b < 226.4; }, late = n => { const b = n.bar + n.pos / 2; return b >= 206 && b < 226.4; }, not = f => n => !f(n), bowed = { touch: tread }, wind = { lines: 2, touch: tread };
const low = [{ db: '1 1 27 3.6 51 -1 75 0 101 -1 134 0', ...bowed, only: not(plucked) }, { db: '1 -1 27 0 51 -1 75 0', up: -12, ...bowed, only: not(plucked) }];
const P = orchestra({
  // the winds and brass that transpose were typeset an octave (trumpets: a fifth) too high
  midi: new URL('./midi/allegretto.mid', import.meta.url), bpm: BPM, bar: 2, seed: 92, form: [[0, 200], [298, 554.5]], fix: T => { T[9] = T[9].filter(n => n.t < 199.5 || n.t > 200.1); },
  phrases: '1 3 11 19 27 35 43 51 59 67 75 83 91 99 101 109 117 125 134 142 150 158 165 173 175.5 183 190 194 198 202 206 210 214 218 222 226.5', rubato: .015, arc: 4,
  tempo: '1 70 3 74 26 75 74 76 98 ~ 100.9 70 101 76 133 76 165 78 172 ~ 175 72 176 76 197 77 206 75 222 ~ 227 68 228 56',
  level: '1 72 3 58 11 50 27 56 35 50 51 56 57 < 67 84 71 92 75 104 88 > 98 54 101 54 109 < 113 66 115 > 117 54 124 < 128 66 130 > 133 50 134 48 152 < 164 82 164.2 106 172 > 175 54 176 56 188 < 197.9 78 198 102 200 54 202 102 204 54 206 54 222 > 226 44 226.5 76 227 80 228 46',
  parts: [{ ch: 'flute', track: 1, seat: -.15, db: '1 -1 101 5 134 -1', ...wind }, { ch: 'oboe', track: 2, seat: .08, db: '1 -3 101 4.5 134 -3', ...wind }, { ch: 'clarinet', track: 3, up: -12, seat: -.08, db: '1 -2 175 4 198 -2', ...wind }, { ch: 'bassoon', track: 4, seat: .16, db: '1 -2 101 2.5 134 -2 175 2 198 -2', ...wind },
    { ch: 'horn', track: 5, up: -12, seat: -.4, db: -2, ...wind }, { ch: 'trumpet', track: 6, up: -7, seat: .36, db: '1 -5.5 160 -4', ...wind }, { ch: 'timpani', track: 7, seat: .2, db: -6.5 },
    ...strings([8, 9, 10, 11, 12], [{ db: '1 1.5 75 2.4 101 -5 134 1 176 -4.5 198 1.5', ...bowed, only: not(late) }, { db: '1 0 51 2 75 0 101 -4 134 0 176 -4 198 0', ...bowed, only: not(late) }, { db: '1 1.6 27 4 51 -1.5 75 0 101 -5 134 0 176 -4', ...bowed, only: not(late) }, ...low], [4, 3, 3, 2, 2]),
    ...[[8, late, -.5, 1], [9, late, -.2, 0], [10, late, .15, 0], [11, plucked, .4, '1 -7 206 0'], [12, plucked, .6, '1 -6.5 206 .5']].map(([track, only, seat, db]) => ({ ch: 'pizz', name: 'pizz ' + track, track, only, seat, db, touch: () => 1, ...(track === 12 && { up: 0 }) }))], after: 2.2,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
