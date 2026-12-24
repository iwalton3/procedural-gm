import { verse, sung } from '../imaginary-singer/sung.mjs';
import { studio, chart, desk, below, sides, parse, during } from './studio.mjs';
export const TITLE = '終電のあとの踏切 (The Crossing After the Last Train)', LANG = 'ja', VOICE = 'clear', BPM = 142, BAR = 4, BEATS = 594, WET = 1.15, VOX = 1.25, BAND = .5, LOW = -2;
export const ABOUT = 'The last train has taken somebody home, one town further on. Light would be there already and sound in a minute, but there is also walking. The bass of the chorus goes up the scale one step at a time, and the bell of the crossing keeps the pace.';

// ---- the words. Tunes count in eighth notes
const OPEN = [
  [0, 'r:1 D4:1 G4:2 F4:1 G4:1 A4:1 Bb4:1  Bb4:1 A4:4 r:3', 'しゅう でん が_ いっ た_ あ と の', 'After the last train has gone'],
  [8, 'r:1 G4:1 Bb4:1 D5:1 C5:1 Bb4:1 C5:1 Bb4:1  A4:1 A4:1 C5:2 A4:3 r:1', 'ふ み き り は=わ_ ひ ら い た_ ま ま', 'the crossing stands open'],
  [16, 'r:1 D4:1 G4:1 G4:1 A4:1 Bb4:1 D5:1 C5:1  C5:1 E5:2 C5:4 r:1', 'もう_ だ れ も_ と め な い_ の に', 'There is nothing to stop me any more, and yet'],
  [24, 'r:1 D5:1 D5:1 C5:1 Bb4:4  C5:5 r:3', 'た ち ど ま る', 'I stand still']];
const RAILS = [
  [0, 'r:1 D4:1 G4:1 F4:1 G4:1 A4:1 Bb4:1 D5:1  D5:1 Bb4:1 A4:4 r:2', 'せん ろ は=わ_ ま だ_ あ た た か い', 'The rails are still warm'],
  [8, 'r:1 G4:1 Bb4:1 D5:1 C5:1 Bb4:1 C5:1 Bb4:1  A4:1 C5:1 C5:1 D5:1 A4:3 r:1', 'て を_ あ て る と_ き こ え て_ く る', 'When I put my hand on one I can hear'],
  [16, 'r:1 D4:1 G4:1 G4:1 A4:1 Bb4:1 D5:1 C5:1  C5:1 C5:1 E5:2 D5:1 C5:2 r:1', 'と お く で_ き み を_ の せ た_ お と', 'the sound, far off, that is carrying you'],
  [24, 'r:2 D5:1 D5:1 C5:1 D5:1 Eb5:1 D5:1  C5:5 r:3', 'あ と_ す こ し_ だ け', 'for a moment longer']];
const TWO = [
  [0, 'r:1 D4:2 G4:1 F4:1 G4:1 A4:1 Bb4:1  Bb4:1 A4:4 r:3', 'こう ばん の_ と けい は=わ_ に じ', 'The clock in the police box says two'],
  [8, 'r:1 G4:1 Bb4:1 D5:1 C5:1 Bb4:1 C5:1 Bb4:1  A4:1 A4:1 C5:2 A4:3 r:1', 'い ぬ が_ いっ ぴ き_ つ い て_ き た', 'and a dog has come along'],
  [16, 'r:1 D4:1 G4:1 G4:1 A4:1 Bb4:1 D5:1 C5:1  C5:1 C5:1 E5:2 D5:1 C5:2 r:1', 'き み の_ す き な_ う た を_ ひ と つ', 'One of the songs that you like:'],
  [24, 'r:1 D5:1 D5:1 C5:1 Bb4:4  C5:5 r:3', 'く ち ず さ む', 'I hum it']];
const FASTER = [
  [0, 'G4:1 Bb4:1 Bb4:1 A4:1 Bb4:1 Eb5:2 D5:1  C5:1 C5:1 F5:2 C5:3 r:1', 'ひ か り_ な ら_ もう_ つ い て_ い る', 'Light would be there by now'],
  [8, 'A4:1 C5:1 C5:1 Bb4:1 A4:1 C5:1 D5:2  D5:5 r:3', 'お と_ な ら_ あ と_ いっ ぷん', 'Sound needs another minute'],
  [16, 'G4:1 Bb4:1 Bb4:1 A4:1 Bb4:1 D5:2 Eb5:1  F5:3 D5:5', 'あ し_ な ら_ あ さ に_ な る', 'On foot it will be morning']];
const WALK = [
  [0, 'F4:1 Bb4:1 D5:1 F5:3 D5:1 C5:1  Eb5:5 r:3', 'あ る い て_ ゆ く_ よ', 'I am going on foot'],
  [8, 'D5:1 D5:1 D5:1 F5:2 D5:1 C5:1 Bb4:1  Eb5:2 G5:4 r:2', 'ま く ら ぎ を_ か ぞ え て', 'counting the sleepers,'],
  [16, 'C5:1 C5:1 C5:1 F5:2 F5:1 Eb5:1 C5:1  D5:1 D5:1 F#5:2 D5:3 r:1', 'いっ ぽ が_ い ち びょう の_ は や さ で', 'one step to the second,'],
  [24, 'Bb4:1 D5:1 D5:1 G5:2 F5:1 D5:2  E5:5 r:3', 'き み の_ ま ち ま で', 'as far as your town']];
const SLOWEST = [
  [32, 'Eb5:1 Eb5:1 D5:1 Eb5:1 G5:1 F5:1 Eb5:1 D5:1  C5:1 C5:1 F5:2 C5:3 r:1', 'でん わ_ よ り_ て が み_ よ り_ お そ い', 'Slower than a phone call, slower than a letter'],
  [40, 'A4:1 C5:1 D5:2 F#5:1 F#5:1 D5:2  G5:2 F5:2 D5:3 r:1', 'い ち ばん_ お そ い_ しん ごう で', 'The slowest signal there is'],
  [48, 'Eb5:1 Eb5:1 D5:1 Eb5:1 G5:1 F5:1 Eb5:1 D5:1  C5:1 C5:1 F5:2 Eb5:1 C5:2 r:1', 'あ さ の_ ひ か り と_ お な じ_ と き に', 'and I will be there when the morning light is'],
  [56, 'D5:2 Eb5:1 F5:3 D5:1 C5:1  Bb4:6 r:2', 'と ど く_ か ら =あ', 'because I will reach you']];
const HOME = [...SLOWEST.slice(0, 3), [56, 'D5:2 Eb5:1 F5:3 G5:2  F5:12', 'と ど く_ か ら', 'I will get there']];
const COUNT = [
  [0, 'r:1 G4:1 G4:1 Bb4:1 Bb4:1 D5:1 C5:1 Bb4:1  D5:3 Bb4:4 r:1', 'か み な り_ な ら_ さん びょう の', 'What the thunder does in three seconds,'],
  [8, 'r:1 G4:1 G4:1 C5:1 C5:1 D5:1 Eb5:2  Bb4:2 D5:5 r:1', 'い ち_ キ ロ を_ じゅう に_ ふん', 'one kilometre, takes me twelve minutes'],
  [16, 'r:1 C5:1 C5:1 Eb5:1 Eb5:2 C5:2  Eb5:6 r:2', 'い そ が な い_ よ', 'I am in no hurry'],
  [24, 'r:2 C5:2 Eb5:2 F5:2  G5:8', 'まっ て_ い て', 'Wait for me']];

const S0 = { bell: 0, open: 32, verse: 64, rails: 96, faster: 128, first: 160, turn: 224, two: 240, again: 272, second: 304, count: 368, last: 400, on: 464, dawn: 496, end: 560 }, UP = 2, half = { unit: .5, up: LOW };
export const lyrics = () => sung(verse(S0.verse, OPEN, { ...half, vel: .5 }), verse(S0.rails, RAILS, { ...half, vel: .53 }), verse(S0.faster, FASTER, { ...half, vel: .6 }), verse(S0.first, [...WALK, ...SLOWEST], { ...half, vel: .69 }), verse(S0.two, TWO, { ...half, vel: .53 }), verse(S0.again, FASTER, { ...half, vel: .61 }), verse(S0.second, [...WALK, ...SLOWEST], { ...half, vel: .7 }), verse(S0.count, COUNT, { ...half, vel: .47 }), verse(S0.last, [...WALK, ...SLOWEST], { ...half, up: UP + LOW, vel: .7 }), verse(S0.on - 32, HOME, { ...half, up: UP + LOW, vel: .7 }));

// ---- chords. In the chorus the bass walks: B flat, C, D, E flat, F, F sharp, G
const STEPS = 'Bb Cm7 Bb/D Eb F D7/F# Gm C7', STREET = 'Gm7 Gm7/F EbM7 D7sus+D7 Gm7 C/E EbM7 F', LEAP = 'Eb F D7/F# Gm7 EbM7 Bb/D Cm7 F7sus', SECOND = 'Eb F D7/F# Gm7 Cm7 F Bb Bb';
const C = { bell: chart(S0.bell, 'Gm7 Gm7 EbM7 EbM7 Cm7 Cm7 F7sus F7sus'), open: chart(S0.open, STEPS), verse: chart(S0.verse, STREET), rails: chart(S0.rails, STREET), faster: chart(S0.faster, LEAP), first: [...chart(S0.first, STEPS), ...chart(S0.first + 32, SECOND)], turn: chart(S0.turn, 'Bb Cm7 Bb/D Eb+F'), two: chart(S0.two, STREET), again: chart(S0.again, LEAP), second: [...chart(S0.second, STEPS), ...chart(S0.second + 32, SECOND)], count: chart(S0.count, 'EbM7 Bb/D Cm7 Gm7 Ab Eb/G F7sus G7sus+G7'),
  last: [...chart(S0.last, STEPS, { up: UP }), ...chart(S0.last + 32, 'Eb F D7/F# Gm7 Cm7 F Bb Bb/D', { up: UP })], on: chart(S0.on, SECOND, { up: UP }), dawn: [...chart(S0.dawn, STEPS, { up: UP }), ...chart(S0.dawn + 32, 'Eb F D7/F# Gm7 Ebadd9 Ebm6 Bb/F F7sus', { up: UP })], end: chart(S0.end, 'Bbadd9 Bbadd9 Bbadd9 Bbadd9 Bbadd9 Bbadd9', { up: UP }) };
export const CHART = Object.values(C).flat();
const part = (a, b) => lyrics().filter(w => w.t >= a && w.t < b), B = [10, 0, 2, 3, 5, 7, 9];
export const harmony = () => [...below(part(S0.second + 32, S0.count), CHART, { low: LOW, beat: true, scale: B }), ...below(part(S0.last, S0.end), CHART, { low: LOW, up: UP, beat: true, scale: B })];
export const DOUBLE = [...sides(S0.first, S0.turn), ...sides(S0.second, S0.count), ...sides(S0.last, S0.dawn + 8, -12, [42, 58]), ...sides(S0.second + 32, S0.dawn + 8, -10, [71, 83], { of: 'harmony' })];

export const MIX = { hyper: 2, supersaw: 0, pluck: -1, synbass: 4, wire: 4.5, crunch: 0, gust: 4, dance: 2, piano: 2, dulcimer: 3.5, halo: 3, fantasy: 5, crystal: 1, brass: 2, hands: 7, strings: 2 };
export const FX = desk({ sweep: { hyper: { lp: [[S0.bell, 300], [S0.open - 4, 4000], [S0.open, 16000], [S0.faster, 16000], [S0.faster + .1, 500], [S0.first, 16000], [S0.again, 16000], [S0.again + .1, 500], [S0.second, 16000], [S0.dawn + 32, 16000], [S0.end, 2500]], res: .3 }, supersaw: { lp: [[S0.dawn + 32, 16000], [S0.end, 1800]], res: .1 },
  gust: { lp: [[0, 260], [S0.open - .5, 9000], [S0.open + 6, 300], [S0.faster + 8, 260], [S0.first - .5, 12000], [S0.first + 6, 300], [S0.again + 8, 260], [S0.second - .5, 12000], [S0.second + 6, 300], [S0.count + 10, 260], [S0.last - .5, 12000], [S0.last + 6, 300], [S0.dawn - 8, 300], [S0.dawn - .5, 9000], [S0.dawn + 6, 300], [S0.end, 300], [S0.end + 16, 1200]], res: .4 } }, echo: { send: { dulcimer: -13, brass: -17 } } });

/** Somebody walking, a step on every beat, and looking up at the end of each bar. In sixteenths. */
const PACE = ['D5:4 F5:4 Bb5:4 A5:2 F5:2', 'G5:4 Eb5:4 C5:6 D5:2', 'F5:4 Bb5:4 D6:4 C6:2 Bb5:2', 'G5:4 Bb5:4 Eb6:8', 'C6:4 A5:4 F5:4 G5:2 A5:2', 'F#5:4 A5:4 D6:4 C6:2 A5:2', 'Bb5:6 A5:2 G5:4 D5:4', 'E5:4 G5:4 C6:4 Bb5:4'];

export function song() {
  const { S, put, beat, percuss, tune, slide, pads, hold, comp, hammers, arps, sparkle, keysOf, stab, guitars, rolling, bassline, rise, fall, back, land } = studio({ seed: 83, bpm: BPM, low: LOW });
  const FLOOR = { 36: 'X...X...X...X...', 38: '....X.......X...', 39: '....x.......x...', 46: '..x...x...x...x.', 42: 'x-.-x-.-x-.-x-.-' }, HANDS = { 54: '--x---x---x---x-', 63: '................'.repeat(3) + '........x.x.....', 64: '................'.repeat(3) + '............xx.x' }, FEET = { 76: 'x.......x.......', 77: '....x.......x...' };
  /** The bell of the crossing: two notes in turn, one to a beat. */
  const bell = (from, n, vel, to = vel, [a, b] = [86, 82], up = 0) => { for (let i = 0; i < n; i++) put('dulcimer', from + i, 1, (i % 2 ? b : a) + up, vel + (to - vel) * i / n); };
  const pace = (from, bars, how, { up = 0, first = 0 } = {}) => { for (let i = 0; i < bars; i++) for (const [ch, [v, o]] of Object.entries(how)) tune(ch, from + i * 4, PACE[(first + i) % 8], v, { up: up + o, gate: .88 }); };

  // the bell, long after there is anything to warn of. Then somebody starts to walk
  bell(0, 32, 98, 88); hold('halo', C.bell, 54); percuss(S0.bell + 16, 4, FEET, .84); C.bell.filter((_, j) => j % 2 === 0).forEach(c => put('synbass', c.t, 7.4, c.bass, 78)); tune('fantasy', S0.bell + 16, 'D5:8 Eb5:4 G5:4 | F5:16 | C5:8 Eb5:4 F5:4 | F5:16', 72); rise(S0.bell + 16, 15.4, 98); back(S0.open); beat(S0.bell + 24, 1, { 36: 'x...x...x...x...|x...x...x.x.....' }, .82); percuss(S0.open - 3.7, 1, { 85: 'o...' });
  const open = (from, list, bars, up = 0) => { land(from); fall(from, 6, 88); pace(from, bars, { hyper: [108, 0], dulcimer: [104, up ? 0 : 12] }, { up }); pace(from, bars, { hyper: [92, -12] }, { up }); pads(list, 78); guitars(list, [0, 1.5, 3], 108); rolling(list, 110); keysOf(list, 92); beat(from, bars, FLOOR); percuss(from, Math.ceil(bars / 4), HANDS); };
  open(S0.open, C.open, 8); beat(S0.open + 30, 1, { 50: 'x.x.....', 47: '....x.x.', 45: '......xx' });

  // the road beside the line
  const street = (from, list, n) => { put('dance', from, .1, 49, 80); hold('halo', list, 50); hold('supersaw', list, 52 + n * 3); percuss(from, 8, FEET, .86); percuss(from, 4, { 70: '..x...x...x...x.|..x...x...x.x.x.' }, .76); bassline(list, n > 1 ? '1..1..8.1..5..8.' : '1-....8.1-......', 104); hammers(list, 66 + n * 5, 12, 2); sparkle(list, 80, [3.5]); if (n > 0) beat(from, 4, { 36: 'X.....x.X.......|X.....x.X.....x.', 40: '....x.......x...|....x.......x..-', 42: '..x...x...x...x.' }, .84); else beat(from, 8, { 36: 'x.......x.......' }, .86); if (n > 1) { arps(list, 60); comp('piano', list, 'x..x..x.....x...', 80, { up: 12, d: .4 }); } };
  street(S0.verse, C.verse, 0); tune('dulcimer', S0.verse + 5, 'D6:2 Bb5:2 G5:8', 86); tune('dulcimer', S0.verse + 28, 'C6:2 A5:2 F5:4 A5:4 C6:4', 88); street(S0.rails, C.rails, 1); tune('fantasy', S0.rails + 16, 'D5:8 F5:8 | E5:8 G5:8 | G5:8 Bb5:8 | A5:16', 74);
  // light, sound, feet
  const faster = (from, list, n) => { pads(list, 76); list.slice(0, 6).forEach(c => { for (let t = 0; t < c.d; t += .5) { c.tones.forEach(k => put('hyper', c.t + t, .3, k + 12, 88)); } }); bassline(list.slice(0, 7), '1.1.1.1.1.1.1.1.', 104); hammers(list, 84); beat(from, 4, { 36: 'X...X...X...X...', 39: n > 1 ? '....x.......x...' : '................' }, .88); beat(from + 16, 1, { 36: 'X...X...X...X...|X...X...X...X...|X.X.X.X.X.X.X.X.|X.......x.x.....', 38: 'o...o...o...o...|o...o...o...o...|o.o.o.o.o.o.o.o.|xxxxxxxxxxxxxxxx' }, .86); percuss(from, 6, { 54: 'x.o.X.o.x.o.X.o.' }, .9); guitars(list.slice(4), 'long', 104); rise(from + 8, 23.4, 106); back(from + 32); bell(from + 24, 8, 92, 110, [89, 84]); tune('hyper', from + 24, 'C6:4 Eb6:4 G5:4 C6:4 | F6:12', 100); stab(from + 28, list[7], 108); stab(from + 29.5, list[7], 108); percuss(from + 29, 1, { 85: 'o...' }); beat(from + 30, 1, { 50: 'x.x.....', 47: '....x.x.' }); };
  faster(S0.faster, C.faster, 1);
  const walk = (from, list, n, up = 0) => { land(from); fall(from, 6, 92); pads(list, 78 + n * 3); guitars(list, 'long', 106 + n * 3); rolling(list, 112); arps(list, 60 + n * 4); beat(from, list.length, FLOOR); put('dance', from + 32, .1, 49, 102); percuss(from, Math.ceil(list.length / 4), HANDS); percuss(from, list.length, { 76: 'x...o...x...o...' }, .8); keysOf(list, 90 + n * 4); hammers(list, 80 + n * 4); sparkle(list, 92 + n * 3, [0, .75, 1.5]); tune('hyper', from + 5.5, 'Eb5:2 G5:2 C6:4 Bb5:2', 88 + n * 4, { up, octave: -12 }); tune('hyper', from + 29.5, 'E5:2 G5:2 C6:6', 92 + n * 4, { up, octave: -12 }); [15, 15.5, 31, 31.5].forEach(b => stab(from + b, during(list, from + b), 104 + n * 2)); if (list.length > 8) { tune('hyper', from + 59, 'F5:2 A5:2 Bb5:4 D6:2 F6:8', 92 + n * 4, { up, octave: -12 }); percuss(from + 30, 1, { 65: '..x.xx..', 66: '......xx' }); }
    beat(from + 28, 1, { 40: '..........x.xxxx', 47: '............x...', 45: '..............x.' }); if (list.length > 8) beat(from + 60, 1, { 40: '........x.xoxxxx', 47: '........x...x...' }); };
  walk(S0.first, C.first, 1); open(S0.turn, C.turn, 4); street(S0.two, C.two, 2); tune('crystal', S0.two + 24, 'G5:2 Bb5:2 D6:4 F6:2 D6:2 Bb5:4 | C6:6 A5:2 F5:8', 84);   // what she hums
  faster(S0.again, C.again, 2); walk(S0.second, C.second, 2);

  // three seconds to the kilometre, or twelve minutes
  put('dance', S0.count, .1, 57, 96); hold('halo', C.count, 58); hold('fantasy', C.count, 60, { up: 12 }); percuss(S0.count, 6, FEET, .8); C.count.forEach(c => { const T = [c.bass + 12, ...c.tones, ...c.tones.map(k => k + 12)]; for (let i = 0; i < c.d * 2; i++) S.add('piano', c.t + i / 2, i ? 1.2 : c.d, LOW + T[[0, 2, 3, 4, 6, 4, 3, 5][i % 8]], 86 - (i ? 10 : 0) + (i % 4 === 0 ? 5 : 0), .012); put('synbass', c.t, c.d * .9, c.bass, 78); }); bell(S0.count + 7, 1, 74); bell(S0.count + 15, 1, 74); bell(S0.count + 23, 1, 78);
  for (const [t, text] of [[0, 'G5:16 | F5:16 | Eb5:16 | D5:16'], [16, 'Eb5:16 | G5:16 | F5:8 Bb5:8 | C6:8 B5:8']]) tune('strings', S0.count + t, text, t ? 78 : 62, { gate: 1 });
  rise(S0.count + 14, 17.4, 106); beat(S0.count + 24, 1, { 36: 'x...x...x...x...|x.x.x.x.x.......', 38: 'o...o...o.o.o.o.|oooooooooooooooo' }, .9); back(S0.last);
  // a tone higher, and once round again
  walk(S0.last, C.last, 3, UP); walk(S0.on, C.on, 3, UP); slide('wire', S0.last, parse('r:4 F5:4 Bb5:8 | G5:12 F5:2 Eb5:2 | F5:4 Bb5:4 D6:8 | C6:4 Bb5:4 G5:8').map(n => ({ ...n, key: n.key + UP })), 80);

  // it gets light. The tune keeps walking, and one by one the others go home
  open(S0.dawn, C.dawn.slice(0, 8), 8, UP); slide('wire', S0.dawn, parse('r:2 F5:2 Bb5:4 D6:6 C6:2 | Eb6:6 D6:2 C6:4 G5:4 | F5:2 Bb5:2 D6:2 F6:6 D6:4 | G6:8 F6:2 Eb6:2 D6:2 Bb5:2 | C6:6 A5:2 F5:4 C6:4 | D6:6 C6:2 A5:4 F#5:4 | G5:2 Bb5:2 D6:6 C6:2 Bb5:4 | C6:4 E6:4 G6:8').map(n => ({ ...n, key: n.key + UP })), 96, n => n.d < 1.1);
  const late = C.dawn.slice(8); put('dance', S0.dawn + 32, .1, 57, 104); hold('halo', late, 66); hold('supersaw', late, 74); hold('fantasy', late, 62, { up: 12 }); beat(S0.dawn + 32, 4, { 36: 'X...X...X...X...', 46: '..x...x...x...x.', 39: '....x.......x...' }, .86); percuss(S0.dawn + 32, 8, { ...FEET, 54: '..x...x...x...x.' }, .8); rolling(late.slice(0, 4), 100); bassline(late.slice(4), '1-------1-......', 92); hammers(late, 78, 12, 2); sparkle(late, 88, [.75, 1.5]); tune('hyper', S0.dawn + 32, 'G5:4 Bb5:4 Eb6:4 D6:2 Bb5:2 | C6:4 A5:4 F5:6 G5:2 | A5:4 D6:4 F#6:4 D6:4 | D6:12 C6:2 Bb5:2 | G5:4 Bb5:4 F6:8 | Gb5:4 Bb5:4 Eb6:8 | F5:4 Bb5:4 D6:8 | Eb6:4 C6:4 F5:8', 96, { up: UP });
  // the first train is due, and the bell has a reason again
  put('dance', S0.end, .1, 49, 78); hold('halo', [{ ...C.end[0], d: 24 }], 62, { swell: [0, -20] }); hold('fantasy', [{ ...C.end[0], d: 16 }], 66, { up: 12, swell: [0, -14] }); put('synbass', S0.end, 8, C.end[0].bass, 88, { swell: [0, -16] }); percuss(S0.end, 5, FEET, .74); tune('piano', S0.end, 'D5:4 F5:4 Bb5:4 A5:2 F5:2 | C5:4 F5:4 D6:16', 84, { up: UP, gate: 1.2 }); put('gust', S0.end + 4, 26, 60, 78, { swell: [-18, 0] }); bell(S0.end + 12, 18, 62, 96, [86, 82], UP);
  return S.done();
}
