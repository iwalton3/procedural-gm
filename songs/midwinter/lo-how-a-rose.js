import { sheet, rubato } from '../../src/score.js';
export const TITLE = 'Lo, How a Rose (Es ist ein Ros)', ABOUT = 'Four brass players in a snowy square, and the echo from the far side of it.', BPM = 100, BAR = 4, WET = 1.1;
export const CREDIT = { composer: 'Traditional, harmony of the first verse by Michael Praetorius', by: 'arranged for this project', source: 'Speyer hymnal, 1599; Musae Sioniae VI, 1609', licence: 'Public Domain' };
let length = 0;
function write() {
  const S = sheet(1609), { solo } = S;
  // two trombones, so each needs a chair and a hand of its own
  const at = (seat, seed, fn) => { const i = S.N.length; fn(); S.N.slice(i).forEach((n, j) => Object.assign(n, { seat, seed: seed + j + S.N.length })); };
  const tp = (t, s, v, o) => at(.3, 100, () => solo('trumpet', t, s, v, o)), hn = (t, s, v, o) => at(-.45, 200, () => solo('horn', t, s, v, o)), tb = (t, s, v, o) => at(.05, 300, () => solo('trombone', t, s, v, o)), low = (t, s, v, o) => at(.55, 400, () => solo('trombone', t, s, v, o));
  const far = (ch, t, s, v) => at(.95, 500, () => solo(ch, t, s, v));

  // a call across the square, and what comes back
  hn(0, 'C4:.75 F4:.25 A4:3', 84); far('horn', 3.6, 'C4:.75 F4:.25 A4:2.6', 38);
  tp(8, 'A4:.75 C5:.25 D5:1 C5:2.4', 80); far('trumpet', 11.6, 'A4:.75 C5:.25 D5:1 C5:2', 34);
  hn(14, 'F4:2 D4:2 E4:1.7', 54); tb(14, 'D4:2 Bb3:2 Bb3:1.7', 52); low(14, 'Bb2:2 G2:2 C3:1.7', 56);

  // first verse, as Praetorius set it
  const A = { s: 'C5:2 C5:1 C5:1 D5:1 C5:1 C5:2 A4:2 / Bb4:2 A4:1 G4:2 F4:2 E4:1 F4:2', a: 'A4:2 A4:1 F4:1 F4:1 F4:1 E4:2 D4:2 / D4:2 C4:2 D4:1.5 A3:.5 C4:2 C4:2', t: 'C4:2 C4:1 A3:1 Bb3:1 A3:1 G3:2 F3:2 / F3:2 A3:1 C4:1 Bb3:1 A3:2 G3:1 A3:2', b: 'F3:2 F3:1 F3:1 Bb3:1 F3:1 C3:2 D3:2 / Bb2:2 F3:1 E3:1 D3:2 C3:2 F2:2' };
  const B = { s: 'r:1 A4:1 G4:1 E4:1 F4:1 D4:1 C4:2 / r:1 C5:1 C5:1 C5:1 D5:1 C5:1 C5:2 A4:2 / Bb4:2 A4:1 G4:2 F4:2 E4:1 F4:2', a: 'r:1 F4:1 D4:1 C4:1 C4:1 B3:1 C4:.5 D4:.5 E4:1 / r:1 E4:1 G4:1 F4:1 F4:1 F4:1 E4:2 D4:2 / D4:2 F4:1 D4:1 E4:1 F4:1 G4:1 C4:1 C4:2', t: 'r:1 C4:1 Bb3:1 A3:1 A3:1 G3:1 G3:2 / r:1 G3:1 G3:1 A3:1 Bb3:1 A3:1 G3:2 F#3:2 / G3:2 C4:1 Bb3:1 A3:2 G3:2 A3:2', b: 'r:1 F3:1 G3:1 A3:1 F3:1 G3:1 C3:2 / r:1 C3:1 E3:1 F3:1 Bb2:1 F3:1 C3:2 D3:2 / G2:2 A2:1 Bb2:1 C3:2 C3:2 F2:2' };
  const four = (t, p, v, w) => { tp(t, p.s, v); hn(t, p.a, w); tb(t, p.t, w - 5); low(t, p.b, w + 1); };
  four(20, A, 66, 46); four(40, { ...A, a: 'A4:2 A4:1 F4:1 F4:1 F4:.5 D4:.5 E4:2 D4:1 F4:1 / D4:2 C4:2 D4:1.5 A3:.5 C4:2 C4:2' }, 72, 50); four(60, B, 80, 56);
  hn(88, 'C4:.75 F4:.25 A4:2.4', 60); far('horn', 90.6, 'C4:.75 F4:.25 A4:2', 30);

  // second verse: the trombone has it, the horn walks round it, then the trumpet hangs a line above like a star
  const mid = 'C4:2 C4:1 C4:1 D4:1 C4:1 C4:2 A3:2 / Bb3:2 A3:1 G3:2 F3:2 E3:1 F3:2';
  tb(92, mid, 88); hn(92, 'r:1 F4:1 A4:1.5 G4:.5 F4:1 E4:1 G4:1 E4:1 F4:1.5 E4:.5 / D4:1 G4:1 F4:1 E4:1 D4:2 C4:1 Bb3:1 A3:2', 60);
  tb(112, mid, 90); hn(112, 'F4:2 A4:1.5 G4:.5 F4:1 A4:1 G4:2 F4:1 E4:1 / D4:2 F4:1 E4:1 D4:2 C4:2 C4:2', 54); tp(112, 'r:2 F5:4 E5:2 F5:2 / D5:2 C5:2 Bb4:1 A4:2 G4:1 A4:2', 54);
  hn(132, 'r:1 A4:1 G4:1 E4:1 F4:1 D4:1 C4:2', 78); tb(132, 'r:1 C4:1 Bb3:1 C4:1 A3:1 B3:1 G3:1 E3:1', 54); low(132, 'r:1 F3:1 G3:1 A3:1 F3:1 G3:1 C3:2', 58);
  tp(140, 'r:1 C5:1 C5:1 C5:1 D5:1 C5:1 C5:2 A4:2 / Bb4:2 A4:1 G4:2 F4:2 E4:1 F4:2', 84); hn(140, 'r:1 E4:1 F4:1 F4:1 F4:1 F4:1 G4:2 D4:2 / D4:2 F4:1 E4:1 F4:1 C4:2 C4:1 C4:2', 58);
  tb(140, 'r:1 G3:1 A3:1 C4:1 Bb3:1 C4:1 C4:4 / Bb3:2 C4:1 C4:1 D4:1 A3:2 Bb3:1 A3:2', 50); low(140, 'r:1 C3:1 F3:1 A3:1 Bb3:1 A3:1 E3:2 F#3:2 / G3:2 A2:1 Bb2:1 B2:1 C3:2 C3:1 F2:2', 64);

  // the call again, now with company, turning towards G
  hn(160, 'F4:.75 A4:.25 C5:3 / Bb4:1 A4:1 G4:2 / F#4:3.6', 74, { to: 84 }); tb(160, 'A3:4 / D4:2 D4:2 / C4:3.6', 58, { to: 70 }); low(160, 'F2:4 / Bb2:2 G2:2 / D3:3.6', 64, { to: 74 }); tp(163, 'r:1 D5:.75 F5:.25 D5:1 Bb4:2 / A4:.75 D5:.25 F#5:2.4', 72, { to: 88 });

  // third verse, a step higher, with new harmony underneath
  tp(172, 'D5:2 D5:1 D5:1 E5:1 D5:1 D5:2 B4:2 / C5:2 B4:1 A4:2 G4:2 F#4:1 G4:2', 88); hn(172, 'B4:2 B4:1 G4:3 G4:1 F#4:1 G4:1 E4:1 / E4:4 F#4:1 E4:2 D4:1 D4:2', 64); tb(172, 'D4:2 D4:1 B3:1 C4:1 D4:2 C4:1 B3:1 D4:1 / C4:2 G3:2 B3:2 C4:2 B3:2', 64); low(172, 'G3:2 F#3:1 E3:1 C3:1 B2:1 A2:1 D3:1 E3:1 G#2:1 / A2:2 B2:1 C3:1 D#3:1 E3:1 C3:1 D3:1 G2:2', 70);
  // horn and trombone take the tune together and the trumpet flies
  const tune = 'D4:2 D4:1 D4:1 E4:1 D4:1 D4:2 B3:2 / C4:2 B3:1 A3:2 G3:2 F#3:1 G3:2'; hn(192, tune, 98); tb(192, tune, 94); low(192, 'G2:3 B2:1 C3:1 B2:1 D3:2 E3:2 / A2:2 B2:1 C3:1 D3:1 E3:1 C3:1 D3:1 G2:2', 78);
  tp(192, 'D5:1 G5:1 B5:2 A5:1 G5:1 F#5:2 G5:1 B5:1 / A5:2 G5:1 E5:1 F#5:1 G5:1 E5:1 D5:1 D5:2', 88);
  tp(212, 'r:1 B4:1 A4:1 F#4:1 G4:1 E4:1 D4:2', 72); hn(212, 'r:1 G4:1 E4:1 D4:1 D4:1 C#4:1 D4:2', 56); tb(212, 'r:1 D4:1 C4:1 B3:1 B3:1 A3:1 F#3:2', 56); low(212, 'r:1 G3:1 A3:1 B3:1 G3:1 A3:1 D3:2', 60);
  tp(220, 'r:1 D5:1 D5:1 D5:1 E5:1 D5:1 D5:2 B4:2 / C5:2 B4:1 A4:2 G4:2 F#4:1 G4:2.6', 110); hn(220, 'r:1 F#4:1 G4:4 F4:2 G4:2 / G4:3 F#4:2 D4:1 E4:1 D4:1 D4:2.6', 84);
  tb(220, 'r:1 A3:1 B3:1 D4:1 C4:1 B3:1 D4:2 E4:2 / E4:2 B3:1 C4:1 D4:1 B3:1 C4:2 B3:2.6', 74); low(220, 'r:1 D3:1 G2:1 B2:1 C3:1 G2:1 Bb2:2 B2:1 G2:1 / A2:1 C3:1 E3:1 Eb3:1 D3:4 G2:2.6', 86);

  // half-spent was the night: once more from far off, and the call goes unanswered
  hn(242, 'C5:2 B4:1 A4:2 G4:2 F#4:1 G4:3', 60); tb(242, 'E4:2 D4:2 C4:1 B3:2 A3:1 B3:3', 42); low(242, 'A2:2 B2:1 C3:1 D3:4 G2:3', 46);
  far('trumpet', 255, 'D4:.75 G4:.25 B4:3.4', 44); hn(260, 'B3:1 D4:6', 42, { to: 34 }); tb(260, 'r:1 G3:6', 40, { to: 32 }); low(260, 'G2:7', 44, { to: 36 }); tp(262, 'B4:5', 38, { to: 30 });
  length = rubato(S.N, 269, [[0, .92], [18, .94], [20, .97], [40, 1], [58, 1], [84, 1], [88, .84], [92, 1.02], [130, 1.02], [156, 1], [160, .9], [168, 1], [171, .84], [174, 1], [192, 1.05], [210, 1.02], [213, .94], [222, 1], [234, .9], [239, .72], [242, .84], [253, .72], [275, .7]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
