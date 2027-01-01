import { pianist, trill } from '../../tools/old-music.mjs';
export const TITLE = 'Fugue in C minor', ARTIST = 'Johann Sebastian Bach', ABOUT = 'From the first book of The Well-Tempered Clavier, BWV 847: three voices and one short, stubborn idea. Every entry of it is played a little to the front.', BPM = 76, BAR = 4, WET = 1.2;
export const CREDIT = { composer: 'Johann Sebastian Bach', by: 'Urs Metzger', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1941', licence: 'CC BY-SA 4.0' };
// the subject as [beats, semitones from its first note]; an answer drops a fifth where the subject drops a fourth
const SUBJECT = [[0, 0], [.25, -1], [.5, 0], [1, -5], [1.5, -4], [2, 0], [2.25, -1], [2.5, 0], [3, 2], [3.5, -5], [4, 0], [4.25, -1], [4.5, 0], [5, 2], [5.5, -7], [5.75, -5], [6, -4], [7, -5], [7.25, -7]];
const P = pianist({
  midi: new URL('./midi/fugue-in-c-minor.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 4, seed: 847,
  fix: N => { let entries = 0; for (const n of N) { const hit = SUBJECT.map(([t, up], k) => N.find(m => Math.abs(m.t - n.t - t) < .02 && Math.abs(m.key - n.key - up) <= (k === 1 ? 0 : k === 3 ? 2 : 1))); if (hit.filter(Boolean).length === SUBJECT.length) { entries++; for (const m of hit) m.subject = true; } } if (entries < 7) throw Error('only ' + entries + ' entries of the subject found'); },
  phrases: '1.125 3.125 5 7.125 9 11.125 13 15.125 17.5 20.125 22.5 26.625 29.4', rubato: .025, loose: .005, arc: 4,
  tempo: '1 74 5 76 28 ~ 29.1 70 29.4 74 30.5 ~ 32 48', level: '1 62 3 66 5 62 7 74 9 < 10.9 78 11 74 13 < 14.9 66 15 72 17 66 18 < 20 82 22 < 24.8 72 25 < 26.6 92 28.5 98 29.5 88 31 > 32 74',
  parts: { subject: { up: 1.6, sing: true, ring: 'legato', lead: .004 }, counter: { up: -2, ring: 'legato' }, bass: { up: -.6, ring: 'legato' }, last: { up: 0 } }, part: n => n.bar >= 31 ? 'last' : n.subject ? 'subject' : n.hand ? 'bass' : 'counter',
  beat: n => n.pos % 2 < .02 ? 3 : n.pos % 1 < .02 ? 1 : n.pos % .5 > .1 ? -2 : 0, touch: n => n.d < .3 ? .97 : n.d < .6 ? .62 : n.d < 1.1 ? .9 : undefined, ring: n => n.d < .3 || n.d > 1.1 ? 'legato' : undefined, pedal: b => b >= 31 ? [0, 2] : null, hang: 1.5, spread: .05, rolls: '31.5',
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
