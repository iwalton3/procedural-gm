// A scherzo that is the game: when the music stops, whoever plays on is out. Trumpet, violins, horn, oboe, clarinet, flute; the bassoon wins.
// The tune walks down G F E flat D while the bass walks up to meet it. Counted in quarters, mostly three to a bar, but it loses beats as it loses players.
import { sheet, rubato, keys } from '../../src/score.js';
export const TITLE = 'Musical Chairs', ABOUT = 'A scherzo played as the game: every time the music stops, whoever is caught still playing is out.', BPM = 206, BAR = 3, WET = 1.5;
const UNIT = 'G5:1 F#5:1 G5:1 D5:2 B4:1', SHORT = 'G5:1 F#5:1 G5:1 D5:1 B4:1', MIRROR = 'B3:1 C4:1 B3:1 D4:2 G4:1', MIRROR5 = 'B3:1 C4:1 B3:1 D4:1 G4:1', BUSY = 'G5:.5 A5:.5 G5:.5 F#5:.5 G5:1 D5:1 C5:1 B4:1';
const DOWN = [0, -2, -4, -5], AFTER = ['F5:2 A5:1', 'F5:2 A5:1', 'F#5:2 A#5:1', 'C5:2 E5:1'], RUNS = ['F5:1 G5:1 A5:1', 'F5:1 G5:1 A5:1', 'F#5:1 G#5:1 A#5:1', 'C5:1 D5:1 E5:1'];   // a canon a bar behind: its second bar already belongs to the next chord
let length = 0;
export function song() {
  const S = sheet(33), { add, solo, section, roll } = S, violins = (t, text, vel, o) => section('violin', t, text, vel, { desks: 4, seat: -.45, wide: .4, ...o }), hit = (t, k, v) => add('timpani', t, 1, k, v);
  const pluck = (t, list, vel) => keys(list).forEach(k => add('pizz', t, .6, k, vel)), fold = (k, lo) => { while (k < lo) k += 12; while (k >= lo + 12) k -= 12; return k; };
  // one unit of accompaniment: two bass notes, and the chord of the tune's note on the last beat of each half
  const under = (t, bass, up, vel, len = 6) => { const [a, b] = keys(bass); add('pizz', t, .8, a, vel + 6); add('pizz', t + 3, .8, b, vel); for (const at of [2, len - 1]) for (const k of [71, 74]) add('pizz', t + at, .5, fold(k + up, 57), vel - 12); };
  const walk = (ch, t, ups, vel, { text = UNIT, len = 6, up = 0, ...o } = {}) => ups.forEach((u, i) => (ch === 'violin' ? violins : (...a) => solo(ch, ...a))(t + i * len, text, vel, { up: u + up, ...o }));

  // round 1, everyone. It stops one step before the end, and the trumpet finishes alone
  pluck(0, 'G2', 70); pluck(2, 'B3 D4', 54); pluck(3, 'D3', 64); pluck(5, 'B3 D4', 54); hit(0, 43, 60);
  const BASS = ['G2 D3', 'A2 C3', 'Bb2 G2', 'C3 D3']; DOWN.forEach((u, i) => under(6 + i * 6, BASS[i], u, 66)); walk('violin', 6, DOWN, 92); walk('oboe', 6, DOWN, 76); walk('clarinet', 6, DOWN, 70, { text: MIRROR, up: 12 });
  solo('flute', 6, 'r:3 B5:1 C6:1 D6:1 / C6:2 r:1 A5:1 Bb5:1 C6:1 / Bb5:2 r:1 G5:1 Ab5:1 Bb5:1 / A5:2 r:1 F#5:1 G5:1 A5:1', 84); solo('bassoon', 6, 'G2:2 r:1 D3:2 r:1 A2:2 r:1 C3:2 r:1 Bb2:2 r:1 G2:2 r:1 C3:2 r:1 D3:2 r:1', 78); solo('horn', 6, 'D4:6 C4:6 / Bb3:6 C4:3 A3:3', 60);
  under(30, 'B2 D3', 0, 72); under(36, 'A2 F2', -2, 72); pluck(42, 'C3', 80); pluck(44, 'Eb4 A4', 62); pluck(45, 'F#2', 78); pluck(47, 'C4 A4', 62); pluck(48, 'D3 F#3 B3', 84); pluck(50, 'D2 F#3 C4', 84); hit(30, 43, 84); hit(48, 50, 88); hit(50, 38, 92);
  walk('violin', 30, [0, -2], 98, { up: 12 }); violins(42, 'Eb6:1 D6:1 Eb6:1 C6:2 A5:1 / D6:2 C6:1.6', 104); walk('trumpet', 30, [0, -2], 86); solo('trumpet', 42, 'Eb5:1 D5:1 Eb5:1 C5:2 A4:1 / D5:2 C5:2 A4:2 G4:.7', 94); walk('oboe', 30, [0, -2], 84); solo('oboe', 42, 'Eb5:1 D5:1 Eb5:1 C5:2 A4:1 / B5:2 A5:1.6', 88);
  walk('flute', 30, [0, -2], 84, { up: 12 }); solo('flute', 42, 'r:3 Eb6:1 F#6:1 A6:1 / G6:2 F#6:1.6', 90); walk('clarinet', 30, [0, -2], 80, { text: MIRROR, up: 12 }); solo('clarinet', 42, 'G4:3 A4:3 / G4:2 F#4:1.6', 80); solo('bassoon', 30, 'B2:2 r:1 D3:2 r:1 A2:2 r:1 F2:2 r:1 C3:2 r:1 F#2:2 r:1 D3:2 D2:1.6', 86); solo('horn', 30, 'D4:6 C4:6 / Eb4:3 C4:3 B3:2 A3:1.6', 78);

  // round 2, C major, five beats every other time. The violins run up the stairs and do not notice
  { let t = 58; const run = [[5, 6, 'C3 G2'], [3, 5, 'D3 Bb2'], [1, 6, 'Eb3 C3'], [0, 5, 'F3 G3'], [5, 6, 'E3 C3'], [3, 5, 'D3 F3'], [1, 6, 'C3 Ab2']]; run.forEach(([u, len, b], i) => { under(t, b, u, 64 + i * 2, len); violins(t, len === 6 ? UNIT : SHORT, 86 + i * 2, { up: u }); solo('clarinet', t, len === 6 ? MIRROR : MIRROR5, 76, { up: u }); if (i % 2) solo('oboe', t, 'r:3 G5:.5 A5:.5 B5:1', 76, { up: u - 5 }); else solo('flute', t, 'r:3 B5:1 C6:1 D6:1', 80, { up: u }); solo('bassoon', t, `${b.split(' ')[0]}:2 r:1 ${b.split(' ')[1]}:${len - 4}`, 78); if (i === 0 || i === 4) hit(t, 48, 76); t += len; });
    solo('horn', 58, 'E4:6 D4:5 / C4:6 B3:5 / C4:6 D4:5 / Eb4:6', 62, { to: 74 }); violins(t, 'G5:1 A5:1 B5:1 C6:1 D6:1 E6:1 F6:1 G6:1 A6:1 B6:.6', 100, { to: 106 }); solo('flute', t, 'B5:1 C6:1 D6:1 E6:1 F6:1 G6:.6', 90); solo('oboe', t, 'D5:1 E5:1 F5:1 G5:1 A5:1 Bb5:.6', 86); solo('clarinet', t, 'G4:1 F4:1 G4:1 E4:1 D4:1 C4:.6', 84); solo('bassoon', t, 'G2:3 C3:2 Bb2:.6', 88); solo('horn', t, 'D4:3 G4:2 E4:.6', 84); pluck(t, 'G2 B3 F4', 84); pluck(t + 3, 'C3 C4 E4', 84); pluck(t + 5, 'Bb2 C4 G4', 88); hit(t, 43, 88); hit(t + 5, 48, 92); }

  // round 3, F major: the horn goes hunting, the winds answer, and a long note gives it away
  const HUNT = 'C4:1 D4:1 C4:1 F4:2 A4:1', horned = [0, -2, -4, -5, 0, -2, -7, -5], LOWS = ['F2 C3', 'G2 Bb2', 'Ab2 F2', 'Bb2 C3', 'A2 F2', 'G2 Eb2', 'F2 D3', 'E2 C3']; horned.forEach((u, i) => { const t = 110 + i * 6; under(t, LOWS[i], u - 2, 62); if (i < 7) { solo('horn', t, HUNT, 90 + i, { up: u }); solo('flute', t, i < 4 ? 'r:3 C6:1 A5:1 F5:1' : 'r:3 F5:.5 G5:.5 A5:.5 Bb5:.5 C6:1', 78, { up: u }); solo('oboe', t, i < 4 ? 'r:3 A5:1 F5:1 C5:1' : 'r:1 A5:1 r:1 A5:1 F5:1 A5:1', 74, { up: u }); } solo('bassoon', t, LOWS[i].split(' ').map(n => n + ':2 r:1').join(' '), 72); });
  solo('clarinet', 110, 'F4:6 / Eb4:6 / Db4:6 / E4:6 / F4:6 / Eb4:6 / D4:3 F4:3 / G4:5.5', 62); solo('horn', 152, 'G4:1 A4:1 G4:1 C5:1 E5:1 F5:6.5', 96); solo('flute', 152, 'G5:1 A5:1 G5:1 C6:1 E6:1 F6:.6', 84); solo('oboe', 152, 'E5:1 F5:1 E5:1 G5:1 Bb5:1 A5:.6', 80);

  // round 4, G minor, on tiptoe: one tune, a note each
  const step = { f: ['flute', 88], o: ['oboe', 86], c: ['clarinet', 90], b: ['bassoon', 92] }, tiptoe = (t, words) => words.split(' ').forEach((w, i) => { if (w !== '-') solo(step[w[0]][0], t + i, w.slice(1) + ':.6', step[w[0]][1]); });
  tiptoe(168, 'fG5 oF#5 cG4 bD3 - oBb4 fF5 oE5 cF4 bA2 - oA4 fEb5 oD5 cEb4 bBb2 - cG4 fD5 oC#5 cD4 bC3 - bD3 - - -'); hit(195, 43, 40); tiptoe(196, 'fG5 oF#5 cG4 bB2 - fD6 - oF5 cE4 bC3 - fC6 - oEb5 cD4 bC3 bEb3 bF#3 - fBb5 oA5 cF#4 bD3 - -'); solo('oboe', 222, 'G5:.6 r:.4 F#5:.6 r:.4 G5:.6', 98); hit(221, 38, 44);

  // round 5, D major: a canon, clarinet first, the flute a bar behind. The second time they show off
  const round = (t, ups, text, vel) => { ups.forEach((u, i) => { solo('clarinet', t + i * 6, text, vel, { up: u - 5 }); solo('flute', t + 3 + i * 6, text === UNIT ? 'G5:1 F#5:1 G5:1 ' + AFTER[i] : 'G5:.5 A5:.5 G5:.5 F#5:.5 G5:1 ' + RUNS[i], vel - 2, { up: u + 7 }); }); }, FEET = ['D3 F#3', 'E3 G3', 'F3 D3', 'G3 E3', 'F#3 A2', 'E3 C3', 'D3 F3', 'C#3 A2'];
  round(230, DOWN, UNIT, 84); round(254, DOWN, BUSY, 88); [...DOWN, ...DOWN].forEach((u, i) => { const [a, b] = FEET[i].split(' '); under(230 + i * 6, `${a[0]}${a.slice(1, -1)}2 ${b[0]}${b.slice(1, -1)}2`, u - 5, 58); solo('bassoon', 230 + i * 6, `${a}:1 r:1 ${a}:1 ${b}:2 r:1`, 78); });
  solo('clarinet', 278, 'D5:.5 E5:.5 F#5:.5 G5:.5 A5:.5 Bb5:.5 B5:.5 C6:.5 C#6:.5 D6:.5 Eb6:.5 E6:.5 F6:.4', 92, { to: 100 }); solo('bassoon', 278, 'D3:1 r:1 F#3:1 A3:.6', 82); pluck(278, 'D2', 72); pluck(281, 'A2 C#4 G4', 76);

  // round 6, two left and one chair. The flute comes down, the bassoon goes up, the bar shrinks, and they meet on the same D
  const FALL = 'G6:1 F#6:1 G6:1 D6:1 B5:1 / F6:1 E6:1 F6:1 C6:1 A5:1 / Eb6:1 D6:1 Eb6:1 Bb5:1 / D6:1 C#6:1 D6:1 A5:1 / C6:1 B5:1 C6:1 / Bb5:1 A5:1 Bb5:1 / A5:1 G#5:1 A5:1 / G5:1 F#5:1 G5:1 / F5:1 E5:1 / Eb5:1 D5:1 / C#5:1 C5:1 / B4:1 Bb4:1 / A4:1 G4:1 / F#4:1 E4:1 / D4:.5 r:.5 r:1 D4:.5 r:.5 r:1 D4:.5 r:.5 D4:.5 D4:.5 D4:.5 D4:.5 D4:.5 D4:.5 D4:.6 r:1.4 D4:.4', RISE = 'G2:1 F#2:1 G2:1 B2:1 D3:1 / A2:1 G#2:1 A2:1 C3:1 F3:1 / Bb2:1 A2:1 Bb2:1 Eb3:1 / C3:1 B2:1 C3:1 D3:1 / Eb3:1 D3:1 Eb3:1 / F3:1 E3:1 F3:1 / F#3:1 F3:1 F#3:1 / G3:1 F#3:1 G3:1 / A3:1 Bb3:1 / B3:1 C4:1 / C#4:1 D4:1 / Eb4:1 E4:1 / F4:1 E4:1 / Eb4:1 C#4:1 / r:1 D4:.5 r:.5 r:1 D4:.5 r:.5 r:.5 D4:.5 r:.5 D4:.5 r:.5 D4:.5 r:.5 D4:.5 D4:.6';
  solo('flute', 291, FALL, 88, { to: 96 }); solo('bassoon', 291, RISE, 90, { to: 98 }); [[0, 'G2'], [3, 'D3'], [5, 'A2'], [8, 'C3'], [10, 'Bb2'], [14, 'C3'], [18, 'Eb3'], [21, 'F3'], [24, 'F#3'], [27, 'G3']].forEach(([t, k]) => pluck(291 + t, k, 62)); roll('timpani', 321, 12, 38, 24, 58);

  // the winner sits down, slowly, and takes up the whole chair
  solo('bassoon', 346, 'G3:1 F#3:1 G3:1 D3:2 B2:1 / F3:1 E3:1 F3:1 C3:2 A2:1 / Eb3:1 D3:1 Eb3:1 C3:2 A2:1 / D3:2 C3:2 A2:2 G2:3', 88); pluck(376, 'G2', 50); pluck(379, 'G2 B3 D4', 46);
  // and everybody comes back in for one more round, tune and canon together
  roll('timpani', 382, 6, 38, 30, 96); DOWN.concat(0, -2).forEach((u, i) => { const t = 388 + i * 6; under(t, [...BASS, 'B2 G2', 'A2 F2'][i], u, 84); violins(t, UNIT, 106, { up: u + 12 }); solo('flute', t, UNIT, 90, { up: u + 12 }); solo('oboe', t, UNIT, 90, { up: u }); const late = 'G5:1 F#5:1 G5:1 ' + (i < 5 ? AFTER[i % 4] : ''); solo('trumpet', t + 3, late, 98, { up: u }); solo('horn', t + 3, late, 100, { up: u - 12 }); solo('clarinet', t, MIRROR, 88, { up: u + 12 }); });
  section('cello', 388, 'G2:3 D3:3 A2:3 C3:3 / Bb2:3 G2:3 C3:3 D3:3 / B2:3 G2:3 A2:3 F2:3 / C3:3 F#2:3 / D3:2 D2:1.6', 98, { desks: 3, seat: .45 }); solo('bassoon', 388, 'G2:3 D3:3 A2:3 C3:3 / Bb2:3 G2:3 C3:3 D3:3 / B2:3 G2:3 A2:3 F2:3 / C3:3 F#2:3 / D3:2 D2:1.6', 92);
  violins(424, 'Eb6:1 D6:1 Eb6:1 C6:2 A5:1 / D6:2 C6:1.6', 112); solo('flute', 424, 'r:3 Eb6:1 F#6:1 A6:1 / B6:2 A6:1.6', 94); solo('oboe', 424, 'Eb5:1 D5:1 Eb5:1 C5:2 A4:1 / B5:2 A5:1.6', 94); solo('clarinet', 424, 'G4:3 A4:3 / G4:2 F#4:1.6', 90); solo('trumpet', 424, 'Eb5:1 D5:1 Eb5:1 C5:2 A4:1 / D5:2 C5:1.6', 104); solo('horn', 424, 'G4:3 F#4:3 / G4:2 F#4:1.6', 98); pluck(424, 'C3 G3 Eb4', 90); pluck(427, 'F#2 A3 C4', 90); pluck(430, 'D3 G3 B3', 96); pluck(432, 'D2 F#3 C4', 98);
  for (const [t, k, v] of [[388, 43, 104], [394, 45, 88], [400, 46, 90], [406, 48, 92], [409, 50, 94], [412, 43, 104], [418, 45, 92], [424, 48, 90], [430, 50, 92], [432, 38, 96]]) hit(t, k, v); add('acoustic', 388, 1, 49, 66);
  // it stops one step before the end. The winner may finish it
  solo('bassoon', 438, 'A2:2 G2:2', 92); pluck(440, 'G1 G2', 62);
  length = rubato(S.N, 443, [[0, 1], [163, 1], [166, .9], [226, .9], [230, 1], [277, 1.04], [282, 1.04], [291, 1], [300, 1.04], [330, 1.16], [338, 1.16], [345, .74], [364, .7], [376, .62], [381, .8], [388, 1.03], [434, 1.03], [437, .8], [443, .75]]);
  return S.done();
}
song(); export const BEATS = Math.ceil(length);
