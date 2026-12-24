import { pianist } from '../../tools/old-music.mjs';
export const TITLE = 'Träumerei', ARTIST = 'Robert Schumann', ABOUT = 'Dreaming, the seventh of the Scenes from Childhood, op. 15: one rising call, answered differently every time.', BPM = 60, BAR = 4, WET = 1.3;
export const CREDIT = { composer: 'Robert Schumann', by: 'Ying-Chun Liu', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=504', licence: 'Public Domain' };
const own = { 1: [0], 2: [0, .85, 3, 3.5], 3: [0, 1, 1.5, 2, 3, 3.5], 5: [0], 6: [0, .85, 3], 7: [0, 1.5, 2, 3.5], 8: [0, 1, 2, 3], 17: [0], 18: [0, .5, 1, 3.5], 19: [0, 1.5, 2, 3, 3.5], 20: [0, .5, 1, 1.5, 2.5, 3, 3.5], 21: [0], 22: [0, .5, 1, 3.5], 23: [0, 1.5, 2, 3.5], 24: [0, 1, 1.5, 2, 2.5, 3, 3.5], 25: [0], 26: [0, .85, 3, 3.5], 29: [0], 30: [0, .97], 31: [0, 1, 1.5, 2, 2.5, 3, 3.5], 32: [0, 1, 1.5, 2] };
const P = pianist({
  midi: new URL('./midi/traumerei.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 4, pickup: 1, seed: 15, form: [[0, 33], [1, 33], [33, 97]],
  phrases: '0 4.75 8.8 12.75 16.8 20.8 24.87 28.75', rubato: .1,
  tempo: '0 52 1 62 2 58 2.8 64 4 ~ 4.8 52 5 62 7 ~ 8.8 47 9 63 12 ~ 12.8 53 13 64 15 ~ 16.8 45 17 64 20 ~ 20.8 52 21 66 24 ~ 24.8 42 25 60 28 ~ 28.8 50 29 56 30 40 30.3 52 31 ~ 32.7 26',
  level: '0 52 1 < 2.3 66 3 ~ 5 54 5 < 6.3 74 7 ~ 9 54 9 50 9 < 10.3 62 11 ~ 13 50 13 < 14.3 70 15 ~ 17 52 17 < 18.3 72 19 ~ 21 56 21 < 22.3 80 23 ~ 24.9 48 25 50 25 < 26.3 60 27 ~ 29 46 29 < 30 70 30.25 56 31 > 32.8 34',
  holds: { 30.72: .35 }, arc: 4, parts: { tune: { up: 2.2, sing: true, lead: .018 }, mid: { up: -4.5, sing: true, ring: 'pedal' }, bass: { up: -2.5 } },
  part: n => n.hand === 0 && n.top ? 'tune' : n.hand && n.low && n.key < 56 ? 'bass' : 'mid', pedal: b => own[b > 8 && b < 17 ? b - 8 : b] || [0, 1, 2, 3], rolls: '30.25', spread: .11,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
