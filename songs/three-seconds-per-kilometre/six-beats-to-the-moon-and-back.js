import { studio, chart, desk } from './studio.mjs';
export const TITLE = 'Six Beats to the Moon and Back', BPM = 138, BAR = 4, BEATS = 463, WET = 1.25, LOW = 0;
export const ABOUT = 'A radio signal takes two and a half seconds or a little more to reach the moon, bounce off and come home, which at this tempo is six beats. Everything the tune says comes back that much later, and the two of them have to agree.';

const LAG = 6, UP = 3;
const S0 = { call: 0, dish: 32, arps: 64, near: 96, first: 128, dark: 192, climb: 224, gap: 256, second: 264, turn: 328, last: 344, out: 408, end: 440 };
// ---- chords: a bass that falls all the way down
const FALL = 'Am Em/G FM7 C/E Dm7 Am/C BbM7 E7sus+E7', C = { call: chart(S0.call, 'Am7 Am7 FM7 FM7 Dm7 Dm7 E7sus E7sus'), dish: chart(S0.dish, FALL), arps: chart(S0.arps, FALL), near: chart(S0.near, FALL), first: [...chart(S0.first, FALL), ...chart(S0.first + 32, FALL)], dark: chart(S0.dark, FALL), climb: chart(S0.climb, FALL), second: [...chart(S0.second, FALL), ...chart(S0.second + 32, FALL)], turn: chart(S0.turn, 'BbM7 Bb/Ab G7sus G7'), last: [...chart(S0.last, FALL, { up: UP }), ...chart(S0.last + 32, FALL, { up: UP })], out: chart(S0.out, FALL, { up: UP }), end: chart(S0.end, 'Am7 Am7 Am7 Am7 Am7 Am7', { up: UP }) };
export const CHART = Object.values(C).flat();

/** Eight bars that fit over the same eight bars, six beats late. In sixteenths. */
const THEME = ['E5:6 A5:2 C6:8', 'E6:6 D6:2 G5:8', 'C6:6 B5:2 A5:8', 'C6:6 D6:2 E6:8', 'C6:6 B5:2 A5:8', 'A5:6 G5:2 E5:8', 'D5:6 E5:2 A5:8', 'E5:4 A5:4 B5:8'];

export const MIX = { hyper: 3, supersaw: 1, pluck: 1, synbass: 2, acid: 4, wire: 3, gust: 5, dance: .5, piano: 3, dulcimer: 5, halo: 3, fantasy: 5, crystal: 2, hands: 6 };
export const FX = desk({
  duck: { depth: 10, back: .55, on: ['supersaw', 'hyper', 'pluck', 'synbass', 'gust', 'halo', 'fantasy', 'acid'] }, echo: { beats: .75, feedback: .45, send: { pluck: -8, dulcimer: -13, acid: -14, hyper: -16, wire: -9 } }, wide: { dulcimer: 1.6 },
  sweep: { hyper: { lp: [[S0.near, 380], [S0.near + 28, 6000], [S0.first, 16000], [S0.dark, 16000], [S0.climb, 300], [S0.gap - 1, 14000], [S0.gap, 17000]], res: .35 }, pluck: { lp: [[S0.dish, 400], [S0.arps, 900], [S0.near, 5000], [S0.first, 15000], [S0.dark, 15000], [S0.dark + .1, 1100], [S0.gap - 1, 14000], [S0.out, 15000], [S0.end, 500]], res: .4 },
    acid: { lp: [[S0.arps, 420], [S0.near + 24, 3500], [S0.first, 5000], [S0.dark, 5000], [S0.climb, 500], [S0.gap - 1, 9000], [S0.second, 9000], [S0.out, 9000], [S0.end, 350]], res: .2 }, supersaw: { lp: [[0, 500], [S0.dish, 700], [S0.first - 2, 9000], [S0.first, 16000], [S0.dark, 2400], [S0.gap - 1, 15000], [S0.out, 15000], [S0.end, 1200]], res: .15 },
    dulcimer: { lp: [[0, 1500], [S0.near, 2200], [S0.first, 5200], [S0.dark, 2600], [S0.gap, 1900], [S0.gap + 7, 2100], [S0.second, 7000], [S0.last, 14000], [S0.end, 14000], [S0.end + 8, 2600]], res: .2 },   // what comes back has lost its treble on the way, less and less of it
    gust: { lp: [[0, 300], [24, 700], [S0.dish - .5, 5000], [S0.dish + 6, 260], [S0.near + 8, 260], [S0.first - .5, 13000], [S0.first + 8, 300], [S0.climb, 260], [S0.gap - .5, 14000], [S0.gap + 5, 300], [S0.second - .5, 5000], [S0.second + 8, 300], [S0.turn, 300], [S0.last - .5, 14000], [S0.last + 8, 300], [S0.end, 260], [S0.end + 12, 900]], res: .5 } } });

export function song() {
  const { S, put, beat, percuss, tune, slide, pads, hold, arps, sparkle, comp, rolling, bassline, rise, fall, back, land } = studio({ seed: 61, bpm: BPM, low: LOW });
  const CLUB = { 36: 'X...X...X...X...', 46: '..X...X...X...X.', 39: '....X.......X...', 42: 'x.-xx.-xx.-xx.-x' };
  /** The tune goes out and comes back. bars: which of the eight to say, how: { ch: strength } for the way out, back: for the way home. */
  const send = (from, bars, how, back, { up = 0, octave = 0, lost = 0 } = {}) => { bars.forEach((b, i) => { if (b === null) return; for (const [ch, v] of Object.entries(how)) tune(ch, from + i * 4, THEME[b], v, { up, octave }); if (i < bars.length - lost) for (const [ch, v] of Object.entries(back)) tune(ch, from + i * 4 + LAG, THEME[b], v, { up }); }); };
  const EIGHT = [0, 1, 2, 3, 4, 5, 6, 7];
  /** The machine that never stops talking: the bass note, its octave, and the chord above it. */
  const acid = (list, vel) => slide('acid', list[0].t, list.flatMap(c => { const b = c.bass + 12, T = c.tones.map(k => k - 12); return Array.from({ length: Math.round(c.d * 4) }, (_, i) => { const n = (Math.round(c.t * 4) + i) % 16; return { t: c.t + i / 4 - list[0].t, d: .25, key: [b, b, b + 12, b, T[1], b, T[3], T[2], b, b + 12, b, T[2], b, T[0], T[1], b + 12][n], vel: vel * [1.1, .6, .85, .6, .95, .6, 1, .7][n % 8] }; }); }), vel, (n, i) => [2, 6, 9, 13].includes(i % 16));

  // is anybody there
  put('gust', 0, 32, 60, 70, { swell: [-10, 0] }); hold('halo', C.call, 50); hold('supersaw', C.call, 56); C.call.filter((_, j) => j % 2 === 0).forEach(c => put('synbass', c.t, 7.5, c.bass, 72)); send(0, [0, null, null, null, 2, null, null, null], { crystal: 92, pluck: 84 }, { dulcimer: 82 }); put('dance', 0, .1, 57, 72);
  beat(S0.dish - 4, 1, { 36: '........x.x.....', 42: '..x...x...x...x.' }, .8); back(S0.dish);
  // the dish starts to turn
  put('dance', S0.dish, .1, 49, 96); beat(S0.dish, 8, { 36: 'X...X...X...X...' }); beat(S0.dish + 8, 6, { 42: '..x...x...x...x.' }); beat(S0.dish + 16, 4, { 46: '..x...x...x...x.', 42: 'o.-.o.-.o.-.o.-.' }, .86); hold('halo', C.dish, 48); hold('supersaw', C.dish, 62); bassline(C.dish.slice(0, 4), '..1...1...1...1.', 100); rolling(C.dish.slice(4), 104); arps(C.dish.slice(4), 74, 0); send(S0.dish, [0, null, 2, null, 4, null, 6, null], { crystal: 90, pluck: 88 }, { dulcimer: 84 }); percuss(S0.dish + 16, 4, { 70: 'x-o-x-o-x-o-x-oo' }, .8); beat(S0.dish + 30, 1, { 47: '....x.x.', 45: '......xx' }, .8);
  // sixteenths
  put('dance', S0.arps, .1, 49, 100); fall(S0.arps, 6, 70); beat(S0.arps, 8, { 36: CLUB[36], 46: CLUB[46], 42: CLUB[42] }, .94); beat(S0.arps + 16, 4, { 39: CLUB[39] }, .9); rolling(C.arps, 108); arps(C.arps, 82, 12, { order: [0, 2, 1, 4, 2, 3, 1, 5] }); acid(C.arps, 84); hold('halo', C.arps, 52); hold('supersaw', C.arps, 68); send(S0.arps, [0, null, 2, null, 4, 5, 6, null], { crystal: 92 }, { dulcimer: 88 }); percuss(S0.arps, 8, { 70: 'x-o-x-o-x-o-x-oo', 54: '..o...o...o...o.' }, .84); percuss(S0.arps, 2, { 63: '................|................|................|........x.x.....', 64: '................|................|................|............xx.x' });
  // the whole message, still behind a door
  put('dance', S0.near, .1, 49, 100); beat(S0.near, 7, CLUB, .94); rolling(C.near.slice(0, 7), 108); arps(C.near, 84, 12, { order: [0, 2, 1, 4, 2, 3, 1, 5] }); acid(C.near, 92); hold('halo', C.near, 56); hold('supersaw', C.near, 72); send(S0.near, EIGHT, { hyper: 98 }, { dulcimer: 90 }); percuss(S0.near, 7, { 70: 'x-o-x-o-x-o-x-oo' }, .84); beat(S0.near + 16, 1, { 38: 'o...o...o...o...|o...o...o...o...|o.o.o.o.o.o.o.o.|xxxxxxxxxxxx....' }, .9); rise(S0.near + 8, 23.4, 104); back(S0.first); beat(S0.near + 28, 1, { 36: 'X...X...X.......' });
  const drop = (from, list, n, up = 0) => { land(from); fall(from, 8, 92); for (const h of [0, 32]) send(from + h, EIGHT, { hyper: 106 + n * 2 }, { dulcimer: 92 + n * 7, ...(n > 1 && { crystal: 70 + n * 6 }) }, { up, octave: -12, lost: n === 2 && h ? 1 : 0 }); pads(list, 78 + n * 4); rolling(list, 112); arps(list, 74, 12); acid(list, 78 + n * 8); beat(from, 16, { ...CLUB, 38: '....x.......x...' }); percuss(from, 16, { 54: '..x...x...x...x.', 70: 'x-o-x-o-x-o-x-oo' }, .9); put('dance', from + 32, .1, 49, 108); percuss(from + 12, 2, { 63: '........x.x.....'.padEnd(64, '.'), 64: '............xx.x'.padEnd(64, '.') }); beat(from + 30, 1, { 50: 'x.x.....', 47: '....x.xx' }); beat(from + 60, 1, { 40: '........x.xoxxxx', 47: '........x.x.....' }); if (n > 2) beat(from, 32, { 59: 'x.x.x.x.' }, .8); sparkle(list.filter((_, j) => j % 9 > 5), 84 + n * 4, [.75, 1.5, 2.25, 3]); };
  drop(S0.first, C.first, 1);

  // the far side, where there is no signal but one's own. Nobody keeps time here
  put('dance', S0.dark, .1, 57, 96); hold('halo', C.dark, 62); hold('fantasy', C.dark, 56, { up: 12 }); C.dark.forEach(c => { put('synbass', c.t, c.d * .95, c.bass, 78); const T = [c.bass + 12, ...c.tones]; for (let i = 0; i < c.d * 2; i++) S.add('piano', c.t + i / 2, 1.4, T[[0, 2, 3, 4, 1, 3, 2, 4][i % 8]], 76 + (i ? 0 : 10) - (i % 2) * 5, .014); }); send(S0.dark, EIGHT, { piano: 88 }, { dulcimer: 80 }, { octave: 12 }); put('gust', S0.dark, 30, 60, 56, { swell: [-14, 0] });
  hold('halo', C.climb, 64); hold('supersaw', C.climb, 78); arps(C.climb, 84, 12, { order: [0, 2, 1, 4, 2, 3, 1, 5] }); acid(C.climb, 100); send(S0.climb, EIGHT, { hyper: 104 }, {}, { octave: -12 }); send(S0.climb, [0, 1, 2, 3, 4, 5], {}, { dulcimer: 92 }); C.climb.forEach(c => put('synbass', c.t, c.d * .9, c.bass, 92)); rise(S0.climb, 31.4, 112); beat(S0.climb + 8, 1, { 36: 'x...x...x...x...|x...x...x...x...|x...x...x...x...|x...x...x...x...|x.x.x.x.x.x.x.x.|x.x.x.x.xxxxxxxx', 38: '................|................|o...o...o...o...|o...o...o...o...|o.o.o.o.o.o.o.o.|xxxxxxxxxxxxxxxx', 39: '....x.......x...'.repeat(4) }, .88); percuss(S0.climb + 16, 4, { 54: 'x.o.x.o.x.o.x.o.' }, .9); back(S0.gap);
  // one call. Then six beats of nothing, because that is how long it takes
  land(S0.gap); send(S0.gap, [0], { hyper: 116, crystal: 96 }, { dulcimer: 104 }, { octave: -12 }); C.climb[0].tones.forEach(k => put('hyper', S0.gap, .8, k + 12, 104)); put('synbass', S0.gap, 1.4, C.climb[0].bass, 118); beat(S0.gap + 7, 1, { 36: '..x.', 38: '..xx' }, .9); back(S0.second);
  drop(S0.second, C.second, 2); slide('wire', S0.second + 32, [[2, 2, 76], [4, 6, 79], [10, 2, 72], [12, 6, 76], [18, 2, 74], [20, 4, 72], [24, 5, 74], [29, 1, 76], [30, 2, 80]].map(([t, d, key]) => ({ t, d, key })), 84);
  // up
  pads(C.turn, 84); arps(C.turn, 86); acid(C.turn, 108); C.turn.forEach(c => { for (let t = 0; t < 4; t += .5) { put('synbass', c.t + t, .4, c.bass, 106); c.tones.forEach(k => put('hyper', c.t + t, .3, k + 12, 96)); } }); beat(S0.turn, 1, { 36: 'X...X...X...X...|X...X...X...X...|X.X.X.X.X.X.X.X.|XXXXXXXX........', 38: 'o...o...o...o...|o.o.o.o.o.o.o.o.|xxxxxxxxxxxxxxxx|xxxxxxxxxxxx....' }, .9); rise(S0.turn, 15.4, 112); back(S0.last); percuss(S0.last - 1, 1, { 65: 'x.x.', 66: '.x.x' });
  drop(S0.last, C.last, 3, UP); slide('wire', S0.last + 32, [[2, 2, 79], [4, 6, 82], [10, 2, 75], [12, 6, 79], [18, 2, 77], [20, 4, 75], [24, 5, 77], [29, 1, 79], [30, 2, 83]].map(([t, d, key]) => ({ t, d, key })), 88);

  // one thing after another is switched off
  put('dance', S0.out, .1, 49, 104); beat(S0.out, 8, { 36: CLUB[36] }); beat(S0.out, 6, { 46: CLUB[46], 39: CLUB[39] }, .92); beat(S0.out, 7, { 42: CLUB[42] }, .9); rolling(C.out, 108); hold('halo', C.out, 58); hold('supersaw', C.out, 72); arps(C.out.slice(0, 6), 76); acid(C.out, 88); send(S0.out, [0, null, 2, null, 4, null, null, null], { crystal: 92, pluck: 88 }, { dulcimer: 92 }, { up: UP }); percuss(S0.out, 8, { 70: 'x-o-x-o-x-o-x-oo' }, .8);
  // the last call goes out
  put('dance', S0.end, .1, 57, 104); put('synbass', S0.end, 3, C.end[0].bass, 108); hold('halo', [{ ...C.end[0], d: 16 }], 54, { swell: [0, -14] }); put('gust', S0.end + 2, 22, 60, 60, { swell: [-10, -24] }); send(S0.end + 8, [0], { crystal: 96, pluck: 90 }, { dulcimer: 92 }, { up: UP });
  return S.done();
}
