import { pianist, trill } from '../../tools/old-music.mjs';
export const TITLE = 'Minute Waltz', ARTIST = 'Frédéric Chopin', ABOUT = 'Waltz in D flat, op. 64 no. 1. It takes nearly two, as it should.', BPM = 252, BAR = 3, WET = 1.3;
export const CREDIT = { composer: 'Frédéric Chopin', by: 'Magnus Lewis-Smith', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=483', licence: 'Public Domain' };
const P = pianist({
  midi: new URL('./midi/minute-waltz.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 3, seed: 64,
  fix: (N, R) => { for (const [b, q] of [[10, 1], [12, .5], [18, 1], [20, 1], [98, 1], [100, .5], [106, 1], [108, 1]]) trill(N, R.beat(b) + q, 75, { turn: [0, 2, 0], rate: 6.5 }); trill(N, R.beat(65), 72, { up: 1, rate: 3, tail: [71] }); trill(N, R.beat(85), 68, { up: 2, rate: 3 }); },
  phrases: '1 5 9 11 13 17 19 21 25 29 33 37 41 45 49 52.667 56.667 60 64 68.667 72.667 76.667 80 85 93 97 99 101 105 107 109 113 117 121 125 129 133 137', rubato: .035, loose: .005, arc: 6,
  tempo: '1 180 1.4 ~ 5 250 20 254 34 ~ 36 226 37 252 50 ~ 52.5 220 52.667 196 60 200 66 ~ 68.6 176 68.667 206 76 210 80 196 82 ~ 84.9 168 85 190 85.3 ~ 91 256 108 260 122 ~ 124 230 125 258 136 262 136.67 150 137 ~ 138 280 139 ~ 140.6 170',
  level: '1 48 5 < 8.9 66 9 74 9.9 58 11 72 12.9 52 13 50 15 < 16.9 74 17 80 19 74 20.8 60 21 64 25 > 26 54 27 < 28.9 80 29 68 33 78 34 > 36 56 37 54 41 > 42 48 43 < 44.9 66 45 72 48 < 48.7 86 49 > 52 54 52.667 60 55 < 56 74 60 62 63 < 64 78 64.5 > 67.6 58 68.667 46 72 54 76 46 79 < 80 70 82 < 84 78 85 60 85.5 44 88 40 89 < 96.9 72 97 78 98 60 99 74 100.9 54 101 52 103 < 104.9 74 105 82 107 74 109 66 113 58 115 < 116.9 82 117 70 121 80 122 > 124 58 125 56 130 48 131 < 132.9 70 133 78 136 90 136.7 100 137 98 138 > 140 60 140 56',
  parts: { tune: { up: 1.8, sing: true, lead: .004 }, duet: { up: -5 }, spark: { up: -2.5, ring: 'legato' }, chord: { up: -6.5 }, bass: { up: -2.8 } },
  part: n => n.hand ? n.pos < .02 && n.low ? 'bass' : 'chord' : n.d < .15 && n.bar > 60 && n.bar < 85 ? 'spark' : n.top ? 'tune' : 'duet', beat: n => n.part === 'tune' ? n.pos < .02 ? 3 : 0 : n.part === 'bass' ? 2 : n.pos > 1.5 ? -2 : 0,
  touch: n => n.part === 'chord' ? .55 : undefined, ring: n => n.part === 'chord' && n.bar > 52 && n.bar < 85 ? 'pedal' : n.part === 'tune' && n.d < .6 ? 'legato' : undefined, pedal: 'file', hang: 1.2,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
