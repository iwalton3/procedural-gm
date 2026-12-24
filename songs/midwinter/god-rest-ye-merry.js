import { sheet, rubato, key, keys } from '../../src/score.js';
import { drummer } from '../../src/kit.js';
export const TITLE = 'God Rest Ye Merry, Gentlemen', ABOUT = 'Somebody pushed the chairs back. A dance for flute, fiddle, guitar, bass and drums.', BPM = 168, BAR = 4, WET = 1;
export const CREDIT = { composer: 'Traditional English', by: 'arranged for this project', source: 'Traditional tune, in print by the early 19th century', licence: 'Public Domain' };
const C1 = 32, C2 = 124, SLOW = 204, C3 = 304, END = 414;
const V = Object.fromEntries(Object.entries({ Em: 'E2 B2 E3 G3 B3', G: 'G2 D3 G3 B3 D4', D: 'D3 A3 D4 F#4', C: 'C3 E3 G3 C4 E4', Am: 'A2 E3 A3 C4 E4', Bm: 'B2 F#3 B3 D4 F#4', B7: 'B2 D#3 A3 B3 F#4', Cmaj7: 'C3 G3 B3 E4', 'G/B': 'B2 G3 B3 D4', Am7: 'A2 G3 C4 E4', 'Em/G': 'G2 E3 G3 B3', 'F#dim': 'F#2 E3 A3 C4', 'G/D': 'D3 G3 B3 D4', Dsus: 'D3 A3 D4 G4', B7sus: 'B2 E3 A3 B3', 'D/F#': 'F#2 D3 A3 D4', Am6: 'A2 F#3 C4 E4' }).map(([k, v]) => [k, keys(v)]));
const ROOT = { Em: 28, G: 31, D: 38, C: 36, Am: 33, Bm: 35, B7: 35 };
// chords of the tune, a bar at a time; a comma parts beats when there are more than two
const BARS = 'Em Bm|C D|Am C|B7 B7|Em G|Em Bm|C Am|B7 B7|Am G|G Em|C D|D D|G G,C,G|G,D,C,B7|Em Em|D D|G G|G,D,C,B7|Em Em'.split('|').map(b => { const c = b.split(/[ ,]/); return c.length === 2 ? [[0, 2, c[0]], [2, 2, c[1]]] : c.length === 4 && b[0] === 'G' && b.includes(' ') ? [[0, 2, 'G'], [2, 1, 'C'], [3, 1, 'G']] : c.map((x, i) => [i, 1, x]); });
const NEW = 'Cmaj7 G/B|Am7 G/D|Cmaj7 D/F#|Em/G Em|Am7 Em/G|F#dim G/D|C Am7|B7sus B7|Am Em/G|G/B Em|C D|Dsus D|G C|Em/G B7|Cmaj7 Cmaj7|Am6 D/F#|G/B C|G/D B7|Em Em'.split('|').map(b => b.split(' '));
// the tune with its bowings: a slash is a new bow or a new breath
const TUNE = ['E5:1 / E5:1 / B5:1 / B5:1 A5:1 / G5:1 F#5:1 E5:1 D5:1 / E5:1 F#5:1 / G5:1 A5:1 / B5:2.5 r:.5', 'E5:1 / E5:1 / B5:1 / B5:1 A5:1 / G5:1 F#5:1 / E5:1 D5:1 / E5:1 F#5:1 G5:1 A5:1 / B5:2.5 r:.5', 'B5:1 / C6:1 A5:1 / B5:1 C6:1 / D6:1 E6:1 / B5:1 A5:1 / G5:1 E5:1 / F#5:1 G5:1 / A5:2 / G5:1 A5:1 / B5:2 C6:1 B5:1 / B5:1 A5:1 G5:1 F#5:1 / E5:2 / G5:.5 F#5:.5 E5:1 / A5:2 / G5:1 A5:1 / B5:1 C6:1 D6:1 E6:1 / B5:1 A5:1 G5:1 F#5:1'].join(' / ');
const RIFF = [[0, 'E4', 1.5], [1.5, 'B4', 1.5], [3, 'A4', .5], [3.5, 'G4', .5], [4, 'F#4', 1.5], [5.5, 'D4', 1], [6.5, 'E4', 1.4]], RIFF_LINE = 'E4:1.5 B4:1.5 A4:.5 G4:.5 / F#4:1.5 D4:1 E4:1.4';
let length = 0;
function write() {
  const S = sheet(1760), { add, solo } = S, feel = drummer(18, BPM), hit = (t, k, v) => add('acoustic', feel(t, k), .1, k, v * .88 + 26, 0);
  const strum = (t, d, c, v, up, down = true) => { const ks = c.map(k => k + up); (down ? ks : ks.slice(-3).reverse()).forEach((k, i) => add('guitar', t + i * (down ? .035 : .03), d, k, v + (i ? -5 : 0) + i, .012)); };
  const now = (bar, b) => { const c = BARS[bar] || BARS.at(-1); return c.findLast(x => x[0] <= b + .01)[2]; }, ahead = (bar, b) => b >= 4 ? now(bar + 1, b - 4) : now(bar, b);
  // guitar and bass lean on 1, the and of 2, and 4, the last two a little ahead of their chord
  const band = (T, bars, up, gv, bv) => { for (const bar of bars) { const t = T + bar * 4, busy = BARS[bar].length > 2, even = bar % 2; if (busy) for (let b = 0; b < 4; b++) { strum(t + b, .8, V[now(bar, b)], gv, up); add('upright', t + b, .9, ROOT[now(bar, b)] + up, bv); }
    else { strum(t, 1.3, V[now(bar, 0)], gv + 4, up); strum(t + 1, .4, V[now(bar, 1)], gv - 22, up, false); strum(t + 1.5, 1.2, V[now(bar, 2)], gv, up); strum(t + 2.5, .4, V[now(bar, 2)], gv - 20, up, false); strum(t + 3, .5, V[now(bar, 3)], gv - 2, up); strum(t + 3.5, .4, V[now(bar, 3)], gv - 18, up, false);
      add('upright', t, 1.4, ROOT[now(bar, 0)] + up, bv + 4); add('upright', t + 1.5, 1.4, ROOT[now(bar, 2)] + up, bv - 2); add('upright', t + 3, .9, ROOT[now(bar, 3)] + up + (even ? 7 : 12), bv - 8); } } };
  const riff = (t, up, v, ch = 'guitar', twist) => RIFF.forEach(([q, k, d], i) => add(ch, t + q, d, key(twist && i === 6 ? twist : k) + up, v + (i % 3 ? 0 : 6)));
  const frame = (t, bars, v) => { for (let b = 0; b < bars; b++) for (const [q, k, dv] of [[0, 41, 12], [1, 45, -14], [1.5, 41, 2], [2, 45, -16], [2.5, 45, -8], [3, 41, 6], [3.5, 45, -12]]) hit(t + b * 4 + q, k, v + dv - (b % 2 && q === 0 ? 6 : 0)); };
  const train = (t, bars, v, big) => { for (let b = 0; b < bars; b++) { const at = t + b * 4, turn = b === bars - 1; hit(at, 36, v + 6); hit(at + 1.5, 36, v - 10); if (b % 2) hit(at + 2.5, 36, v - 14); for (let s = 0; s < 8; s++) hit(at + s / 2, 38, s === 2 || s === 6 ? v + (big ? 8 : 0) : turn && s > 3 ? v - 14 + s * 4 : v - 40 + (s % 2 ? 0 : 5)); if (big) { for (let s = 0; s < 4; s++) hit(at + s, s % 2 ? 53 : 51, v - 24 + (s % 2 ? 0 : 6)); hit(at + 1, 39, v - 12); hit(at + 3, 39, v - 8); } else { hit(at + 1, 44, 60); hit(at + 3, 44, 62); } } };
  const shake = (t, bars, v) => { for (let b = 0; b < bars; b++) for (const q of [1, 3]) hit(t + b * 4 + q, 54, v + (q === 3 ? 6 : 0)); };

  // one guitar has an idea, the rest find it
  riff(0, 0, 84); riff(8, 0, 88, 'guitar', 'B4'); for (const [t, k] of [[0, 28], [8, 28]]) add('guitar', t, 6, k + 12, 70); riff(16, 0, 88); riff(24, 0, 92, 'guitar', 'B3'); riff(16, -24, 70, 'upright'); riff(24, -24, 72, 'upright'); frame(16, 4, 58); shake(24, 2, 44); hit(8, 37, 50); hit(12, 37, 46); [0, 1.5, 3].forEach(q => hit(12 + q, 37, 54));
  // first time through: the flute
  solo('flute', C1 - 1, TUNE + ' / E5:2.6', 112); band(C1, Array.from({ length: 19 }, (_, i) => i), 0, 49, 62); frame(C1, 11, 56); frame(C1 + 44, 7, 60); shake(C1 + 32, 11, 46); solo('violin', C1 + 44, 'D4:2 / B4:1 C#5:1 / D5:2 E5:1 D5:1 / D5:1 D5:1 E5:1 D#5:1 / E5:2 / B4:.5 A4:.5 G4:1 / F#4:2 / B4:1 C#5:1 / D5:1 E5:1 G5:1 G5:1 / G5:1 F#5:1 E5:1 D#5:1 / E5:2.6', 66);
  hit(C1 + 74.5, 45, 70); hit(C1 + 75, 43, 78); hit(C1 + 75.5, 41, 84);
  // the fiddle gets hold of the idea
  solo('violin', 108, RIFF_LINE + ' r:.1 / ' + RIFF_LINE.replace('E4:1.4', 'B3:.4 / E4:1'), 96); riff(108, 0, 80); riff(108, -24, 72, 'upright'); riff(116, -24, 74, 'upright'); strum(116, 1.3, V.Em, 74, 0); strum(117.5, 1.3, V.Em, 70, 0); strum(120, 1.3, V.D, 74, 0); strum(121.5, 1, V.D, 70, 0); strum(122.5, 1, V.Em, 76, 0); train(108, 4, 72); hit(108, 49, 78);
  // second time: the fiddle down where it growls, and the flute dancing above
  solo('violin', C2, TUNE.replace('E5:1 / ', '') + ' / E5:2.6', 118, { up: -12 });
  solo('flute', C2, 'G5:1.5 F#5:2.5 / E5:1.5 G5:.5 F#5:2 / A5:1.5 E5:.5 G5:2 / F#5:1.5 A5:.5 F#5:1 r:1 / G5:1.5 B5:2.5 / B5:1.5 A5:.5 F#5:2 / G5:1.5 E5:.5 C6:2 / B5:1.5 A5:.5 F#5:1 r:1 / E5:1.5 A5:.5 D6:2 / B5:1.5 D6:.5 G5:2 / E5:1.5 G5:.5 A5:2 / F#5:1.5 A5:.5 D6:2 / D6:1.5 B5:.5 E6:1 D6:1 / D6:2 E6:1 D#6:1 / E6:1.5 B5:.5 G5:2 / F#5:1.5 A5:.5 D6:2 / D6:1.5 B5:.5 G5:2 / D6:1 A5:1 E5:1 D#5:1 / E5:2.6', 78);
  band(C2, Array.from({ length: 18 }, (_, i) => i), 0, 54, 68); train(C2, 8, 74); train(C2 + 32, 10, 78); shake(C2 + 32, 10, 50); hit(C2, 57, 70); hit(C2 + 32, 49, 76);
  strum(C2 + 72, 6, V.Em, 74, 0); add('upright', C2 + 72, 5, 28, 72); hit(C2 + 72, 36, 84); hit(C2 + 72, 51, 60);

  // everyone sits down but the guitar, who knows some other chords for it
  const top = 'E4:1 E4:1 B4:1 B4:1 A4:1 G4:1 F#4:1 E4:1 D4:1 E4:1 F#4:1 G4:1 A4:1 B4:3 E4:1 E4:1 B4:1 B4:1 A4:1 G4:1 F#4:1 E4:1 D4:1 E4:1 F#4:1 G4:1 A4:1 B4:3 B4:1 C5:1 A4:1 B4:1 C5:1 D5:1 E5:1 B4:1 A4:1 G4:1 E4:1 F#4:1 G4:1 A4:2 G4:1 A4:1 B4:2 C5:1 B4:1 B4:1 A4:1 G4:1 F#4:1 E4:2 G4:.5 F#4:.5 E4:1 A4:2 G4:1 A4:1 B4:1 C5:1 D5:1 E5:1 B4:1 A4:1 G4:1 F#4:1 E4:4'; let at = SLOW - 1; for (const w of top.split(' ')) { const [p, d] = w.split(':'); add('guitar', at, +d + .1, key(p) + 12, 88 + (key(p) - 67) * .8); at += +d; }
  NEW.forEach((b, i) => b.forEach((n, j) => { const t = SLOW + i * 4 + j * 2, [root, ...c] = V[n]; add('guitar', t, 2.1, root, 72 - j * 4); [[.5, 0], [1, 1], [1.5, c.length > 2 ? 2 : 0]].forEach(([q, x]) => i === 18 && j ? 0 : add('guitar', t + q, 1.7 - q, c[x], 54 - (i % 4 === 3 ? 4 : 0))); if (i >= 8 && !j) add('upright', t, 3.6, root < 36 ? root : root - 12, 62); }));
  solo('violin', SLOW + 32, 'E4:4 / D4:2 E4:2 / E4:2 D4:2 / D4:3.6 / D4:2 E4:2 / E4:2 D#4:2 / E4:3.6 / F#4:2 D4:2 / G4:4 / G4:2 D#4:2 / E4:3.8', 60); solo('flute', SLOW + 44, 'D5:2 B4:1 C#5:1 / D5:2 G5:2 / E5:2 D#5:2 / G5:3.6 / F#5:2 D5:2 / G5:2 G5:2 / G5:2 A5:2 / G5:3.8', 64);

  // chairs back again, and up a minor third
  riff(280, -24, 74, 'upright'); frame(280, 2, 60); riff(288, -24, 76, 'upright'); riff(288, 0, 84); frame(288, 2, 68); shake(288, 2, 54); for (const t of [280, 284, 288, 292]) for (const q of [1.5, 3]) hit(t + q, 39, 70 + (t - 280)); solo('violin', 288, RIFF_LINE, 86, { to: 96 });
  solo('violin', 296, 'F#4:1.5 A4:1.5 / D5:.5 C5:.5 / F#5:1.5 / A5:.9', 98, { to: 114 }); solo('flute', 296, 'D5:1.5 F#5:1.5 / A5:.5 F#5:.5 / A5:1.5 / D6:.9', 92, { to: 108 }); for (const [q, d] of [[0, 1.3], [1.5, 1.3], [3, .9], [4, 1.3], [5.5, .8]]) { strum(296 + q, d, [38, 45, 50, 54, 60], 80 + q * 2, 0); add('upright', 296 + q, d, q > 3 ? 38 : 42, 78); hit(296 + q, 36, 88); hit(296 + q, 39, 80); } [4, 4.5, 5, 5.25, 5.5, 5.75].forEach((q, i) => hit(296 + q, [45, 45, 43, 43, 41, 41][i], 74 + i * 6));

  // third time: all of them, in G minor
  const LOW = TUNE.replaceAll(/([A-G]#?)(\d)/g, (_, n, o) => n + (o - 1));
  solo('flute', C3 - 1, TUNE, 118, { up: 3 }); solo('violin', C3 - 1, LOW, 120, { up: 3 }); band(C3, Array.from({ length: 18 }, (_, i) => i), 3, 64, 76); train(C3, 8, 84, true); train(C3 + 32, 10, 88, true); shake(C3, 18, 60); for (const t of [0, 32, 48]) hit(C3 + t, t === 32 ? 57 : 49, 92);
  // comfort and joy: once in a whisper, once with everything, and the idea to shut the door
  const JOY = 'G5:1 A5:1 / B5:1 C6:1 D6:1 E6:1 / B5:1 A5:1 G5:1 F#5:1'; hit(376, 49, 94); hit(376, 36, 96); strum(376, 1.6, V.Em, 86, 3); add('upright', 376, 1.6, 31, 80); solo('flute', 376, 'E5:1.7', 100, { up: 3 }); solo('violin', 376, 'E4:1.7', 100, { up: 3 });
  solo('flute', 378, JOY + ' / E5:1.7', 84, { up: 3 }); [[380, 'G'], [382, 'G'], [384, 'G'], [385, 'D'], [386, 'C'], [387, 'B7'], [388, 'Em']].forEach(([t, c]) => { V[c].forEach((k, i) => add('guitar', t + i * .12, 1.6, k + 3, 58)); add('upright', t, .8, ROOT[c] + 3, 66); }); [381.5, 383, 385.5, 387].forEach(t => hit(t, 54, 40));
  solo('flute', 390, JOY, 120, { up: 3 }); solo('violin', 390, JOY.replaceAll('5:', '4:').replaceAll('6:', '5:'), 114, { up: 3 }); [390, 390.5, 391, 391.25, 391.5, 391.75].forEach((t, i) => hit(t, i < 2 ? 38 : [45, 43, 41, 41][i - 2], 78 + i * 5)); band(392, [], 3, 0, 0); [[392, 'G'], [393.5, 'G'], [395, 'C'], [396, 'G'], [397, 'D'], [398, 'C'], [399, 'B7']].forEach(([t, c]) => { strum(t, t < 395 ? 1.3 : .8, V[c], 72, 3); add('upright', t, .9, ROOT[c] + 3, 80); }); train(392, 2, 92, true); hit(392, 49, 98);
  solo('flute', 400, RIFF_LINE, 110, { up: 15 }); solo('violin', 400, RIFF_LINE, 116, { up: 3 }); riff(400, 3, 92); riff(400, -21, 88, 'upright'); hit(400, 57, 96); for (const [q] of RIFF) { hit(400 + q, 36, 96); hit(400 + q, 38, 92); if (q !== 3.5) hit(400 + q, 39, 84); }
  strum(408, 1.1, [43, 50, 55, 58, 62, 67], 100, 0); add('upright', 408, 1, 31, 92); solo('flute', 408, 'G6:.7', 110); solo('violin', 408, 'G4:.7', 116); hit(408, 36, 110); hit(408, 38, 104); hit(408, 49, 100); hit(408, 39, 92);
  length = rubato(S.N, END, [[0, .97], [30, 1], [190, 1], [199, .8], [204, .84], [272, .82], [279, .72], [281, .96], [296, 1], [304, 1.02], [376, 1.03], [379, .98], [388, .96], [391, 1.02], [420, 1.02]]); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
