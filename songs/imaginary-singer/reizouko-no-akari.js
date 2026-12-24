import { sheet, keys } from '../../src/score.js';
import { verse, sung, fifth } from './sung.mjs';
export const TITLE = '冷蔵庫のあかり (The Light in the Refrigerator)', LANG = 'ja', VOICE = 'idol', VOX = .85, BAND = .64, BPM = 164, BEATS = 468;
export const ABOUT = 'The little lamp that is only there while the door is open, on the subject of cabbage, pudding and you.';

const LOW = -4;   // written in D for easy reading. Four down, and the two up that come with the idol voice, make it sound in C

// ---- the words. Tunes count in eighth notes
const V1 = [
  [0, 'A4:1 D5:1 D5:1 D5:2 B4:1 D5:1 D5:1  D#5:4 r:4  B4:1 E5:1 E5:1 D5:2 r:1 B4:2  C#5:5', 'と び ら が_ あ い た ら_ わ た し の_ で ばん', 'When the door opens, that is my cue'],
  [16, 'A4:2 D5:2 B4:1 D5:1 D5:2  C#5:3 r:5  B4:1 D5:2 D5:1 F#5:2 E5:2  D5:3', 'ぎゅう にゅう_ た ま ご に_ ス ポッ ト ラ イ ト', 'a spotlight on the milk and the eggs'],
  [32, 'E5:2 D5:1 B4:1 D5:2 D5:2  F5:3 r:5  D5:1 F#5:1 F#5:1 E5:2 r:1 D5:2  D#5:5', 'きょう の_ しゅ や く は=わ_ の こ り の_ カ レー', "Tonight's star is the leftover curry"],
  [48, 'E5:2 D5:2 E5:2 D5:2  C#5:3 r:5  F#5:2 D5:1 r:1 A4:1 D5:1 D5:2  D5:3', 'さん びょう_ たっ た ら_ は い、_=い お し ま い', "Three seconds, and that's the show"]];
const V2 = [
  [0, 'A4:1 D5:1 D5:1 D5:2 B4:1 D5:2  D#5:4 r:4  B4:2 E5:2 D5:2 B4:2  C#5:5', 'け さ の_ キャ ベ ツ は=わ_ はん ぶん に_ な り', 'This morning the cabbage came back as half a cabbage'],
  [16, 'A4:1 D5:2 D5:2 B4:1 D5:2  C#5:3 r:5  B4:1 D5:2 D5:1 F#5:2 E5:2  D5:3', 'き げん を_ す ぎ た_ お とう ふ が_ な く', 'and the tofu, past its date, is in tears'],
  [32, 'E5:1 D5:1 D5:1 B4:1 D5:2 D5:2  F5:3 r:5  D5:1 F#5:1 F#5:1 E5:2 r:1 D5:1 D5:1  D#5:5', 'お く の_ お く に は=わ_ い つ か の_ ジャ ム が', 'At the back of the back, a jam from who knows when'],
  [48, 'E5:2 D5:1 E5:1 D5:2 D5:2  C#5:3 r:7  F#5:2 D5:2 A4:2  D5:3', 'ずっ と_ わ た し を_ み て い る', 'has been watching me the whole time']];
const SHUT = [0, 'F#4:1 B4:2 B4:1 A4:1 B4:2 A4:1  D5:1 B4:1 A4:1 B4:1 F#4:3', 'パ タン と_ し まっ た_ あ と の_ こ と', 'What happens after the door clicks shut'];
const PRE1 = [SHUT, [8, 'B4:1 D5:2 D5:1 B4:1 D5:1 D5:2  B4:1 D5:1 E5:2 D5:1 B4:2', 'だ れ も_ き い て_ く れ な い の', 'is a thing that nobody asks me'],
  [16, 'B4:2 E5:1 E5:1 D5:1 E5:1 B4:1 r:1  E5:2 C#5:1 C#5:1 A4:3', 'まっ く ら な_ な か_ キャ ベ ツ と', 'In the pitch dark, me and the cabbage,'],
  [24, 'B4:1 D5:1 D5:1 E5:1 E5:1 D5:2 r:1  D5:1 E5:2 E5:1 E5:3', 'ふ た り き り で_ まっ て る の', 'just the two of us, waiting']];
const PRE2 = [SHUT, [8, 'B4:1 D5:1 D5:1 D5:2 r:1 B4:1 D5:1  E5:2 D5:1 E5:1 B4:3', 'だ れ に も_ い わ な い で_ ね', "don't tell anyone, all right?"],
  [16, 'B4:2 E5:1 E5:1 D5:1 E5:1 B4:1 r:1  E5:2 C#5:2 A4:3', 'まっ く ら な_ な か_ みん な で', 'In the pitch dark, all of us together,'],
  [24, 'B4:1 D5:1 D5:1 E5:2 E5:1 D5:1 r:1  D5:1 E5:3 E5:3', 'か い ぎ を_ し て_ い る の', 'are holding a meeting']];
const OPEN = 'D5:1 F#5:1 F#5:2 D5:1 A5:1 A5:2 ', NIGHT = 'E5:1 F#5:1 F#5:1 E5:2 E5:1 C#5:1', CHEEK = 'D5:1 G5:1 G5:1 G5:1 F#5:1 D5:1 E5:1 E5:1 ', MOON = [24, 'D5:1 F#5:1 E5:1 D5:1 E5:1 A5:1 F#5:1 E5:1  F#5:1 A5:2 F#5:1 F#5:2', 'つ き よ り_ ち か く で_ て ら す よ', 'I light them from closer than the moon'];
const COLD = [40, 'C#5:1 E5:2 E5:1 C#5:1 E5:1 E5:1 F#5:1  F#5:2 D5:1 D5:1 F#5:1 D5:2', 'さ む い_ と こ ろ に_ ひ が_ と も る', 'in a cold place a light comes on'], WATTS = [48, 'E5:1 G5:1 F#5:1 G5:2 F#5:1 E5:2  A5:1 G5:1 E5:2 D5:1 E5:1 G5:1', 'たっ た_ ご ワッ ト の_ た い よう_ だ け ど', "It's a sun of only five watts, but"];
const HERE = [56, 'F#5:1 A5:1 A5:2 F#5:1 E5:3  D5:5', 'こ こ に_ い る よ', 'here I am'];
const CHORUS = [[0, OPEN + NIGHT, 'あ け て_ あ け て_ よ な か の_ に じ', "Open up, open up, it's two in the morning"],
  [8, 'F#5:1 E5:2 C#5:1 E5:1 C#5:1 B4:2  B4:1 D5:1 D5:2 F#5:2', 'プ リン に_ か い た_ な ま え も', 'The name you wrote on your pudding'],
  [16, CHEEK + 'A5:2 F#5:2 E5:3', 'ね む れ な い_ き み の_ ほっ ぺ も', 'and the cheeks of you who cannot sleep,'], MOON,
  [32, OPEN + 'G5:2 E5:1 E5:1 G5:1 F#5:1 E5:1', 'あ け て_ あ け て_ よう は=わ_ な く て も', 'Open up, open up, no errand required'], COLD, WATTS, HERE];
const LAST = [[0, OPEN + 'E5:2 F#5:1 E5:2 C#5:2', 'あ け て_ あ け て_ なん ど で も', 'Open up, open up, as often as you like'],
  [8, 'F#5:1 E5:2 C#5:1 E5:1 C#5:2 B4:1  B4:1 D5:1 D5:2 F#5:2', 'プ リン は=わ_ き のう_ き え た け ど', 'The pudding disappeared yesterday, but'],
  [16, CHEEK + 'A5:2 F#5:1 F#5:1 E5:3', 'ね む れ な い_ き み の_ ほっ ぺ な ら', 'the cheeks of you who cannot sleep,'], MOON,
  [32, 'D5:1 F#5:1 F#5:2 D5:1 B5:1 A5:2  G5:1 G5:1 E5:1 E5:1 G5:1 F#5:1 E5:1', 'あ け て_ あ け て_ な に も_ な く て も', 'Open up, open up, even when there is nothing in here'], COLD, WATTS, HERE,
  [64, 'F#5:1 A5:1 B5:2 B5:1 A5:3  D5:7', 'こ こ に_ い る よ', 'here I am']];
const BRIDGE = [
  [0, 'A4:1 D5:1 D5:2 C5:2 r:2  A4:1 D5:1 F5:2 E5:2 r:2  F5:2 E5:1 D5:2 C5:1 D5:2  C5:1 A4:5', 'ひ か り は=わ_ き え た ら_ ど こ に_ い く の か', 'Where does light go when it goes out?'],
  [16, 'A4:2 D5:1 D5:3 r:2  C5:1 D5:1 F5:2 E5:2 r:2  G5:2 F5:1 D5:2 D5:1 E5:2  F5:1 E5:5', 'みん な で_ ま じ め に_ は な し て_ い た の', 'We were having a serious talk about it'],
  [32, 'D5:1 F5:1 F5:2 F5:2 r:2  Eb5:2 G5:2 G5:2 r:2  F5:2 F5:1 F5:1 Ab5:2 Ab5:2  Bb5:5', 'こ た え が_ で そう に_ なっ た_ と こ ろ で', 'and just when we nearly had the answer'],
  [48, 'Bb4:1 Bb4:1 Bb4:2 C5:1 D5:1 D5:2  F5:2 F5:4', 'き み が_ あ け る か ら!=ら', 'you go and open the door!']];
const at = (bar, list, { up = 0, vel } = {}) => verse(bar * 4, list, { unit: .5, up: up + LOW, vel });
export const lyrics = () => sung(at(8, V1, { vel: .76 }), at(24, PRE1, { vel: .74 }), at(32, CHORUS, { vel: .85 }), at(52, V2, { vel: .78 }), at(68, PRE2, { vel: .74 }), at(76, BRIDGE, { vel: .7 }), at(92, LAST, { up: 1, vel: .93 }), at(115, [[3, 'B4:1 E4:2', 'パ タン', 'Click.']]));
/** The second voice says "open up" once, very slowly, over the whole first half of the last chorus. After that it takes a chord tone under the tune. */
export function harmony() {
  const under = lyrics().filter(n => n.line >= 32 && n.line < 37).map(n => { const c = chordAt(n.t).slice(1).map(k => (k + LOW) % 12); let k = n.key - 3; while (!c.includes(k % 12)) k--; return { ...n, key: k, vel: .8 }; });
  return [...sung(at(92, [[0, 'B4:8 C#5:8 A4:14', 'あ け て'], [16, 'D5:8 E5:8 C#5:8 D#5:6', 'あ け て よ']], { up: 1, vel: .8 })), ...under];
}

// ---- the band
const C = Object.fromEntries(Object.entries({ D6: 'D2 A3 D4 F#4 B4', 'B7/D#': 'D#2 A3 D#4 F#4 B4', Em7: 'E2 G3 D4 E4 B4', A7: 'A1 G3 C#4 E4 A4', 'F#7/A#': 'A#1 A#3 C#4 E4 F#4', Bm7: 'B1 A3 D4 F#4 B4', E9: 'E2 G#3 D4 F#4 B4', G6: 'G1 B3 D4 E4 G4', Gdim: 'G#1 B3 D4 F4 G#4', 'D/A': 'A1 A3 D4 F#4 A4', B7: 'B1 A3 D#4 F#4 B4', A7sus: 'A1 G3 D4 E4 A4', 'Bm/A': 'A1 F#3 B3 D4 F#4', 'G#m7b5': 'G#1 F#3 B3 D4 F#4', 'F#m7': 'F#1 A3 C#4 E4 F#4', Gmaj7: 'G1 B3 D4 F#4 B4', 'A/G': 'G1 A3 C#4 E4 A4', Gm6: 'G1 Bb3 D4 E4 G4', D: 'D2 A3 D4 F#4 A4',
  'Dm/A': 'A1 A3 D4 F4 A4', 'Bb/A': 'A1 A3 D4 F4 G4', 'C/A': 'A1 G3 C4 E4 A4', Bb6: 'Bb1 A3 D4 F4 G4', C6: 'C2 G3 C4 E4 A4', Gm7b: 'G1 Bb3 D4 F4 G4', Gm7: 'G1 Bb3 D4 F4 Bb4', Cm7: 'C2 Bb3 Eb4 G4 Bb4', Fm7: 'F2 Ab3 C4 Eb4 Ab4', Bb7: 'Bb1 Ab3 D4 Eb4 Bb4', Bb: 'Bb1 Ab3 D4 F4 Bb4' }).map(([k, v]) => [k, keys(v)]));
const VC = 'D6 B7/D# Em7 A7 D6 F#7/A# Bm7 E9 G6 Gdim D/A B7 Em7 A7 D6 A7sus'.split(' '), PC = 'Bm7 Bm/A G#m7b5 G6 Em7 F#m7 G6 A7sus'.split(' '), CC = 'Gmaj7 A/G F#m7 Bm7 Em7 A7 F#m7 B7 Gmaj7 A/G F#7/A# Bm7 Em7 Gm6 A7sus D'.split(' ');
const BC = 'Dm/A Dm/A Bb/A C/A Bb6 C6 Gm7b C/A Gm7 Cm7 Fm7 Bb7 Bb Bb Bb Bb'.split(' '), FORM = [...'D D D D'.split(' '), ...CC.slice(4, 6), 'A7sus', 'D', ...VC, ...PC, ...CC, ...CC.slice(0, 2), 'Em7', 'A7', ...VC, ...PC, ...BC, ...CC.slice(0, 15), 'Bm7', 'A7sus', 'D', ...CC.slice(0, 2), 'Em7', 'A7', 'D', 'D', 'D'];
const chordAt = t => { const bar = Math.floor(t / 4), up = bar >= 92 ? 1 : 0; return C[FORM[bar]].map(k => k + up); };
// drums by sixteenths, a digit for how hard
const ONE = { 36: '9..7..8...7.....', 38: '....9..4.4..9.3.', 42: '6.4.6.4.6.4.6.4.' }, TWO = { 36: '9..7......7..8..', 38: '....9.3..4.4..9.', 42: '6.4.6.4.6.4.....', 46: '..............6.' };
const RUN = { 36: '9..7..8.........', 38: '....9.4.99.94799', 42: '6.4.6.4.........' }, HALF = { 36: '9.....7.........', 38: '........9.....3.', 51: '7...5...7...5...' }, RISE = { 36: '9...8...9...8...', 38: '4.4.5.5.66667899' };
export function song() {
  const S = sheet(505), { add, chord } = S, on = (ch, t, d, k, v) => add(ch, t, d, k, v, 0);
  const beat = (bar, p, ch = 'acoustic', soft = 0) => { for (const [k, s] of Object.entries(p)) [...s].forEach((c, i) => { if (c !== '.') on(ch, bar * 4 + i / 4, .1, +k, +c * 14 - soft); }); };
  const groove = (from, to, soft = 0) => { for (let i = from; i < to; i++) beat(i, i === to - 1 ? RUN : (i - from) % 2 ? TWO : ONE, 'acoustic', soft); };
  const each = (from, to, fn) => { for (let i = from; i < to; i++) fn(chordAt(i * 4), i * 4, i); };
  const toward = (t, b) => { const n = chordAt(Math.min(t + 4, 456))[0]; return n === b ? b + 12 : n - 1; };        // the last note of a bar leans on the next root
  const bounce = v => ([b, ...c], t) => { for (const [q, d, up] of [[0, .6, 0], [.75, .2, 0], [1.5, .4, 12], [2.25, .4, 0], [3, .4, fifth([b, ...c]) - b]]) on('synbass', t + q, d, b + up, v - 6 - (up ? 8 : 0)); on('synbass', t + 3.5, .4, toward(t, b), v - 12); };
  const drive = v => ([b], t) => { for (let s = 0; s < 8; s++) on('synbass', t + s / 2, .42, s === 7 ? toward(t, b) : b + (s % 2 ? 12 : 0), v - 6 - (s % 2 ? 12 : 0)); };
  const stab = (ch, v, hits) => ([, ...c], t) => { for (const [q, d] of hits) for (const k of c) on(ch, t + q, d, k, v - 4); };
  const beep = (t, k, v = 74) => { for (const s of [0, .5, 1]) on('square', t + s, .34, k, v); };
  const hum = (from, to, v) => { on('organ', from, to - from, 45, v); on('organ', from, to - from, 33, v + 8); };
  const twinkle = (v, up = 12) => ([, ...c], t) => [0, 2, 1, 3, 2, 1, 3, 2].forEach((i, s) => on('marimba', t + s / 2, .3, c[i] + up, v - 5 - (s % 3 ? 10 : 0)));

  // the kitchen at night: a hum, and the alarm that says the door is open
  hum(0, 15, 44); beep(2, 81); beep(6, 81); beep(10, 86); beep(13.5, 86); beat(2, { 36: '........7.....8.', 42: '........4.4.4.4.' }); beat(3, RISE);
  each(4, 8, drive(98)); each(4, 8, stab('supersaw', 66, [[0, .6], [.75, .6], [1.5, 1], [3, .8]])); groove(4, 8); on('acoustic', 16, .1, 49, 100); HOOK(on, 16, 0, 84);
  // verses: a small show, with electric piano and a bass that skips
  for (const [a, v] of [[8, 0], [52, 4]]) { each(a, a + 16, bounce(90 + v)); each(a, a + 16, stab('epiano', 62 + v, [[.5, .3], [1.5, .3], [2.75, .5]])); groove(a, a + 15, 16); beat(a + 15, { 36: '9.......9.......', 38: '....9.......9999' }); }
  each(52, 68, twinkle(56)); for (const i of [2, 6, 10]) for (const a of [8, 52]) on('vibes', (a + i) * 4 - 2, 1.5, chordAt((a + i) * 4 - 4)[3] + 12, 60);
  // the door shuts
  for (const a of [24, 68]) { each(a, a + 8, ([b, ...c], t, i) => { chord('supersaw', t, 4, c, 50 + (i - a) * 2); on('synbass', t, 3.6, b, 88); on('epiano', t + 2, 1.8, c[2] + 12, 50); }); for (let i = 0; i < 6; i++) beat(a + i, HALF, 'acoustic', 10); beat(a + 6, RISE, 'acoustic', 12); beat(a + 7, { 36: '9...9...9.......', 38: '66667788999.....' }); beep((a + 7) * 4 + 2.5, 81, 80); }
  // and opens
  for (const a of [32, 92]) { const last = a === 92, up = last ? 1 : 0, end = a + 16; each(a, end, drive(last ? 104 : 100)); each(a, end, stab('supersaw', last ? 70 : 66, [[0, .65], [.75, .65], [1.5, .9], [2.5, .4], [3, .9]])); groove(a, a + 8); groove(a + 8, end); for (const b of [0, 8]) on('acoustic', (a + b) * 4, .1, b ? 57 : 49, 104);
    for (let i = a; i < end; i++) beat(i, { 36: '6...6...6...6...' }, 'drums'); if (last) { each(a, end, twinkle(58)); each(a, end, ([, ...c], t) => chord('strings', t, 4, c.map(k => k + 12), 54)); each(a, end, stab('epiano', 60, [[.5, .3], [1.5, .3], [2.5, .3], [3.5, .3]])); } }
  each(48, 52, drive(98)); each(48, 52, stab('supersaw', 62, [[0, .6], [.75, .6], [1.5, 1], [3, .8]])); groove(48, 52); HOOK(on, 192, 0, 80);
  // inside, with the door closed: the hum again, and a meeting
  hum(304, 320, 52); each(76, 84, ([, ...c], t) => { chord('choir', t, 4, c, 46); [0, 1, 2, 3].forEach(s => on('epiano', t + s, .9, c[[0, 2, 1, 3][s]] + 12, 56 - s * 3)); }); for (let i = 76; i < 84; i++) beat(i, { 37: '........5.......', 42: '3...3...3...3...' });
  each(80, 88, ([b], t) => on('synbass', t, 3.5, b + 12, 72)); each(84, 88, ([, ...c], t, i) => { chord('choir', t, 4, c, 50 + (i - 84) * 5); chord('supersaw', t, 4, c, 40 + (i - 84) * 8); twinkle(50 + (i - 84) * 5)([0, ...c], t); }); for (let i = 84; i < 87; i++) beat(i, HALF, 'acoustic', 14 - (i - 84) * 5); beat(87, RISE);
  for (const [q, d] of [[0, .4], [.5, .4], [1, .8], [2, .4], [2.5, .4], [3, .8], [4, .9], [5, 2]]) { chord('supersaw', 352 + q, d, C.Bb.slice(1), 78, 0); on('synbass', 352 + q, d, 34, 108); on('acoustic', 352 + q, .1, 36, 110); on('acoustic', 352 + q, .1, 38, 92); } on('acoustic', 357, .1, 49, 112); beep(360, 82, 84); beep(362, 82, 86); beep(364, 87, 90); beat(91, { 38: '........66778899', 36: '9...9...9...9...' });
  // home, and the door
  each(108, 114, drive(100)); each(108, 114, stab('supersaw', 68, [[0, .6], [.75, .6], [1.5, 1], [3, .8]])); groove(108, 114); HOOK(on, 440, 1, 86); on('acoustic', 432, .1, 49, 106);
  on('acoustic', 456, .1, 49, 110); on('acoustic', 456, .1, 36, 118); on('synbass', 456, 1.5, 39, 110); chord('supersaw', 456, 1.4, C.D.slice(1).map(k => k + 1), 80); beep(458, 82, 70); hum(458, 463.4, 42);
  for (const t of [304, 463.5]) { on('acoustic', t, .1, 41, 92); on('acoustic', t, .1, 37, 78); }        // the door
  return S.done().map(n => n.ch === 'acoustic' || n.ch === 'drums' ? n : { ...n, key: n.key + LOW });
}
/** The alarm turned into a tune: three knocks on one note, asked twice and answered. */
function HOOK(on, t, up, v) { for (const [q, d, k] of [[0, .4, 79], [.5, .4, 79], [1, .8, 79], [2, .4, 83], [2.5, .4, 83], [3, .8, 83], [4, .4, 81], [4.5, .4, 81], [5, .4, 85], [5.5, .9, 83], [6.5, .4, 81], [7, .8, 78], [8, .4, 79], [8.5, .4, 79], [9, .8, 79], [10, .4, 86], [10.5, .4, 86], [11, .8, 86], [12, .9, 85], [13, .4, 83], [13.5, .9, 81], [14.5, 1.2, 78]]) { on('square', t + q, d, k + up, v); on('marimba', t + q, d, k + up, v - 10); } }
