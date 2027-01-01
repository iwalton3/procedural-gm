import { sheet, keys } from '../../src/score.js';
import { drummer } from '../../src/kit.js';
import { verse, sung, fifth } from './sung.mjs';
export const TITLE = 'もう一周 (One More Lap)', LANG = 'ja', VOICE = 'natural', VOX = .85, BAND = .7, BPM = 116, BEATS = 402;
export const ABOUT = 'Two people on the loop line, long past their stop, neither of them mentioning it. The chorus goes round the circle of fifths like the train.';

// ---- the words. Tunes count in eighth notes
const V1 = [
  [0, 'r:1 F4:1 Ab4:1 Ab4:1 F4:1 F4:1 Ab4:1 F4:1  F4:2 Db4:1 F4:1 F4:1 Eb4:1 C4:2', 'と な り に_ す わっ て_ もう_ ど れ く ら い', 'How long have we been sitting side by side'],
  [8, 'r:1 Gb4:1 F4:1 Gb4:1 Bb4:1 Ab4:1 Gb4:2  Eb4:1 F4:1 F4:1 F4:1 Ab4:1 F4:1 Eb4:1 C4:1', 'ま ど の_ ネ オン が_ に ど め の_ あ い さ つ', 'The neon in the window greets us a second time'],
  [16, 'r:1 F4:1 Ab4:1 Ab4:1 C5:1 Ab4:1 Ab4:1 Ab4:1  B4:2 Ab4:1 F4:1 D4:1 F4:1 D4:2', 'き み の_ え き な ら_ とっ く に_ す ぎ た', 'Your station went by a long time ago'],
  [24, 'r:1 Eb4:1 Gb4:1 Bb4:1 Bb4:1 Ab4:1 Gb4:1 Ab4:1  Ab4:1 F4:2 Eb4:1 Db4:1 Eb4:2', 'ふ た り と も_ き づ か な い_ ふ り', 'and we both pretend not to have noticed']];
const PRE = [
  [0, 'Bb4:1 Db5:1 Db5:2 Db5:2 Ab4:1 Bb4:1  Bb4:4', 'つ り か わ_ ゆ れ て', 'The hanging straps sway'],
  [8, 'Ab4:1 C5:1 C5:2 Eb5:2 C5:1 Ab4:1  C5:1 Db5:3', 'ひ ざ が_ ちょっ と_ ふ れ て', 'our knees just touch'],
  [16, 'Bb4:1 Db5:1 Eb5:2 Db5:2 Db5:1 Eb5:1  Eb5:1 Db5:3', 'は な し の_ つ づ き を', "Don't let the rest of the story"],
  [24, 'Bb4:1 Db5:1 Db5:2 Eb5:2 Eb5:1 Db5:1  C5:4', 'お わ ら せ な い で', 'come to an end']];
const LAP = 'Bb4:2 Db5:1 F5:4 r:1 Bb4:2 C5:1 F5:4', LAPS = 'もう_ いっ しゅう_ もう_ いっ しゅう';
const RUN = [8, 'Ab4:1 Db5:1 Db5:1 Eb5:2 C5:1 C5:2  Bb4:1 Db5:1 Db5:4', 'ま る い_ よ る を_ は し ろう', "let's run around the round night"], DAWN = [40, 'F5:2 Db5:1 Db5:1 Ab4:1 Db5:1 Db5:1 Eb5:1  F5:1 F5:1 Eb5:1 Db5:4', 'あ さ に_ お い つ か れ る ま で', 'until the morning catches up with us'];
const CHORUS = [[0, LAP, LAPS, 'One more lap, one more lap'], RUN,
  [16, 'Bb4:1 Eb5:1 C5:1 Bb4:1 Eb5:2 Eb5:1 r:1  C5:1 Eb5:1 Eb5:1 Gb5:1 Gb5:2 F5:1 Eb5:1  Db5:5', 'お り る_ り ゆう が_ み つ か ら な い_ ま ま', 'still unable to find any reason to get off'],
  [32, LAP, LAPS, 'One more lap, one more lap'], DAWN,
  [48, 'Bb4:1 Eb5:1 Eb5:1 Eb5:1 Gb5:2 Eb5:1 r:1  F5:2 Eb5:1 Eb5:1 C5:3 r:1  Gb5:3 Eb5:5  Db5:5', 'お な じ_ ま ち が_ さっ き よ り_ き れ い', 'The same town is prettier than it was before']];
const V2 = [
  [0, 'r:1 F4:1 Ab4:1 Ab4:1 C5:1 Ab4:1 F4:2  F4:1 Ab4:1 F4:1 Db4:1 F4:3', 'ひゃ く ご じゅう えん の_ せ か い いっ しゅう', 'A trip around the world for a hundred and fifty yen'],
  [8, 'r:1 Gb4:1 F4:1 Gb4:1 Bb4:1 Ab4:1 Gb4:1 F4:1  Eb4:2 F4:1 F4:1 Ab4:1 F4:1 C4:2', 'し ら な い_ ひ と が_ のっ て は=わ_ お り て', 'Strangers get on and strangers get off'],
  [16, 'r:1 F4:1 Ab4:1 Ab4:1 C5:1 Ab4:1 Ab4:2  B4:2 Ab4:1 F4:1 D4:1 F4:1 D4:1', 'ゆ か の_ あ き かん_ いっ た り_ き た り', 'An empty can rolls up and down the floor'],
  [24, 'r:1 Eb4:1 Gb4:1 Bb4:1 Bb4:1 Ab4:1 Gb4:1 Ab4:1  Ab4:1 F4:1 Ab4:2 F4:1 Eb4:2', 'ぼ く ら の_ か わ り に_ ま よっ て る', 'being undecided on our behalf']];
const CALL = [
  [0, 'r:1 Db4:1 E4:1 E4:1 E4:1 E4:1 E4:1 E4:1  r:9 Ab4:1 B4:1 B4:2 B4:3  Ab4:4', 'ア ナ ウン ス が_ い う_ つ ぎ は=わ_ しゅう てん', 'The announcement says: next stop, end of the line'],
  [16, 'r:1 Ab4:1 Bb4:1 Bb4:2 Db5:2 Db5:1  Bb4:3 r:6 B4:1 B4:1 B4:1 Eb5:1 B4:1 Ab4:2  D5:5', 'ま る い_ せん ろ に_ そん な の_ な い の に', 'though a track that is a circle has no such thing']];
const NEXT = 'つ ぎ の_ え き で';
const LAST = [CHORUS[0], RUN,
  [16, 'Bb4:1 Eb5:1 C5:1 Bb4:1 Eb5:1 Eb5:1 C5:1 r:1  C5:1 Eb5:1 Eb5:1 Gb5:1 Gb5:2 F5:1 Eb5:1  Db5:5', 'い い た い_ こ と は=わ_ ひ と つ だ け_ な の に', 'though there is only one thing that I want to say'],
  CHORUS[3], DAWN, [48, 'Bb4:1 Eb5:1 Eb5:1 Eb5:1 Gb5:1 Eb5:2 r:1  C5:1 Eb5:1 Eb5:1 F5:1 Gb5:1 F5:2', NEXT + '_ ' + NEXT, 'At the next station, at the next station'],
  [56, 'Db5:1 F5:1 F5:1 Ab4:1 C5:1 Db5:2 r:1  Gb5:3 Eb5:3 Db5:7', NEXT + '_ い う よ', "at the next station I'll say it"]];
const half = { unit: .5 };
export const lyrics = () => sung(verse(16, V1, { ...half, vel: .72 }), verse(48, PRE, { ...half, vel: .78 }), verse(80, CHORUS, { ...half, vel: .86 }), verse(160, V2, { ...half, vel: .75 }), verse(192, CHORUS, { ...half, vel: .88 }), verse(272, CALL, { ...half, vel: .7 }), verse(304, LAST, { ...half, up: 2, vel: .97 }), verse(392, [[0, 'r:1 C5:2 Eb5:1 G5:10', 'もう_ いっ しゅう', 'One more lap?']], { ...half, vel: .78 }));
/** The other passenger says "one more lap" too, half a bar later, and otherwise keeps to a chord tone under the tune. */
export function harmony() {
  const echo = at => [at, 'r:4 Db4:2 Gb4:1 Bb4:4 r:1 Eb4:2 Bb4:1 C5:4', LAPS], all = lyrics();
  const under = (from, to) => { const w = all.filter(n => n.t >= from && n.t < to); return [w.map(n => { const c = chordAt(Math.floor((n.t + Math.min(1, n.d / 2)) / 4)).slice(1).map(k => k % 12); let k = n.key - 3; while (!c.includes(k % 12)) k--; return { ...n, key: k, vel: .8 }; })]; };
  return sung(verse(192, [echo(0)], { ...half, vel: .8 }), under(208, 224), verse(192, [echo(32)], { ...half, vel: .8 }), under(234, 256), verse(304, [echo(0)], { ...half, up: 2, vel: .82 }), under(320, 336), verse(304, [echo(32)], { ...half, up: 2, vel: .82 }), under(346, 372));
}

// ---- the band
const C = Object.fromEntries(Object.entries({ Dbmaj9: 'Db2 F3 C4 Eb4 Ab4', Bbm9: 'Bb1 Ab3 C4 F4 Ab4', Ebm9: 'Eb2 Gb3 Db4 F4 Bb4', Ab13: 'Ab1 Gb3 C4 F4 Bb4', Absus: 'Ab1 Gb3 Bb3 Db4 F4', Fm7: 'F1 Eb3 Ab3 C4 Eb4', Bb7b9: 'Bb1 Ab3 B3 D4 F4', Gbmaj9: 'Gb1 F3 Bb3 Db4 Ab4', Gm7b5: 'G1 F3 Bb3 Db4 F4', C7: 'C2 E3 Bb3 Db4 G4', 'Ebm/Db': 'Db2 Gb3 Bb3 Db4 F4', 'Gb/Ab': 'Ab1 F3 Bb3 Db4 Gb4', Cm7b5: 'C2 Gb3 Bb3 C4 Eb4', F7b9: 'F1 Eb3 A3 C4 Gb4', 'Bb7/D': 'D2 Ab3 B3 D4 F4', Gbm6: 'Gb1 Eb3 A3 Db4 Gb4', Db69: 'Db2 F3 Bb3 Eb4 Ab4', Amaj9: 'A1 G#3 C#4 E4 B4', Abm7: 'Ab1 Gb3 B3 Eb4 Gb4', Fm7b5: 'F1 Eb3 Ab3 B3 Eb4', Bb7: 'Bb1 Ab3 D4 F4 B4', Bbm7: 'Bb1 Ab3 Db4 F4 Ab4' }).map(([k, v]) => [k, keys(v)]));
const CIRCLE = 'Ebm9 Ab13 Dbmaj9 Gbmaj9 Cm7b5 F7b9 Bbm7 Bb7/D Ebm9 Ab13 Dbmaj9 Gbmaj9 Cm7b5 F7b9 Gbm6 Db69'.split(' '), VC = 'Dbmaj9 Bbm9 Ebm9 Ab13 Fm7 Bb7b9 Ebm9 Absus'.split(' ');
const FORM = [...'Dbmaj9 Gb/Ab Dbmaj9 Gb/Ab'.split(' '), ...VC, ...'Gbmaj9 Gm7b5 Fm7 Bbm7 Ebm9 Ebm/Db Gb/Ab Ab13'.split(' '), ...CIRCLE, ...'Ebm9 Ab13 Dbmaj9 Gb/Ab'.split(' '), ...VC, ...CIRCLE, ...'Gbmaj9 F7b9 Bbm7 Absus'.split(' '), ...'Amaj9 Amaj9 Abm7 Abm7 Gbmaj9 Gbmaj9 Fm7b5 Bb7'.split(' '), ...CIRCLE.slice(0, 14), 'Bbm7', 'Gbm6', 'Db69', 'Db69', 'Ebm9', 'Ab13', 'Dbmaj9', 'Gbm6', 'Db69', 'Db69'];
const chordAt = bar => C[FORM[bar]].map(k => k + (bar >= 76 ? 2 : 0));
export function song() {
  const S = sheet(1972), { add, solo, section } = S, feel = drummer(72, BPM), hit = (t, k, v) => S.N.push({ ch: 'acoustic', t: feel(t, k), d: .1, key: k, vel: Math.round(Math.min(122, v + (S.r() - .5) * 8)) });
  const each = (from, to, fn) => { for (let i = from; i < to; i++) fn(chordAt(i), i * 4, i); };
  // electric piano: a long chord and two nudges, four bars before the pattern comes round
  const HANDS = [[[0, 1.6, 2], [1.75, .4, -9], [2.5, 1.2, -2]], [[.5, 1, 0], [1.75, .5, -8], [3.25, .7, -3]], [[0, .4, 0], [.75, 1.2, -2], [2.5, .4, -8], [3, .8, -3]], [[.5, 1.7, 0], [2.75, .3, -9], [3.5, .5, -4]]];
  const comp = v => ([, ...c], t, i) => { for (const [q, d, w] of HANDS[i % 4]) c.forEach((k, j) => add('epiano', t + q + j * .008, d, k, v + w - 6 - (j ? 0 : 6), .01)); };
  const bass = v => ([b, ...c], t, i) => { const five = fifth([b, ...c]); const n = chordAt(Math.min(i + 1, FORM.length - 1))[0], to = n + (n < b ? 1 : -1); for (const [q, d, k, w] of i % 2 ? [[0, .7, b, 0], [.75, .2, b + 12, -14], [1.5, .8, b, -4], [2.5, .4, five, -6], [3, .3, b + 12, -4], [3.5, .4, to, -6]] : [[0, .7, b, 0], [1.25, .2, b, -16], [1.5, .4, b + 12, -4], [2, .7, b, -2], [2.75, .2, b + 12, -12], [3.25, .2, five, -10], [3.5, .4, to, -5]]) add('synbass', t + q, d, k, v + w - 8, .008); };
  const chops = v => ([, ...c], t, i) => { for (const q of i % 2 ? [.25, .75, 1.75, 2.25, 3.75] : [.75, 1.25, 1.75, 2.75, 3.25]) c.slice(1).forEach((k, j) => add('guitar', t + q + j * .01, .12, k + 12, v - (q % 1 === .75 ? 0 : 9), .008)); };
  const drums = (from, to, { v = 6, ride = false, tamb = false, fill = true } = {}) => { for (let i = from; i < to; i++) { const t = i * 4, end = fill && i === to - 1; for (const [q, w] of i % 2 ? [[0, 104], [1.75, 70], [2.5, 98]] : [[0, 106], [1.5, 84], [2.5, 96], [3.75, 62]]) if (!(end && q > 2)) hit(t + q, 36, w + v); hit(t + 1, 38, 98 + v); if (!end) hit(t + 3, 38, 101 + v);
      for (const q of i % 2 ? [.75, 2.25] : [1.75, 2.75]) hit(t + q, 38, 30); for (let s = 0; s < (end ? 8 : 16); s++) if (ride ? s % 2 === 0 : true) hit(t + s / 4, ride ? 51 : s === 14 && i % 4 === 1 ? 46 : 42, (s % 4 === 0 ? 62 : s % 2 ? 36 : 54) + v); if (tamb) for (const q of [.5, 1.5, 2.5, 3.5]) hit(t + q, 54, 50);
      if (end) [[2, 38, 84], [2.25, 38, 60], [2.5, 48, 90], [2.75, 48, 76], [3, 47, 94], [3.25, 45, 84], [3.5, 43, 98], [3.75, 38, 70]].forEach(([q, k, w]) => hit(t + q, k, w + v)); } };
  // the tune the platform plays when the doors close: the hook, with a doorbell in it
  const jingle = (t, up, v, rate = 1) => [[0, 'Bb5'], [1, 'Db6'], [1.5, 'F6'], [3, 'Bb5'], [4, 'C6'], [4.5, 'F6'], [6, 'Eb6'], [6.5, 'Db6'], [7, 'Ab5']].forEach(([q, k], i) => { add('vibes', t + q * rate, 2.2, keys(k)[0] + up - 12, v - (i % 3 ? 6 : 0), .01); add('glock', t + q * rate, 1.6, keys(k)[0] + up, v - 26, .01); });

  /** Wheels over the joints in the rails, always in pairs. */
  const rails = (from, to, v) => { for (let t = from; t < to; t += 2) for (const [q, w] of [[0, 0], [.25, -8]]) { hit(t + q, 43, v + w - 14); hit(t + q, 37, v + w); } };

  jingle(0, 0, 84); rails(2, 8, 44); each(0, 2, ([b, ...c], t) => c.forEach(k => add('epiano', t, 3.8, k, 46))); [[6, 37, 60], [7, 37, 70], [7.5, 38, 84], [7.75, 38, 66]].forEach(x => hit(...x));
  each(2, 4, comp(74)); each(2, 4, bass(94)); drums(2, 4, { fill: false }); hit(8, 49, 88);
  solo('flute', 8, 'r:.5 Eb5:.5 F5:.5 Ab5:.5 C6:1.5 Bb5:.5 / Ab5:1.5 F5:.5 Eb5:.5 F5:1', 74);
  for (const [a, e] of [[4, 12], [40, 48]]) { each(a, e, comp(62)); each(a, e, bass(88)); drums(a, e, { v: -3, fill: a === 40 }); } each(40, 48, chops(56));
  each(12, 20, comp(64)); each(12, 20, bass(90)); each(12, 20, ([, ...c], t) => c.slice(1).forEach(k => add('strings', t, 4, k, 44, .016, [-3, 0]))); drums(12, 20, { v: 2, ride: true });
  for (const [a, e] of [[20, 36], [48, 64], [76, 96]]) { const last = a === 76, up = last ? 2 : 0; each(a, e, comp(last ? 72 : 68)); each(a, e, bass(last ? 100 : 96)); each(a, e, chops(last ? 62 : 60)); drums(a, e - (last ? 2 : 0), { v: last ? 10 : 7, tamb: a > 20, fill: !last }); hit(a * 4, 49, 100); hit((a + 8) * 4, 57, 88);
    each(a, e - (last ? 4 : 0), ([, ...c], t, i) => c.slice(1).forEach(k => add('strings', t, 4, k, (a === 20 ? 40 : 50) + (last ? 4 : 0), .016, i % 2 ? [0, -3] : [-3, 0]))); }
  // the flute answers in the first chorus, the violins in the others
  solo('flute', 80, 'r:14.5 Db6:.5 Bb5:.5 Ab5:.5  r:13 F5:.5 Ab5:.5 B5:.5 D6:.5 C6:1 / r:13.5 Db6:.5 Bb5:.5 Ab5:.5  r:13 Ab5:.5 Bb5:.5 Eb6:1', 72);
  for (const [t, up] of [[192, 0], [304, 2]]) for (const d of [0, 1]) section('violin', t, 'r:14 F5:.25 Ab5:.25 Bb5:.25 Db6:.25 F6:1 / r:12.5 D5:.25 F5:.25 Ab5:.25 B5:.25 D6:.5 F6:.5 Eb6:1.5 Db6:1.5 / r:12 Ab5:.5 Bb5:.5 Db6:1' + (up ? '' : ' / r:13 F5:.25 Ab5:.25 Bb5:.25 Db6:.25 Eb6:.5 Ab5:1'), 66, { up: up - 12 * d, seat: d ? .4 : -.5 });
  // between the verses, and the long look out of the window
  each(36, 40, comp(74)); each(36, 40, bass(96)); drums(36, 40); solo('flute', 144, 'r:.5 Bb5:1 Db6:.5 F6:2 / r:.5 Bb5:1 C6:.5 F6:1.5 Eb6:.5 / Db6:.5 C6:.5 Ab5:1.5 F5:.5 Ab5:1 / Bb5:.5 Ab5:.5 F5:1 Eb5:1.5', 82);
  each(64, 68, comp(76)); each(64, 68, bass(98)); each(64, 68, chops(62)); drums(64, 68); hit(256, 49, 92); solo('flute', 256, 'r:.5 Bb5:.5 Db6:.5 F6:1 Eb6:.5 Db6:.5 Bb5:.5 / A5:.5 C6:.5 Eb6:.5 Gb6:1 F6:.5 Eb6:.5 C6:.5 / Db6:1.5 C6:.5 Bb5:.5 Ab5:.5 F5:1 / Eb5:.5 F5:.5 Ab5:.5 Bb5:.5 Db6:1.8', 90);
  // the announcement
  rails(272, 304, 56); each(68, 76, ([b, ...c], t, i) => { add('synbass', t, 3.4, b + (b < 32 ? 12 : 0), 74); c.forEach((k, j) => add('epiano', t + j * .02, 3.7, k, 56 + (i > 73 ? 8 : 0))); if (i > 71) c.forEach(k => add('strings', t, 4, k + 12, 40 + (i - 71) * 4, .016, [-4, 0])); });
  for (const [q, k] of [[4, 'E5'], [4.75, 'C#5'], [5.5, 'B4'], [6.25, 'G#4']]) add('vibes', 272 + q, 2, keys(k)[0], 74); [[2, 38, 60], [2.25, 38, 66], [2.5, 38, 74], [2.75, 38, 82], [3, 47, 92], [3.25, 45, 92], [3.5, 43, 98], [3.75, 43, 104]].forEach(([q, k, v]) => hit(300 + q, k, v));
  // the last station: the wheels slow, the doors play their tune, and nobody gets off
  drums(94, 96, { v: -8 }); solo('flute', 370, 'r:.5 G5:.5 Bb5:.5 D6:1.5 C6:.5 Bb5:.5 / r:.5 C6:1 Eb6:.5 G6:2 / r:.5 C6:1 D6:.5 G6:1.8', 72); jingle(384, 2, 80); let w = 384; for (const gap of [2, 2.4, 3]) { rails(w, w + 1, 48 - (w - 384) * 2); w += gap; }
  each(96, 97, ([, ...c], t) => c.forEach(k => add('epiano', t, 3.8, k, 48))); each(97, 98, ([, ...c], t) => c.forEach(k => add('epiano', t, 3.6, k, 44))); chordAt(98).forEach((k, i) => { add('epiano', 394 + i * .06, 7, k, 58); if (i) add('strings', 394, 7, k + 12, 34, .016, [-6, -2]); }); add('vibes', 396, 5, 79, 58); add('glock', 397, 4, 87, 40);
  return S.done();
}
