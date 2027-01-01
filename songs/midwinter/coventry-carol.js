import { sheet, rubato, key, keys } from '../../src/score.js';
export const TITLE = 'Coventry Carol', ABOUT = 'A lullaby from a mystery play, sung by the mothers of Bethlehem on the night of Herod\'s order. String sextet, two singers, and a verse with no instruments at all.', BPM = 90, BAR = 3, WET = 1.7, LANG = 'en', VOICE = 'natural', VOX = .8, BAND = 2.1;
export const CREDIT = { composer: 'Anonymous, 1591', words: 'Robert Croo, 1534', by: 'arranged for this project', source: 'Pageant of the Shearmen and Tailors, printed by Thomas Sharp, 1825', licence: 'Public Domain' };
const R1 = 24, V1 = 48, V2 = 108, STORM = 156, V3 = 180, R2 = 228, CODA = 252, END = 271;
const BEND = [[0, .84], [6, .92], [20, .8], [24, .9], [44, .84], [48, .96], [66, .98], [93, .84], [97, .98], [108, 1.1], [152, 1.14], [156, 1.16], [167, 1.02], [176, .72], [180, .88], [201, .9], [222, .74], [228, .86], [244, .78], [252, .84], [264, .66], [300, .6]];

// the tune: note:beats:breath
const slots = s => s.split(' ').map(w => { const [p, d, rest] = w.split(':'); return [key(p) - 12, +d, +(rest || 0)]; });
const REFRAIN = ['G4:1 G4:1 F#4:1 G4:2 Bb4:1 A4:.5 A4:.5 A4:1 G4:1 F#4:2.5', 'G4:1 A4:1 Bb4:1 C5:1 A4:2 B4:5'], UNDER_R = ['Eb4:1 Eb4:1 D4:1 Eb4:2 D4:1 C4:.5 C4:.5 C4:1 C4:1 D4:2.5', 'D4:1 F4:1 D4:1 Eb4:1 D4:2 D4:5'];
const VERSE = ['G4:1 G4:1 F#4:1 G4:2 Bb4:1 A4:2 G4:1 F#4:2.5', 'G4:1 A4:1 Bb4:1 C5:1 A4:2 G4:4.4', 'D5:1 C5:2 Bb4:1 A4:2 Bb4:1 A4:2 G4:1 F#4:2.5', 'G4:1 F#4:1 G4:1 C5:1 A4:2 B4:5'], UNDER_V = ['D4:1 D4:1 D4:1 D4:2 F4:1 F4:2 D4:1 D4:2.5', 'D4:1 F4:1 F4:1 G4:1 F#4:2 D4:4.4', 'F4:1 F4:2 D4:1 D4:2 D4:1 Eb4:2 Bb3:1 D4:2.5', 'D4:1 D4:1 D4:1 Eb4:1 D4:2 D4:5'], STARTS = [0, 12, 23, 36];
const LULLY = ['Lul-|L AH ly,|L IY lul-|L AH la,|L AA thou=.6|DH AA ~|UW lit-|L IH tle|T AH L ti-|T AY ny|N IY child,|CH AY L D', 'by|B AY by,|B AY lul-|L AH ly,|L IY lul-|L AH lay.|L EY'];
const W = [['O|OW sis-|S IH ters|S T ER Z too,|T UW how=.6|HH AA ~|UW may|M EY we|W IY do|D UW', 'for|F AO R to|T UW pre-|P R IY serve|Z ER V this|DH IH S day|D EY', 'this|DH IH S poor|P UH R young-|Y AH N ling|L IH N for|F AO R whom|HH UW we|W IY sing:|S IH N', 'by|B AY by,|B AY lul-|L AH ly,|L IY lul-|L AH lay?|L EY'],
  ['He-|HH EH rod|R AH D the|DH AH king,|K IH N in|IH N his|HH IH Z rag-|R EY ing,|JH IH N', 'char-|CH AA R ged|JH EH D he|HH IY hath|HH AE TH this|DH IH S day|D EY', 'his|HH IH Z men|M EH N of|AH V might,|M AY T in|IH N his|HH IH Z own|OW N sight,|S AY T', 'all|AO L young|Y AH N chil-|CH IH L dren|D R AH N to|T UW slay.|S L EY'],
  ['That|DH AE T woe|W OW is|IH Z me,|M IY poor|P UH R child,|CH AY L D for|F AO R thee,|DH IY', 'and|AE N ev-|EH er|V ER mourn|M AO R N and|AE N may,|M EY', 'for|F AO R thy|DH AY part-|P AA R ing|T IH N nei-=.5|N IY ther|DH ER say|S EY nor|N AO R sing|S IH N', 'by|B AY by,|B AY lul-|L AH ly,|L IY lul-|L AH lay.|L EY']];
const put = (words, tune, t, line, vel) => { let i = 0, used = 0; return words.split(/ (?=[^ |]+\|)/).map(w => { const [name, ph] = w.split('|'), [text, some] = name.split('='), [k, full, rest] = tune[i], d = some ? +some : full - used, o = { text: text === '~' ? '' : text, ph, key: k, t, d, line, vel }; t += d; used += d; if (used > full - .01) { t += rest; i++; used = 0; } return o; }); };
const bend = w => { const p = w.map(n => ({ t: n.t, d: n.d })); rubato(p, END, BEND); return w.map((n, i) => ({ ...n, ...p[i] })); };
const LOUD = [[.8, .84, .84, .76], [.9, .92, .95, .95], [.78, .82, .84, .72]];
export function lyrics() {
  const o = []; REFRAIN.forEach((r, i) => o.push(...put(LULLY[i], slots(r), R1 + i * 12, i, .78))); [V1, V2, V3].forEach((t, v) => VERSE.forEach((r, i) => o.push(...put(W[v][i], slots(r), t + STARTS[i], 2 + v * 4 + i, LOUD[v][i])))); REFRAIN.forEach((r, i) => o.push(...put(LULLY[i], slots(r), R2 + i * 12, 14 + i, .8 - i * .05))); return bend(o);
}
export function harmony() { const o = []; UNDER_V.forEach((r, i) => o.push(...put(W[2][i], slots(r), V3 + STARTS[i], 10 + i, LOUD[2][i]))); UNDER_R.forEach((r, i) => o.push(...put(LULLY[i], slots(r), R2 + i * 12, 14 + i, .78 - i * .05))); return bend(o); }

let length = 0;
function write() {
  const S = sheet(1591), { add, solo } = S, SEAT = { v1: -.55, v2: -.3, a1: -.08, a2: .16, c1: .4, c2: .58 }, IS = { v: 'violin', a: 'viola', c: 'cello' };
  // 'G2x4' is four quavers on one note, each with its own bow
  const play = (who, t, s, vel, o) => { const from = S.N.length; solo(IS[who[0]], t, s.replace(/(\S+)x(\d)/g, (_, p, n) => Array(+n).fill(p + ':.5').join(' ')), vel, o); S.N.slice(from).forEach((n, i) => Object.assign(n, { seat: SEAT[who], seed: 1000 * (Object.keys(SEAT).indexOf(who) + 1) + from + i })); };
  const all = (t, vel, parts, o) => { for (const [who, s, more = 0] of parts) play(who, t, s, vel + more, o); };

  // a cradle, rocking on a bare fifth
  all(0, 56, [['c2', 'G2:5.6 / F3:2 Bb2:1 D3:2 G2:1 C3:2 Eb3:1 D2:3 / G2:3 D2:2.5'], ['c1', 'D3:5.6 / A3:2 F3:1 F3:2 G3:1 G3:3 D3:3 / D3:3 A3:2.5'], ['a2', 'Bb3:2 A3:1 Bb3:2 G3:1 / C4:2 D4:1 D4:2 Bb3:1 C4:2 Bb3:1 A3:3 / Bb3:1 A3:1 Bb3:1 A3:2.5', 2], ['a1', 'r:6 F4:3 F4:2 D4:1 Eb4:3 D4:3 / D4:3 D4:2.5'], ['v1', 'r:5 D5:1 C5:2 Bb4:1 A4:2 Bb4:1 A4:2 G4:1 F#4:3 / G4:1 F#4:1 G4:1 A4:2.4', 18]]);
  // refrain: one voice, two cellos
  all(R1, 50, [['c2', 'G2:9 D2:3 / G2:3 C3:1 D3:2 G2:5.6'], ['c1', 'D3:9 A3:3 / D3:3 G3:1 F#3:2 D3:5.6'], ['a2', 'r:18 B3:2 A3:1 B3:2.6', 4]]);
  // first verse: violas come in, and a violin a third above the last line
  all(V1, 56, [['c1', 'G3:2 D3:1 Eb3:2 D3:1 C3:2 Eb3:1 D3:3 / Bb2:1 A2:1 G2:1 C3:1 D3:2 G2:3 Bb2:2.8 / A2:2 Bb2:1 D3:2 G2:1 C3:2 Eb3:1 D3:3 / Bb2:1 D3:1 G2:1 Eb3:1 D3:2 G2:5.6', 4], ['a2', 'Bb3:2 A3:1 G3:2 F3:1 C4:2 G3:1 A3:3 / G3:1 C4:1 Bb3:1 G3:1 F#3:2 G3:3 Bb3:2.8 / F3:3 F3:2 G3:1 G3:3 A3:3 / G3:1 A3:1 Bb3:1 G3:1 F#3:2 G3:5.6'], ['a1', 'D4:2 C4:1 Eb4:2 F4:1 F4:2 C4:1 D4:3 / D4:1 F4:1 D4:1 Eb4:1 D4:2 D4:2 Eb4:1 D4:2 F4:.8 / F4:2 D4:1 D4:3 Eb4:2 C4:1 D4:3 / D4:3 C4:1 D4:2 D4:5.6'], ['v2', 'r:33 r:1 A4:1 C5:1 Bb4:1 A4:1 Bb4:1 Eb5:1 C5:2 D5:5.4', 4]]);
  play('c2', V1 + 23, 'G2:1 F2:2 Bb2:1 D3:2 G2:1 / C2:3 D2:3 / G2:1 D2:1 G2:1 Eb2:1 D2:2 G2:5.6', 50);
  // the pulse turns hard
  all(96, 62, [['c2', 'G2x4 A2x1 Bb2x1 G2x6 / G2x4 A2x1 Bb2x1 C3x2 A2x2 F#2x2', 6], ['a2', 'r:3 D4x4 Eb4x2 D4x6 Eb4x2 D4x2 C4x2'], ['v2', 'r:6 D5:1.5 Eb5:.5 D5:1 C5:1 Bb4:.5 A4:.5 C5:1', 4]], { to: 92 });
  // Herod
  all(V2, 80, [['c2', 'G2x4 F#2x2 Eb2x4 D2x2 C2x4 C#2x2 D2x6 / G2x2 F2x2 Eb2x2 Ab2x2 D2x4 G2x4 A2x2 Bb2x2 C3x2 Bb2x2 / A2x4 Bb2x2 F#2x4 G2x2 Eb2x4 E2x2 D2x6 / G2x2 A2x2 Bb2x2 Eb3x2 D3x4 E2x6 E2x4 A2x2', 8], ['a2', 'Bb3x4 C4x2 Bb3x6 Eb4x4 E4x2 D4x4 C4x2 / Bb3x2 A3x2 Bb3x2 C4x6 Bb3x4 C4x2 D4x2 Eb4x2 D4x2 / C4x4 D4x2 C4x4 Bb3x2 A3x4 Bb3x2 A3x6 / Bb3x2 C4x2 D4x2 G3x2 F#3x4 G3x6 G3x4 C#4x2'], ['c1', 'D3:3 G3:2 F3:1 A3:2 G3:1 A3:3 / D3:1 F3:1 G3:1 Eb3:1 F#3:2 G3:5 F3:1 / F3:2 D3:1 D3:3 G3:3 D3:3 / D3:3 G3:1 A3:2 B3:3 B3:2 G3:1', -4], ['a1', 'r:21 D4:2 F4:1 / F4:3 D4:3 C4:3 D4:3 / D4:3 C4:3 E4:3 E4:3', -4]]);
  play('v1', V2, 'r:9 r:.5 A4:.5 C5:.5 Eb5:.5 D5:.5 C5:.5 / r:6 r:.5 D5:.5 Eb5:.5 D5:.5 C5:.5 Bb4:.5 D5:1 r:1 r:1 / r:9 r:.5 F#5:.5 A5:.5 C6:.5 Bb5:.5 A5:.5 / r:6 E5:.5 F#5:.5 G5:.5 A5:.5 B5:.5 C#6:.5 D6:.5 E6:.5 F6:.5 E6:.5', 86, { to: 104 }); play('v2', V2 + 33, 'r:.5 D5:.5 F#5:.5 A5:.5 G5:.5 F#5:.5 / r:6 r:1.5 E5:.5 G5:.5 A5:.5 B5:.5 A5:.5 G5:1 E5:1', 84);
  // the end of the tune, violin and cello a bar apart, until it can go no higher
  all(STORM - 1, 108, [['v1', 'D6:1 C6:2 Bb5:1 A5:2 Bb5:1 A5:2 G5:1 F#5:3 / A5:1 C6:1 Eb6:1 D6:1 C6:1 Bb5:1 A5:1 G5:1 F#5:1 G5:2.6', 10], ['v2', 'E5:1 A5:2 F5:1 F5:2 D5:1 F5:2 Eb5:1 D5:3 / C5:2 F#5:1 G5:2 D5:1 Eb5:2 C5:1 Bb4:2.6']], { to: 60 });
  all(STORM, 112, [['c1', 'r:2 D4:1 C4:2 Bb3:1 A3:2 Bb3:1 A3:3 / F#3:3 G3:3 A3:3 G3:2.6', 6], ['a1', 'F4:3 F4:2 G4:1 A4:2 G4:1 A4:3 / C4:3 D4:3 C4:3 D4:2.6', -6], ['a2', 'C4x4 D4x2 A3x4 G3x2 A3x4 Bb3x2 C4x6 / A3:3 Bb3:3 Eb3:2 D3:1 D3:2.6', -4], ['c2', 'F2x4 D2x2 C2x4 G2x2 D2x4 C2x2 D2x6 / D2x6 G2:3 C3:2 D3:1 G2:2.6', 2]], { to: 44 });

  // no instruments: two singers, and people humming behind them
  const hum = (t, d, s, vel, a = -2, b = -1) => keys(s).forEach(k => add('choir', V3 + t, d + .12, k, vel - 8, .02, [a, b]));
  [[0, 2, 'G2 D3 Bb3'], [2, 1, 'A2 D3 C4'], [3, 2, 'G2 D3 Bb3'], [5, 1, 'D3 F3 Bb3'], [6, 2, 'F2 C3 A3'], [8, 1, 'G2 D3 Bb3'], [9, 2.6, 'D3 A3'], [12, 1, 'G2 D3 Bb3'], [13, 1, 'A2 F3 C4'], [14, 1, 'Bb2 F3 D4'], [15, 1, 'C3 G3 Eb4'], [16, 2, 'D3 A3 C4'], [18, 4.4, 'G2 D3 Bb3'], [23, 1, 'Bb2 F3 D4'],
    [24, 2, 'F2 C3 A3'], [26, 1, 'G2 D3 Bb3'], [27, 2, 'D3 F3 A3'], [29, 1, 'G2 D3 Bb3'], [30, 2, 'C3 G3 C4'], [32, 1, 'Eb3 G3 Eb4'], [33, 2.6, 'D3 A3'], [36, 1, 'G2 D3 Bb3'], [37, 1, 'A2 D3 A3'], [38, 1, 'Bb2 D3 Bb3'], [39, 1, 'C3 G3 C4'], [40, 2, 'D3 F#3 C4'], [42, 5.4, 'G2 D3 G3']].forEach(([t, d, s]) => hum(t, d, s, t > 22 && t < 34 ? 70 : 64, d > 2.5 ? -3 : -1.5, d > 4 ? -6 : -1));

  // the lullaby again, and the strings under it are kinder than before
  all(R2, 56, [['c2', 'Eb3:2 D3:1 C3:2 G2:1 F2:2 Eb3:1 D3:3 / Bb2:1 A2:1 G2:1 C3:1 D3:2 G2:6', 2], ['c1', 'G3:2 A3:1 C4:2 Bb3:1 C4:2 G3:1 A3:3 / D3:1 C3:1 D3:1 G3:1 A3:2 D3:6'], ['a2', 'Bb3:2 D4:1 Eb4:2 G3:1 A3:2 C4:1 D4:3 / G3:1 C4:1 D4:1 C4:1 F#3:2 G3:3 A3:1 G3:2'], ['v2', 'r:15 G5:1 F#5:2 D5:6', -2], ['v1', 'r:1 G5:1 A5:1 C6:2 Bb5:1 C6:3 A5:1 D6:2 / D6:1 C6:1 D6:1 Eb6:1 D6:1 C6:1 B5:6', 4]]);
  // B natural, for a while; then only the fifth is left
  all(CODA, 48, [['a2', 'B3:2 A3:1 B3:2 G3:1 A3:2 C4:1 B3:4', 2], ['a1', 'r:3 D4:2 E4:1 D4:3 D4:4'], ['v1', 'r:2 D5:1 G5:1 F#5:1 G5:1 C6:1 A5:2 B5:4', 6], ['c1', 'D3:6 / F#3:3 D3:9', 0], ['c2', 'G2:6 / D3:3 G2:9.6', 2]], { to: 40 });
  length = rubato(S.N, END, BEND); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
