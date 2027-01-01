import { pianist, later } from '../../tools/old-music.mjs';
export const TITLE = 'The Entertainer', ARTIST = 'Scott Joplin', ABOUT = 'A ragtime two step from 1902, with every repeat, and not fast: it says so on the first page.', BPM = 76, BAR = 2, WET = 1;
export const CREDIT = { composer: 'Scott Joplin', by: 'Chris Sawer', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=263', licence: 'Public Domain' };
const A = '4.75 54 6.5 < 7 86 8 84 8.75 54 10.5 < 11 86 12 84 12.75 54 14.5 < 15 84 17 88 20 80', B = '36.625 84 40.625 90 42.625 84 44.625 58 47.6 74 48.625 56 50.5 < 51 86 52 80', C = '85 82 89 90 91 80 93 86 97 78 98 < 99 94 99.5 84 100 80', D = '121 80 125 72 127 82 129 88 133 78 134 90 136 82';
const P = pianist({
  midi: new URL('./midi/the-entertainer.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 2, seed: 1902,
  phrases: '1 4.75 8.75 12.75 16.75 20.75 24.75 28.75 32.75 36.625 40.625 44.625 48.625 52.625 56.625 60.625 64.625 68.625 72.75 76.75 80.75 85 89 93 97 101 105 109 113 117 121 125 129 133 137 141 145 149', rubato: .012, loose: .006, arc: 4,
  tempo: '1 74 4 70 4.75 75 84 ~ 84.6 70 85 76 116 ~ 116.9 70 117 74 120 ~ 120.9 70 121 77 150 ~ 152 64',
  level: '1 94 2 84 3 76 4 86 ' + A + later(A, 16, 3) + B + later(B, 16, -4) + later(A, 64, -3) + C + later(C, 16, 4) + '117 60 119 < 120 76 ' + D + later(D, 16, 5),
  parts: { tune: { up: 1.6, sing: true, lead: .003 }, duet: { up: -2.6 }, chord: { up: -5.4, ring: 'key' }, bass: { up: -2.2, ring: 'key' } }, part: n => n.hand ? n.pos % 1 < .02 && n.key < 55 ? 'bass' : 'chord' : n.top ? 'tune' : 'duet',
  beat: n => n.part === 'tune' ? (n.d > .4 && n.pos % .5 > .1 ? 5 : n.pos < .02 ? 3 : n.pos % .5 > .1 ? -2 : 0) : n.part === 'bass' ? n.pos < .02 ? 3 : 0 : 0,
  touch: n => n.part === 'bass' ? .92 : n.part === 'chord' ? .6 : n.d < .3 ? .95 : undefined, ring: n => n.hand ? 'key' : 'legato', pedal: () => null, hang: .8,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
