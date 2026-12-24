import { pianist } from '../../tools/old-music.mjs';
export const TITLE = 'Clair de lune', ARTIST = 'Claude Debussy', ABOUT = 'Moonlight, from the Suite bergamasque: thirds that hang in the air, a swell of arpeggios, and the same thirds again over a rocking bass.', BPM = 60, BAR = 4.5, WET = 1.5;
export const CREDIT = { composer: 'Claude Debussy', by: 'Keith OHara', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1778', licence: 'Public Domain' };
const in3 = [0, 1.5, 3], PEDAL = { 5: [0, 3], 6: [0, 3], 7: [0, 3], 8: [0, 3], 25: [0, 3], 26: [0, 3], 29: [0, 3], 30: [0, 3], 33: [0, 2.25, 3, 3.75], 37: [0, .75, 1.5, 2.25, 3, 3.75], 41: [0, 3.5], 42: [0, 3], 67: [0, 1.5], 69: [0, 1.5], 71: [0], 72: [] };
const P = pianist({
  midi: new URL('./midi/clair-de-lune.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 4.5, seed: 75,
  phrases: '1 3 5 9.1 11 13 15 17 19 21 23 25 27 29 31 33 35 37 39 41 43 45 47 49 51.3 55 59.3 61 63 66 68 71', rubato: .06,
  tempo: '1 56 3 61 7 ~ 9 50 9.1 57 13 ~ 15 50 15 60 16 56 17 62 18 57 19 ~ 24.6 88 25 64 26 ~ 27 46 27 76 30 74 31 80 33 76 35 86 37 94 39 98 40 ~ 41 84 41 90 41.6 ~ 43 58 43 72 45 76 47 72 49 ~ 51.3 50 51.3 57 57 ~ 59 48 59.3 55 63 ~ 66 48 66 62 69 60 70 ~ 71 44 71 58 71.5 ~ 72 40',
  level: '1 40 3 < 3.6 48 4 > 5 42 5 < 5.5 50 6 > 9 38 9 44 11 < 11.4 56 12 50 13 < 13.5 68 14 > 15 48 15 46 17 52 18 > 19 44 19 < 23 80 24.8 92 25 98 26 > 27 50 27 45 29 < 29.4 60 30.2 > 31 48 33 < 33.4 58 34 52 35 < 37 78 39 < 41 104 41.3 > 43 42 45 < 45.4 50 46 48 47 44 49 > 51 34 53 < 53.6 44 54 38 55 42 57 > 59 38 59 43 61 < 61.4 52 62 > 64 40 65 38 66 43 69 > 71 38 72 33',
  arc: 4, parts: { tune: { up: 3, sing: true, lead: .015 }, duet: { up: -1.8, sing: true }, under: { up: -4.5 }, wave: { up: -5 }, bass: { up: -1 } },
  part: n => n.bar > 26 && n.d < .3 ? 'wave' : n.hand ? n.low && n.key < 54 ? 'bass' : 'under' : n.key < 57 ? 'under' : n.top ? 'tune' : n.bar > 1 && n.bar < 9 && n.d > 2 && n.key < 67 ? 'under' : 'duet',
  beat: n => n.part === 'bass' && n.pos === 0 ? 2 : 0, ring: n => (n.bar >= 15 && n.bar < 19 || [20, 22, 24].includes(n.bar)) && n.part !== 'bass' ? 'legato' : undefined,
  pedal: b => PEDAL[b] || (b >= 27 && b < 41 || b === 45 || b === 46 || b === 66 || b === 68 ? in3 : b >= 43 && b < 59 ? [0, 3] : [0]),
  accent: n => n.bar === 25 && n.part === 'tune' ? 5 : 0, rolls: '25 25.6667 26 26.6667 72', spread: .055, hang: 2,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
