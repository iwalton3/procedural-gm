import { orchestra, strings, together } from '../../tools/old-music.mjs';
export const TITLE = 'Winter: Allegro non molto and Largo', ARTIST = 'Antonio Vivaldi', ABOUT = 'The first two movements of the last of the Four Seasons, op. 8 no. 4: shivering, stamping feet and chattering teeth, then an hour by the fire with rain on the window.', BPM = 74, BAR = 4, WET = 1.8;
export const CREDIT = { composer: 'Antonio Vivaldi', by: 'Anonymous', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=351', licence: 'CC BY-SA 3.0' };
const quavers = n => n.d > .4 && n.d < .6 ? n.bar < 12 ? .42 : .55 : n.d > .9 && n.d < 1.1 ? .7 : undefined, solo = n => n.d > .4 && n.d < .6 ? n.bar < 12 ? .42 : .7 : undefined;
const storm = orchestra({
  midi: new URL('./midi/winter-1.mid', import.meta.url), bpm: BPM, bar: 4, seed: 297,
  phrases: '1 5 8 12 14.5 17 19 20 22.5 26.5 28 31 33 35 37 39 41 44 47 50 54 56 59 61', rubato: .015, arc: 5, tempo: '1 72 12 74 19 76 26.5 72 33 76 38 74 44 72 47 78 56 76 62 ~ 63.9 48',
  level: '1 38 4 < 7 58 8 < 11.95 88 12 92 14.4 66 14.5 90 17 74 19 66 20 < 22.4 104 22.5 108 26 96 26.5 78 28 80 30 > 32 70 33 84 36 < 38 98 38.5 > 40 56 40 < 44 90 45 86 47 100 48 84 50 78 53 62 54 < 55.9 88 56 104 59 96 60 < 62 112 63 108',
  parts: [{ ch: 'violin', name: 'solo', track: 1, seat: -.3, lines: 2, db: '1 -1 12 5.5 20 1 22.5 1 26.5 5 33 3 44 5 54 3 56 0', touch: solo },
    ...strings([2, 3, 4, 5, 5], [{ db: '1 -1 12 -1 33 -3 44 -2 47 -7 54 -5 56 0', touch: quavers }, { db: '1 -1 33 -3 47 -7 54 -5 56 0', touch: quavers }, { db: '1 .5 33 -2 47 -6 54 -4 56 0', touch: quavers }, { db: '1 .5 27 -5 33 0', touch: quavers }, { db: '1 -2 27 -7 33 -1', up: -12, touch: quavers }], [4, 4, 3, 3, 2])], after: 1.2,
});
const fire = orchestra({
  midi: new URL('./midi/winter-2.mid', import.meta.url), bpm: BPM, bar: 4, seed: 298,
  phrases: '1 2.875 4.875 7.625 9 10.875 12.875 14.875 17', rubato: .03, arc: 6, tempo: '1 38 3 41 7.6 ~ 8.8 37 9 41 14 40 16 ~ 16.6 34 16.7 38 17 ~ 18.8 24',
  level: '1 62 3 < 4.5 74 5 68 6 < 7 80 7.4 > 8.9 58 9 62 11 < 13 78 14 70 15 54 16 60 17 > 18.9 40',
  parts: [{ ch: 'violin', name: 'solo', track: 1, seat: -.25, db: 7 }, { ch: 'pizz', name: 'rain 1', track: 2, seat: -.55, db: -5.5 }, { ch: 'pizz', name: 'rain 2', track: 3, seat: .3, db: -6.5 },
    { ch: 'viola', track: 4, desks: 3, seat: .15, db: -7 }, { ch: 'cello', track: 5, desks: 2, seat: .45, db: -4.5, touch: () => .7 }, { ch: 'bass', track: 5, up: -12, desks: 1, seat: .6, db: -3, touch: () => .7 }], after: 2.2,
});
const P = together(storm, fire, 1.5);
export const BEATS = P.beats, song = () => structuredClone(P.notes);
