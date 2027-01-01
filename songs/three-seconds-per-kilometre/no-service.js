import { verse, sung } from '../imaginary-singer/sung.mjs';
import { studio, chart, desk, below, sides, parse } from './studio.mjs';
export const TITLE = '圏外 (No Service)', LANG = 'ja', VOICE = 'clear', BPM = 146, BAR = 4, BEATS = 462, WET = 1.1, VOX = 1.25, BAND = .5, LOW = -1;
export const ABOUT = 'A message written in a tunnel. Four quick rising notes are the bars of the antenna: in the tunnel they go out one at a time, and at the far end fifty messages arrive at once.';

// ---- the words. Tunes count in eighth notes
const IN = [
  [0, 'r:1 B3:1 E4:1 E4:1 F#4:1 G4:1 F#4:1 E4:1  E4:1 D4:1 E4:2 G4:1 B4:2 r:1', 'ま ど に_ う つ る の は=わ_ じ ぶん_ だ け', 'Only myself, reflected in the window'],
  [8, 'r:1 A4:1 A4:1 G4:1 A4:1 C5:1 B4:1 A4:1  F#4:1 A4:1 B4:2 A4:1 F#4:2 r:1', 'アン テ ナ が_ ひ と つ_ ず つ_ き え て', 'The bars go out one at a time'],
  [16, 'r:1 E4:1 F#4:1 G4:2 F#4:1 G4:1 A4:1  B4:1 B4:1 C5:2 B4:3 r:1', 'そう しん ちゅう の_ ま る が_ ま わ る', 'The little circle for "sending" goes round'],
  [24, 'r:1 C5:1 B4:2 A4:1 G4:1 A4:2  F#4:5 r:3', 'ち きゅう_ み た い に', 'like a planet']];
const DOWN = [
  [0, 'r:1 B3:1 E4:1 E4:1 F#4:1 G4:1 F#4:1 E4:1  E4:1 D4:1 E4:1 G4:1 B4:1 B4:2 r:1', 'と な り の_ ひ と も_ し た を_ む い て', 'The person beside me is looking down too,'],
  [8, 'r:1 A4:1 A4:1 G4:2 A4:1 C5:1 A4:1  F#4:1 A4:1 B4:2 A4:1 F#4:2 r:1', 'ゼ ロ_ ほん の_ アン テ ナ を_ み て る', 'watching an antenna with no bars'],
  [16, 'r:1 E4:1 F#4:1 G4:2 F#4:1 G4:1 A4:1  B4:1 B4:1 C5:2 B4:3 r:1', 'だ れ も が_ だ れ か に_ い ま', 'Everyone, to someone, now,'],
  [24, 'r:1 C5:1 B4:1 A4:1 G4:1 A4:1 B4:1 A4:1  F#4:5 r:3', 'は な し_ か け て_ い る', 'is talking']];
const NEAR = [
  [0, 'G4:1 G4:1 C5:1 C5:2 B4:1 A4:1 G4:1  A4:2 A4:1 D5:1 C5:1 B4:1 A4:2', 'い ま_ お くっ た_ は ず の_ ひ と こ と が', 'The one word I must have sent just now'],
  [8, 'B4:1 B4:1 D5:1 D5:1 B4:1 D5:1 E5:1 D5:1  D5:1 E5:2 D5:1 B4:1 B4:2 r:1', 'く ら や み の_ な か を_ は しっ て_ い る', 'is running through the dark'],
  [16, 'r:1 C5:1 C5:1 C5:1 B4:1 C5:1 D5:1 E5:1  D#5:4 r:4', 'わ た し_ よ り_ お そ く', 'slower than I am']];
// the run of four rising notes is the antenna again
const OUT = [
  [0, 'B4:1 D5:1 E5:1 G5:2 F#5:1 E5:1 D5:1  G5:1 E5:4 r:3', 'けん が い の_ ま ま_ は し る', 'Running on with no service'],
  [8, 'D5:1 D5:1 D5:1 B4:1 D5:1 D5:1 E5:1 D5:1  A4:1 D5:1 E5:2 F#5:3 r:1', 'き み へ=え の_ こ と ば は=わ_ ま だ_ と ちゅう', 'and the words for you are still on their way'],
  [16, 'B4:1 D5:1 E5:1 G5:2 F#5:1 E5:1 D5:1  E5:5 r:3', 'トン ネ ル を_ ぬ け た ら', 'When we come out of the tunnel'],
  [24, 'C5:2 E5:2 D5:1 C5:1 E5:2  F#5:5 r:3', 'いっ せい に_ と ど け', 'let them all arrive at once'],
  [32, 'B4:1 D5:1 E5:1 G5:2 F#5:1 E5:1 D5:1  G5:1 E5:4 r:3', 'ご じゅっ けん の_ お な じ_ も じ', 'Fifty messages, all the same words:'],
  [40, 'D5:1 D5:1 E5:1 D5:1 B4:1 D5:1 D5:1 E5:1  F#5:2 D5:4 r:2', 'あ い た い_ だ け で_ う ま る', 'nothing but "I miss you", until it is full,'],
  [48, 'C5:1 E5:2 C5:1 D5:2 D5:1 B4:1  E5:1 G5:1 E5:2 r:4', 'が めん の_ む こう で_ き み が', 'and you, on the far side of the screen,'],
  [54.5, 'D5:1 E5:1 F#5:1 G5:3 E5:6', 'わ ら う_ ま で', 'have to laugh']];
const DARK = [
  [0, 'r:1 G4:1 G4:1 B4:1 B4:1 C5:1 B4:2  D5:1 D5:1 B4:1 A4:1 G4:1 A4:1 B4:2', 'こ こ に_ い る よ_ が_ つ く_ こ ろ に は=わ', 'By the time "I am here" gets there'],
  [8, 'r:1 C5:1 C5:1 C5:1 E5:1 D5:1 C5:2  B4:1 B4:2 A4:1 G4:1 E4:3', 'こ こ に_ い た よ_ に_ なっ て_ い る', 'it will have turned into "I was here"'],
  [16, 'r:4 G4:2 A4:2  D5:6 E5:2  F#5:8', 'そ れ で も =お', 'and all the same']];

const S0 = { head: 0, riff: 32, verse: 64, build: 96, first: 120, turn: 184, down: 200, near: 232, second: 256, dark: 320, solo: 352, last: 368, tag: 432, end: 448 }, half = { unit: .5, up: LOW };
export const lyrics = () => sung(verse(S0.head, OUT.slice(0, 4), { ...half, vel: .5 }), verse(S0.verse, IN, { ...half, vel: .52 }), verse(S0.build, NEAR, { ...half, vel: .6 }), verse(S0.first, OUT, { ...half, vel: .7 }), verse(S0.down, DOWN, { ...half, vel: .54 }), verse(S0.near, NEAR, { ...half, vel: .62 }), verse(S0.second, OUT, { ...half, vel: .71 }), verse(S0.dark, DARK, { ...half, vel: .47 }), verse(S0.last, OUT, { ...half, vel: .73 }), verse(S0.tag - 48, OUT.slice(6), { ...half, vel: .7 }));

// ---- chords. In the tunnel the bass never moves from its E
const RIFF = 'Em C G D', TUNNEL = 'Em7 C/E Am/E D/E Em7 C/E Am7 B7sus+B7', LIGHT = 'C D Bm7 Em7 Am7 B7', CHORUS = 'Em C G D/F# Em C Am7 B7 Em C G D/F# Am7+Bm7 C+D Em Em';
const C = { head: chart(S0.head, 'Em C G D/F# Em C Am7 B7'), riff: chart(S0.riff, RIFF + ' Em C G B7'), verse: chart(S0.verse, TUNNEL), build: chart(S0.build, LIGHT), first: chart(S0.first, CHORUS), turn: chart(S0.turn, 'Em C G D'), down: chart(S0.down, TUNNEL), near: chart(S0.near, LIGHT), second: chart(S0.second, CHORUS), dark: chart(S0.dark, 'Cadd9 G/B Am7 Em7 Cadd9 D B7sus B7'), solo: chart(S0.solo, 'Em C G D'), last: chart(S0.last, CHORUS), tag: chart(S0.tag, 'Am7+Bm7 C+D Em Em'), end: chart(S0.end, 'Em9 Em9') };
export const CHART = Object.values(C).flat();
const part = (a, b) => lyrics().filter(w => w.t >= a && w.t < b), under = (a, b) => below(part(a, b), CHART, { low: LOW, beat: true, scale: [4, 6, 7, 9, 11, 0, 2] });
export const harmony = () => [...under(S0.second + 32, S0.dark), ...under(S0.last, S0.end)];
export const DOUBLE = [...sides(S0.first, S0.turn), ...sides(S0.second, S0.dark), ...sides(S0.last, S0.end, -12, [42, 58]), ...sides(S0.last, S0.end, -10, [71, 83], { of: 'harmony' })];

export const MIX = { hyper: 1, supersaw: 1, pluck: 1, synbass: 4, wire: 4.5, crunch: 1, gust: 4, dance: 1.5, piano: 2, halo: 3, fantasy: 5, crystal: 0, hands: 6 };
const tunnel = (shut, open) => { const go = (from, out) => [[from - .1, open], [from, shut], [out - 24, shut * 1.15], [out - 2, open * .6], [out, open]]; return [[0, shut], [24, shut * 3], [S0.riff, open], ...go(S0.verse, S0.first), ...go(S0.down, S0.second), [S0.dark - .1, open], [S0.dark, shut * 1.6], [S0.solo - 4, open * .5], [S0.solo, open]]; };   // everything but the singer and the drums is heard through the wall of the tunnel
export const FX = desk({ sweep: { supersaw: { lp: tunnel(480, 16000), res: .15 }, crunch: { lp: tunnel(520, 16000), res: .15 }, synbass: { lp: tunnel(700, 16000), res: .1 }, hyper: { lp: tunnel(600, 17000), res: .3 }, gust: { lp: [[0, 260], [24, 420], [31.5, 11000], [38, 300], [S0.verse, 300], [S0.build + 8, 320], [S0.first - 4, 11000], [S0.first + 6, 300], [S0.near + 8, 320], [S0.second - 4, 11000], [S0.second + 6, 300], [S0.dark, 260], [S0.solo - .5, 9000], [S0.solo + 6, 300], [S0.end, 300], [S0.end + .1, 9000], [S0.end + 8, 260]], res: .4 } } });

const HOOK = 'E5:1 G5:1 A5:1 B5:5 r:2 A5:2 G5:2 E5:2 | E5:1 G5:1 A5:1 C6:5 r:2 B5:2 A5:2 G5:2 | D5:1 G5:1 A5:1 B5:5 r:2 A5:2 G5:2 D5:2 | D5:1 F#5:1 A5:1 D6:5 C6:2 B5:2 A5:2 F#5:2', TURN = 'D#5:1 F#5:1 A5:1 B5:5 A5:2 F#5:2 D#5:2 B4:2';
const BARS = ['E5', 'G5', 'A5', 'B5'];

export function song() {
  const { S, put, beat, percuss, tune, slide, pads, hold, arps, sparkle, keysOf, guitars, chug, rolling, bassline, comp, rise, fall, back, land } = studio({ seed: 21, bpm: BPM, low: LOW });
  const BREAK = { 36: 'X..x......x.x...|X..x..x...x.....', 38: '....X.......X...|....X.......X...', 40: '.......-.-..x..-|.......-.-..x-.o', 44: 'x.o.x.o.x.o.x.o.|x.o.x.o.x.o.xoo.' }, FLOOR = { 36: 'X...X...X...X...', 46: '..x...x...x...x.', 39: '....x.......x...' };
  /** The antenna: n quick rising notes. */
  const antenna = (t, n, ch = 'pluck', vel = 92, up = 0) => BARS.slice(0, n).forEach((k, i) => tune(ch, t + i / 4, k + (i === n - 1 ? ':5' : ':1'), vel + i * 4, { up }));

  // the chorus as a telephone would play it, before anything has happened
  hold('halo', C.head, 50); hold('supersaw', C.head, 60); arps(C.head, 60, 12); bassline(C.head.slice(4), '1...1...1...1...', 84); beat(S0.head + 16, 3, { 36: 'x...x...x...x...' }, .75); beat(S0.head + 16, 3, { 42: '..-...-...-...-.' }, .9); rise(S0.head + 16, 15.4, 100); back(S0.riff); beat(S0.head + 28, 1, { 40: '........x.xoxxxx' });
  // the riff
  const riff = (from, list, vel, last) => { land(from); fall(from, 6, 88); tune('hyper', from, HOOK, vel, { octave: -12 }); if (last) tune('hyper', from + 16, HOOK.split('|').slice(0, 3).join('|') + '|' + TURN, vel, { octave: -12 }); chug(list, 'X..mm.X..mm.X.mm'); bassline(list, '1..11.1..11.1.81', 108); pads(list, 76); beat(from, list.length / 2, BREAK); };
  riff(S0.riff, C.riff, 110, true); beat(S0.riff + 30, 1, { 50: 'x.x.....', 47: '....x.x.', 40: '......xx' });

  // in the tunnel: one note in the bass, and an antenna that loses a bar with every line
  const under = (from, list, second) => { put('dance', from, .1, 49, 80); hold('supersaw', list, 74); hold('halo', list, 34); chug(list, second ? 'm.m.m.m.m.m.m.mm' : 'm...m.m.m...m.m.', 100); bassline(list, second ? '1.1.1.1.1.1.1.1.' : '1.....1.1.....1.', 100); put('gust', from, 24, 60, 60, { swell: [-6, 0] });
    [4, 3, 2, 1].forEach((n, i) => antenna(from + i * 8 + 7, n, 'pluck', 98, n > 1 ? 0 : -1)); [3, 2, 1].forEach((n, i) => antenna(from + i * 8 + 3, n, 'pluck', 70));
    beat(from, 4, { 36: 'X.........x.....|X..x......x.....', 40: '........X.......|........X.....-.', 44: second ? 'xoo.xoo.xoo.xoo.|xoo.xoo.xoo.xooo' : 'x...o...x...o...|x...o...x...o.o.' }, .82); percuss(from, 4, { 75: '......x.........|......x......x..' }, .8); };
  under(S0.verse, C.verse);
  // towards the light, six bars long: the end comes sooner than it should
  const light = (from, list, big) => { hold('supersaw', list, 80); hold('halo', list, 60); chug(list.slice(0, 4), 'm.m.m.m.m.m.m.m.', 104); guitars(list.slice(4, 5), 'long', 104); bassline(list.slice(0, 5), '1.1.1.1.1.1.1.1.', 104); arps(list.slice(0, 5), 70); put('synbass', from + 20, .5, 47, 108); for (const k of [59, 63, 66, 69]) put('hyper', from + 20, .4, k, 104); guitars([{ ...list[5], d: .5 }], 'long', 112);
    beat(from, 1, { 36: 'X...x...X...x...|X...x...X...x...|X...X...X...X...|X...X...X...X...|x.x.x.x.x.x.x.x.|X...............', 38: `${big ? '....X.......X...|....X.......X...' : '................|................'}|o...o...o...o...|o.o.o.o.o.o.o.o.|oooooooooooooooo|X...............`, 42: '..x...x...x...x.|..x...x...x...x.' }, .86); for (let i = 0; i < 16; i++) put('dance', from + 16 + i / 4, .1, 38, 56 + i * 3.6); rise(from, 23.4, 104); back(from + 24); antenna(from + 23, 4, 'pluck', 104); antenna(from + 23, 4, 'crystal', 90); };
  light(S0.build, C.build);
  /** Messages arriving. Exactly as many as she says there are. */
  const arrive = (from, n, list, spread, vel = 92) => { for (let i = 0; i < n; i++) { const t = from + Math.floor(i * spread * 4 / n + (i % 3) * .4) / 4, c = list.findLast(c => c.t <= t), T = [...c.tones, ...c.tones.map(k => k + 12)]; put('crystal', t, .3, T[(i * 5 + (i >> 2)) % 8] + 12 + (i % 7 === 3 ? 12 : 0), vel - (i % 4) * 7); } };
  const ANSWER = [[5.5, 'E5:1 G5:1 A5:1 C6:4'], [21, 'E5:1 G5:1 A5:1 C6:5 B5:2 G5:2'], [37.5, 'E5:1 G5:1 A5:1 C6:4'], [46.75, 'D5:1 F#5:1 A5:1 D6:3'], [58, 'E5:1 G5:1 A5:1 B5:7 A5:2 G5:2 | E5:1 G5:1 A5:1 B5:5']];
  const chorus = (from, list, n) => { land(from); fall(from, 6, 90); pads(list, 78 + n * 3); guitars(list.slice(0, 4), 'long', 108 + n * 2); chug(list.slice(4, 8), 'X.....X.....X.m.', 108 + n * 2); guitars(list.slice(8, 12), 'long', 110 + n * 2); chug(list.slice(12), 'X...m.m.X.m.m.mm', 110 + n * 2); rolling(list, 110); arps(list, 66 + n * 3); keysOf(list, 86 + n * 4, [0, 1.5, 3]);
    beat(from, 8, n < 3 ? BREAK : { ...BREAK, ...FLOOR, 38: BREAK[38] }); put('dance', from + 32, .1, 49, 104); percuss(from, 8, { 54: '..x...x...x...x.|..x...x...x...x.' }, .8); beat(from + 28, 1, { 50: '........x.x.....', 47: '............x.x.', 40: '.............x.x' }); beat(from + 60, 1, { 40: '........x.xoxxxx', 45: '........x...x...' }); for (const [t, text] of ANSWER) tune('hyper', from + t, text, 92 + n * 3, { octave: -12 }); if (n > 1) { put('dance', from + 32, .1, 57, 96); arrive(from + 32, 50, list, 16, 90); } };
  chorus(S0.first, C.first, 1);
  riff(S0.turn, C.turn, 108); under(S0.down, C.down, true); light(S0.near, C.near, true); chorus(S0.second, C.second, 2);

  // no bars at all. Then one, two, three, four
  put('dance', S0.dark, .1, 57, 92); hold('halo', C.dark, 56); hold('fantasy', C.dark.slice(0, 4), 64, { up: 12 }); C.dark.forEach((c, j) => { const T = [c.bass + 12, ...c.tones, c.tones[1] + 12]; [0, 1.5, 2.5, 3].forEach((t, i) => j < 6 && S.add('piano', c.t + t, i ? 1.4 : 3.6, LOW + T[[0, 2, 4, 3][i]], 88 - i * 4, .014)); put('synbass', c.t, 3.6, c.bass, 72); }); put('gust', S0.dark, 16, 60, 74, { swell: [0, -8] }); rise(S0.dark + 16, 15.4, 104);
  [1, 2, 3, 4].forEach((n, i) => antenna(S0.dark + 19 + i * 4 - (i > 2 ? 0 : 0), n, 'crystal', 84 + i * 6)); beat(S0.dark + 24, 1, { 36: 'x...x...x...x...|x.x.x.x.x.x.....', 38: 'o...o...o...o...|o.o.o.o.oooooooo' }, .85); back(S0.solo);
  land(S0.solo); chug(C.solo, 'X..mm.X..mm.X.mm', 114); bassline(C.solo, '1..11.1..11.1.81', 110); pads(C.solo, 78); beat(S0.solo, 2, BREAK); beat(S0.solo + 12, 1, { 40: '........x.xoxxxx', 47: '........x...x...' });
  slide('wire', S0.solo, parse('B5:6 A5:1 G5:1 E5:2 G5:2 A5:1 B5:1 D6:2 | E6:5 D6:1 C6:2 B5:1 A5:1 G5:2 A5:2 G5:1 E5:1 | D5:2 G5:2 B5:3 A5:1 G5:2 B5:1 C6:1 D6:4 | F#6:3 E6:1 D6:2 A5:2 C6:1 B5:1 A5:1 F#5:1 A5:4'), 112, n => n.d < 1.2);
  chorus(S0.last, C.last, 3); slide('wire', S0.last + 32, parse('r:4 B5:4 E6:8 | E6:6 D6:2 C6:8 | B5:6 C6:2 D6:8 | A5:4 D6:4 F#6:8'), 78);

  // out in the open
  pads(C.tag, 86); guitars(C.tag, 'long', 114); rolling(C.tag, 112); arps(C.tag, 74); beat(S0.tag, 2, { ...BREAK, ...FLOOR }); arrive(S0.tag + 8, 50, C.tag, 16, 96); tune('hyper', S0.tag + 8, HOOK.split('|')[0] + '|' + HOOK.split('|')[0], 108, { octave: -12 });
  land(S0.end); hold('supersaw', [{ ...C.end[0], d: 7 }], 88, { swell: [0, -30] }); guitars([{ ...C.end[0], d: 7 }], 'long', 114); put('synbass', S0.end, 2, C.end[0].bass, 114); antenna(S0.end, 4, 'hyper', 104); put('gust', S0.end, 8, 60, 96, { swell: [0, -30] });
  // one more, a little late
  antenna(S0.end + 8, 4, 'crystal', 88);
  return S.done();
}
