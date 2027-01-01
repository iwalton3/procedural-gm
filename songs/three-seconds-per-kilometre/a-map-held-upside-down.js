import { verse, sung } from '../imaginary-singer/sung.mjs';
import { studio, chart, desk, below, sides, parse, during } from './studio.mjs';
export const TITLE = '逆さまの地図 (A Map Held Upside Down)', LANG = 'ja', VOICE = 'clear', BPM = 134, BAR = 4, BEATS = 427, WET = 1.1, VOX = 1.25, BAND = .5, LOW = 0;
export const ABOUT = 'Walk far enough in the wrong direction and you arrive behind the person you were walking away from. Half way through, the guitar riff is turned upside down, every step up a step down, and it turns out to be the brighter of the two.';

// ---- the words. Tunes count in eighth notes
const SOUTH = [
  [0, 'r:1 A4:1 A4:1 G4:1 A4:1 F4:1 G4:1 E4:1  D4:1 F4:1 G4:2 A4:1 A4:2 r:1', 'み な み を_ う え に_ し て_ も つ_ と', 'If I hold it with the south at the top'],
  [8, 'r:1 Bb4:1 Bb4:1 A4:1 Bb4:1 D5:2 C5:1  Bb4:1 A4:1 G4:1 A4:4 r:1', 'し ら な い_ く に に_ み え る', 'it looks like a country I have never seen'],
  [16, 'r:1 D5:1 D5:1 C5:1 D5:1 A4:1 C5:2  A4:2 C5:2 F4:3 r:1', 'か え り み ち が_ ぼう けん に', 'So the way home has become an expedition'],
  [24, 'r:1 D5:3 C5:1 Bb4:3  C#5:5 r:3', 'なっ た_ だ け', 'and that is all it is']];
const ASK = [
  [0, 'r:1 A4:2 A4:1 G4:1 A4:1 F4:1 G4:1  E4:1 F4:1 G4:1 A4:1 G4:1 A4:2 r:1', 'コン ビ ニ の_ あ か り を_ ひ だ り に', 'Keep the lights of the corner shop on your left'],
  [8, 'r:1 Bb4:1 Bb4:1 A4:1 Bb4:1 D5:2 C5:1  Bb4:1 G4:1 A4:3 r:3', 'ほ く と_ し ち せい は=わ_ し た', 'The Plough is underneath'],
  [16, 'r:1 D5:1 D5:1 C5:1 D5:1 D5:1 C5:1 A4:1  A4:1 C5:2 F4:4 r:1', 'だ れ に_ き い て も_ ゆ び は=わ', 'and whoever I ask, their fingers'],
  [24, 'r:1 D5:3 C5:1 Bb4:3  C#5:5 r:3', 'ば ら ば ら', 'all point somewhere else']];
const CHOSE = [
  [0, 'Bb4:1 Bb4:1 D5:1 D5:1 F5:2 D5:1 C5:1  C5:1 E5:5 r:2', 'ま ち が え たん じゃ_ な く て', 'I did not lose my way'],
  [8, 'D5:1 D5:1 D5:1 C5:1 D5:1 D5:1 F5:2  F5:2 E5:4 r:2', 'と お ま わ り を_ え らん だ', 'I chose the long way round']];
const ROUND = [
  [0, 'F5:3 D5:1 D5:1 C5:1 D5:2  E5:2 C5:4 r:2', 'はん た い へ=え_ す す め', 'Go the opposite way'],
  [8, 'A4:1 F5:3 E5:1 D5:1 D5:1 C5:1  C5:2 E5:4 r:2', 'ち きゅう は=わ_ ま る い_ か ら', 'because the earth is round'],
  [16, 'F5:2 F5:1 D5:1 D5:1 C5:1 D5:2  E5:2 G5:4 r:2', 'よん まん_ キ ロ の_ さ き で', 'and forty thousand kilometres on'],
  [24, 'A4:1 C5:1 C5:1 F5:3 E5:1 C5:1  C#5:1 E5:2 E5:3 r:2', 'き み の_ せ な か に_ つ く', 'I come up right behind you'],
  [32, 'F5:1 F5:1 F5:1 D5:2 D5:1 C5:1 D5:1  E5:2 C5:4 r:2', 'と お い_ ほう が_ た だ し い', 'The far way is the right one'],
  [40, 'A4:2 F5:2 E5:2 D5:2  C5:2 F5:4 r:2', 'そん な_ ひ も_ あ る', 'on some days'],
  [48, 'D5:1 D5:1 D5:1 Bb4:1 D5:1 F5:1 F5:1 D5:1  E5:3 D5:1 C#5:3 r:1', 'く つ の_ そ こ が_ へ る_ ぶん_ だ け', 'By as much as my shoes wear down'],
  [56, 'D5:1 E5:1 F5:2 F5:1 E5:1 C5:2  D5:6 r:2', 'き み に_ ち か づ く', 'I am nearer to you']];
const DOUBT = [
  [0, 'r:1 D4:1 G4:1 A4:1 Bb4:2 A4:1 G4:1  A4:6 r:2', 'ち ず が_ あっ て_ い て', 'What if the map is right'],
  [8, 'r:1 Bb4:1 Bb4:1 C5:1 D5:1 D5:1 C5:1 Bb4:1  D5:3 C5:1 Bb4:3 r:1', 'わ た し が_ さ か さ ま_ な ら', 'and it is me who is upside down?'],
  [16, 'Bb4:4 D5:4  E5:8', 'どう_ し よう', 'What then?']];

const S0 = { riff: 0, verse: 32, chose: 64, first: 80, turn: 144, ask: 160, again: 192, second: 208, over: 272, doubt: 288, both: 320, last: 336, tag: 400, end: 416 }, half = { unit: .5, up: LOW };
export const lyrics = () => sung(verse(S0.verse, SOUTH, { ...half, vel: .53 }), verse(S0.chose, CHOSE, { ...half, vel: .61 }), verse(S0.first, ROUND, { ...half, vel: .7 }), verse(S0.ask, ASK, { ...half, vel: .55 }), verse(S0.again, CHOSE, { ...half, vel: .62 }), verse(S0.second, ROUND, { ...half, vel: .71 }), verse(S0.doubt, DOUBT, { ...half, vel: .47 }), verse(S0.last, ROUND, { ...half, vel: .73 }));

// ---- chords
const HOME = 'Dm Dm Bb Gm+A Dm F/C Bb A7', FAR = 'Bb C Dm Am7 Bb C F A7 Bb C Dm F/A Gm7 A7 Dm Dm';
const C = { riff: chart(S0.riff, 'Dm Dm Dm Dm Dm Dm Bb C'), verse: chart(S0.verse, HOME), chose: chart(S0.chose, 'Gm7 Am7 Bb C'), first: chart(S0.first, FAR), turn: chart(S0.turn, 'Dm Dm Bb C'), ask: chart(S0.ask, HOME), again: chart(S0.again, 'Gm7 Am7 Bb C'), second: chart(S0.second, FAR), over: chart(S0.over, 'E7/D G/D E7/D G/D'), doubt: chart(S0.doubt, 'Gm Dm/F EbM7 Bb/D Gm A7sus A7 A7'), both: chart(S0.both, 'Dm Dm Dm Dm'), last: chart(S0.last, FAR), tag: chart(S0.tag, 'Bb C Bb C'), end: chart(S0.end, 'D D') };
export const CHART = Object.values(C).flat();
const part = (a, b) => lyrics().filter(w => w.t >= a && w.t < b), under = (a, b) => below(part(a, b), CHART, { low: LOW, beat: true, scale: [2, 4, 5, 7, 9, 10, 0] });
export const harmony = () => [...under(S0.second + 32, S0.over), ...under(S0.last, S0.tag)];
export const DOUBLE = [...sides(S0.first, S0.turn), ...sides(S0.second, S0.over), ...sides(S0.last, S0.tag, -12, [42, 58]), ...sides(S0.second, S0.tag, -10, [71, 83], { of: 'harmony' })];

export const MIX = { hyper: 1, supersaw: 1, pluck: 0, synbass: 3.5, wire: 5, crunch: 0, gust: 4, dance: 2, piano: 3, halo: 2, fantasy: 5, crystal: 1, hands: 5 };
export const FX = desk({ drive: { crunch: { by: 30, cab: 1, out: -15.5 } }, sweep: { crunch: { lp: [[0, 700], [14, 2600], [15.9, 3200], [16, 16000], [S0.end, 16000]], res: .15 }, synbass: { lp: [[0, 300], [15.9, 500], [16, 16000], [S0.end, 16000]], res: .1 }, hyper: { lp: [[S0.chose, 900], [S0.first, 15000], [S0.again, 900], [S0.second, 15000], [S0.last, 17000]], res: .25 },
  gust: { lp: [[0, 260], [15.5, 8000], [22, 300], [S0.chose, 260], [S0.first - .5, 12000], [S0.first + 6, 300], [S0.again, 260], [S0.second - .5, 12000], [S0.second + 6, 300], [S0.doubt + 14, 260], [S0.both - .5, 12000], [S0.both + 6, 300], [S0.last - 4, 2000], [S0.last - .5, 12000], [S0.last + 6, 300]], res: .4 } } });

// ---- the riff, and the same steps the other way
const RIFF = ['D2:1 D2:1 r:1 D2:1 F2:2 G2:2 G#2:1 G2:1 F2:2 D2:2 C2:2', 'D2:1 D2:1 r:1 D2:1 A2:3 G2:3 F2:2 E2:2 C2:2', 'D2:1 D2:1 r:1 D2:1 F2:2 G2:2 G#2:1 G2:1 F2:2 D2:2 C2:2', 'D2:1 D2:1 r:1 D2:1 F2:2 G2:2 A2:4 C3:4'];
const turned = bar => bar.split(' ').map(w => { const [p, d] = w.split(':'); if (p === 'r') return w; const k = parse(p + ':1')[0].key; return `${NAMES[(88 - k) % 12]}${Math.floor((88 - k) / 12) - 1}:${d}`; }).join(' '), NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];   // low D becomes the D above it, and every step up from there a step down

export function song() {
  const { S, put, beat, percuss, tune, slide, pads, hold, comp, arps, sparkle, guitars, chug, riff, bassline, rise, fall, back, land } = studio({ seed: 71, bpm: BPM, low: LOW });
  const HALF = { 36: 'X.....x...X.....|X..x......X..x..', 38: '........X.......|........X.......', 40: '....-.........-.|..-...........xo', 46: 'x...x...x...x...|x...x...x...x...' }, RUN = { 36: 'X...X...X...X...', 38: '....X.......X...', 46: '..x...x...x...x.', 44: 'x.o.x.o.x.o.x.o.' }, DUST = { 35: 'x......-..x.....|x..x......x..-..', 40: '........x......-|........x..-..-.', 44: 'x.o.x.o.x.o.x.o.|x.o.x.o.x.o.xoo.' };
  const play = (from, bars, { up = 0, bass = true, vel = 116 } = {}) => bars.forEach((b, i) => { riff(from + i * 4, b, vel, { up, fifths: true }); if (bass) tune('synbass', from + i * 4, b, 112, { gate: .85, up: up > 0 ? 0 : up }); });

  // through the wall, then in the room
  play(0, RIFF); beat(8, 2, { 42: 'x...x...x...x...' }, .9); rise(2, 13.6, 96); back(16); beat(14, 1, { 40: 'x.xxxoxx' });
  const wall = (from, list, n = 4) => { land(from); fall(from, 6, 86); play(from, RIFF.slice(0, n)); hold('supersaw', list, 66); beat(from, n / 2, HALF); percuss(from, n, { 54: 'x...x...x...x...' }, .7); tune('hyper', from, 'r:8 D5:2 F5:2 G5:4 | A5:6 G5:2 F5:4 C5:4 | r:8 D5:2 F5:2 G5:4 | A5:4 C6:4 D6:8', 100, { octave: -12 }); };
  wall(16, C.riff.slice(4));

  // walking
  const walk = (from, list, second) => { put('dance', from, .1, 49, 80); hold('halo', list, 46); chug(list, second ? 'm..m..m.m..m..mm' : 'm.....m.m.....m.', 104); bassline(list, second ? '1..1..1.1..1..8.' : '1-....1.1-....5.', 106); arps(list, second ? 66 : 58, 12, { every: 2 }); beat(from, 4, DUST, .86); percuss(from, 4, { 70: '..o...o...o...o.', 77: '......x.........|..............x.' }, .8); if (second) tune('crystal', from + 6, 'F6:2 D6:2 A5:4', 84); if (second) tune('crystal', from + 30, 'C#6:2 G5:2 E5:4', 84); };
  walk(S0.verse, C.verse);
  const chose = (from, list) => { pads(list, 76); guitars(list.slice(0, 3), 'long', 104); chug(list.slice(3), 'X.X.X.X.XXXXXXXX', 108); bassline(list, '1.1.1.1.1.1.1.1.', 108); comp('hyper', list, 'x..x..x.x..x..x.', 88, { up: 0, d: .4 }); beat(from, 1, { 36: 'X.......X.......|X.......X.......|X...X...X...X...|X...X...X.X.X...', 38: '................|................|o...o...o...o...|o.o.o.o.xxxxxxxx', 42: 'x.x.x.x.x.x.x.x.|x.x.x.x.x.x.x.x.' }, .9); rise(from, 15.4, 106); back(from + 16); beat(from + 14, 1, { 50: 'x.x.....', 47: '....x.x.' }); };
  chose(S0.chose, C.chose);
  /** The chorus takes long steps. In the last one the drums begin to run after eight bars. */
  const round = (from, list, n) => { land(from); fall(from, 6, 92); pads(list, 78 + n * 3); guitars(list.slice(0, 4), 'long', 112); chug(list.slice(4, 8), 'X.....X...X.....', 112); chug(list.slice(8, 14), n > 2 ? 'X.m.X.m.X.m.X.mm' : 'X.......X..X....', 114); play(from + 56, RIFF.slice(2, 4), { bass: false, vel: 108 }); bassline(list, '1-----1-..1-..1-', 112); arps(list, 60 + n * 3, 12, { every: n > 1 ? 1 : 2 }); put('dance', from + 32, .1, 49, 108);
    if (n > 2) { beat(from, 4, HALF); beat(from + 32, 8, RUN); } else beat(from, 8, HALF); percuss(from, 16, { 54: n > 2 ? '..x...x...x...x.' : 'x...x...x...x...' }, .8); for (const [t, text] of [[6.5, 'C5:2 D5:2 E5:2'], [14.5, 'E5:2 G5:2 A5:2'], [22.5, 'G5:2 C6:2 D6:2'], [30, 'E5:2 G5:2 A5:2 C#6:2'], [38.5, 'C5:2 D5:2 E5:2'], [46.5, 'A5:2 C6:2 F6:2']]) tune('hyper', from + t, text, 92 + n * 4, { octave: -12 }); beat(from + 30, 1, { 40: 'x.xxxoxx', 47: 'x...x...' }); beat(from + 62, 1, { 40: 'x.xxxxxx', 45: 'x...x...' }); sparkle(list.filter((_, j) => j % 4 === 3), 88, [2, 2.5, 3, 3.5]); };
  round(S0.first, C.first, 1); wall(S0.turn, C.turn); walk(S0.ask, C.ask, true); chose(S0.again, C.again); round(S0.second, C.second, 2);

  // south is up
  land(S0.over); play(S0.over, RIFF.map(turned)); hold('supersaw', C.over, 78); hold('halo', C.over, 70); hold('fantasy', C.over, 70, { up: 12 }); C.over.forEach(c => put('synbass', c.t, 3.6, 38, 104)); beat(S0.over, 2, HALF); arps(C.over, 74); tune('hyper', S0.over, 'r:8 D5:2 B4:2 A4:4 | G4:6 A4:2 B4:4 E5:4 | r:8 D5:2 B4:2 A4:4 | G4:4 E5:4 D5:8', 100, { up: 12 });
  // or perhaps not
  put('dance', S0.doubt, .1, 57, 96); hold('halo', C.doubt.slice(0, 6), 56); hold('fantasy', C.doubt.slice(0, 5), 58, { up: 12 }); C.doubt.slice(0, 6).forEach(c => { const T = [c.bass + 12, ...c.tones, c.tones[1] + 12]; for (let i = 0; i < 8; i++) S.add('piano', c.t + i / 2, i ? 1.2 : 3.8, LOW + T[[0, 2, 4, 3, 5, 3, 4, 2][i]], 88 - (i ? 9 : 0) + (i % 4 === 0 ? 5 : 0), .014); put('synbass', c.t, 3.6, c.bass, 74); }); rise(S0.doubt + 18, 13.4, 106); beat(S0.doubt + 24, 1, { 36: 'x...x...x...x...|x.x.x.x.xxxx....', 38: 'o...o...o.o.o.o.|xxxxxxxxxxxx....' }, .92); chug(C.doubt.slice(6), 'm.m.m.m.m.m.m.mm', 108); bassline(C.doubt.slice(6), '1.1.1.1.1.1.1.1.', 104); back(S0.both);
  // both at once, one in each hand, and something flying over them
  land(S0.both); play(S0.both, RIFF); RIFF.forEach((b, i) => riff(S0.both + i * 4, turned(b), 92, { up: 0 })); hold('supersaw', C.both, 64); beat(S0.both, 2, HALF); beat(S0.both + 12, 1, { 40: '........x.xoxxxx' }); rise(S0.both + 8, 7.5, 104); back(S0.last);
  slide('wire', S0.both, parse('A5:3 G#5:1 A5:2 D6:6 C6:2 A5:2 | F5:2 G5:1 A5:1 C6:2 A5:2 G5:4 F5:2 E5:2 | D5:1 F5:1 A5:1 D6:1 F6:4 E6:2 D6:2 C6:2 A5:2 | B5:2 C6:2 D6:4 E6:4 C#6:4'), 112, n => n.d < 1.1);
  round(S0.last, C.last, 3);

  land(S0.tag); play(S0.tag, RIFF.slice(0, 3)); riff(S0.tag, turned(RIFF[0]), 92); riff(S0.tag + 4, turned(RIFF[1]), 92); riff(S0.tag + 8, turned(RIFF[2]), 92); pads(C.tag.slice(0, 3), 74); beat(S0.tag, 3, RUN); tune('hyper', S0.tag, 'F5:6 E5:2 D5:8 | G5:6 F5:2 E5:8 | F5:4 G5:4 A5:4 Bb5:4 | C6:8 E6:8', 104, { octave: -12 }); chug(C.tag.slice(3), 'X...X...XXXXXXXX', 112); pads(C.tag.slice(3), 80); bassline(C.tag.slice(3), '1...1...11111111', 110); beat(S0.tag + 12, 1, { 36: 'X...X...X.X.X.X.', 38: 'x...x...xxxxxxxx' });
  // the right way up: the only major chord she comes home to
  const [z] = C.end; land(S0.end); guitars([{ ...z, d: 8 }], 'long', 116); hold('supersaw', [{ ...z, d: 8 }], 88, { swell: [0, -30] }); hold('halo', [{ ...z, d: 6 }], 74, { swell: [0, -16] }); put('synbass', S0.end, 2.5, z.bass, 114); tune('hyper', S0.end, 'F#6:28', 96, { swell: [0, -34] }); tune('crystal', S0.end + 1, 'D6:2 F#6:2 A6:2 D7:8', 84);
  return S.done();
}
