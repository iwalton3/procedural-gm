import { sheet, rubato, key, keys } from '../../src/score.js';
export const TITLE = 'Silent Night', ABOUT = 'Two voices and a guitar, as on Christmas Eve 1818, when the organ in Oberndorf is said to have been out of order.', BPM = 94, BAR = 3, WET = 1.4, LANG = 'en', VOICE = 'natural', VOX = .75, BAND = 1.5;
export const CREDIT = { composer: 'Franz Xaver Gruber', words: 'Joseph Mohr, English by John Freeman Young', by: 'arranged for this project', source: 'Oberndorf near Salzburg, 1818; English words 1859', licence: 'Public Domain' };
const V1 = 24, V2 = 108, V3 = 192, CODA = 264, END = 285;
const BEND = [[0, .9], [12, .97], [20, .86], [24, .96], [80, 1], [93, .82], [97, .96], [104, .9], [108, 1], [164, 1.02], [177, .84], [181, .98], [189, .82], [192, .97], [246, .98], [260, .78], [265, .86], [274, .7], [279, .8], [288, .6], [320, .6]];

// the tune and the second voice, one line of the poem to a line: note:beats, with the breath left out
const slots = s => s.split(' ').map(w => { const [p, d, rest] = w.split(':'); return [key(p) - 12, +d, +(rest || 0)]; });
const TUNE = ['G4:1.5 A4:.5 G4:1 E4:2.6:.4 G4:1.5 A4:.5 G4:1 E4:2.5', 'D5:2 D5:1 B4:2.6:.4 C5:2 C5:1 G4:2.5', 'A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:2.4', 'A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:2.4', 'D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:2.2', 'C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:4.4'].map(slots);
const UNDER = ['E4:1 F4:1 E4:1 C4:1 E4:1 F4:1 E4:1 C4:1', 'F4:1 F4:1 D4:1 E4:1 E4:1 E4:1', 'F4:1 F4:1 A4:1 G4:1 F4:1 E4:1 F4:1 E4:1 C4:1', 'F4:1 F4:1 A4:1 G4:1 F4:1 E4:1 F4:1 E4:1 C4:1', 'F4:1 F4:1 D4:1 F4:1 D4:1 E4:1 G4:1', 'E4:1 E4:1 C4:1 E4:1 D4:1 B3:1 C4:1'].map(slots);
const OVER = slots('E5:1 C5:1 G4:1 B4:1 A4:1 F4:1 E4:1');
// one syllable or carried-on vowel (~) per note; text=beats takes only part of its note
const WORDS = [`Si-|S AA ~|AY lent|L AH N T night,|N AY T ho-|HH AO ~|OW ly|L IY night,|N AY T
All|AO L is|IH Z calm,|K AA M all|AO L is|IH Z bright|B R AY T
Round=1.5|R AA ~|UW N D yon|Y AA N Vir-|V ER ~|ER gin|JH IH N moth-|M AH er|DH ER and|AE N child.|CH AY L D
Ho-=1.4|HH AO ~|OW ly|L IY in-|IH N fant,|F AH N T so|S OW ten-|T EH N der|D ER and|AE N mild,|M AY L D
Sleep|S L IY P in|IH N heav-|HH EH en-|V AH N ly|L IY peace,|P IY ~|IY S
Sleep|S L IY ~|IY P in|IH N heav-|HH EH en-|V AH N ly|L IY peace.|P IY S`,
`Si-|S AA ~|AY lent|L AH N T night,|N AY T ho-|HH AO ~|OW ly|L IY night,|N AY T
Shep-|SH EH herds|P ER D Z quake|K W EY K at|AE T the|DH AH sight,|S AY T
Glo-|G L AO ries|R IY Z stream|S T R IY ~|IY M from|F R AH M heav-|HH EH en|V AH N a-|AH far,|F AA R
Heav'n-=1.2|HH EH ~|V AH N ly|L IY hosts|HH AO ~|OW S T sing|S IH N Al-|AE L le-|L EH lu-|L UW ia,|Y AH
Christ|K R AY S T the|DH AH Sav-|S EY ior|V Y ER is|IH Z born,|B AO ~|AO R N
Christ|K R AA ~|AY S T the|DH AH Sav-|S EY ior|V Y ER is|IH Z born.|B AO R N`,
`Si-|S AA ~|AY lent|L AH N T night,|N AY T ho-|HH AO ~|OW ly|L IY night,|N AY T
Son|S AH N of|AH V God,|G AA D love's|L AH V Z pure|P Y UH R light|L AY T
Ra-|R EY diant|D Y AH N T beams|B IY ~|IY M Z from|F R AH M Thy|DH AY ho-|HH OW ly|L IY face|F EY S
With|W IH DH the|DH AH dawn|D AO ~|AO N of|AH V re-|R IY deem-|D IY M ing|IH N grace,|G R EY S
Je-|JH IY sus,|Z AH S Lord,|L AO R D at|AE T Thy|DH AY birth,|B ER ~|ER TH
Je-|JH IY ~|IY sus,|Z AH S Lord,|L AO R D at|AE T Thy|DH AY birth.|B ER TH`].map(v => v.split('\n').map(l => l.split(/ (?=[^ |]+\|)/).map(w => w.split('|'))));
const put = (words, tune, line, t, up, vel, part) => { let i = 0, used = 0; return words[line % 6].map(([w, ph]) => { const [text, some] = w.split('='), [k, full, rest] = tune[i], d = some ? +some : full - used, o = { text: text === '~' ? '' : text, ph, key: (part ? part[i][0] : k) + up, t, d, line, vel }; t += d; used += d; if (used > full - .01) { t += rest; i++; used = 0; } return o; }); };
const LOUD = [.8, .84, .84, .82, .9, .82], bend = w => { const p = w.map(n => ({ t: n.t, d: n.d })); rubato(p, END, BEND); return w.map((n, i) => ({ ...n, ...p[i] })); };
const sung = (under, only = () => true) => { const out = []; [[V1, 0], [V2, 0], [V3, 2]].forEach(([t, up], v) => TUNE.forEach((tune, l) => { if (only(v, l)) out.push(...put(WORDS[v], tune, v * 6 + l, t + l * 12, up, LOUD[l] + v * .01, under && under[l]).map(n => ({ ...n, line: v * 6 + l }))); }));
  const last = put(WORDS[0], TUNE[5], 5, CODA, 2, .74, under && OVER); last.at(-1).d = 6; out.push(...last.map(n => ({ ...n, line: 18 }))); return bend(out); };
export const lyrics = () => sung(), harmony = () => sung(UNDER, (v, l) => v === 2 || v === 1 && l > 1).map(n => ({ ...n, vel: n.vel * .95 }));

const CH = Object.fromEntries(Object.entries({ C: 'C3 G3 C4 E4', 'C/E': 'E3 G3 C4 G4', G7: 'G2 F3 B3 D4', 'G7/B': 'B2 G3 D4 F4', F: 'F2 C4 F4 A4', 'F/A': 'A2 F3 C4 F4', Am: 'A2 A3 C4 E4', Dm7: 'D3 A3 C4 F4', C7: 'C3 Bb3 C4 E4', 'C/G': 'G2 G3 C4 E4', G7sus: 'G2 F3 C4 D4', 'F/C': 'C3 A3 C4 F4', Em7: 'E2 G3 B3 D4', 'Fmaj7': 'F2 A3 C4 E4', A7sus: 'A2 G3 D4 E4', A7: 'A2 G3 C#4 E4',
  D: 'D3 A3 D4 F#4', Bm7: 'B2 A3 D4 F#4', Gmaj9: 'G2 B3 F#4 A4', 'D/F#': 'F#2 A3 D4 A4', 'A7/C#': 'C#3 G3 A3 E4', Bm: 'B2 F#3 B3 D4', G: 'G2 B3 D4 G4', 'G/B': 'B2 G3 D4 G4', 'D/A': 'A2 A3 D4 F#4', 'B7/D#': 'D#3 A3 B3 F#4', 'Gm/D': 'D3 G3 Bb3 D4', Emin: 'E2 B3 E4 G4', 'D7/A': 'A2 C4 D4 F#4', 'Bm/A': 'A2 F#3 B3 D4', 'Em7/G': 'G2 B3 D4 E4' }).map(([k, v]) => [k, keys(v)]));
const BARS = ['C C C C G7 G7/B C C7 F F/A C/G C F F/A C C/E G7 G7/B Am C/E C/G G7 C C', 'C C/E Am C/G Dm7 G7 C C7 F Dm7 C/E Am Dm7 F/A C/G C/E Dm7 G7/B Am C/G C/G C/G+G7 F/C C', 'D Bm7 Gmaj9 D/F# Em7/G A7/C# Bm D7/A G G/B D/A Bm Em7/G G D/F# B7/D# Emin A7 Bm Bm/A Gmaj9 D/A+A7 D D'].map(s => s.split(' '));
let length = 0;
function write() {
  const S = sheet(1818), add = (ch, t, d, k, v, ...o) => S.add(ch, t, d, k, ch === 'guitar' ? v * 1.2 : v + 10, ...o);
  // six strings, one hand: thumb on the bass, then fingers. Notes ring until the chord changes.
  const pick = (name, t, vel, shape, late = 0) => { const c = CH[name]; shape.forEach(([at, i, dv]) => add('guitar', t + at + late, 3.05 - at + (i ? .3 : 0), c[i], vel + (dv || 0), .02)); };
  const SPARE = [[0, 0, 8], [1, 1, -4], [1.5, 2, -6], [2, 3, 0], [2.5, 2, -8]], ROLL = [[0, 0, 8], [.5, 1, -6], [1, 2, -3], [1.5, 3, 1], [2, 2, -5], [2.5, 1, -8]], ROLL2 = [[0, 0, 8], [.5, 2, -6], [1, 3, 0], [1.5, 1, -7], [2, 3, -1], [2.5, 2, -7]], WIDE = [[0, 0, 9], [0, 3, -2], [.5, 1, -7], [1, 2, -4], [1.5, 3, -1], [2, 2, -5], [2.5, 1, -8]];
  const top = (t, s, vel) => { for (const w of s.split(' ')) { const [p, d] = w.split(':'); if (p !== 'r') add('guitar', t, +d + .4, key(p), vel + (+d > 1 ? 4 : 0), .02); t += +d; } };

  // the guitar tries the first bar, thinks, and plays the last line through
  pick('C', 0, 46, SPARE); top(0, 'G4:1.5 A4:.5 G4:1 E4:2.5', 78); pick('Am', 3, 42, SPARE); pick('Fmaj7', 6, 44, SPARE); top(6, 'G4:1.5 A4:.5 G4:1 E4:3', 74); pick('C/E', 9, 40, [[0, 0, 6], [1, 1], [1.5, 2]]);
  pick('C/G', 12, 46, [[0, 0, 6], [.5, 1, -6], [1.5, 2, -6]]); top(12, 'C5:1 G4:1 E4:1 G4:1.5 F4:.5 D4:1 C4:3', 82); pick('G7', 15, 44, [[0, 0, 6], [.5, 1, -6], [1, 2, -6]]); pick('C', 18, 44, [[0, 0, 6], [1, 1], [1.5, 2]]); pick('C', 21, 42, SPARE);
  const verse = (v, t, vel) => BARS[v].forEach((name, b) => name.includes('+') ? (pick(name.split('+')[0], t + b * 3, vel, [[0, 0, 8], [.5, 1, -6], [1, 2, -3]]), pick(name.split('+')[1], t + b * 3, vel, [[1.5, 3, 0], [2, 2, -5], [2.5, 1, -7]])) : pick(name, t + b * 3, vel + (b >= 16 && b < 20 ? 6 : 0), v === 0 ? b < 8 ? SPARE : b % 4 === 3 ? SPARE : ROLL : v === 1 ? b % 2 ? ROLL2 : ROLL : b % 2 ? ROLL : WIDE));
  verse(0, V1, 50); verse(1, V2, 55); verse(2, V3, 60);
  // between the verses the last line comes back an octave up, like a musical box
  top(96, 'C6:1 G5:1 E5:1 G5:1.5 F5:.5 D5:1 C5:3 r:1 G4:1 B4:1', 66); pick('F/C', 96, 40, ROLL); pick('G7', 99, 42, ROLL); pick('C', 102, 42, SPARE); pick('G7sus', 105, 40, [[0, 0, 6], [.5, 1, -6]]);
  top(180, 'G5:1.5 A5:.5 G5:1 E5:3 A5:1.5 B5:.5 A5:1 F#5:2.4', 68); pick('C', 180, 44, ROLL); pick('Am', 183, 42, ROLL); pick('A7sus', 186, 44, ROLL); pick('A7', 189, 44, [[0, 0, 6], [.5, 1, -6], [1, 2, -4], [1.5, 3, 0]]);
  // a few people at the back begin to hum in the last verse
  const hum = (name, t, vel, a = -2, b = -2, d = 3.1) => { const [bass, ...c] = CH[name]; add('choir', t, d, bass < 43 ? bass + 12 : bass, vel - 3, .02, [a, b]); c.forEach(k => add('choir', t, d, k < 55 ? k + 12 : k, vel, .02, [a, b])); };
  BARS[2].forEach((n, b) => { if (b < 8) return; const vel = b < 16 ? 40 : 48, [x, y] = n.split('+'); if (y) { hum(x, V3 + b * 3, vel, -1, -1, 1.55); hum(y, V3 + b * 3 + 1.5, vel, -1, -1, 1.6); } else hum(x, V3 + b * 3, vel, b % 4 === 0 ? -5 : -1, b % 4 === 3 ? -5 : 0); });
  // once more the first words, and good night
  pick('Gmaj9', CODA, 44, SPARE); pick('A7', CODA + 3, 42, SPARE); hum('Gmaj9', CODA, 36, -3, -1); hum('A7', CODA + 3.1, 36, -1, -3); pick('Gm/D', CODA + 6, 44, ROLL); hum('Gm/D', CODA + 6, 36, -2, -4); pick('D', CODA + 9, 40, SPARE); hum('D', CODA + 9, 34, -4, -14, 5);
  top(CODA + 12, 'A5:1.5 B5:.5 A5:1', 60); add('guitar', CODA + 12, 3, 38 + 12, 40); keys('D3 A3 D4 F#4 A4 D5 F#5').forEach((k, i) => add('guitar', CODA + 15 + i * .22, 8, k, 52 - i * 2 + (i === 6 ? 10 : 0), .02));
  length = rubato(S.N, END, BEND); return S.done();
}
export const song = write; write(); export const BEATS = Math.ceil(length);
