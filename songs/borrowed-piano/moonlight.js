import { pianist } from '../../tools/old-music.mjs';
export const TITLE = 'Moonlight Sonata, Adagio sostenuto', ARTIST = 'Ludwig van Beethoven', ABOUT = 'The first movement of the Sonata in C sharp minor, op. 27 no. 2: a slow tune over triplets that never stop.', BPM = 54, BAR = 4, WET = 1.4;
export const CREDIT = { composer: 'Ludwig van Beethoven', by: 'Stewart Holmes', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=276', licence: 'CC BY-SA 2.5' };
const PEDAL = { 1: [0], 2: [0], 4: [0, 1, 2, 3], 5: [0], 6: [0], 9: [0], 10: [0], 11: [0], 12: [0, 1, 2, 3], 13: [0, 2, 3], 16: [0, 1, 2, 3], 18: [0, 1, 2, 3], 22: [0, 2, 3], 23: [0], 24: [0], 25: [0, 2, 3], 26: [0], 27: [0, 2, 3], 32: [0], 33: [0], 34: [0], 35: [0], 38: [0, 1, 2, 3], 39: [0, 1, 2, 3], 40: [0, 1, 2], 41: [0, 2, 3], 42: [0], 43: [0], 45: [0, 2, 3], 46: [0], 47: [0], 48: [0, 2, 3], 52: [0, 1, 2, 3], 54: [0, 1, 2, 3], 56: [0, 3], 57: [0, 1, 2, 3], 58: [0, 2, 3], 60: [0], 61: [0], 62: [0], 63: [0, 3], 64: [0], 65: [0, 3], 66: [0], 67: [0], 69: [] };
const P = pianist({
  midi: new URL('./midi/moonlight.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 4, seed: 27, lead: .4,
  phrases: '1 5 10 16 20 23 28 32 37 42 46 51 55 60 66', rubato: .055,
  tempo: '1 53 5 55 15 56 22 ~ 23 50 23 55 27 ~ 28 51 28 54 32 57 35 ~ 37 50 41 ~ 42 48 42 55 47 58 50 ~ 51 54 55 56 59 ~ 60 50 60 54 65 ~ 68 44 70 30',
  level: '1 41 5 44 10 46 12 < 15 55 16 58 17 52 18 58 19 > 23 44 25 < 27 62 28 54 30 50 32 46 33 < 35.6 66 36 > 40 46 42 44 46 48 48 < 49.6 66 51 56 52 62 53 54 54 60 55 54 57 < 58.9 68 59 54 60 46 62 < 62.9 54 63 46 64 < 64.9 52 65 44 66 > 69 32',
  arc: 5, parts: { tune: { up: 2.8, sing: true, lead: .02 }, wave: { up: -5.5 }, bass: { up: -2 }, knell: { up: -.5, ring: 'legato' } },
  part: n => Math.abs(n.d - .333) < .02 || Math.abs(n.d - .667) < .02 ? 'wave' : n.hand === 0 || n.bar === 31 && n.key > 58 ? 'tune' : n.bar >= 60 && n.bar < 66 && n.key === 44 && n.d < 3.5 && n.d !== 2 ? 'knell' : 'bass',
  beat: n => n.part === 'wave' ? n.pos % 1 < .02 ? 1.5 : 0 : n.pos < .02 ? 2 : 0, pedal: b => PEDAL[b] || [0, 2], rolls: '68.5 69', spread: .09, hang: 2,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
