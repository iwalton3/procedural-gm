import { pianist, piece } from './hands.mjs';
import { keys } from '../../src/score.js';
export const TITLE = 'Lullaby for the Piano Tuner', BPM = 76, BAR = 3, WET = 1.4,
  ABOUT = 'It starts with the A, tests the fifths, and falls asleep on them. Near the end the harmony goes once round all twelve fifths and finds itself home.';
const write = () => {
  const P = pianist(440, 3), { bar, hand, note, level, wob } = P, TH = 7, V1 = 15, V2 = 23, V3 = 31, RING = 39, V5 = 47, END = 55;
  P.dyn([[0, 48], [bar(3), 42], [bar(TH), 40], [bar(TH + 4), 48], [bar(TH + 7), 40], [bar(V1), 44], [bar(V1 + 4), 56], [bar(V1 + 7), 46], [bar(V2), 42], [bar(V2 + 4), 54], [bar(V2 + 6), 58], [bar(V2 + 7), 44], [bar(V3), 50], [bar(V3 + 4), 66], [bar(V3 + 7), 84], [bar(RING), 82], [bar(RING + 3), 62], [bar(RING + 5), 44], [bar(V5), 34], [bar(V5 + 4), 38], [bar(END), 30], [bar(END + 6), 26]]);
  P.pedal(Array.from({ length: 60 }, (_, i) => bar(i + 1)));
  // the left hand has nothing but fifths, so every third in the piece belongs to the tune
  const GROUND = 'D2 A2 E3 | G2 D3 A3 | E2 B2 F#3 | A2 E3 B3 | B1 F#2 C#3 | G2 D3 A3 | E2 B2 F#3 | A1 E2 B2';
  const rock = (b0, text, v = -7) => text.split(' | ').forEach((x, i) => { const [a, b, c] = keys(x), t = bar(b0 + i); for (const [q, k, d] of [[0, a, 3], [1, b, 2], [1.5, c, 1.5], [2.5, b, .55]]) note(t + q + wob(.02), d + .06, k, level(t + q) + v + (q === 0 ? 3 : -5) + wob(5), 'L'); });
  hand('R', bar(1), 'A4:3=2.8 | A4:1 A4:2 | A4:3 | A4:3 | E4+B4:1.5=3 r | r:3 |', { v: 10, arch: 0, loose: .05, inner: 4 }); hand('L', bar(3), 'A3:3 | D4:3 | r:1.5 G3+D4:1.5 | D3:1=3 A3:.5=2 E4:1.5 |', { v: 5, arch: 0, loose: .03, inner: 2 });

  const TUNE = 'A4:1 D4:.5 F#4:1.5 | E4:1 D4:.5 B3:1.5 / | B4:1 E4:.5 G4:1 A4:.5 | F#4:.5 G4:.5 F#4:.5 E4:.5 C#4:1 / | C#5:1 F#4:.5 A4:1.5 | B4:1 A4:.5 G4:.5 D4:1 / | E4:1 F#4:.5 G4:1 B4:.5 | A4:3 |', sing = { v: 16, arch: 7, late: .04, legato: 1.04 };
  hand('R', bar(TH), TUNE, sing); rock(TH, GROUND);
  // an octave up, with a second voice that only moves when it has to
  hand('R', bar(V1), TUNE.replace(/\d(?=:)/g, d => +d + 1), sing); rock(V1, GROUND); hand('Ra', bar(V1), 'A4:1.5 F#4 | G4:3 | B4 | A4:1.5 G4 | C#5 D5 | B4:3 | G4:1.5 B4 | D5 C#5 |', { v: 0, arch: 2 });
  // the same eight bars, with the music box open
  hand('R', bar(V2), 'A5:.5 B5:.25 A5 D5:.5 F#5:.25 G5 F#5 E5 F#5 A5 | G5 F#5 E5 F#5 D5 E5 B4:.5 D5 G5 / | B5 C#6:.25 B5 E5:.5 G5:.25 A5 G5 F#5 G5 B5 | F#5 G5 F#5 E5 D#5 E5 C#5:.5 E5 A5 / | C#6 D6:.25 C#6 F#5:.5 A5:.25 B5 A5 G#5 A5 C#6 | D6 C#6 B5 A5 G5 F#5 D5:.5 G5 B5 / | E6 B5:.25 G5 E5:.5 F#5:.25 G5 A5 B5 C#6 D6 | E6:1 C#6:.5 A5:1.5 |', { ...sing, v: 14, lean: .45, late: .02 }); rock(V2, 'D2 A2 E3 | C2 G2 D3 | E2 B2 F#3 | A2 E3 B3 | F#1 C#2 G#2 | G1 D2 A2 | E2 B2 F#3 | A1 E2 B2', -6);
  // B flat, down in the warm part of the keyboard, and then up
  hand('R', bar(V3), 'F4:1 Bb3:.5 D4:1.5 | C4:1 Bb3:.5 G3:1.5 / | G4:1 C4:.5 Eb4:1.5 | D4:1 C4:.5 A3:1.5 / | A4+A5:1 D5:.5 F4+F5:1.5 | G4+G5:1 Eb5:.5 Bb4+Bb5:1.5 / | C5+C6:1 Bb4+Bb5:.5 G4+G5:1 Eb5:.5 | A4+C#5+E5+A5:3 |', { ...sing, v: 15 }); rock(V3, 'Bb1 F2 C3 | Eb2 Bb2 F3 | C2 G2 D3 | F2 C3 G3 | G1 D2 A2 | Eb2 Bb2 F3 | C2 G2 D3 | A1 E2 B2', -9);
  // round the circle, as a tuner goes, twelve fifths up from D to D; the top line comes down one octave to meet it
  const tour = [['D2 A2 E3', 'F#5 A4 D5'], ['A1 E2 B2', 'E5 A4 C#5'], ['E2 B2 F#3', 'E5 G#4 B4'], ['B1 F#2 C#3', 'D#5 F#4 B4'], ['F#2 C#3 G#3', 'C#5 F#4 A#4'], ['C#2 G#2 D#3', 'C#5 F4 G#4'], ['Ab1 Eb2 Bb2', 'C5 Eb4 Ab4'], ['Eb2 Bb2 F3', 'Bb4 Eb4 G4'], ['Bb1 F2 C3', 'Bb4 D4 F4'], ['F2 C3 G3', 'A4 C4 F4'], ['C2 G2 D3', 'G4 C4 E4'], ['G1 D2 A2', 'G4 B3 D4']];
  tour.forEach(([l, r], i) => { const t = bar(RING) + i * 1.5; keys(l).forEach((k, j) => note(t + j * .5 + wob(.015), 1.56 - j * .5, k, level(t) + (j ? -14 : -5) + wob(5), 'L')); keys(r).forEach((k, j) => note(t + j * .5 + (j ? 0 : .04) + wob(.015), 1.6 - j * .5, k, level(t) + (j ? -12 : 14 - (i === 2 || i === 5 || i === 8 || i === 11 ? 7 : 0)) + wob(4), 'R')); });
  hand('R', bar(RING + 6), 'F#4:3 | G4:1 F#4:.5 E4:1.5 |', { ...sing, v: 14 }); rock(RING + 6, 'D2 A2 E3 | A1 E2 B2');
  // as it was, but sleepier: notes start to go missing
  hand('R', bar(V5), 'A4:1 D4:.5 F#4:1.5 | E4:1 D4:.5 B3:1.5 / | B4:1 E4:.5 G4:1.5 | F#4:3 / | C#5:1 F#4:.5 A4:1.5 | B4:3 / | E4:1.5 G4 | A4:3 |', { ...sing, v: 17 });
  GROUND.split(' | ').forEach((x, i) => { const [a, b, c] = keys(x), t = bar(V5 + i); note(t, 3.06, a, level(t) - 3, 'L'); if (i < 6 || i === 7) note(t + 1 + wob(.02), 2.06, b, level(t) - 11, 'L'); if (i % 2 === 0 || i < 4) note(t + 1.5 + wob(.02), 1.56, c, level(t) - 12, 'L'); });
  // the last check
  hand('L', bar(END), 'D2:1=9 A2:2=8 | r:3 |', { v: 6, arch: 0 }); hand('R', bar(END) + 1.5, 'D4+F#4:1.5=6', { v: 5, arch: 0 }); hand('R', bar(END + 1) + 1, 'A3+A4:2=2.4', { v: 16, arch: 0 }); hand('R', bar(END + 2) + .5, 'A4:2.5 A4:3=6', { v: 15, arch: 0 }); hand('L', bar(END + 3) + .07, 'D2+A2:3=7', { v: 4 });
  return P.done(bar(END + 5), { tempo: [[0, .8], [bar(5), .84], [bar(6), .8], [bar(TH), .96], [bar(V1), 1], [bar(V2), 1], [bar(V2 + 7), .92], [bar(V3), .98], [bar(V3 + 6), 1.04], [bar(V3 + 7) + 1, .86], [bar(RING), .94], [bar(RING + 5), .86], [bar(RING + 7), .78], [bar(V5), .88], [bar(V5 + 6), .8], [bar(END), .7], [bar(END + 6), .6]],
    breath: [[bar(2), .3], [bar(3), .4], [bar(5), .3], [bar(TH), .3], [bar(TH + 4), .12], [bar(V1), .2], [bar(V1 + 4), .15], [bar(V2), .2], [bar(V3), .35], [bar(V3 + 4), .2], [bar(RING), .3], [bar(V5), .45], [bar(END), .3]], lean: [[bar(TH + 4), .15], [bar(V1 + 4), .2], [bar(V3 + 7), .3], [bar(V5 + 4), .25]] });
};
export const { song, BEATS } = piece(write);
