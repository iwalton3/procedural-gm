import { verse, sung } from '../imaginary-singer/sung.mjs';
import { studio, chart, desk, below, sides, parse, during } from './studio.mjs';
export const TITLE = '第二理科室 (Science Room Two)', LANG = 'ja', VOICE = 'clear', BPM = 150, BAR = 4, BEATS = 488, WET = 1.1, VOX = 1.25, BAND = .5, LOW = -1;
export const ABOUT = 'Two voices on the green screen of a school oscilloscope. The second one comes in three beats behind the first, then two, then one, then half of one, and in the last chorus the waves lie on top of each other.';

// ---- the words. Tunes count in eighth notes
const ROOM = [
  [0, 'r:1 C#4:1 F#4:1 F#4:1 G#4:1 A4:1 B4:1 A4:1  G#4:1 B4:2 G#4:2 E4:2 r:1', 'だ い に_ り か し つ の_ カー テン は=わ', 'The curtains of Science Room Two'],
  [8, 'r:1 A4:1 B4:1 C#5:1 C#5:1 B4:1 A4:1 B4:1  D5:1 D5:1 C#5:1 B4:1 A4:1 B4:2 r:1', 'い つ も_ す こ し_ だ け_ あ い て_ い る', 'always stand a little open'],
  [16, 'r:1 F#4:1 A4:1 C#5:1 D5:1 C#5:2 A4:1  B4:1 B4:1 B4:1 C#5:1 B4:1 G#4:2 r:1', 'オ シ ロ ス コー プ の_ み ど り の_ せん', 'The green line on the oscilloscope'],
  [24, 'r:1 B4:1 B4:1 A4:1 B4:1 D5:1 C#5:1 B4:1  C#5:2 G#4:4 r:2', 'き み の_ こ え の_ か た ち', 'is the shape of your voice']];
const BOARD = [
  [0, 'r:1 C#4:1 F#4:1 F#4:2 G#4:1 A4:1 B4:1  G#4:1 B4:2 G#4:2 E4:2 r:1', 'こ く ばん に_ の こっ た_ けい さん は=わ', 'The sum that was left on the blackboard'],
  [8, 'r:1 A4:1 B4:1 C#5:1 C#5:1 B4:1 A4:1 B4:1  D5:1 D5:1 C#5:1 B4:1 A4:1 B4:2 r:1', 'さ い ご の_ ひ と つ が_ ま ち がっ て る', 'goes wrong in its very last line'],
  [16, 'r:1 F#4:1 A4:1 C#5:1 D5:1 C#5:1 C#5:1 A4:1  B4:1 B4:1 C#5:2 G#4:3 r:1', 'だ れ も_ な お さ な い_ ま ま で', 'Nobody ever put it right'],
  [24, 'r:1 B4:1 B4:1 A4:1 D5:4  C#5:5 r:3', 'な つ に_ なっ た', 'and it was summer']];
const MIKE = [
  [0, 'F#4:1 F#4:1 A4:1 A4:1 D5:1 D5:2 C#5:1  B4:1 B4:1 E5:1 D5:1 B4:2 B4:1 r:1', 'マ イ ク に_ む かっ て_ な ま え を_ いっ て', 'Say your name into the microphone'],
  [8, 'E4:1 G#4:1 B4:1 B4:1 C#5:1 B4:1 G#4:1 r:1  A4:2 C#5:1 B4:1 A4:1 C#5:2 r:1', 'は ず か し い_ な ら_ すう じ で_ い い', 'or if you are shy, just a number'],
  [16, 'D5:1 D5:3 r:4  E5:4 r:4  F#5:6 r:2', 'い ち_ に_ さん', 'One, two, three']];
const WAVES = [
  [0, 'A4:1 C#5:1 D5:1 F#5:2 E5:1 D5:1 C#5:1  C#5:1 B4:1 C#5:1 F5:2 C#5:2 r:1', 'な み が_ ふ た つ_ か さ な る_ ま で', 'Until the two waves lie on top of each other'],
  [8, 'r:1 A4:1 C#5:1 E5:2 C#5:1 B4:1 A4:1  B4:3 r:5', 'つ ま み を_ ま わ す', 'I go on turning the knob'],
  [16, 'A4:1 C#5:1 D5:1 F#5:2 E5:1 D5:1 C#5:1  C#5:2 F5:1 F5:4 r:1', 'はん ぱ ちょう_ お く れ の_ ほう か ご', 'After school, half a wavelength late'],
  [24, 'r:1 A4:1 C#5:1 E5:2 E5:1 C#5:1 E5:1  F#5:4 r:4', 'き み に_ お い つ け', 'catch up with you']];
const LATE = [
  [32, 'A4:1 C#5:1 D5:1 F#5:2 E5:1 D5:1 C#5:1  C#5:1 B4:1 C#5:1 F5:2 C#5:2 r:1', 'ズ レ て_ い る_ か ら_ き れ い_ だっ た', 'It was lovely because it was out of step'],
  [40, 'r:1 A4:1 C#5:1 E5:2 C#5:1 B4:1 A4:1  B4:1 D5:2 E5:3 r:2', 'そう_ いっ た ら_ わ ら う_ か な', 'If I told you that, would you laugh?'],
  [48, 'F#5:2 F#5:1 E5:1 D5:2 C#5:1 B4:1  C#5:2 E5:4 r:2', 'でん げん を_ き る_ ま え に', 'Before I switch it off at the wall'],
  [56, 'F#5:2 E5:1 D5:1 B4:2 E5:2  F#5:6 r:2', 'もう_ い ち ど_ だ け', 'just once more']];
const GLOW = [
  [0, 'r:1 F#4:1 B4:1 B4:1 D5:1 C#5:1 B4:1 A4:1  B4:1 B4:1 E5:1 D5:1 B4:1 B4:2 r:1', 'ひ か り が_ き え て も_ し ば ら く は=わ', 'Even when the light has gone, for a while'],
  [8, 'r:1 C#5:1 C#5:2 B4:1 A4:1 B4:1 C#5:1  E5:2 C#5:1 B4:1 C#5:3 r:1', 'が めん に_ の こ る_ せん が_ あ る', 'a line stays behind on the screen'],
  [16, 'r:1 B4:1 B4:1 C#5:1 D5:1 E5:1 F#5:2  E5:3 D5:1 B4:4  C#5:9', 'そ れ を_ き み と_ よん で_ い る', 'and that is what I call you']];

const S0 = { trace: 0, open: 16, verse: 48, mike: 80, first: 112, turn: 176, board: 192, again: 224, second: 256, glow: 320, solo: 352, last: 384, tag: 448, end: 472 }, half = { unit: .5, up: LOW };
const chorus = (at, vel, up = 0) => verse(at, [...WAVES, ...LATE], { ...half, up: LOW + up, vel });
export const lyrics = () => sung(verse(S0.verse, ROOM, { ...half, vel: .53 }), verse(S0.mike, MIKE, { ...half, vel: .6 }), chorus(S0.first, .69), verse(S0.board, BOARD, { ...half, vel: .55 }), verse(S0.again, MIKE, { ...half, vel: .61 }), chorus(S0.second, .7), verse(S0.glow, GLOW, { ...half, vel: .48 }), chorus(S0.last, .72), verse(S0.tag - 48, LATE.slice(2).map(([t, ...r]) => [t, ...r]), { ...half, vel: .68 }));

// ---- chords
const DESK = 'F#m7 E/G# AM7 Bm7 DM7 C#m7 Bm7 C#7sus+C#7', COUNT = 'D E C#m7 F#m7 Bm7 C#m7 D E7sus', LOOP = 'DM7 C#7 F#m7 Em7+A7', WHOLE = LOOP + ' DM7 C#7 F#m7 B7 ' + LOOP + ' Bm7 C#m7 D+E F#m';
const C = { trace: chart(S0.trace, LOOP), open: chart(S0.open, LOOP + ' DM7 C#7 F#m7 B7'), verse: chart(S0.verse, DESK), mike: chart(S0.mike, COUNT), first: chart(S0.first, WHOLE), turn: chart(S0.turn, LOOP), board: chart(S0.board, DESK), again: chart(S0.again, COUNT), second: chart(S0.second, WHOLE), glow: chart(S0.glow, 'Bm7 E AM7 F#m7 Bm7 E C#7sus C#7'), solo: chart(S0.solo, LOOP + ' DM7 C#7 F#m7 E7sus'), last: chart(S0.last, WHOLE), tag: chart(S0.tag, 'Bm7 C#m7 D+E F#m7 DM7 Em7+A7'), end: chart(S0.end, 'DM9 DM9') };
export const CHART = Object.values(C).flat();
const part = (a, b) => lyrics().filter(w => w.t >= a && w.t < b), A = [9, 11, 1, 2, 4, 6, 8];
/** The second wave: the end of each line again, `late` beats behind the first, where the singer has stopped. Then nearer. */
const trail = (from, late, takes) => takes.flatMap(([a, b]) => part(from + a, from + b).map(w => ({ ...w, t: w.t + late, d: Math.min(w.d, from + Math.ceil(b / 16) * 16 - w.t - late), vel: w.vel * .8 })));
const CLOSER = { low: LOW, beat: true, scale: A };
export const harmony = () => [
  ...trail(S0.first, 3, [[10.9, 12.6], [26.4, 28.1]]), ...trail(S0.second, 2, [[10.9, 12.6], [26.4, 28.1]]),
  ...below(part(S0.second + 48, S0.glow), CHART, CLOSER), ...below(part(S0.last, S0.end), CHART, CLOSER)];
export const DOUBLE = [...sides(S0.first, S0.turn), ...sides(S0.second, S0.glow), ...sides(S0.last, S0.end, -12, [42, 58]), ...sides(S0.first, S0.end, -9, [71, 83], { of: 'harmony' })];

export const MIX = { hyper: 3, supersaw: 0, pluck: 1, synbass: 4, gust: 4, dance: 1.5, piano: 2.5, dulcimer: 1, halo: 2, fantasy: 4, crystal: 1, brass: 3, hands: 6, square: 5, strings: 3 };
export const FX = desk({ sweep: { square: { lp: [[0, 500], [15, 5000], [S0.glow - .1, 5000], [S0.glow, 900], [S0.solo, 7000]], res: .2 }, hyper: { lp: [[S0.open, 12000], [S0.mike, 12000], [S0.mike + .1, 900], [S0.first, 14000], [S0.again, 14000], [S0.again + .1, 900], [S0.second, 14000]], res: .25 },
  gust: { lp: [[0, 260], [S0.open - .5, 9000], [S0.open + 6, 300], [S0.mike + 14, 260], [S0.first - .5, 12000], [S0.first + 6, 300], [S0.again + 14, 260], [S0.second - .5, 12000], [S0.second + 6, 300], [S0.glow + 16, 260], [S0.solo - .5, 11000], [S0.solo + 6, 300], [S0.last - 6, 300], [S0.last - .5, 12000], [S0.last + 6, 300]], res: .4 } }, echo: { send: { square: -12, dulcimer: -14 } }, wide: { strings: 1.5 } });

/** The trace on the screen: over the top, down through the middle, and up again. In sixteenths. */
const TRACE = ['C#6:2 A5:2 F#5:3 A5:1 C#6:2 A5:2 F#5:2 E5:2', 'F5:3 G#5:3 B5:2 C#6:6 r:2', 'C#6:2 A5:2 F#5:3 A5:1 C#6:2 E6:2 C#6:2 A5:2', 'B5:3 G5:3 E5:2 A5:3 G5:3 E5:2', 'C#6:2 A5:2 F#5:3 A5:1 C#6:2 A5:2 F#5:2 E5:2', 'F5:3 G#5:3 B5:2 C#6:3 D6:3 C#6:2', 'C#6:4 B5:2 A5:2 G#5:2 A5:2 F#5:4', 'D#5:3 F#5:3 A5:2 B5:6 r:2'];

export function song() {
  const { S, put, beat, percuss, tune, pads, hold, comp, hammers, arps, sparkle, stab, bassline, rise, fall, back, land } = studio({ seed: 53, bpm: BPM, low: LOW });
  const DISCO = { 36: 'X...X...X...X...', 38: '....X.......X...', 46: '..x...x...x...x.', 42: 'x.-xx.-xx.-xx.-x' }, STEP = { 36: 'X.....x...X.....|X.....x..x......', 40: '....X.......X..-|....X.......X.-.', 44: 'x.o-x.o-x.o-x.o-' };
  const trace = (from, bars, vel, { ch = 'square', late = 0, up = 0, first = 0 } = {}) => { for (let i = 0; i < bars; i++) tune(ch, from + late + i * 4, TRACE[(first + i) % 8], vel, { up, gate: .8 }); };

  // the line on the screen, and its echo half a beat behind
  trace(S0.trace, 4, 92); trace(S0.trace, 4, 62, { ch: 'pluck', late: .5, up: 12 }); hold('strings', C.trace, 50, { swell: [-6, 0] }); beat(S0.trace + 8, 1, { 36: 'x...x...x...x...|x...x...x.x.....', 42: '..x...x...x...x.|x.x.x.x.x.x.xxxx' }, .82); rise(S0.trace, 15.5, 96); back(S0.open);
  const open = (from, list, bars) => { land(from); fall(from, 6, 84); trace(from, bars, 104); trace(from, bars, 92, { ch: 'hyper', up: -12 }); trace(from, bars, 70, { ch: 'dulcimer', late: .5 }); hold('strings', list, 70); hold('supersaw', list, 74); comp('piano', list, 'x..x..x...x..x..', 98, { up: 12, bass: true }); bassline(list, '1.8.1.8.1.8.1.85', 108); beat(from, bars, DISCO); percuss(from, bars, { 54: '..x...x...x...x.' }); };
  open(S0.open, C.open, 8); stab(S0.open + 28, C.open.at(-1), 104); stab(S0.open + 29.5, C.open.at(-1), 104); beat(S0.open + 30, 1, { 50: 'x.x.....', 47: '....x.x.', 45: '......xx' });

  // after school: broken beat, piano, chalk
  const desk = (from, list, second) => { put('dance', from, .1, 49, 78); hold('halo', list, 50); comp('piano', list, second ? 'x..x..x.....x.x.' : 'x.....x...x.....', 78, { up: 12, d: .5 }); bassline(list, second ? '1..1..8.1..5..8.' : '1-....8.1-..5...', 104); beat(from, 4, STEP, .82); percuss(from, 4, { 75: 'x..x..x.........|..........x..x..', 82: '..o...o...o...o.' }, .8);
    arps(list, second ? 66 : 54, 12, { every: second ? 1 : 2 }); if (second) hammers(list, 62, 12, 2); };
  desk(S0.verse, C.verse); sparkle(C.verse, 74, [3.5]);
  // one, two, three
  const mike = (from, list, second) => { hold('halo', list, 60); hold('supersaw', list, 78); comp('hyper', list.slice(0, 4), 'x...x...x...x...', 96, { up: 0, d: .8 }); comp('piano', list.slice(0, 4), 'x..x..x.x..x..x.', 82, { up: 12 }); bassline(list.slice(0, 4), '1.1.1.1.1.1.1.18', 104); beat(from, 4, { 36: 'X...X...X...X...', 39: second ? '....x.......x...' : '............x...', 42: '..x...x...x...x.' }, .86); beat(from + 12, 1, { 40: '........x.x.xxxx' }, .9);
    list.slice(4, 7).forEach((c, i) => { stab(c.t, c, 110); stab(c.t + 1.5, c, 96); put('synbass', c.t, .8, c.bass, 110); put('synbass', c.t + 1.5, .3, c.bass, 96); put('dance', c.t, .1, 36, 122); put('dance', c.t, .1, 38, 112); put('dance', c.t + 1.5, .1, 36, 104); for (let j = 0; j <= i; j++) put('crystal', c.t + 2.5 + j * .5, .4, c.tones[j] + 24, 88); }); percuss(from + 16, 3, { 76: 'x...x...x...x...' }, .9);
    const c = list[7]; bassline([c], '1.1.1.1.11111111', 108); comp('hyper', [c], 'x.x.x.x.xxxxxxxx', 96, { up: 0, d: .18 }); beat(from + 28, 1, { 36: 'X...X...X.X.X.X.', 38: 'o.o.o.o.xxxxxxxx' }); rise(from + 14, 17.4, 106); back(from + 32); };
  mike(S0.mike, C.mike);
  /** late: how far the second wave is behind, in beats. The dulcimer has it too. */
  const both = (from, list, n, late) => { land(from); fall(from, 6, 88); pads(list, 74 + n * 4); hold('strings', list, 58 + n * 5, { up: 12 }); comp('piano', list, 'x..x..x...x..x..', 90 + n * 4, { up: 12, bass: true }); bassline(list, '1.8.1.8.1.8.1.85', 110); beat(from, 16, DISCO); percuss(from, 16, { 54: '..x...x...x...x.', 70: n > 1 ? 'x-o-x-o-x-o-x-oo' : '................' }, .9); put('dance', from + 32, .1, 49, 102); arps(list, 58 + n * 3);
    for (const b of [4, 20, 36]) { tune('square', from + b + 1.5, 'F5:2 G#5:2 B5:2 C#6:4', 78 + n * 4, { gate: .8 }); if (late) tune('dulcimer', from + b + 1.5 + late / 2, 'F5:2 G#5:2 B5:2 C#6:4', 92); else tune('dulcimer', from + b + 1.5, 'F5:2 G#5:2 B5:2 C#6:4', 100); }
    trace(from + 8, 2, 70 + n * 4, { first: 2, ch: 'pluck' }); trace(from + 24, 2, 76 + n * 4, { first: 6, ch: 'square' }); trace(from + 40, 2, 70 + n * 4, { first: 2, ch: 'pluck' }); [28, 29.5, 31].forEach(b => stab(from + b, during(list, from + b), 104)); sparkle(list.slice(12), 92, [0, .75, 1.5, 2.25]); [56, 57.5, 58, 59.5].forEach(b => stab(from + b, during(list, from + b), 108));
    percuss(from + 28, 1, { 63: '........x.x.....', 64: '............xx.x' }); beat(from + 30, 1, { 50: 'x.x.....', 47: '....x.x.' }); beat(from + 60, 1, { 40: '........x.xoxxxx', 47: '..........x.....', 45: '............x...' }); };
  both(S0.first, C.first, 1, 3); open(S0.turn, C.turn, 4); beat(S0.turn + 14, 1, { 45: 'x.x.....', 47: '....x.x.' });
  desk(S0.board, C.board, true); mike(S0.again, C.again, true); both(S0.second, C.second, 2, 2);

  // the afterglow
  put('dance', S0.glow, .1, 57, 92); hold('halo', C.glow, 58); hold('fantasy', C.glow, 58, { up: 12 }); C.glow.forEach((c, j) => { const T = [c.bass + 12, ...c.tones, ...c.tones.map(k => k + 12)]; for (let i = 0; i < 8; i++) j < 7 && S.add('piano', c.t + i / 2, i ? 1.1 : 3.9, LOW + T[[0, 2, 3, 4, 5, 4, 3, 2][i]], 88 - (i ? 10 : 0) + (i % 4 === 0 ? 5 : 0), .012); put('synbass', c.t, 3.6, c.bass, 74); });
  trace(S0.glow + 12, 1, 58, { first: 0 }); tune('square', S0.glow + 28, 'C#6:2 G#5:2 F5:3 G#5:1 C#6:2 G#5:2 F5:2 C#5:2', 74, { gate: .8 }); beat(S0.glow + 16, 3, { 36: 'x.......x.......', 37: '....x.......x...' }, .78); rise(S0.glow + 18, 13.4, 104); back(S0.solo); beat(S0.glow + 28, 1, { 36: 'x...x...x.x.....', 38: 'o.o.o.o.oooooooo' }, .88);
  // the two of them turning the knob: a beat behind, half a beat behind, together
  const s = 'F#6:3 C#6:3 A5:2 B5:2 C#6:2 A5:4 | G#5:3 B5:3 C#6:2 F6:6 r:2 | F#6:2 E6:2 C#6:2 A5:2 B5:2 C#6:2 E6:4 | D6:3 B5:3 G5:2 G5:2 A5:2 C#6:4', e = 'F#6:3 C#6:3 A5:2 B5:2 C#6:2 D6:4 | C#6:3 B5:3 G#5:2 F5:6 r:2 | A5:2 C#6:2 F#6:2 E6:2 C#6:2 E6:2 F#6:4 | E6:3 D6:3 B5:2 A5:2 B5:2 D6:2 E6:2';
  land(S0.solo); hold('supersaw', C.solo, 72); hold('strings', C.solo, 66); comp('piano', C.solo, 'x..x..x...x..x..', 92, { up: 12, bass: true }); bassline(C.solo, '1.8.1.8.1.8.1.85', 110); beat(S0.solo, 8, DISCO); percuss(S0.solo, 8, { 54: '..x...x...x...x.' }); tune('square', S0.solo, s, 104, { gate: .85 }); tune('dulcimer', S0.solo + 1, s, 88); tune('square', S0.solo + 16, e, 106, { gate: .85 }); tune('dulcimer', S0.solo + 16.5, e, 92, { up: 0 }); beat(S0.solo + 28, 1, { 40: '........x.xoxxxx', 47: '........x.x.....' }); rise(S0.solo + 22, 9.6, 100); back(S0.last);
  both(S0.last, C.last, 3, 0);

  // once more, she said
  pads(C.tag, 84); hold('strings', C.tag, 70, { up: 12 }); comp('piano', C.tag, 'x..x..x...x..x..', 100, { up: 12, bass: true }); bassline(C.tag, '1.8.1.8.1.8.1.85', 110); beat(S0.tag, 6, DISCO); percuss(S0.tag, 6, { 54: '..x...x...x...x.' }); arps(C.tag, 66); [8, 9.5, 10, 11.5].forEach(b => stab(S0.tag + b, during(C.tag, S0.tag + b), 108)); trace(S0.tag + 12, 1, 104, { first: 2 }); trace(S0.tag + 12, 1, 92, { first: 2, ch: 'dulcimer' }); trace(S0.tag + 16, 1, 104); trace(S0.tag + 16, 1, 92, { ch: 'dulcimer' }); trace(S0.tag + 20, 1, 106, { first: 3 }); trace(S0.tag + 20, 1, 92, { first: 3, ch: 'dulcimer' });
  land(S0.end); const [z] = C.end; hold('supersaw', [{ ...z, d: 8 }], 84, { swell: [0, -30] }); hold('strings', [{ ...z, d: 8 }], 72, { swell: [0, -20] }); hold('piano', [{ ...z, d: 7 }], 100, { up: 12 }); stab(S0.end, z, 108); put('synbass', S0.end, 2, z.bass, 112);
  // the switch at the wall. The line stays for a while
  trace(S0.end + 4, 1, 70, { ch: 'crystal' }); tune('crystal', S0.end + 8, 'C#6:2 A5:2 F#5:12', 50);
  return S.done();
}
