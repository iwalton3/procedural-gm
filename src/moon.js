// "Half a Moon": a short song for three singers, a warm woman, a man and a bright woman, each where they are at ease. Words and tune are our own. tools/singers.mjs says who they are.
import { key, keys, sheet } from './score.js';
import { drummer } from './kit.js';
export const BPM = 100, BEATS = 158, WET = 1.2, BAND = 1;
// syllable | phonemes, ' in front of a heavy one | note:beats. Notes are written as they sound.
const L = (t, s) => { let at = t; return s.trim().split(/\s+/).map(w => { const [text, ph, n] = w.split('|'), [k, d] = n.split(':'), o = { text, ph: ph.replace("'", '').replaceAll('.', ' '), heavy: ph[0] === "'" ? 1 : 0, key: key(k), t: at, d: +d }; at += +d; return o; }); };
const WARM = [
  L(7.5, "I|AY|D4:.5 took|'T.UH.K|G4:1 the|DH.AH|F#4:.5 long|'L.AO.N|E4:1.5 way|'W.EY|D4:1 home|'HH.OW.M|E4:1 to-|T.AH|D4:.5 night,|'N.AY.T|B3:1.5"),
  L(15.5, "the|DH.AH|D4:.5 moon|'M.UW.N|E4:1.5 was|W.AH.Z|E4:.5 on-|'OW.N|F#4:1 ly|L.IY|E4:1 half.|'HH.AE.F|D4:2.5"),
  L(23.5, "It|IH.T|D4:.5 fol-|'F.AA|G4:1 lowed|L.OW.D|F#4:.5 me|M.IY|G4:1 a-|AH|G4:.5 cross|'K.R.AO.S|A4:1 the|DH.AH|G4:.5 field|'F.IY.L.D|E4:2"),
  L(31.5, "and|AE.N|D4:.5 nev-|'N.EH|E4:1 er|V.ER|G4:.5 left|'L.EH.F.T|E4:1.5 the|DH.AH|F#4:1 path.|'P.AE.TH|D4:3")];
const DEEP = [
  L(39.5, "I|AY|D3:.5 put|'P.UH.T|G3:1 the|DH.AH|G3:.5 ket-|'K.EH|A3:1 tle|T.AH.L|G3:.5 on|'AA.N|E3:1 for|F.AO.R|E3:.5 two,|'T.UW|D3:2"),
  L(47.5, "and|AE.N|D3:.5 then|'DH.EH.N|E3:1.5 I|AY|E3:.5 let|'L.EH.T|G3:1 it|IH.T|F#3:1 wait.|'W.EY.T|A3:2.5"),
  L(55.5, "I|AY|A3:.5 hear|'HH.IH.R|B3:1 the|DH.AH|A3:.5 tune|'T.UW.N|G3:1 you|Y.UW|G3:.5 al-|'AO.L|A3:1 ways|W.EY.Z|G3:.5 hum|'HH.AH.M|E3:2"),
  L(63.5, "be-|B.IH|E3:.5 fore|'F.AO.R|G3:1.5 you|Y.UW|F#3:.5 reach|'R.IY.CH|E3:1 the|DH.AH|E3:1 gate.|'G.EY.T|F#3:3")];
/** The chorus on somebody's notes, from beat t. */
const SAID = [[0, "Half|'HH.AE.F|1.5 a|AH|.5 moon|'M.UW.N|2 is|IH.Z|.5 light|'L.AY.T|1.5 e-|IH|.5 nough,|'N.AH.F|1"], [8, "half|'HH.AE.F|1.5 a|AH|.5 moon|'M.UW.N|2 will|W.IH.L|1 do.|'D.UW|2.25"],
  [15.5, "One|'W.AH.N|.5 side|'S.AY.D|1.5 of|AH.V|.5 it|IH.T|1 looks|'L.UH.K.S|1 af-|'AE.F|1 ter|T.ER|.5 me,|'M.IY|2"], [23.5, "the|DH.AH|.5 oth-|'AH|1.5 er|DH.ER|.5 looks|'L.UH.K.S|2 for|F.AO.R|1 you.|'Y.UW|2.5"]];
const chorus = (t, notes) => SAID.map(([at, s], i) => { const N = notes[i].split(' '); return L(t + at, s.split(' ').map((w, j) => { const [a, ph, d] = w.split('|'); return `${a}|${ph}|${N[j]}:${d}`; }).join(' ')); });
const BRIGHT = [...chorus(72, ['B4 A4 G4 G4 A4 G4 E4', 'B4 A4 D5 B4 A4', 'B4 C5 B4 A4 G4 A4 G4 E4', 'D4 G4 A4 B4 A4 G4']), ...chorus(104, ['B4 A4 G4 G4 A4 G4 E4', 'B4 A4 D5 B4 A4', 'B4 C5 B4 A4 G4 A4 G4 E4', 'D4 G4 A4 D5 B4 G4'])];
const END = [L(136, "Half|'HH.AE.F|G3:1.5 a|AH|F#3:.5 moon,|'M.UW.N|D3:1.75"), L(140, "half|'HH.AE.F|E4:1.5 a|AH|D4:.5 moon|'M.UW.N|B3:1.75"), L(144, "will|W.IH.L|A4:2 do.|'D.UW|G4:5")];
/** Who sings what. under: dB below the one who has the tune. */
export function cast() {
  let n = 0; const part = (id, lines, under) => ({ id, ...(under && { under }), words: lines.flatMap(l => { n++; return l.map((x, i) => ({ ...x, line: n - 1, vel: .8 + (i ? 0 : .05) })); }) });
  return [part('warm', [...WARM, END[1]]), part('deep', [...DEEP, END[0]]), part('bright', [...BRIGHT, END[2]]),
    part('warm', [...chorus(104, ['G4 F#4 D4 E4 E4 E4 B3', 'G4 F#4 G4 F#4 F#4', 'G4 A4 G4 E4 E4 E4 E4 B3', 'B3 D4 F#4 G4 F#4 D4']), L(144, "will|W.IH.L|F#4:2 do.|'D.UW|D4:5")], 5),
    part('deep', [...chorus(104, ['D3 D3 B2 G3 G3 G3 G3', 'D3 D3 B2 D3 D3', 'D3 E3 D3 C3 C3 C3 C3 G3', 'D3 B2 D3 D3 D3 B2']), L(144, "will|W.IH.L|C3:2 do.|'D.UW|B2:5")], 6)];
}
/** What is read along: whoever has the tune. */
export const lyrics = () => cast().filter(p => !p.under).flatMap(p => p.words).sort((a, b) => a.t - b.t);

const C = Object.fromEntries(Object.entries({ G: 'G2 D3 G3 B3', Em: 'E2 D3 G3 B3', C: 'C3 E3 G3 B3', D: 'D3 F#3 A3 D4', 'G/B': 'B2 D3 G3 B3', Am: 'A2 E3 G3 C4', 'G/D': 'D3 G3 B3 D4', D7: 'D3 F#3 A3 C4' }).map(([k, v]) => [k, keys(v)]));
const VERSE = 'G Em C D G/B Em Am D'.split(' '), CHORUS = 'G Em G/B D Am C G/D G'.split(' '), BARS = ['G', 'D7', ...VERSE, ...VERSE, ...CHORUS, ...CHORUS, 'G', 'C'];
export function song() {
  const S = sheet(64), { add, solo, chord } = S, feel = drummer(5, BPM), hit = (t, k, v) => S.N.push({ ch: 'acoustic', t: feel(t, k), d: .1, key: k, vel: Math.round(Math.min(118, v + (S.r() - .5) * 7)) });
  BARS.forEach((name, bar) => {
    const t = bar * 4, [b, ...c] = C[name], sung = bar - 2, part = bar < 2 ? 'in' : sung < 8 ? 'she' : sung < 16 ? 'he' : sung < 24 ? 'one' : sung < 32 ? 'all' : 'out', full = part === 'one' || part === 'all', late = bar === 25 || bar === 33, v = full ? 70 : 64;   // late: the chord of these bars comes on their second beat
    [b, c[0], c[1], c[2], c[0], c[1], c[2], c[1]].forEach((k, i) => { const D = late && i < 2 ? C.D7 : null; add('guitar', t + i * .5, i ? 1.1 : 2.6, D ? [D[0], D[2]][i] : k, v - (i ? 9 : 0) - (i % 2 ? 5 : 0)); });
    if (part !== 'in' && part !== 'she') { const low = b > 47 ? b - 12 : b; if (late) { add('pizz', t, .9, 38, 80); add('pizz', t + 1, 1.6, 43, 84); } else { add('pizz', t, 1.8, low, 84); if (part !== 'out') add('pizz', t + 2.5, 1, low < 41 ? low + 12 : low + (name === 'G/B' ? -4 : 7) - 12 * (low > 43), 70); } }
    if (part === 'he') { for (const q of [1, 3]) hit(t + q, 37, 44); for (let q = 0; q < 4; q++) hit(t + q + .5, 42, 36); }
    if (full) { hit(t, 36, 78); hit(t + 2.5, 36, 64); for (const q of [1, 3]) hit(t + q, 38, part === 'all' ? 66 : 54); for (let q = 0; q < 8; q++) hit(t + q * .5, part === 'all' ? 51 : 42, q % 2 ? 38 : 50); chord('strings', t + (late ? 1 : 0), late ? 3 : 4.1, c.map(k => k + (part === 'all' ? 12 : 0)), part === 'all' ? 48 : 42, .012); }
    if (part === 'all') chord('epiano', t + (late ? 1 : .5), 2.4, c, 50);
  });
  hit(72, 49, 62); hit(104, 49, 74); for (const [q, x] of [[70, 44], [70.5, 52], [71, 60], [71.5, 68], [102.5, 56], [103, 64], [103.5, 72]]) hit(q, 38, x);
  solo('clarinet', 0, 'B4:1.5 A4:.5 G4:2 A4:1 F#4:1 D4:1.2', 58); solo('flute', 22, 'r:.6 A5:.4 F#5:.4', 44); solo('cello', 72, 'G3:4 B3:4 / D3:4 F#3:3.6 / C4:4 E3:4 / D3:4 r:1 G3:2.8', 54);
  solo('horn', 104, 'D4:4 E4:3.6 / G4:4 F#4:3.4 / E4:4 G4:3.6 / D4:4 r:1 D4:2.6', 50); solo('flute', 104, 'r:4 r:2 B5:.5 D6:.5 B5:1 / r:4 r:2 A5:.5 B5:.5 A5:1 / r:4 r:2 G5:.5 A5:.5 G5:1', 50); solo('cello', 104, 'G2:4 E3:4 / B2:4 D3:3.6 / A2:4 C3:4 / D3:4 r:1 G2:2.8', 56);
  for (const [t, k] of [[14.75, 86], [30.75, 83], [31, 88], [46.75, 86], [62.75, 83], [87, 86], [95.25, 88], [119, 86], [127.25, 88]]) add('glock', t, 2, k, 40);
  // the last two words and the chord under them
  chord('guitar', 144, 1.9, C.D7, 56, .04); chord('strings', 144, 2, [57, 60, 66], 40); add('pizz', 144, 1.8, 38, 72); chord('guitar', 146, 6, [43, 50, 55, 59, 62, 67], 58, .07); chord('strings', 146, 6, [55, 59, 62, 67], 42); add('pizz', 146, 3, 43, 78); solo('clarinet', 147, 'r:1 D5:1 B4:1.5 A4:.5 G4:3', 46); [79, 83, 86, 91].forEach((k, i) => add('glock', 149 + i * .5, 3, k, 40 - i * 2));
  return S.done();
}
