import { orchestra } from '../../tools/old-music.mjs';
export const TITLE = 'Canon in D', ARTIST = 'Johann Pachelbel', ABOUT = 'Three violins play the same tune two bars apart over eight bass notes that come round twenty-eight times. The plucked chords are ours: the score only gives the bass, as was the custom.', BPM = 56, BAR = 4, WET = 1.8;
export const CREDIT = { composer: 'Johann Pachelbel', by: 'Michael Fischer v. Mollard', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2047', licence: 'CC BY 4.0' };
const CHORDS = [[57, 62, 66], [57, 61, 64], [59, 62, 66], [57, 61, 66], [55, 59, 62], [57, 62, 66], [59, 62, 67], [57, 61, 64]];
/** The continuo: a rolled chord on every bass note, broken into quavers or left bare as the violins get busier. */
const lute = bass => bass.flatMap((b, i) => { const chord = CHORDS[i % 8], bar = i >> 2, note = (t, key, d) => ({ t: b.t + t, d, key, vel: 90, ch: 0 }); if (i === bass.length - 1) return [note(0, 50, 4), ...[57, 62, 66, 69].map((k, j) => note(.05 + j * .05, k, 4))];
  const root = note(0, b.key + (b.key < 43 ? 12 : 0), 1), [x, y, z] = i % 2 ? [2, 1, 0] : [0, 1, 2]; return bar < 2 || bar % 8 > 5 ? [root, ...chord.map((k, j) => note(.04 + j * .035, k, .95))] : bar % 4 < 2 ? [root, note(.5, chord[x], .5), note(.75, chord[y], .75)] : [root, note(.25, chord[x], .75), note(.5, chord[y], .5), note(.75, chord[z], .6)]; });
const touch = n => n.d > .4 && n.d < .6 ? .82 : n.d > .9 && n.d < 1.1 ? .94 : n.d < .2 && n.next && n.next.key === n.key ? .8 : undefined;
const P = orchestra({
  midi: new URL('./midi/canon.mid', import.meta.url), bpm: BPM, bar: 4, seed: 1680, fix: T => { T.push(lute(T[4])); },
  phrases: '1 3-57/2', rubato: .02, arc: 5, tempo: '1 54 9 56 15 57 27 58 45 56 53 ~ 56.9 44 57 40', holds: { 57.2: 1.6 },
  level: '1 48 3 52 9 < 15 70 19 80 23 84 25 > 27 60 31 56 33 < 39 82 41 88 43 74 45 60 49 < 54 86 56 78 57 70',
  parts: [{ ch: 'violin', name: 'violin 1', track: 1, seat: -.5, db: '1 3.4 5 2.2', touch }, { ch: 'violin', name: 'violin 2', track: 2, seat: 0, db: '1 2.6 9 1', touch }, { ch: 'violin', name: 'violin 3', track: 3, seat: .5, db: '1 2.4 11 .8', touch },
    { ch: 'cello', track: 4, desks: 2, seat: .2, wide: .2, db: '1 .5 5 -1.6', touch: () => .93 }, { ch: 'bass', track: 4, up: -12, seat: .1, db: '1 -3', touch: () => .9, only: n => n.bar > 2 }, { ch: 'guitar', name: 'theorbo', track: 5, seat: -.15, db: '1 -7 3 -10 11 -12 45 -9.5 55 -11', touch: () => 1.15 }], after: .4,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
