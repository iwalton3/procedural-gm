import { sheet, rubato, keys } from '../../src/score.js';
import { verse, sung, bend } from './sung.mjs';
export const TITLE = '雪の下の自転車 (The Bicycle Under the Snow)', LANG = 'ja', VOICE = 'natural', VOX = .82, BAND = 1, BPM = 80, WET = 1.5;
export const ABOUT = 'A bicycle left outside a station is slowly buried, and plans what it will say in spring. Everything grows from the two notes of its bell.';

// ---- the words. Tunes count in eighth notes. The bell is a falling third, and so is most of what is sung in the chorus
const V1 = [
  [0, 'B4:1 A4:1 A4:1 E4:2 F#4:1 F#4:1 E4:1  E4:1 F#4:1 A4:2 F#4:1 E4:2', 'え き の_ ひ さ し を_ は み だ し て', 'Sticking out from under the station eaves'],
  [8, 'A4:1 B4:2 A4:1 C#5:1 B4:1 A4:1 F#4:1  F#4:1 A4:2 A4:1 B4:3', 'ゆ き が_ サ ド ル に_ つ もっ て く', 'my saddle is gathering snow'],
  [16, 'A4:1 B4:1 A4:1 C#5:2 B4:1 A4:2  B4:1 C#5:1 E5:2 C#5:1 A#4:2', 'ま る い_ ケー キ が_ で き あ が る', 'until there is a round white cake'],
  [24, 'D5:1 B4:1 B4:1 A4:2 B4:2 F#4:1  A4:1 G#4:4', 'だ れ の_ たん じょう び_ だ ろう', 'I wonder whose birthday it is']];
const V2 = [
  [0, 'A4:1 B4:1 B4:1 A4:1 E4:1 F#4:2 E4:1  F#4:2 A4:1 F#4:1 E4:3', 'わ た し の_ か ぎ は=わ_ とお い_ ま ち', 'My key is in a town a long way off'],
  [8, 'A4:2 B4:1 A4:1 B4:1 C#5:1 B4:1 A4:1  B4:2 E4:4', 'コー ト の_ ポ ケッ ト の_ な か', 'inside the pocket of a coat'],
  [16, 'A4:1 C#5:1 B4:1 A4:1 A4:1 C#5:2 B4:1  C#5:1 E5:2 A#4:4', 'レ シー ト と_ な らん で_ ね む る', 'asleep beside an old receipt'],
  [24, 'D5:1 D5:1 B4:1 D5:2 A4:1 B4:1 B4:1  B4:1 A4:1 G#4:4', 'き み は=わ_ もう_ わ す れ た か な', 'Have you forgotten it by now?']];
const V3 = [
  [0, 'C#5:1 B4:1 A4:1 C#5:2 B4:1 A4:1 F#4:1  E4:1 A4:1 A4:2 F#4:3', 'ベ ル も_ ハン ド ル も_ み え な い', "You can't see the bell or the handlebars"],
  [8, 'A4:1 C#5:1 B4:1 A4:1 B4:2 A4:1 A4:1  F#4:1 A4:1 A4:1 B4:2 A4:2', 'し ろ い_ ひ と つ の_ や ま に_ な る', 'I have become a single white hill'],
  [16, 'C#5:1 B4:1 A4:1 B4:1 C#5:1 C#5:1 B4:1 B4:1  A#4:1 C#5:1 E5:2 C#5:2', 'ね こ が_ あ し あ と を_ つ け て く', 'A cat goes over me, leaving its footprints'],
  [24, 'A4:1 B4:1 D5:1 D5:1 B4:1 A4:1 B4:1 D5:1  D5:1 E5:1 E5:4', 'つ め た く て_ す こ し_ う れ しい', "It is cold, and I'm a little bit glad"]];
const SPRING = [0, 'C#5:3 A4:1 A4:2 B4:1 C#5:1  B4:5', 'は る に_ なっ た ら', 'When the spring comes'], RING = [8, 'E5:1 C#5:3 B4:1 C#5:1 B4:1 B4:1  A4:5', 'チ リン と_ な る か ら', "I'm going to go ching"];
const ONCE = [16, 'A4:1 D5:1 D5:2 D5:1 C#5:1 B4:2  C#5:2 B4:1 G#4:4', 'い ち ど だ け で_ いい か ら', 'So only once, once is enough,'], TURN = 'A4:1 B4:1 C#5:2 B4:4  A4:4';
const CH1 = [SPRING, RING, ONCE, [24, TURN, 'ふ り む い て', 'turn around']];
const CH2 = [SPRING, RING, [16, 'A4:1 D5:1 D5:1 D5:1 C#5:2 r:1 B4:1  C#5:1 B4:1 G#4:4', 'さ び つ い た_ こ え で も', 'Even if my voice has gone rusty'], [24, 'A4:1 B4:1 C#5:1 C#5:1 B4:4  A4:4', 'わ ら わ な い で', 'please do not laugh']];
const CH3 = [SPRING, RING, ONCE, [24, TURN, 'ふ り む い て', 'turn around'], [32, 'E5:3 C#5:1 C#5:3 r:5 C#5:4  A4:9', 'か えっ て_ き て', 'come home']];
const half = { unit: .5 }, words = () => sung(verse(16, V1, { ...half, vel: .54 }), verse(48, V2, { ...half, vel: .58 }), verse(80, CH1, { ...half, vel: .74 }), verse(112, V3, { ...half, vel: .52 }), verse(144, CH2, { ...half, vel: .84 }), verse(200, CH3.slice(0, 4), { ...half, up: 2, vel: 1 }), verse(200, CH3.slice(4), { ...half, up: 2, vel: .7 }));
/** The second voice only ever sings the sound of the bell, against the last chorus. */
const bells = () => sung(verse(200, [[6, 'E5:1 B4:3', 'チ リン', ''], [14, 'E5:1 C#5:3', 'チ リン', ''], [22, 'E5:1 C#5:3', 'チ リン', '']], { ...half, up: 2, vel: .72 }));

// ---- the band
const C = Object.fromEntries(Object.entries({ A: 'A2 E3 B3 C#4 E4', 'F#m7': 'F#2 C#3 A3 C#4 E4', D: 'D2 A2 F#3 C#4 E4', E7sus: 'E2 B2 A3 D4 E4', E7: 'E2 B2 G#3 D4 E4', 'C#m7': 'C#2 G#2 B3 E4 G#4', 'F#7': 'F#2 C#3 A#3 E4 F#4', Bm7: 'B1 F#2 A3 D4 F#4', 'E/D': 'D2 B2 G#3 B3 E4', 'C#7/F': 'F2 C#3 G#3 B3 C#4', Dm6: 'D2 A2 F3 B3 D4', Fmaj7: 'F2 C3 A3 C4 E4', G: 'G2 D3 B3 D4 F#4', 'F#sus': 'F#2 C#3 B3 E4 F#4', 'A/C#': 'C#2 A2 A3 C#4 E4', Esus: 'E2 B2 A3 B3 E4' }).map(([k, v]) => [k, keys(v)]));
const VC = 'A F#m7 D E7sus A/C# F#7 Bm7 E7'.split(' '), CC = ['D', 'E/D', 'C#m7', 'F#m7', 'Bm7', 'C#7/F', 'F#m7 Dm6', 'A'];
const FORM = ['A', 'D', 'A', 'E7sus', ...VC, ...VC, ...CC, ...'F#m7 D Bm7 A A/C# F#7 Bm7 E7sus'.split(' '), ...CC, ...'F#m7 D Bm7 G F#sus F#7'.split(' '), ...CC.slice(0, 7), 'Fmaj7', 'F#m7', 'Esus', 'A', 'Dm6', 'A', 'A'];
const TIME = [[0, .9], [14, 1], [76, 1], [80, .94], [84, 1], [108, .97], [112, .92], [120, .97], [142, 1], [172, 1], [178, .96], [192, 1.05], [198, .86], [202, 1], [226, .98], [232, .9], [238, .78], [244, .74], [270, .68]], END = 262;
export const lyrics = () => bend(words(), END, TIME), harmony = () => bend(bells(), END, TIME);
let length = 0;
export function song() {
  const S = sheet(214), { add, solo, section, roll } = S;
  const each = (from, to, fn) => { for (let i = from; i < to; i++) { const parts = FORM[i].split(' '), up = i >= 50 ? 2 : 0; parts.forEach((n, j) => fn(C[n].map(k => k + up), i * 4 + j * 4 / parts.length, 4 / parts.length, i)); } };
  const bell = (t, up, v) => { add('glock', t, 3.5, 88 + up, v, .006); add('glock', t + .5, 4, 85 + up, v - 4, .006); };
  // piano. snow: a low note, then single flakes, in no pattern for four bars at a time. flow: rolling eighths
  const FLAKES = [[[1.5, 2, 12], [2.5, 1, 12], [3.25, 0, 12]], [[2, 1, 12], [3, 2, 12]], [[1.5, 0, 12], [2, 2, 12], [3.5, 1, 12]], [[1.5, 2, 0], [2.5, 0, 12]]];
  const snow = v => ([b, f, ...c], t, d, i) => { add('grand', t, 3.9, b, v); add('grand', t + 1, 2.9, f, v - 7); for (const [q, k, up] of FLAKES[i % 4]) add('grand', t + q, 2, c[k] + up, v - 9 + (q * 3 | 0)); add('grand', t + .5, 3.2, c[0], v - 14); };
  const flow = (v, wide) => ([b, f, ...c], t, d) => { const up = wide ? [b, f, c[0], c[1], c[2], c[0] + 12, c[2], c[1]] : [b, f, c[0], c[1], c[2], c[1], c[0], c[1]]; for (let s = 0; s < d * 2; s++) add('grand', t + s / 2, s < 2 ? d - s / 2 : 1.3, up[s], v - (s ? 9 : 0) - (s % 2 ? 4 : 0) + (s === 4 ? 4 : 0)); if (wide) add('grand', t, d, b + 12, v - 6); };
  const hum = (v, up = 0) => ([b, f, ...c], t, d, i) => { const lean = i % 2 ? [.5, -3] : [-4, .5]; add('strings', t, d + .1, f, v - 3, .016, lean); c.forEach(k => add('strings', t, d + .1, k + up, v, .016, lean)); };
  const harp = v => ([b, f, ...c], t, d) => { const up = [f, ...c, c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12]; for (let s = 0; s < d * 2; s++) add('harp', t + s / 2, 2.4, up[s], v - (s % 4 ? 7 : 0)); };

  // the bell, before the snow
  bell(0, 0, 74); bell(4, 0, 56); each(1, 4, snow(60)); solo('clarinet', 8.5, 'C#5:1.5 A4:.5 B4:1 / r:.5 A4:.5 F#4:1 E4:2', 64);
  each(4, 12, snow(66));
  each(12, 20, snow(70)); each(12, 20, hum(50)); solo('cello', 48, 'r:4 r:2 F#3:1 A3:1 / F#3:3.5 r:.5 r:2 G#3:1 B3:1 / A3:3 r:1 r:2 A#3:1 C#4:1 / B3:2 A3:2 G#3:3', 68);
  // first chorus
  each(20, 28, flow(76)); each(20, 28, hum(58)); solo('cello', 80, 'F#3:2 A3:2 G#3:3 B3:1 / G#3:2 E3:2 F#3:2 C#3:2 / D3:2 F#3:2 F3:2 G#3:2 / A3:2 B3:2 A3:3', 74); solo('flute', 80, 'r:4 r:2.5 E5:.5 G#5:1 / r:4 r:2.5 C#5:.5 F#5:1 / r:4 r:2.5 G#5:.5 B5:1', 68); bell(110, 0, 62);
  // under the snow: no piano to speak of, a high thread of violins, and the cat
  each(28, 36, ([b, f, ...c], t, d, i) => { const lean = i % 2 ? [.5, -3] : [-4, .5]; add('choir', t, 4.1, f + 12, 54, .016, lean); c.slice(0, 2).forEach(k => add('choir', t, 4.1, k, 56, .016, lean)); add('strings', t, 4.1, b, 56, .016, lean); });
  section('violin', 112, 'C#6:4 A5:4 / B5:4 C#6:4 / E6:4 C#6:4 / B5:4 B5:3.5', 60, { desks: 3 }); for (const [t, k, v] of [[128.5, 76, 74], [129, 73, 66], [130.5, 69, 72], [131, 76, 64], [132, 73, 74], [132.5, 70, 66], [134, 78, 70], [134.5, 76, 62], [135.5, 82, 66]]) add('pizz', t, .3, k, v, .03);
  for (const t of [112, 116, 120, 124, 136, 140]) add('grand', t, 3.6, C[FORM[t / 4]][0], 58);
  // second chorus
  each(36, 44, flow(84, true)); each(36, 44, hum(62)); each(36, 44, harp(58)); section('violin', 144, 'r:2 F#5:1 A5:1 G#5:3 E5:1 / r:2 E5:1 G#5:1 A5:3 F#5:1 / r:2 B5:1 A5:1 G#5:2 F5:1 G#5:1 / A5:2 B5:2 C#6:3.5', 76, { seat: -.4 }); solo('horn', 144, 'A3:4 B3:4 / E4:4 C#4:4 / D4:4 C#4:4 / C#4:2 B3:2 C#4:3', 72); solo('cello', 144, 'F#3:2 A3:2 G#3:3 B3:1 / G#3:2 E3:2 F#3:2 C#3:2 / D3:2 F#3:2 F3:2 G#3:2 / A3:2 B3:2 A3:3', 80); add('timpani', 144, 3, 45, 70); add('timpani', 160, 3, 47, 74); bell(174, 0, 62);
  // the thaw: the bell upside down in the cello, and drops that come faster and faster
  each(44, 50, hum(60)); each(44, 48, ([b, f], t) => { add('grand', t, 3.9, b, 72); add('grand', t + 1, 2.9, f, 64); add('grand', t + 2, 1.9, b + 12, 62); }); solo('cello', 176, 'A3:1.5 C#4:.5 E4:2 D4:1.5 C#4:.5 A3:2 / B3:1.5 D4:.5 F#4:2 G4:1.5 F#4:.5 D4:2 / F#4:1 E4:.5 C#4:.5 E4:1 F#4:1 A#4:3.5', 96, { to: 110 }); solo('violin', 184, 'r:2 F#5:1 A5:1 B5:2 A5:1 F#5:1 / F#5:2 B5:2 C#6:2 E6:1.8', 78, { to: 100 });
  { let t = 176.5, gap = 2.6, i = 0; while (t < 199.8) { const c = C[FORM[Math.floor(t / 4)]].slice(2), k = c[(i * 2) % 3] + 24; add(i % 2 ? 'glock' : 'harp', t, 2, k + (i % 4 === 2 ? 12 : 0), (i % 2 ? 48 : 66) + (t - 176) * .5, .02); t += gap; gap = Math.max(.25, gap * .9); i++; } } each(48, 50, flow(78, true)); roll('timpani', 192, 8, 42, 34, 88); solo('horn', 192, 'C#4:4 C#4:2 E4:1.8', 74, { to: 92 });
  // spring
  each(50, 57, flow(88, true)); each(50, 57, hum(62)); each(50, 57, hum(50, 12)); each(50, 57, harp(66)); each(50, 57, ([b, f, ...c], t, d, i) => c.forEach(k => add('choir', t, d + .1, k + 12, 54, .016, i % 2 ? [.5, -2] : [-3, .5]))); add('acoustic', 200, 1, 49, 78); for (const [t, k, v] of [[200, 40, 104], [208, 51, 78], [216, 49, 92], [224, 56, 84]]) add('timpani', t, 3, k, v);
  section('violin', 200, 'r:1 G#5:1 B5:1 D#6:1 C#6:3 A#5:1 / r:1 F#5:1 A#5:1 C#6:1 D#6:3 B5:1 / r:1 G#5:1 B5:1 E6:1 D#6:2 C#6:1 A#5:1 / B5:2 C#6:2 B5:3.5', 80, { seat: -.4 }); solo('horn', 200, 'B3:2 E4:2 C#4:4 / F#4:4 D#4:4 / E4:4 D#4:4 / D#4:2 E4:2 D4:3.5', 78); solo('cello', 200, 'G#3:2 B3:2 A#3:3 C#4:1 / A#3:2 F#3:2 G#3:2 D#3:2 / E3:2 G#3:2 G3:2 A#3:2 / B3:2 C#4:2 B3:3.5', 84); for (const t of [203, 207, 211]) bell(t, 2, 66);
  each(57, 58, flow(66)); each(57, 58, hum(56)); each(58, 60, hum(52)); each(58, 60, flow(62)); solo('cello', 232, 'D#3:3 C#3:1 C#3:3.5', 68); solo('violin', 236, 'r:.5 E5:1 F#5:1 C#6:1.4 / F#5:3.6', 62);
  each(60, 61, snow(62)); each(60, 63, hum(48)); each(61, 62, snow(58)); solo('clarinet', 244.5, 'D#5:1.5 B4:.5 C#5:1.5', 60); C.A.map(k => k + 2).forEach((k, i) => add('grand', 248 + i * .14, 5, k, 60 - i)); add('grand', 248.8, 4.4, 78, 50);
  bell(253.5, 2, 72); bell(257, 2, 58);
  length = rubato(S.N, END, TIME); return S.done();
}
song(); export const BEATS = Math.ceil(length);
