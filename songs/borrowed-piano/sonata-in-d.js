import { pianist, trill, later } from '../../tools/old-music.mjs';
export const TITLE = 'Sonata in D, K. 491', ARTIST = 'Domenico Scarlatti', ABOUT = 'A Spanish dance written for the harpsichord of a queen: fanfares, an abrupt silence, and a step into the wrong key.', BPM = 122, BAR = 3, WET = 1.2;
export const CREDIT = { composer: 'Domenico Scarlatti', by: 'Knute Snortum', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2088', licence: 'CC BY-SA 4.0' };
// The levels are ours: a harpsichord has none. Each half is played twice, the second time more quietly at first and fuller at the end.
const A = '1 82 4 72 6 66 8 74 10 56 12 < 16.7 92 17 96 18 60 19 56 22 < 22.9 66 23 46 25 < 26 76 28 70 29 < 29.9 84 30 78 33 < 33.9 82 34 56 37 < 37.9 72 38 80 40 58 42 < 43 92 44.9 80', B = '1 70 3 64 5 < 6 78 7 66 9 < 10 80 11 84 12 60 14 < 15.7 90 16 94 17 60 18 58 21 < 21.9 70 22 44 24 < 25 78 28 < 28.9 88 29 82 32 < 32.9 86 33 56 36 < 36.9 72 37 82 39 58 41 < 42 96 43.9 84', AT = '1 122 17 ~ 17.9 112 18 100 19 118 26 124 43 ~ 44.9 112', BT = '1 121 16 ~ 16.9 110 17 100 18 116 25 124 42 ~ 43.9 108';
const inFile = b => b <= 44 ? b : b <= 88 ? b - 44 : b <= 131 ? b - 44 : b - 87, cuts = [1, 4, 8, 13, 19, 23, 26, 30, 34, 38, 42], cutsB = [1, 5, 9, 12, 18, 22, 25, 29, 33, 37, 41], answers = new Set([2, 3, 6, 7, 47, 48, 52, 53, 54]);
const P = pianist({
  midi: new URL('./midi/sonata-in-d.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 3, seed: 491, form: [[0, 132], [0, 132], [132, 261], [132, 261]],
  fix: (N, R) => { const on = (b, q, key, o) => trill(N, R.beat(b) + q, key, o), short = { turn: [2, 0, 2, 0], rate: 9 }, half = { turn: [1, 0, 1, 0], rate: 9 }, tiny = { turn: [0, 1, 0], rate: 11 };
    for (const q of [0, 1, 2]) { on(1, q, 74, short); on(2, q, 62, short); on(3, q, q === 2 ? 76 : 74, short); on(22, q, [69, 72, 76][q], q === 0 ? { ...tiny, turn: [0, 2, 0] } : tiny); on(65, q, [74, 77, 81][q], q === 0 ? { ...tiny, turn: [0, 2, 0] } : tiny); }
    for (const b of [17, 60]) on(b, 0, 76, { up: 2, rate: 9, d: 1.6, top: true }); on(29, 2, 71, half); on(72, 2, 76, { turn: [2, 0, 2, 0], rate: 9 }); },
  phrases: [...cuts, ...cuts.map(b => b + 44), ...cutsB.map(b => b + 88), ...cutsB.map(b => b + 131)], rubato: .03, loose: .005, arc: 5,
  tempo: AT + later(AT, 44) + later(BT, 88) + later(BT.replace('43.9 108', '43.9 84'), 131), level: A + later(A, 44, 3) + later(B, 88) + later(B, 131, 4),
  parts: { tune: { up: 1.6, sing: true, lead: .006 }, answer: { up: .8, sing: true }, duet: { up: -3.2 }, left: { up: -4 }, bass: { up: -2.2 } },
  part: n => n.hand === 0 ? n.top ? 'tune' : 'duet' : answers.has(inFile(n.bar)) && n.top && n.key > 56 && n.d < 1 ? 'answer' : n.low && n.pos < .02 ? 'bass' : 'left',
  beat: n => n.pos < .02 ? 5 : n.pos % 1 < .02 ? 1 : -1, touch: n => n.shake !== undefined || n.d < .45 ? undefined : n.d > 1.5 ? .9 : n.d > .9 ? .72 : .6,
  pedal: b => { const f = inFile(b); return f >= 26 && f < 29 || f >= 30 && f < 33 || f >= 34 && f < 37 || f >= 69 && f < 72 || f >= 73 && f < 76 || f >= 77 && f < 80 ? [0] : f === 43 || f === 86 ? [0] : null; }, hang: 1.2,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
