import { pianist, trill } from '../../tools/old-music.mjs';
export const TITLE = 'Nocturne in E flat, op. 9 no. 2', ARTIST = 'Frédéric Chopin', ABOUT = 'One song, sung four times with ever more ornament, and a cadenza before the lights go out.', BPM = 57, BAR = 6, WET = 1.35;
export const CREDIT = { composer: 'Frédéric Chopin', by: 'Renato Biolcati Rinaldi', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1590', licence: 'CC BY-SA 3.0' };
const P = pianist({
  midi: new URL('./midi/nocturne-in-e-flat.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 6, pickup: .5, seed: 92,
  fix: (N, R) => {   // ornaments the file leaves out: the chromatic turn, short trills, and the long ones on F
    const at = (b, q) => R.beat(b) + q; trill(N, at(2, 1), 72, { turn: [0, 1, 0, -1, 0], rate: 10 });
    for (const b of [5, 13, 21]) { if (b === 5) trill(N, at(5, 2), 77, { turn: [0, 2, 0], rate: 12 }); trill(N, at(b, 5), 75, { turn: [0, 2, 0], rate: 12 }); }
    for (const b of [7, 15, 23]) trill(N, at(b, 0), 77, { rate: b === 15 ? 9 : 10 }); trill(N, at(26, 4), 75, { turn: [0, 2, 0, -1, 0], rate: 10 }); trill(N, at(27, 3.75), 75, { turn: [0, 2, 0], rate: 12 }); trill(N, at(30, 1), 68, { turn: [0, 2, 0], rate: 12 });
  },
  phrases: '0.917 2.917 4.917 6.917 8.917 10.92 12.917 14.917 16.917 18.92 20.917 22.917 25 27 29 30 32 32.67 36', rubato: .085,
  tempo: '0 50 1 57 4 ~ 4.8 50 5 58 8 ~ 8.8 50 9 60 10 ~ 10.8 44 11 60 12 62 12.5 ~ 12.98 42 13 56 14 60 16 ~ 16.8 48 17 60 18 ~ 18.8 44 19 60 20 62 20.5 ~ 20.98 40 21 56 22 60 24 ~ 24.8 46 25 56 26 58 27 ~ 27.75 50 28 54 29 56 30 60 30.6 72 31 78 32 46 32.67 44 33 ~ 34.5 104 35 ~ 35.99 38 36 50 37 38',
  holds: { 32.5: .5, 33.15: .9, 28.4: .1 },
  level: '0 52 1 56 4 < 4.1 68 4.5 > 5 56 6 < 6.5 74 6.6 > 7 58 8 < 8.45 76 9 56 9.5 46 10 > 10.9 42 11 76 11.6 > 12 64 12.5 50 12.9 < 13 66 13.1 56 14 < 14.5 78 14.6 > 15 58 16 < 16.45 82 17 58 18 > 18.9 40 19 80 19.6 > 20 66 20.5 50 21 60 22 < 22.5 84 22.7 > 23 60 24 < 24.45 86 25 56 26 46 27 40 28 44 29 48 29.3 < 30 76 31 < 32 108 32.6 102 33.1 42 33.2 < 34.5 80 35 > 35.95 38 36 38 37 30',
  arc: 5, parts: { tune: { up: 2.6, sing: true, lead: .02 }, under: { up: -4 }, chord: { up: -6.2 }, bass: { up: -2.6 }, cadenza: { up: 0, ring: 'legato' } },
  part: n => n.bar >= 33 && n.bar < 36 && !n.hand ? 'cadenza' : n.hand ? n.pos % 1.5 < .02 && n.low ? 'bass' : 'chord' : n.top ? 'tune' : 'under',
  accent: n => n.bar === 32 && n.pos === 0 ? 6 : 0, beat: n => n.part === 'bass' && n.pos === 0 ? 3 : n.part === 'chord' ? n.pos % 1.5 > .9 ? 1 : 0 : 0,
  pedal: b => b === 12 || b === 20 ? [0, 1.5, 3, 3.5, 4, 4.5, 5, 5.5] : b === 32 ? [0, 3] : b === 33 || b === 34 ? [] : b === 35 ? [4] : b === 36 ? [0] : b === 37 ? [0, 1.5, 3] : b === 0 ? null : [0, 1.5, 3, 4.5], hang: 2.5,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
