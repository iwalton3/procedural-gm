import { verse, sung } from '../imaginary-singer/sung.mjs';
import { studio, chart, desk, below, sides, during } from './studio.mjs';
export const TITLE = '入場券 (Platform Ticket)', LANG = 'ja', VOICE = 'clear', BPM = 128, BAR = 4, BEATS = 462, WET = 1.1, VOX = 1.25, BAND = .5, LOW = -1;
export const ABOUT = 'A hundred and forty yen buys two hours on the platform and takes you nowhere. The whole song is built on the little tune the station plays before the doors close.';

// ---- the words. Tunes count in eighth notes
const MORNING = [
  [0, 'r:1 C4:1 F4:1 G4:1 A4:2 A4:1 G4:1  G4:1 A4:1 C5:1 C5:2 A4:2 r:1', 'あ さ の_ え き は=わ_ お と_ だ ら け', 'The station in the morning is full of noises'],
  [8, 'r:1 Bb4:1 Bb4:1 A4:1 Bb4:2 D5:1 C5:1  Bb4:1 G4:2 C5:4 r:1', 'は と_ ま で_ い そ い で る', 'and even the pigeons are in a hurry'],
  [16, 'r:1 C4:1 F4:1 G4:1 A4:1 A4:1 C5:2  A4:1 A4:1 C5:1 D5:2 C5:2 r:1', 'わ た し_ だ け_ ゆっ く り_ あ る く', 'Only I am walking slowly'],
  [24, 'r:1 Bb4:1 D5:2 C5:1 Bb4:1 A4:1 Bb4:1  C5:2 E5:5 r:1', 'じ かん が_ の び る_ よう に', 'to make the time stretch']];
const BAG = [
  [0, 'r:1 C4:1 F4:2 G4:1 A4:1 A4:1 G4:1  G4:1 A4:1 C5:1 C5:1 A4:1 G4:2 r:1', 'か ばん が_ ひ と つ_ し か な い_ の に', 'You only have the one bag, and still'],
  [8, 'r:1 Bb4:1 Bb4:1 A4:2 Bb4:1 D5:2  C5:1 G4:1 C5:5 r:1', 'お も そう に_ み え る =う', 'it looks heavy'],
  [16, 'r:1 C4:2 F4:1 A4:1 A4:1 C5:2  A4:1 C5:2 D5:2 C5:2 r:1', 'もっ て_ あ げ る_ と_ いっ た ら', 'When I said that I would carry it'],
  [24, 'r:1 Bb4:1 D5:2 C5:1 Bb4:1 A4:1 Bb4:1  C5:2 E5:5 r:1', 'わ らっ て_ は な さ な い', 'you laughed and did not let go']];
const CLOCK = [
  [0, 'F4:1 A4:1 Bb4:1 D5:2 D5:1 C5:1 Bb4:1  C5:1 C5:1 C5:1 D5:2 E5:2 r:1', 'じ こ く ひょう は=わ_ う そ を_ つ か な い', 'Timetables never lie'],
  [8, 'C5:1 C5:1 E5:2 r:1 D5:1 E5:2  F5:5 r:3', 'だ か ら_ き ら い', 'and that is why I hate them'],
  [16, 'Bb4:1 Bb4:1 D5:1 D5:1 F5:2 D5:1 C5:1  C5:1 E5:1 E5:2 C5:3 r:1', 'お く れ て_ よ_ い ち ど_ く ら い', 'Be late, just this once'],
  [24, 'Bb4:1 Bb4:1 D5:2 D5:2 F5:6 r:4', 'せ め て_ いっ ぷん', 'by a minute at least']];
const CHORUS = [
  [0, 'C5:1 C5:1 D5:1 F5:2 F5:2 E5:1  E5:2 D5:1 C5:4 r:1', 'ひゃ く_ よん じゅう_ えん の_ きっ ぷ で', 'With a ticket for a hundred and forty yen'],
  [8, 'Bb4:1 Bb4:1 C5:1 Eb5:2 Eb5:1 D5:1 C5:1  D5:5 r:3', 'ど こ に も_ い け な い', 'I cannot go anywhere'],
  [16, 'Db5:1 Db5:1 Db5:1 F5:2 Eb5:1 Db5:1 Bb4:1  C5:1 C5:1 A4:1 C5:2 F5:3', 'だ け ど_ き み の_ と な り ま で は=わ', 'except as far as beside you:'],
  [24, 'D5:2 F5:2 G5:8 r:4', 'い け る', 'that far I can'],
  [32, 'C5:1 C5:1 D5:1 F5:1 F5:1 F5:1 E5:2  D5:1 C5:1 E5:2 G5:3 r:1', 'に じ かん_ だ け の_ ホー ム の_ う え', 'Two hours, and only up here'],
  [40, 'Bb4:1 Bb4:1 C5:1 Eb5:2 Eb5:1 D5:1 C5:1  D5:1 F5:3 D5:3 r:1', 'ベ ル が_ な り や む_ ま え に', 'and before the bell stops ringing']];
const STUCK = [[48, 'Bb4:1 D5:1 F5:1 F5:1 F5:1 E5:1 D5:2  C#5:2 E5:2 E5:3 r:1', 'あ と_ ひ と こ と が_ で な い', 'there is one more word, and it will not come out'], [56, 'F5:2 E5:1 D5:1 D5:1 F5:1 G5:9', 'ド ア が_ し ま る', 'The doors are closing']];
const GLASS = [[48, 'Bb4:1 D5:1 F5:1 F5:1 F5:1 E5:1 D5:2  C#5:2 E5:2 E5:3 r:1', 'く ち の_ か た ち で_ わ か る', 'Can you read it from the shape of my mouth'], [56, 'F5:2 E5:1 D5:1 D5:1 F5:1 G5:9', 'ガ ラ ス_ ご し に', 'through the glass?']];
const FARE = [[48, 'Bb4:1 D5:1 F5:1 F5:1 F5:1 E5:1 D5:2  C#5:2 E5:2 E5:3 r:1', 'つ ぎ は=わ_ じょう しゃ けん を_ か う_ よ', 'Next time I am buying a real one,'], [56, 'F5:2 E5:1 D5:1 D5:1 F5:1 G5:10 F5:9', 'き み の_ ま ち へ=え =え', 'to the town where you live']];
const WAVE = [
  [0, 'r:1 D5:1 D5:1 C5:1 D5:1 F5:2 E5:1  C5:1 C5:1 E5:1 C5:1 G4:3 r:1', 'ひ か り の_ ほう が_ は や い_ か ら', 'Because light is the faster of the two'],
  [8, 'r:1 C5:1 C5:1 C5:1 Bb4:1 C5:1 E5:1 C5:1  A4:1 A4:1 C5:1 D5:1 D5:3 r:1', 'て を_ ふ る_ の が_ さ き に_ と ど く', 'my waving will reach you first'],
  [16, 'r:2 Bb4:2 D5:2 F5:2  E5:2 C#5:2 E5:4  F5:10', 'こ え は=わ_ あ と_ か ら', 'and my voice comes after']];

const S0 = { jingle: 0, open: 16, verse: 48, build: 80, first: 112, turn: 176, down: 192, near: 224, second: 256, wave: 320, crowd: 352, last: 368, tag: 432, end: 448 }, UP = 1, half = { unit: .5, up: LOW };
export const lyrics = () => sung(verse(S0.verse, MORNING, { ...half, vel: .52 }), verse(S0.build, CLOCK, { ...half, vel: .6 }), verse(S0.first, [...CHORUS, ...STUCK], { ...half, vel: .69 }), verse(S0.down, BAG, { ...half, vel: .54 }), verse(S0.near, CLOCK, { ...half, vel: .61 }), verse(S0.second, [...CHORUS, ...GLASS], { ...half, vel: .7 }), verse(S0.wave, WAVE, { ...half, vel: .48 }), verse(S0.last, [...CHORUS, ...FARE], { ...half, up: UP + LOW, vel: .69 }));

// ---- chords: the bass goes down the stairs one step at a time
const STAIRS = 'F C/E Eb Bb/D Bbm/Db F/C G7/B C7sus+C7', STREET = 'F Am7 BbM7 C F D7/F# Gm7 C7', WAIT = 'Bbadd9 C/Bb Am7 Dm7 Gm7 Am7 BbM7 C7sus', FULL = 'F C/E Eb Bb/D Bbm/Db F/C G7/B C7sus+C7 F C/E Eb Bb/D Gm7 A7 Dm7+G7 C7sus+C7';
const C = { jingle: chart(S0.jingle, 'F C/E Eb Bb/D'), open: chart(S0.open, STAIRS), verse: chart(S0.verse, STREET), build: chart(S0.build, WAIT), first: chart(S0.first, FULL), turn: chart(S0.turn, 'F C/E Eb Bb+C7sus'), down: chart(S0.down, STREET), near: chart(S0.near, WAIT), second: chart(S0.second, FULL), wave: chart(S0.wave, 'Bbadd9 C/Bb Am7 Dm7 Gm7 A7 Bbm6 C7sus'), crowd: chart(S0.crowd, 'F C/E Eb Ab7sus+Ab7'), last: chart(S0.last, FULL, { up: UP }), tag: chart(S0.tag, 'F C/E Eb Bbm/Db', { up: UP }), end: chart(S0.end, 'Fadd9 Fadd9', { up: UP }) };
export const CHART = Object.values(C).flat();
const F = [5, 7, 9, 10, 0, 2, 4], part = (a, b) => lyrics().filter(w => w.t >= a && w.t < b);
export const harmony = () => [...below(part(S0.second + 32, S0.wave), CHART, { low: LOW, beat: true, scale: F }), ...below(part(S0.last, S0.tag + 1), CHART, { low: LOW, up: UP, beat: true, scale: F })];
export const DOUBLE = [...sides(S0.first, S0.turn), ...sides(S0.second, S0.wave), ...sides(S0.last, S0.end, -12, [42, 58]), ...sides(S0.second + 32, S0.end, -10, [71, 83], { of: 'harmony' })];

export const MIX = { hyper: 3, supersaw: -1, pluck: -1, synbass: 4, gust: 4, dance: 1.5, piano: 2, halo: 2, fantasy: 5, crystal: 1.5, brass: 3.5, hands: 7 };
export const FX = desk({ sweep: { hyper: { lp: [[S0.open, 900], [S0.open + 14, 15000], [S0.crowd, 15000], [S0.crowd + .1, 700], [S0.last - 1, 13000], [S0.last, 17000]], res: .25 }, supersaw: { lp: [[S0.open, 900], [S0.open + 14, 14000], [S0.build, 14000], [S0.build + .1, 1200], [S0.first, 14000], [S0.near, 14000], [S0.near + .1, 1200], [S0.second, 14000]], res: .2 },
  gust: { lp: [[0, 300], [S0.open - .5, 9000], [S0.open + 6, 300], [S0.build + 12, 260], [S0.first - .5, 12000], [S0.first + 6, 300], [S0.near + 12, 260], [S0.second - .5, 12000], [S0.second + 6, 300], [S0.crowd, 260], [S0.last - .5, 12000], [S0.last + 6, 300]], res: .4 } }, echo: { beats: .75, feedback: .36, send: { brass: -17, crystal: -10 } } });

/** What the station plays. In eighths, a bar for every step of the stairs. */
const JINGLE = ['A5:1 F5:1 C5:1 F5:1 A5:2 C6:2', 'G5:1 E5:1 C5:1 E5:1 G5:2 C6:2', 'G5:1 Eb5:1 Bb4:1 Eb5:1 G5:2 Bb5:2', 'F5:1 D5:1 Bb4:1 D5:1 F5:2 Bb5:2', 'F5:1 Db5:1 Bb4:1 Db5:1 F5:2 Bb5:2', 'F5:1 C5:1 A4:1 C5:1 F5:2 A5:2', 'F5:1 D5:1 B4:1 D5:1 F5:2 G5:2', 'F5:2 G5:2 E5:4'];
const HOOK = ['F5:2 A5:3 C6:3 r:2 C6:2 D6:2 C6:2', 'G5:3 E5:3 G5:4 r:2 A5:2 G5:2', 'Eb5:2 G5:3 Bb5:3 r:2 Bb5:2 C6:2 Bb5:2', 'F5:3 D5:3 F5:4 r:2 G5:2 F5:2', 'Db5:2 F5:3 Bb5:3 r:2 Bb5:2 C6:2 Bb5:2', 'A5:3 C6:3 A5:2 F5:4 r:4', 'G5:2 B5:3 D6:3 r:2 D6:2 C6:2 B5:2', 'C6:6 Bb5:2 G5:4 E5:4'];

export function song() {
  const { S, put, beat, percuss, tune, pads, hold, arps, sparkle, stab, comp, bassline, rise, fall, back, land } = studio({ seed: 31, bpm: BPM, low: LOW });
  const HOUSE = { 36: 'X...X...X...X...', 39: '....x.......x...', 46: '..x...x...x...x.', 42: 'x.-.x.-.x.-.x.-.' }, CROWD = { 54: '..x...x...x...x.', 70: 'x-o-x-o-x-o-x-oo' };
  const jingle = (from, bars, vel, { up = 0, ch = 'crystal', oct = 12, first = 0 } = {}) => { for (let i = 0; i < bars; i++) tune(ch, from + i * 4, JINGLE[(first + i) % 8], vel, { unit: .5, up: up + oct, gate: 1.4 }); };
  const hook = (from, bars, vel, { up = 0, brass = true } = {}) => { for (let i = 0; i < bars; i++) { tune('hyper', from + i * 4, HOOK[i % 8], vel, { up }); if (brass) tune('brass', from + i * 4, HOOK[i % 8], vel - 4, { up: up - 12, gate: .7 }); } };

  // from a loudspeaker on platform four
  jingle(S0.jingle, 4, 96); jingle(S0.jingle, 4, 60, { oct: 0, ch: 'fantasy' }); rise(S0.jingle + 6, 9.6, 90); back(S0.open); percuss(S0.jingle + 12, 1, { 83: '........x...x.x.' });
  const open = (from, list, up, bars) => { land(from); fall(from, 6, 84); hook(from, bars, 106, { up }); pads(list, 74); comp('piano', list, 'X..x..X...x..x..', 98, { up: 12, bass: true }); bassline(list, '..11..11..11..18', 108); beat(from, bars, HOUSE); percuss(from, bars, CROWD); jingle(from, bars, 84, { up }); };
  open(S0.open, C.open, 0, 8); percuss(S0.open + 28, 1, { 63: '..x.....x.......', 64: '......x.....x.x.' }); beat(S0.open + 30, 1, { 50: 'x.x.....', 47: '....x.xx' });

  // among the commuters
  const street = (from, list, second) => { put('dance', from, .1, 49, 78); hold('halo', list, 48); comp('pluck', list, second ? 'x..o..x...o.x.o.' : 'x.....o...x.....', 88, { up: 12, d: .25 }); bassline(list, second ? '1..1..5.1..1..8.' : '1.....1...5.....', 104); beat(from, 8, { 36: 'X...X...X...X...', 39: '....o.......o...', 42: '..x...x...x...x.' }, .84); percuss(from, 4, { 70: 'x-o-x-o-x-o-x-oo|x-o-x-o-x-o-xoxo', 62: '................|..........x.....', 63: '................|........x.....x.', 64: '................|............x...' }, .86);
    jingle(from + 12, 1, 80, { first: 7 }); jingle(from + 28, 1, 86, { first: 7 }); if (second) comp('piano', list, '....x..x....x..x', 80, { up: 12 }); };
  street(S0.verse, C.verse);
  // the clock: no kick, everybody looks up
  const wait = (from, list, second) => { hold('halo', list, 62); hold('supersaw', list, 78); hold('fantasy', list.slice(0, 4), 60, { up: 12 }); percuss(from, 6, { 76: 'x...o...x...o...', 77: '..-...-...-...-.' }, .9); bassline(list.slice(0, 6), second ? '1-....1-1-....8-' : '1-------1-......', 96); comp('piano', list.slice(0, 6), second ? 'x..x..x...x..x..' : 'x.......x.......', 84, { up: 12, d: second ? .4 : 1.6 });
    if (second) beat(from, 4, { 36: 'x.......x.......', 39: '....o.......o...' }, .8); beat(from + 16, 1, { 38: 'o.......o.......|o...o...o...o...|o.o.o.o.o.o.o.o.', 36: 'X...X...X...X...|X...X...X...X...|X.X.X.X.X.X.X.X.' }, .84); for (let i = 0; i < 12; i++) put('dance', from + 25 + i / 4, .1, 38, 60 + i * 4); rise(from + 12, 19.4, 104); back(from + 32); comp('hyper', list.slice(4, 7), 'x.x.x.x.x.x.x.x.', 84, { up: 12, d: .2 });
    stab(from + 28, list[7], 112); percuss(from + 29, 1, { 65: '..x.xx......', 66: '......xxx...' }); percuss(from + 30.5, 1, { 85: 'o.....' }); };
  wait(S0.build, C.build);
  const chorus = (from, list, n, up = 0) => { land(from); fall(from, 6, 90); pads(list, 76 + n * 3); comp('piano', list, 'X..x..X...x..x..', 92 + n * 4, { up: 12, bass: true }); bassline(list, '..11..11..11..18', 110); beat(from, 16, { ...HOUSE, 38: '....x.......x...' }); percuss(from, 16, CROWD); put('dance', from + 32, .1, 49, 100); arps(list, 56 + n * 3, 12, { every: 1 }); jingle(from, 8, 78 + n * 3, { up }); jingle(from + 32, 4, 80 + n * 3, { up });
    [[13.5, 0], [14.5, 0], [27, 0], [28.5, 0], [30, 0], [31, 0]].forEach(([b]) => stab(from + b, during(list, from + b), 102 + n * 2)); tune('brass', from + 5.5 + 32, 'C6:1 D6:1 E6:2 G5:4', 100, { up: up - 12 }); tune('hyper', from + 12.5, 'F5:2 G5:2 Bb5:6 F5:4', 90 + n * 3, { up }); if (n > 1) tune('hyper', from + 26, 'D5:2 F5:2 G5:2 B5:2 | C6:6 Bb5:2 G5:4 E5:4', 88 + n * 3, { up });
    percuss(from + 28, 1, { 62: '..x...........x.', 63: '........x.x.....', 64: '............x...' }); beat(from + 30, 1, { 50: 'x.x.....', 47: '....x.xx' }); beat(from + 60, 1, { 40: '........x.xoxxxx' }); percuss(from + 60, 1, { 65: '..x.xx..x.......', 66: '......xx..xx....' }); };
  chorus(S0.first, C.first, 1);
  open(S0.turn, C.turn, 0, 3); tune('hyper', S0.turn + 12, 'Bb5:3 F5:3 D5:2 C6:3 Bb5:3 G5:2', 106); beat(S0.turn + 12, 1, HOUSE); percuss(S0.turn + 14, 1, { 65: 'x.xx....', 66: '....x.x.' });
  street(S0.down, C.down, true); wait(S0.near, C.near, true); chorus(S0.second, C.second, 2);

  // the train is moving, and nothing makes a sound yet
  put('dance', S0.wave, .1, 57, 88); hold('halo', C.wave, 60); hold('fantasy', C.wave, 62, { up: 12 }); C.wave.forEach((c, j) => { const T = [c.bass + 12, ...c.tones]; [0, 1, 1.5, 2.5, 3].forEach((t, i) => S.add('piano', c.t + t, i ? 1.2 : 3.8, LOW + T[[0, 2, 3, 4, 1][i]], 88 - (i ? 8 : 0) - (i % 2) * 4, .014)); put('synbass', c.t, 3.4, c.bass, 78); }); tune('crystal', S0.wave + 16, JINGLE[3] + ' G5:1 E5:1 C#5:1 E5:1 G5:2 A5:2', 66, { unit: .5, up: 12, gate: 1.4 }); percuss(S0.wave, 1, { 84: 'o...............' }); beat(S0.wave + 16, 4, { 36: 'x.......x.......', 37: '....x.......x...' }, .74); rise(S0.wave + 24, 7.6, 84);
  // the crowd: hands only, and the tune of the station in brass
  land(S0.crowd); beat(S0.crowd, 4, { 36: 'X...X...X...X...', 39: '....x.......x...' }); percuss(S0.crowd, 1, { 54: '..x...x...x...x.'.repeat(4), 82: 'x.xxx.xxx.xxx.xx'.repeat(4), 62: 'x..x....x..x....|x..x....x..x....|x..x....x..x....|x..x............', 63: '......x.......x.|......x.....x.x.|......x.......x.|......x.x.x.....', 64: '....x.......x...|....x.....x.....|....x.......x...|....x.......x.x.', 65: '................|..........xx....|................|x..x..x.........', 66: '................|............x.x.|................|........x.x.xxxx', 75: 'x..x..x...x.x...|x..x..x...x.x...|x..x..x...x.x...|x..x..x.........' });
  for (let i = 0; i < 3; i++) tune('brass', S0.crowd + i * 4, JINGLE[i], 104, { unit: .5, gate: .55, octave: -12 }); bassline(C.crowd, '1..1..1...1..1..', 104); stab(S0.crowd + 12, C.crowd[3], 110); stab(S0.crowd + 13.5, C.crowd[3], 104); stab(S0.crowd + 14, C.crowd[4], 110); stab(S0.crowd + 15.5, C.crowd[4], 116); hold('supersaw', C.crowd, 70); rise(S0.crowd, 15.6, 106); back(S0.last);
  chorus(S0.last, C.last, 3, UP);

  // home key, at last under her last note
  open(S0.tag, C.tag, UP, 4); land(S0.end); hold('supersaw', [{ ...C.end[0], d: 7 }], 84, { swell: [0, -30] }); hold('piano', [{ ...C.end[0], d: 6 }], 100, { up: 12 }); stab(S0.end, C.end[0], 108); put('synbass', S0.end, 2, C.end[0].bass, 112); percuss(S0.end + 1, 1, { 84: 'o...' });
  // the next train is announced
  jingle(S0.end + 4, 1, 78, { up: UP }); tune('crystal', S0.end + 8, 'G5:1 E5:1 C5:1 E5:1 F5:6', 66, { unit: .5, up: UP + 12, gate: 1.4 });
  return S.done();
}
