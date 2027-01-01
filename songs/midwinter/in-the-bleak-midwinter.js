import { sheet, rubato, key, keys } from '../../src/score.js';
export const TITLE = 'In the Bleak Midwinter', ABOUT = 'One singer and one piano, with five notes of falling snow between the verses.', BPM = 84, BAR = 4, WET = 1.35, LANG = 'en', VOICE = 'natural', VOX = .8, BAND = 2.5;
export const CREDIT = { composer: 'Gustav Holst', words: 'Christina Rossetti', by: 'arranged for this project', source: 'The English Hymnal, 1906; poem 1872', licence: 'Public Domain' };
const V1 = 16, V2 = 92, V3 = 172, CODA = 236, END = 252;
const BEND = [[0, .8], [5, .9], [14, .78], [17, .96], [44, .97], [47, .88], [49, .98], [64, .93], [76, .82], [80, .92], [90, .92], [93, 1.02], [122, 1.04], [125, .92], [130, .94], [140, .9], [150, .78], [156, .86], [169, .72], [173, .92], [204, .98], [212, 1.02], [216, .94], [221, .72], [225, .86], [232, .66], [238, .76], [250, .56], [300, .56]];

// the tune: note:beats, and :rest where the singer breathes. A note in brackets is an upbeat that only some verses have.
const slots = s => s.split(' ').map(w => { const [p, d, rest] = w.split(':'); return [key(p) - 12, +d, +(rest || 0)]; });
const A = 'A4:1.5 Bb4:.5 C5:1 A4:1 G4:2 F4:1.5:.5', B = 'G4:1.5 A4:.5 G4:1 D4:1 G4:3:1', C = 'G4:1 A4:1 G4:1.5 F4:.5 F4:3:1', D = 'Bb4:1.5 A4:.5 Bb4:1 C5:1 D5:1 D5:1 A4:1.6:.4', E = 'C5:1 A4:1 G4:1 F4:1 E4:3:1', LAST = 'G4:1 A4:1 G4:1.5 F4:.5 F4:4';
const V = [
  [A, 'In|IH N the|DH AH bleak|B L IY K mid-|M IH D win-|W IH N ter|T ER'], [B, 'Frost-|F R AO y|S T IY wind|W IH N D made|M EY D moan,|M OW N'], [A, 'Earth|ER TH stood|S T UH D hard|HH AA R D as|AE Z i-|AY ron,|ER N'], [C, 'Wa-|W AO ter|T ER like|L AY K a|AH stone;|S T OW N'],
  [D, 'Snow|S N OW had|HH AE D fal-|F AO len,|L AH N snow|S N OW on|AA N snow,|S N OW'], [E, 'Snow|S N AO ~|OW on|AA ~|AA N snow,|S N OW'], [A, 'In|IH N the|DH AH bleak|B L IY K mid-|M IH D win-|W IH N ter,|T ER'], [LAST, 'Long|L AO ~|AO N a-|AH ~|AH go.|G OW'],
  [A, 'An-|EY N gels|JH AH L Z and|AE N arch-|AA R K an-|EY N gels|JH AH L Z'], [B, 'May|M EY have|HH AE V gath-|G AE ered|DH ER D there,|DH EH R'], [A.replace('G4:2', 'G4:1.5 G4:.5'), 'Cher-|CH EH u-|R UH bim|B IH M and|AE N ser-|S EH a-|R AH phim|F IH M'], [C.replace('F4:3:1', 'F4:2.4:.6 F4:1'), 'Thronged|TH R AO ~|AO N D the|DH AH ~|AH air;|EH R But|B AH T'],
  [D.replace('D5:1 D5:1', 'D5:2'), 'on-|OW N ly|L IY His|HH IH ~|IH Z moth-|M AH er|DH ER'], [E, 'In|IH N her|HH ER maid-|M EY en|D AH N bliss|B L IH S'], [A, 'Wor-|W ER shipped|SH IH P T the|DH AH Be-|B IY lov-|L AH ed|V AH D'], [LAST, 'With|W IH ~|IH DH a|AH ~|AH kiss.|K IH S'],
  [A, 'What|W AH T can|K AE N I|AA ~|AY give|G IH V Him,|HH IH M'], [B, 'Poor|P UH R as|AE Z I|AA ~|AY am?|AE M'], [A, 'If|IH F I|AY were|W ER a|AH shep-|SH EH herd|P ER D'], [C, 'I|AY would|W UH D bring|B R IH N a|AH lamb;|L AE M'],
  [D, 'If|IH F I|AY were|W ER a|AH wise|W AA ~|AY Z man|M AE N'], [E.replace('E4:3:1', 'E4:2.4:.6 A4:1'), 'I|AY would|W UH D do|D UW my|M AY part;|P AA R T Yet|Y EH T'], [A, 'what|W AH T I|AY can|K AE N I|AY give|G IH V Him:|HH IH M'], [LAST, 'Give|G IH ~|IH V my|M AA ~|AY heart.|HH AA R T']];
const LOUD = [.78, .78, .82, .8, .87, .82, .8, .76, .84, .84, .88, .86, .78, .78, .82, .74, .76, .76, .82, .84, .93, .92, .8, .74];
export function lyrics() {
  const out = []; V.forEach(([tune, words], line) => { let t = [V1, V2, V3][line >> 3] + line % 8 * 8; const N = slots(tune); words.split(/ (?=[^ |]+\|)/).forEach((w, i) => { const [text, ph] = w.split('|'), [k, d, rest] = N[i]; out.push({ text: text === '~' ? '' : text, ph, key: k + (line > 15 ? 3 : 0), t, d, line, vel: LOUD[line] }); t += d + rest; }); });
  const p = out.map(n => ({ t: n.t, d: n.d })); rubato(p, END, BEND); return out.map((n, i) => ({ ...n, ...p[i] }));
}
let length = 0;
function write() {
  const S = sheet(1872), { add } = S, one = (t, d, k, v) => add('grand', t, d, k, v, .02);
  // hands: 'F2 C3 A3' together, low notes a hair early; '>' spreads them from the bottom
  const hands = (t, d, s, v) => { const roll = s[0] === '>', ks = keys(s.replace('>', '')); ks.forEach((k, i) => one(t + (roll ? i * .09 : i * .012), d - (roll ? i * .09 : 0), k, v + (i === 0 ? 4 : i === ks.length - 1 ? 2 : -4))); };
  const tune = (t, s, v) => { for (const w of s.split(' ')) { const [p, d, hold] = w.split(':'); if (p !== 'r') one(t, +(hold || d) + .15, key(p), v); t += +d; } };

  // snow: the five notes of "snow on snow", high, then nearer
  hands(0, 7.6, 'F2 C3', 46); tune(0, 'C6:1:2 A5:1:2 G5:1:2 F5:1:1 E5:4', 58); hands(4, 3.8, 'A2 E3 C4', 42); hands(8, 4, 'D3 A3', 44); tune(8, 'C5:1:2 A4:1:2 G4:1:2 F4:1:1 E4:3', 54); hands(12, 3.4, 'C2 G2 D4', 42);

  // first verse: as little as will hold the tune up
  const spare = [['F1 F2 C3 A3', 58], ['D3 A3 C4', 52], ['Bb2 F3 D4', 54], ['G2 D3 Bb3', 50, 'C3 G3 E4', 48], ['F1 F2 C3 A3 F4', 60], ['D2 D3 A3 F4', 56], ['G2 D3 Bb3 F4', 54, 'C3 G3 Bb3 E4', 54], ['F2 C3 A3', 54, 'F3 C4', 40],
    ['Bb1 Bb2 F3 D4', 62, 'A2 F3 Eb4', 60, 3], ['Bb2 F3 D4', 62, 'D3 A3 F4', 58], ['F2 C3 A3', 54, 'Bb2 D3 G3', 54], ['C3 G3 C4', 54], ['F1 F2 F3 C4', 54], ['D3 F3 C4', 52, 'Bb2 F3 D4', 50], ['G2 D3 F3 Bb3', 50, 'C3 E3 Bb3', 48], ['F2 C3 A3', 46]];
  spare.forEach(([a, v, b, w, turn = 2], i) => { const t = V1 + i * 4; hands(t, (b ? turn : 4) + .1, a, v); if (b) hands(t + turn, 4.1 - turn, b, w); });
  tune(V1 + 14, 'G5:.5:2 D5:.5:2 C5:1:1.5', 46); tune(V1 + 30, 'C6:.5:2 A5:.5:2 G5:1:2', 44); tune(V1 + 38, 'r:.5 D6:.5:2 C6:.5:2 A5:.5:2', 46); tune(V1 + 45, 'E6:1:2 D6:1:2 C6:1:2', 44);

  // between: it falls an octave apart, one hand after the other
  hands(80, 4, 'F2 C3', 50); tune(80, 'C6:1:2 A5:1:2 G5:1:2 F5:1:1 E5:4', 62); tune(82, 'C5:1:1.5 A4:1:1.5 G4:1:1.5 F4:1:1 E4:2', 48); hands(84, 4, 'A2 E3', 48); hands(88, 4, 'C3 G3', 50); 'Bb3 D4 F4 G4 C5 D5 F5 G5 C6'.split(' ').forEach((k, i) => one(89 + i / 3, 2.6 - i * .2, key(k), 44 + i * 2));

  // second verse: wings, in threes. bass, then the notes the right hand turns over; two chords to a bar where the bass walks
  const wings = [['F2', 'C4 F4 A4 C5', 'E2', 'C4 G4 A4 C5'], ['D2', 'A3 D4 F4 A4', 'C3', 'A3 D4 F4 A4'], ['Bb2', 'F3 Bb3 D4 F4', 'G2', 'F3 Bb3 D4 G4'], ['C3', 'G3 C4 D4 G4', 'C3', 'G3 C4 E4 G4'], ['A2', 'F3 C4 F4 A4', 'F2', 'A3 C4 F4 C5'], ['Bb2', 'F3 D4 F4 A4', 'D3', 'F3 Bb3 D4 F4'], ['G2', 'F3 Bb3 D4 F4', 'C3', 'E3 Bb3 C4 G4'], ['F2', 'C4 F4 A4 C5', 'Eb3', 'A3 C4 F4 A4']];
  wings.forEach((w, i) => { for (const h of [0, 1]) { const t = V2 + i * 4 + h * 2, c = keys(w[h * 2 + 1]), v = 50 + [0, 2, 3, 5, 8, 10, 8, 2][i]; one(t, 2.1, key(w[h * 2]), v + 12); if (h === 0) one(t + .02, 1.9, key(w[0]) + 12, v + 2); [c[0], c[1], c[2], c[3], c[2], c[1]].forEach((k, j) => one(t + j / 3, 2.05 - j / 3, k + (j === 3 && i > 3 && i < 7 ? 12 : 0), v + (j % 3 ? -4 : 2) + (j === 3 ? 5 : 0))); } });
  // but only His mother: everything stops moving
  const bare = [['Bb2 F3 D4', 54, 'D3 F3 Bb3', 48], ['G2 D3 Bb3', 54, 'F2 C3 F4', 52], ['A2 F3 C4', 50, 'Bb2 F3 D4', 48], ['C3 G3 C4', 48, 'Bb2 G3 C4', 44], ['A2 F3 C4', 50, 'F2 F3 C4', 46], ['Bb2 F3 D4', 48, 'Db3 F3 Bb3', 48], ['C3 F3 A3', 44, 'C3 E3 Bb3', 42], ['F2 C3 A3', 42]];
  bare.forEach(([a, v, b, w], i) => { const t = V2 + 32 + i * 4; hands(t, b ? 2.1 : 4.1, a, v); if (b) hands(t + 2, 2.1, b, w); }); tune(V2 + 45, 'G5:.5:2 D5:.5:2 C5:1:1.5', 44);

  // the snow turns to the minor and settles a third higher
  tune(156, 'C6:1:2 A5:1:2 G5:1:2 F5:1:1.5 C6:1:2 Ab5:1:2 G5:1:2 F5:1:1 Eb5:3', 56); hands(156, 4, 'F2 C3 A3', 44); hands(160, 4, 'F2 C3 Ab3', 46); hands(164, 4, 'Bb2 F3 Db4', 46); tune(166, 'Db5:1 C5:1', 48); hands(168, 3, 'Eb2 Bb2 Db4', 46); one(168, 2, key('Ab3'), 40); tune(168, 'Bb4:2:2.6', 48); one(170, 1.2, key('G3'), 38);

  // third verse, A flat. A question over two bare fifths
  hands(172, 4, 'Ab2 Eb3', 46); hands(176, 4, 'F2 C3', 46); hands(180, 4, 'Db3 Ab3', 48); hands(184, 2.1, 'Eb3 Ab3 Db4', 46); hands(186, 2, 'Eb3 G3 Db4', 44);
  // a shepherd's drone and pipe
  for (let i = 0; i < 4; i++) { const t = 188 + i * 4, [lo, hi] = [['Ab2', 'Eb3'], ['Ab2', 'F3'], ['Db3', 'Ab3'], ['Ab2', 'Eb3']][i]; one(t, i === 2 ? 2 : 4, key(lo), 58); [[1, hi], [1.5, 'Ab3'], [2, 'C4'], [3, hi], [3.5, 'Ab3']].forEach(([q, k]) => one(t + q, 1.6, key(k) + (i === 2 && k === 'C4' ? 1 : 0), i === 2 && q > 2.5 ? 40 : 46)); } one(198, 2, key('Eb3'), 52); one(198, 2, key('Db4'), 48);
  tune(194.5, 'Eb5:.5 F5:.25 Eb5:.25 C5:.5:1', 50); tune(201, 'Ab5:.5 Bb5:.25 C6:.25 Eb6:1 C6:.5 Ab5:.5:1', 54);
  // a wise man's: all the gold there is
  hands(204, 3.1, 'Db2 Db3 Ab3 Db4 F4', 92); hands(207, 1.1, 'C2 C3 Ab3 Eb4 Gb4', 90); hands(208, 2.1, '>Bb1 Bb2 F3 Db4 F4 Bb4', 98); hands(210, 2.1, '>F2 F3 C4 Eb4 Ab4', 92); hands(212, 2.1, 'Db2 Db3 Ab3 Db4 F4', 90); hands(214, 2.1, 'Bb1 Bb2 F3 Ab3 Db4', 86); hands(216, 2.6, '>Eb2 Bb2 Eb3 G3 Bb3 Eb4', 84);
  [['Ab4', 'F5'], ['Ab4', 'Gb5'], ['F5', 'Bb5'], ['Eb5', 'Ab5']].forEach((p, i) => p.forEach(k => one(205 + i * 2, 1.2, key(k), 62)));
  // yet what I can: hardly a piano at all, and one chord from somewhere else
  hands(220, 1.6, 'F2 C3 Ab3', 54); hands(221.5, .6, 'F2 Db3 Ab3', 42); hands(222, 1.1, 'C3 G3 Eb4', 50); hands(223, 1.1, 'F3 Ab3 C4', 48); hands(224, 2.1, 'Gb2 Db3 Bb3', 58); hands(226, 2.1, 'Db3 F3 Ab3', 50); hands(228, 2, 'Eb3 Ab3 Db4', 44); hands(230, 2, 'Eb2 Bb2 G3 Db4', 42);
  hands(232, 2.2, 'Db3 F3 Ab3 Db4', 50); hands(234, 2.2, 'Db3 Fb3 Ab3 Db4'.replace('Fb3', 'E3'), 48); hands(236, 8, 'Ab1 Ab2 Eb3 Ab3 C4', 50);
  tune(238, 'Eb6:1:3 C6:1:3 Bb5:1:3 Ab5:1:1 G5:2:2.4 Eb5:1 C5:1 Bb4:1 Ab4:5', 52); hands(242, 4, 'Db3 Ab3', 40); hands(246, 7, 'Ab1 Eb2 C3', 42);
  length = rubato(S.N, END, BEND); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
