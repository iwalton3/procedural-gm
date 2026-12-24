import { pianist, piece } from './hands.mjs';
export const TITLE = 'Burnt Toast Rag', BPM = 184, BAR = 4, WET = .9,
  ABOUT = 'A stride piece that keeps landing one key too high and scraping it off. The toaster ticks, nothing happens, and then it does.';
const fat = s => s.replace(/(^| )([A-G][#b]?)(\d)(:1(?:\.5)?)(?=[ >]|$)/g, (_, a, p, o, d) => `${a}${p}${o - 1}+${p}${o}${d}`);   // octaves on the long notes
const write = () => {
  const P = pianist(1912), { bar, hand, note, level, wob } = P, A1 = 5, A2 = 21, B = 37, A3 = 53, C1 = 69, C2 = 85, TOAST = 101, C3 = 109;
  P.dyn([[0, 84], [bar(4), 76], [bar(A1), 66], [bar(A1 + 12), 76], [bar(A2), 74], [bar(A2 + 12), 86], [bar(B), 80], [bar(B + 6), 92], [bar(B + 8), 72], [bar(B + 13), 98], [bar(B + 15), 84], [bar(A3), 58], [bar(A3 + 12), 74], [bar(A3 + 15), 60], [bar(C1), 50], [bar(C1 + 11), 64], [bar(C1 + 15), 48], [bar(C2), 56], [bar(C2 + 11), 78], [bar(C2 + 15), 62], [bar(TOAST), 36], [bar(TOAST + 4), 58], [bar(TOAST + 5), 40], [bar(C3) - 1, 40], [bar(C3), 88], [bar(C3 + 11), 106], [bar(C3 + 14), 112]]);
  // left hand: a bass note, held just long enough, and a chord, let go at once
  const stride = (b0, text, { v = 0, off = -13, long = .92 } = {}) => text.split(' | ').forEach((x, i) => x.split(' ').forEach((w, q) => { if (w === 'r') return; const solo = !/\+[A-G].*[34]/.test(w), t = bar(b0 + i) + q; hand('L', t + (solo ? 0 : .015), `${w}:1=${solo ? long : .4}`, { v: v + (solo ? -5 : off - 1) - (q === 3 ? 2 : 0), inner: 3 }); }));
  const R = { v: 11, arch: 4, lean: .3, swing: .055, inner: 10, legato: d => d > .9 ? .82 : .95 };
  hand('R', 0, 'F5+A5:.5 G#5 A5:1 F5:.5 D5:1 C5:.5 | A4:.5 G#4 A4:1 F4:.5 D4:1 C4:.5 | r:.5 B4+G5 B4+G5:1 Bb4+E5:.5 Bb4+E5:1 r:.5 | A4+F5:1\' r r:2 |'.replace('A4+F5:1\' r r:2', 'A4+F#5:1\'> r A4+F5:1\' r'), { ...R, v: 6 }); hand('L', 0, "F3+C4:.5 E3+B3 F3+C4:1 A2+F3:.5 F2+D3:1 E2+C3:.5 | F2+C3:.5 E2+B2 F2+C3:1 F2:.5 D2:1 C2:.5 | G1+G2:1' G3+F4' C2+C3' G3+E4' | F2:1' r F1' r |", { v: -4, inner: 4 });

  const TUNE = "A5:.5 G#5 A5:1 F5:.5 D5:1 C5:.5 | A5:.5 G#5 A5:1 C6:1.5 r:.5 / | Bb5:.5 A5 Bb5:1 G5:.5 E5:1 D5:.5 | Bb5:.5 A5 Bb5:1 D6:1.5 r:.5 / | C6:.5 A5:1 F5:.5 Eb5 C5:1 A4:.5 | Bb4 D5 F5:1 Ab5:1 F5 | A5:.5 F5:1 C5:.5 F#5 A5:1 D5:.5 | B5 G5:1 D5:.5 E5:1 r / |", END = "D6:.5 Bb5:1 F5:.5 D6 B5:1 Ab5:.5 | C6 A5:1 F5:.5 F#5 A5:1 C6:.5 | B5 D6:1 F5:.5 E5 Bb5:1 G5:.5 |", BURNT = " r:1 A4+F#5:1'> A4+F5:1' r |";
  const LH = 'F2 A3+C4 C2 A3+C4 | F2 A3+C4 A2 A3+C4 | G2 Bb3+E4 C2 Bb3+E4 | C2 Bb3+E4 D2 E2 | F2 A3+C4 Eb2 A3+C4 | Bb1 F3+Bb3+D4 B1 F3+Ab3+D4 | C2 F3+A3+C4 D2 F#3+A3+C4 | G1 F3+B3+D4 C2 E3+Bb3+C4', LE = 'Bb1 F3+Bb3+D4 B1 F3+Ab3+D4 | C2 F3+A3+C4 D2 F#3+A3+C4 | G1 F3+B3+D4 C2 E3+Bb3+C4 | F2 r F1 r';
  hand('R', bar(A1), TUNE, R); stride(A1, LH); hand('R', bar(A1 + 8), "A5:.5 G#5 A5:1 F5:.5 D5:1 C5:.5 | A5:.5 G#5 A5:1 C6:.5 Eb6:1 r:.5 / | Db6:.5 C6 Bb5:1 G5:.5 E5:1 Db5:.5 | C5 E5 G5 Bb5 D6:1.5 r:.5 / | " + END + BURNT, R);
  stride(A1 + 8, LH.split(' | ').slice(0, 4).join(' | ') + ' | ' + LE);
  // second time in octaves, and the bass has found somewhere to walk
  hand('R', bar(A2), fat(TUNE), R); stride(A2, LH.replace('F2 A3+C4 A2 A3+C4', 'F2 A3+C4 F#2 A3+C4').replace('C2 Bb3+E4 D2 E2', 'C2 Bb3+E4 D2 E2').replaceAll(/\b(F|G)2 /g, '$11+$12 ')); hand('R', bar(A2 + 8), fat("A5:.5 G#5 A5:1 F5:.5 D5:1 C5:.5 | A5:.5 C6 F6:1 C6:.5 A5:1 r:.5 / | Bb5:.5 A5 Bb5:1 G5:.5 E5:1 D5:.5 | E5 G5 Bb5 D6 E6:1 r / | " + END) + " r:1 A4+C5+F#5:1'> r:1 A4+C5+F5:1' |", R); stride(A2 + 8, LH.split(' | ').slice(0, 4).join(' | ') + ' | ' + LE.replace('F2 r F1 r', 'F2 r r F1'));
  // D minor, all elbows, with holes in the accompaniment
  hand('R', bar(B), "F5:.5 E5 F5 A5 D5+D6:1 A5 | G5:.5 F#5 G5 A5 C#5+C#6:1 A5 | F5:.5 E5 F5 A5 D6 C#6 D6 F6 | E6 C#6:1 A5:.5 F5+D6:1' r / | Bb5:.5 A5 Bb5 D6 G5+G6:1 D6 | A5:.5 G#5 A5 D6 F5+F6:1 D6 | G#5:.5 B5 E5+E6:1 D6:.5 B5:1 G#5:.5 | A5:1' C#6' E5+C#6+E6:1'> r / |", R);
  stride(B, "D2 F3+A3+D4 r r | E2 G3+C#4 r r | F2 A3+D4 D2 A3+D4 | A1 G3+C#4 D2 r | G2 Bb3+D4 r r | F2 A3+D4 r r | E2 G#3+D4 B1 G#3+D4 | A1 r A2 r");
  hand('R', bar(B + 8), "F5:.5 E5 F5 A5 D5+D6:1 A5 | G5:.5 F#5 G5 A5 C#5+C#6:1 A5 | A5:.5 D6 F6 A6 G#6 A6 F6 D6 | C#6 E6:1 A5:.5 F5+D6:1' r / | D6:.5 C#6 D6 F6 Bb5+Bb6:1 F6 | C6:.5 B5 C6 F6 A5+A6:1 F6 | B5:.5 D6:1 F6:.5 E6 C6:1 Bb5:.5 | A5:1' r C5+E5+Bb5:1'> r |", R);
  stride(B + 8, "D2 F3+A3+D4 A1 F3+A3+D4 | E2 G3+C#4 A1 G3+C#4 | D2 F3+A3+D4 F2 A3+D4 | A1 G3+C#4 D2 r | Bb1 F3+Bb3+D4 D2 F3+Bb3+D4 | C2 F3+A3+C4 A1 F3+A3+C4 | G1 F3+B3+D4 C2 E3+Bb3+C4 | F2 r C2 r");
  hand('R', bar(A3), TUNE.replace('A5:.5 G#5 A5:1 C6:1.5 r:.5 /', 'G#5*A5:.5 F5 A5:1 C6:1.5 r:.5 /'), R); stride(A3, LH, { v: -2 }); hand('R', bar(A3 + 8), "A5:.5 G#5 A5:1 F5:.5 D5:1 C5:.5 | A5 F5 G5 A5 C6 D6 C6:1 / | Bb5:.5 A5 Bb5:1 G5:.5 E5:1 D5:.5 | C5 D5 E5 G5 Bb5 C6 D6 E6 / | " + END.replace('D6:.5 Bb5:1', 'F6:.5 D6:1') + " F5:1' r Ab4+C5+Eb5:1'> r |", R); stride(A3 + 8, LH.split(' | ').slice(0, 4).join(' | ') + ' | ' + LE.replace('F2 r F1 r', 'F2 r F2 r'));

  // trio in B flat: the same three notes, slowed down until they sing
  const SONG = "D5:1.5 C#5:.5 D5:1 F5 | G5:2 F5 / | Eb5:1.5 D5:.5 Eb5:1 G5 | C6:2 A5 / | F5:1.5 E5:.5 F5:1 Bb5 | B5:2 D6:1 F5 | Eb5:1 G5 C6:1.5 Bb5:.5 | A5:1 G5 F5 r / | D5:1.5 C#5:.5 D5:1 F5 | Ab5:2 F5 / | G5:1.5 F#5:.5 G5:1 Bb5 | Eb6:2 Gb5 / | F5:1 D6:1.5 Bb5:.5 F5:1 | D5 F5 B5 G5 | E5 Bb5 A5 Eb5 |";
  const LC = 'Bb1 F3+Bb3+D4 F2 F3+Bb3+D4 | Bb1 F3+Bb3+D4 B1 F3+Ab3+D4 | C2 Eb3+G3+C4 G2 Eb3+G3+C4 | F2 Eb3+A3+C4 C2 Eb3+A3+C4 | D2 F3+Bb3+D4 Bb1 F3+Bb3+D4 | G2 F3+B3+D4 D2 F3+B3+D4 | C2 Eb3+G3+C4 Eb2 G3+C4 | F2 Eb3+A3 A1 Eb3+A3 | Bb1 F3+Bb3+D4 F2 F3+Bb3+D4 | D2 F3+Ab3+Bb3 Bb1 F3+Ab3+D4 | Eb2 G3+Bb3+Eb4 Bb1 G3+Bb3+Eb4 | Gb2 Bb3+Eb4 Eb2 Gb3+Bb3+Eb4 | F2 F3+Bb3+D4 D2 F3+Bb3+D4 | G2 F3+B3+D4 G1 F3+B3+D4 | C2 E3+Bb3+C4 F2 Eb3+A3+C4';
  const RT = { ...R, v: 15, arch: 7, swing: .03, legato: 1.02 };
  hand('R', bar(C1), SONG + ' Bb4:2 r |', RT); stride(C1, LC + ' | Bb1 F3+Bb3+D4 F2 r', { v: -5, long: 1.3 });
  // once more with a small voice answering in the holes
  hand('R', bar(C2), SONG + " Bb4:2 r |", RT); stride(C2, LC + ' | Bb1 F3+Bb3+D4 r r', { v: -4, long: 1.3 });
  hand('Rs', bar(C2), "r:4 | r:1 Bb5+D6:.5' Bb5+D6' D6+F6:1' r | r:4 | r:1 Eb6+G6:.5' Eb6+G6' D6+F6:1' r | r:4 | r:4 | r:4 | r:2.5 C6:.5' D6' E6' | r:4 | r:1 D6+F6:.5' D6+F6' F6+Ab6:1' r | r:4 | r:2.5 Bb5+Gb6:.5' Bb5+Eb6:1' | r:4 | r:4 | r:4 | r:1.5 F6:.5' G#6*A6:1' r |", { v: 7, arch: 0, swing: .055, inner: 6 });
  // tick, tick, tick
  for (let i = 0; i < 16; i++) note(bar(TOAST) + i, .2, 89, level(bar(TOAST) + i) + (i % 2 ? -6 : 2) + wob(3), 'R'); hand('L', bar(TOAST), 'F1+F2:4 | F#1+F#2 | G1+G2 | G#1+G#2:2 A1+A2 |', { v: 4, arch: 0, inner: 3, legato: .9 });
  hand('R', bar(TOAST + 5) + 1, "F5:.5' G5'", { v: 8 }); note(bar(TOAST + 6) + 1.5, .2, 89, 34, 'R'); hand('R', bar(TOAST + 7) + 2.5, "E6+F6+A6+B6:.5'^", { v: 48, arch: 0, inner: 2 }); hand('L', bar(TOAST + 7) + 2.5, "F1+F2+A2+Eb3:.5'^", { v: 40, arch: 0, inner: 2 });
  // butter side up: everything, in octaves
  const BIG = "D5+F5+D6:1.5 C#6:.5 D5+F5+D6:1 F5+F6 | G5+B5+G6:2 F5+F6 / | Eb5+G5+Eb6:1.5 D6:.5 Eb5+G5+Eb6:1 G5+G6 | C6+Eb6+C7:2 A5+A6 / | F5+Bb5+F6:1.5 E6:.5 F5+Bb5+F6:1 Bb5+Bb6 | B5+F6+B6:2 D6+D7:1 F5+F6 | Eb5+Eb6 G5+G6 C6+C7:1.5 Bb6:.5 | A5+A6:1 G5+G6 F5+A5+F6 r / | D5+F5+D6:1.5 C#6:.5 D5+F5+D6:1 F5+F6 | Ab5+D6+Ab6:2 F5+F6 / | G5+Bb5+G6:1.5 F#6:.5 G5+Bb5+G6:1 Bb5+Bb6 | Eb6+Gb6+Eb7:2> Gb5+Gb6 / | F5+Bb5+F6:1 D6+F6+D7:1.5> Bb6:.5 F5+F6:1 | D5+D6 F5+F6 B5+B6 G5+G6 | E5+Bb5+E6 Bb5+Bb6 A5+Eb6+A6 Eb5+Eb6 |";
  hand('R', bar(C3), BIG, { ...R, v: 5, arch: 3, swing: .04, legato: .92 }); stride(C3, LC.replace(/\b(Bb|A|B)1\b/g, '$10+$11').replace(/\b([C-G][#b]?)2\b/g, '$11+$12').replace('G1 F3', 'G1+G2 F3').replaceAll('0+Bb1', '0+Bb1'), { v: -2, off: -11 });
  const end = bar(C3 + 15); hand('R', end, "B5+F6+B6:.5'^", { v: 0, arch: 0, inner: 3 }); hand('L', end, "Bb0+Bb1:.5'^", { v: -6, arch: 0 }); hand('R', end + 4.6, "Bb5:.5'", { v: -66 }); hand('L', end + 4.6, "Bb1:.5'", { v: -72 });
  return P.done(end + 6, { tempo: [[0, 1], [bar(A1), 1], [bar(C1) - 2, .97], [bar(C1), .93], [bar(C2), .95], [bar(TOAST), .95], [bar(C3) - 2, .95], [bar(C3), .98], [bar(C3 + 13), .97], [bar(C3 + 15), .9]], breath: [[bar(A1 + 15) + 1, .3], [bar(A2 + 15) + 1, .3], [bar(A3), .2], [bar(C1), .5], [bar(C1 + 8), .12], [bar(C2 + 8), .12], [bar(C3), .15], [end, .25]], lean: [[bar(C1 + 11), .2], [bar(C2 + 11), .2], [bar(C3 + 11), .25]] });
};
export const { song, BEATS } = piece(write);
