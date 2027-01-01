import { verse, sung } from '../imaginary-singer/sung.mjs';
import { studio, chart, desk, below, sides, parse } from './studio.mjs';
export const TITLE = '夜だけ届く局 (A Station You Only Get at Night)', LANG = 'ja', VOICE = 'clear', BPM = 92, BAR = 3, BEATS = 312, WET = 1.35, VOX = 1.2, BAND = .64, LOW = -1;
export const ABOUT = 'After dark the sky begins to reflect radio waves, and stations from across the sea come in over the snow of the static. By morning they are gone. Six quavers to the bar, a dulcimer, and no guitars at all.';

// ---- the words, in eighth notes, six to a bar
const DIAL = [
  [0, 'r:1 F#4:1 F#4:1 F#4:2 E4:1  E4:1 A4:1 C#5:1 A4:4', 'ひ る は=わ_ き こ え な い', 'You cannot hear it in the daytime'],
  [10.5, 'B4:1 B4:1 A4:1  B4:2 D5:1 D5:2 B4:1  A4:2 F#4:1 A4:2 F#4:1  E4:5', 'よ る_ だ け_ と ど く_ きょ く が_ あ る', 'There is a station that only gets here at night'],
  [24, 'r:1 F#4:1 F#4:1 F#4:1 F#4:1 E4:1  E4:1 A4:1 C#5:1 D5:1 C#5:5', 'と お い_ う み の_ てん き_ よ ほう', 'A weather forecast for some faraway sea'],
  [34.5, 'D5:1 D5:1 C#5:1  B4:2 D5:1 D5:2 C#5:1  Bb4:6', 'し ら な い_ こ と ば で', 'in a language I do not know']];
const SNOW = [
  [0, 'r:1 F#4:1 F#4:1 F#4:2 E4:1  E4:1 A4:1 C#5:1 C#5:1 B4:1 A4:1  B4:4', 'ダ イ ヤ ル を_ す こ し_ も ど す', 'I turn the dial back a little'],
  [10.5, 'B4:1 B4:1 A4:1  B4:2 D5:1 D5:2 B4:1  A4:2 F#4:5', 'ざ つ おん は=わ_ ゆ き_ み た い', 'The static is like snow'],
  [24, 'r:1 F#4:1 F#4:1 F#4:1 F#4:1 E4:1  E4:1 A4:1 C#5:1 D5:1 C#5:5', 'そ の_ む こう が わ で_ だ れ か', 'and on the other side of it somebody'],
  [34.5, 'C#5:1 C#5:2  B4:3 D5:3  Bb4:6', 'わ らっ て_ い る', 'is laughing']];
const SKY = [
  [0, 'A4:2 D5:1 F#5:3  E5:1 E5:1 E5:1 C#5:3  D5:4', 'そ ら に_ は ね か えっ て', 'Bouncing off the sky'],
  [9, 'C5:2 C5:1 D5:1 E5:1 F#5:1  D5:3 B4:1 D5:1 E5:1  D5:4', 'やっ と_ こ こ ま で_ き た_ こ え', 'a voice that has made it here at last'],
  [18, 'C#5:2 C#5:1 C#5:1 E5:1 D5:1  D#5:2 D#5:1 F#5:2 D#5:1  E5:4', 'へん じ は=わ_ で き な い_ け れ ど', 'I have no way of answering'],
  [27, 'C#5:2 C#5:1 E5:1 E5:1 E5:1  D5:2 E5:1 D5:5', 'ちゃん と_ き こ え て_ い る', 'but I can hear you perfectly'],
  [36, 'B4:1 D5:1 D5:1 F#5:2 E5:1  E5:2 C#5:1 E5:2 C#5:1  C#5:2 B4:1 A4:3', 'あ さ に_ な れ ば_ き え て_ し ま う', 'When morning comes it will be gone'],
  [46.5, 'B4:1 B4:1 B4:1  D5:2 D5:1 E5:2 E5:1  G5:3 E5:3  D5:9', 'だ か ら_ ま だ_ ね む ら な い', 'and so I will not go to sleep yet']];
const WINDOW = [
  [0, 'r:1 F#4:1 F#4:1 F#4:2 E4:1  E4:1 A4:1 C#5:1 D5:1 C#5:1 A4:1  B4:2 C#5:1 D5:3', 'き み も_ ど こ か で_ ま ど を_ あ け て', 'Are you somewhere too, with the window open,'],
  [10.5, 'B4:1 B4:1 A4:1  B4:2 D5:1 D5:2 B4:1  A4:2 F#4:1 A4:3  B4:5', 'お な じ_ ゆ き を_ き い て_ い る', 'listening to the same snow?']];
const REST = [
  [0, 'r:1 F#4:1 F#4:1 F#4:2 E4:1  E4:1 A4:1 C#5:1 C#5:2 D5:1  B4:4', 'お や す み は=わ_ い わ な い で', 'Do not say good night'],
  [10.5, 'D5:1 D5:1 C#5:1  B4:2 D5:1 D5:2 C#5:1  Bb4:6  A4:10', 'つ づ き を_ き か せ て =え', 'Let me hear how it goes on']];

const S0 = { dial: 0, tune: 12, verse: 24, snow: 72, first: 120, turn: 180, window: 192, last: 216, rest: 276, end: 297 }, half = { unit: .5, up: LOW };
export const lyrics = () => sung(verse(S0.verse, DIAL, { ...half, vel: .46 }), verse(S0.snow, SNOW, { ...half, vel: .5 }), verse(S0.first, SKY, { ...half, vel: .6 }), verse(S0.window, WINDOW, { ...half, vel: .47 }), verse(S0.last, SKY, { ...half, vel: .66 }), verse(S0.rest, REST, { ...half, vel: .44 }));

// ---- chords. The borrowed minor one is always where the voice looks up
const NIGHT = 'Dadd9 A/C# Bm7 F#m7 GM7 D/F# Em7 A7sus Dadd9 A/C# Bm7 F#m7 GM7 Gm6 D/F# A7sus+A7', UP = 'Dadd9 F#7/C# Bm7 Am7+D7 GM7 Gm6 F#m7 B7 Em7 F#m7 GM7 A7sus GM7 A/G F#m7 B7 Em7 Gm6';
const C = { tune: chart(S0.tune, 'Dadd9 A/C# Bm7 A7sus', { bar: 3 }), verse: chart(S0.verse, NIGHT, { bar: 3 }), snow: chart(S0.snow, NIGHT, { bar: 3 }), first: chart(S0.first, UP + ' Dadd9 A7sus+A7', { bar: 3 }), turn: chart(S0.turn, 'Dadd9 A/C# Bm7 A7sus', { bar: 3 }), window: chart(S0.window, 'Dadd9 A/C# Bm7 F#m7 GM7 D/F# Em7 A7sus+A7', { bar: 3 }), last: chart(S0.last, UP + ' Dadd9 A7sus+A7', { bar: 3 }), rest: chart(S0.rest, 'Dadd9 A/C# Bm7 F#m7 GM7 Gm6 Dadd9', { bar: 3 }), end: chart(S0.end, 'Dadd9 Dadd9', { bar: 3 }) };
export const CHART = Object.values(C).flat();
export const harmony = () => below(lyrics().filter(w => w.t >= S0.last && w.t < S0.rest), CHART, { low: LOW, beat: true, scale: [2, 4, 6, 7, 9, 11, 1] });
export const DOUBLE = [...sides(S0.first + 36, S0.turn, -14), ...sides(S0.last, S0.rest, -13, [42, 58]), ...sides(S0.last, S0.rest, -10, [71, 83], { of: 'harmony' })];

export const MIX = { supersaw: 0, pluck: -2, synbass: 3.5, gust: 11, wire: 5, dance: 4, epiano: 3, dulcimer: 3.5, halo: 3, fantasy: 5, crystal: 1, hands: 8, strings: 2 };
const dawn = [S0.rest, 14000], gone = open => [[S0.rest, open], [S0.rest + 21, 900], [S0.end + 6, 260]];   // the station goes under. The singer stays where she is
export const FX = desk({ duck: { depth: 4, back: .8 }, echo: { beats: 1, feedback: .4, send: { dulcimer: -11, epiano: -20, wire: -8 } }, drive: { wire: { by: 1, out: 0 } },
  sweep: { gust: { lp: [[0, 700], [1.5, 2600], [2.6, 900], [4, 5200], [5.2, 1500], [6.5, 1300], [8, 6500], [9.5, 2100], [12, 3200], [20, 6000], [S0.rest, 6000], [S0.rest + 6, 1200], [S0.rest + 12, 5000], [S0.end, 2200], [S0.end + 5, 7000], [S0.end + 9, 1500]], res: .75 }, wire: { lp: [[0, 1900], [12, 1500]], res: .1 }, dulcimer: { lp: [[S0.tune, 900], [S0.tune + 9, 15000], ...gone(15000)], res: .2 }, halo: { lp: gone(14000), res: .1 }, epiano: { lp: gone(12000), res: .1 }, supersaw: { lp: gone(9000), res: .1 }, crystal: { lp: [[0, 1700], [11.9, 1500], [12, 15000], ...gone(15000)], res: .5 } } });

export function song() {
  const { S, put, beat, percuss, tune, slide, hold, hammers, sparkle, bassline, rise, fall, back } = studio({ seed: 47, bpm: BPM, low: LOW });
  const bars = (list, fn) => list.forEach((c, j) => fn(c, j)), WAVES = [0, 0, 2, 0, 3, 0, 5, 0, 3, 0, 2, 0], HIGH = [4, 0, 2, 0, 3, 0, 6, 0, 5, 0, 3, 0];
  /** Two stations close together whistle. The note is how far apart they are. */
  const whistle = (from, a, b, beats, vel) => { const n = Math.abs(b - a), d = beats / n; slide('wire', from, Array.from({ length: n + 1 }, (_, i) => ({ t: i * d, d: i === n ? d * 5 : d, key: a + Math.sign(b - a) * i })), vel); };

  // along the dial: static, a whistle, somebody else's song for a moment, and there it is
  put('gust', 0, 26, 60, 84, { swell: [0, -20] }); whistle(.8, 91, 74, 1.6, 70); whistle(3.4, 79, 86, .7, 58); tune('crystal', 4.5, 'A5:1 F5:1 C5:1 F5:1 A5:2 C6:2 G5:1 E5:1', 62, { unit: .33, up: 0 }); whistle(8.4, 93, 69, 2.4, 72);
  hammers(C.tune, 74, 12, 2, WAVES); hold('halo', C.tune, 44); tune('dulcimer', S0.tune + 6, 'D6:3 C#6:1 A5:2 | B5:6', 84, { unit: .5 }); percuss(S0.verse - 2.5, 1, { 85: 'o...' }, .8);

  const keysAt = (list, vel, late = true) => bars(list, (c, j) => { c.tones.forEach((k, i) => S.add('epiano', c.t + i * .02, c.d * .96, LOW + k, vel - i * 2, .012)); if (late && c.d > 2) [1.5, 2].forEach((t, i) => S.add('epiano', c.t + t, .9, LOW + c.tones[(j + i * 2) % 4] + 12, vel - 10, .014)); });
  const floor = (list, vel) => bars(list, c => { put('synbass', c.t, c.d * .92, c.bass, vel); if (c.d > 2) put('synbass', c.t + 2.5, .4, c.bass + 12, vel - 22); });
  // first verse: almost nothing but the hammers
  hammers(C.verse, 66, 12, 2, WAVES); hold('halo', C.verse, 42); floor(C.verse.slice(8), 70); keysAt(C.verse.slice(8), 52, false); percuss(S0.verse + 24, 8, { 70: '..-...o...-.' }, .7);
  tune('crystal', S0.verse + 7.5, 'F#5:1 A5:1 D6:3', 58, { unit: .5 }); tune('crystal', S0.verse + 21, 'E5:1 G5:1 B5:1 D6:3', 58, { unit: .5 }); tune('crystal', S0.verse + 45, 'A5:2 F#5:1 G5:3', 54, { unit: .5 });
  // second: a pulse
  hammers(C.snow, 70, 12, 2, WAVES); hold('halo', C.snow, 48); hold('supersaw', C.snow.slice(8), 56); floor(C.snow, 78); keysAt(C.snow, 58); beat(S0.snow, 16, { 36: 'X...........', 37: '......X.....' }, 1.12); beat(S0.snow + 24, 8, { 42: 'x.o.o.x.o.o.' }, .95); percuss(S0.snow, 16, { 70: 'x.o.o.x.o.x.' }, .8); percuss(S0.snow, 4, { 83: '..................x.....|........................' }, .6);
  tune('dulcimer', S0.snow + 19.5, 'E5:1 F#5:1 G5:1 B5:2 A5:1 D6:3', 78, { unit: .5 }); rise(S0.snow + 40, 7.7, 84); back(S0.first); beat(S0.snow + 45, 1, { 45: '......o.....', 47: '........o.o.', 41: '..........o.' }, .8);
  /** The chorus, wide open. n: 1 the first time, 2 with everybody. */
  const sky = (from, list, n) => { put('dance', from, .1, 57, 84 + n * 6); put('dance', from, .1, 49, 84 + n * 6); fall(from, 5, 72); hammers(list, 72 + n * 5, 12, n > 1 ? 1 : 2, n > 1 ? [4, 2, 3, 2, 5, 2, 6, 2, 5, 3, 4, 3] : HIGH); hold('halo', list, 56 + n * 4); hold('supersaw', list, 70 + n * 6); hold('fantasy', list, 48 + n * 4, { up: 12 }); keysAt(list, 60 + n * 4);
    bassline(list, n > 1 ? '1-----1-5-8-' : '1-------1-8-', 92 + n * 4); beat(from, 18, { 36: n > 1 ? 'X.....o...x.' : 'X.........x.', 38: '......x.....', 39: '......o.....', 42: 'x.-.o.x.-.o.' }, .74 + n * .06); beat(from + 54, 1, { 36: 'X.........x.', 38: '......x.....' }, .8); percuss(from, 19, { 54: '......x.....', 70: 'x.o.o.x.o.o.' }, .72); percuss(from + 24, 1, { 81: 'x.......x...' }, .8); put('dance', from + 36, .1, 49, 92);
    sparkle(list.filter((_, j) => j % 2), 78 + n * 5, [1, 1.5, 2]); if (n > 1) tune('strings', from, 'F#5:6 | E5:4 C#5:2 | D5:6 | E5:3 F#5:3 | F#5:6 | E5:6 | F#5:4 E5:2 | D#5:6 | E5:4 G5:2 | A5:6 | B5:6 | A5:6 | B5:4 D6:2 | C#6:6 | A5:6 | F#5:6 | G5:6 | Bb5:6 | A5:12', 66, { unit: .5, gate: 1 }); };
  sky(S0.first, C.first, 1);
  // round the dial once more
  hammers(C.turn, 74, 12, 2, WAVES); hold('halo', C.turn, 46); floor(C.turn, 74); tune('dulcimer', S0.turn, 'r:3 D6:1 E6:1 F#6:1 E6:3 C#6:3 D6:3 C#6:1 A5:2 B5:3 A5:3', 86, { unit: .5 }); beat(S0.turn, 4, { 36: 'X...........', 37: '......X.....' }, 1.1); whistle(S0.turn + 8.6, 88, 74, 1.4, 50); put('gust', S0.turn + 6, 8, 60, 54, { swell: [-14, -4] });
  hammers(C.window, 64, 12, 2, WAVES); hold('fantasy', C.window, 48); hold('halo', C.window, 44); C.window.forEach(c => put('synbass', c.t, c.d * .9, c.bass, 66)); rise(S0.window + 14, 9.7, 88); back(S0.last); beat(S0.last - 3, 1, { 36: 'o...o...o.o.', 38: '..-.o.-.o.oo', 47: '......o.....', 45: '........o...' }, .84);
  sky(S0.last, C.last, 2);
  // it is getting light
  put('gust', S0.rest - 2, 38, 60, 72, { swell: [-22, 0] }); put('dance', S0.rest, .1, 49, 66); hammers(C.rest, 68, 12, 2, WAVES); hold('halo', C.rest, 50); floor(C.rest.slice(0, 5), 72); keysAt(C.rest, 52, false); percuss(S0.rest, 5, { 70: 'o.-.-.o.-.-.' }, .66);
  hammers(C.end.slice(0, 1), 56, 12, 2, WAVES); hold('halo', C.end, 44); tune('dulcimer', S0.end + 3, 'D6:3', 70, { unit: .5 }); whistle(S0.end + 5.4, 74, 90, 2.6, 46);
  return S.done();
}
