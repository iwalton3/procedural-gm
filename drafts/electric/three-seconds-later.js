import { sheet, key, keys } from '../../src/score.js';
import { verse, sung } from '../../songs/imaginary-singer/sung.mjs';
export const TITLE = '三秒後の雷鳴 (Thunder, Three Seconds Later)', LANG = 'ja', VOICE = 'clear', BPM = 140, BAR = 4, BEATS = 224, WET = 1.1, VOX = 1.25, BAND = .5;
export const ABOUT = 'Count the seconds between the lightning and the thunder, and you know how far away somebody is.';

// ---- the words. Tunes count in eighth notes
const VERSE = [
  [0, 'r:1 F#4:1 F#4:1 E4:1 F#4:1 A4:1 B4:2  F#4:1 E4:1 D4:1 E4:1 F#4:2 B3:1 r:1', 'ま ど の_ そ と が_ し ろ く_ ひ かっ た', 'Outside the window it flashed white'],
  [8, 'r:1 F#4:1 F#4:1 E4:1 F#4:1 A4:1 D5:2  C#5:1 B4:1 A4:2 F#4:2 r:2', 'ま だ_ お と は=わ_ と ど か な い', 'and the sound is not here yet'],
  [16, 'r:1 G4:1 G4:1 F#4:1 G4:1 B4:1 D5:2  C#5:1 B4:1 A4:1 B4:1 C#5:2 A4:1 r:1', 'い き を_ と め て_ か ぞ え て_ い る', 'I hold my breath and count'],
  [24, 'r:1 B4:1 B4:1 A4:1 B4:1 D5:1 E5:2  C#5:2 C#5:4 r:2', 'き み_ ま で の_ きょ り を', 'how far it is to you']];
const BUILD = [
  [0, 'B4:1 B4:1 D5:2 B4:3 r:1  C#5:1 C#5:1 E5:3 r:1 D5:1 C#5:1  D5:1 D5:1 E5:2 F#5:3 r:1', 'ひ か り は=わ_ い つ も_ さ き に_ つ い た', 'The light has always got there first'],
  [12, 'F#4:1 F#4:1 A#4:2 C#5:2 r:2', 'い ち_ に_ さん', 'One, two, three']];
const ROAR = 'D5:1 D5:1 E5:1 F#5:4 r:1  ';
const FIRST = [
  [0, ROAR + 'E5:1 E5:1 D5:1 C#5:1 D5:1 E5:1 C#5:1 r:1', 'と ど ろ け_ みっ つ_ か ぞ え た ら', 'Roar, when I have counted to three'],
  [8, 'A4:1 C#5:1 C#5:1 C#5:1 E5:2 D5:1 C#5:1  D5:1 B4:1 B4:1 D5:2 C#5:1 B4:1 r:1', 'い ち キ ロ_ さ き の_ き み の_ ま ど へ=え', 'to your window, one kilometre from here'],
  [16, 'B4:1 B4:1 D5:1 E5:3 D5:1 E5:1  C#5:1 C#5:1 E5:1 E5:2 C#5:2 r:1', 'お く れ て_ ゆ く_ こ の_ こ え が', 'until this voice, which always leaves too late,'],
  [24, 'D5:1 E5:1 F#5:1 G5:2 F#5:1 E5:1 C#5:1  D5:2 C#5:1 B4:4 r:1', 'ひ か り を_ お い こ す_ ま で', 'has overtaken the light']];
const SECOND = [
  [0, ROAR + 'E5:1 E5:1 D5:1 C#5:1 D5:1 E5:1 E5:1 r:1', 'と ど ろ け_ よ る を_ ゆ ら し て', 'Roar, and shake the night'],
  [8, 'A4:1 C#5:1 C#5:1 E5:2 E5:1 D5:1 C#5:1  D5:1 B4:1 D5:1 F#5:2 D5:2 r:1', 'ぬ れ た_ アン テ ナ の_ そ の_ さ き へ=え', 'and go on past the dripping aerials'],
  [16, 'B4:1 B4:1 D5:1 E5:2 D5:1 E5:1 F#5:1  E5:1 F#5:4 r:3', 'ま に_ あ わ な く て_ も_ いい', 'It does not matter if you are not in time'],
  [24, 'D5:1 E5:1 F#5:1 G5:2 F#5:1 E5:1 F#5:1  G5:2 F#5:5 r:1', 'か な ら ず_ と ど く_ か ら', 'because you always get there']];
const QUIET = [
  [0, 'D5:1 D5:1 E5:1 F#5:2 D5:2 r:1  C#5:1 C#5:1 D5:1 E5:2 D5:1 C#5:1 D5:1  C#5:3 r:1', 'い な ず ま の_ あ と の_ し ず け さ に', 'In the silence after the lightning'],
  [10, 'A4:1 A4:1 C#5:1 E5:1  D#5:2 D#5:4 r:2', 'わ た し が_ い る', 'there is me']];
const COUNT = [[0, 'G#4:1 G#4:1 C5:2 D#5:2 r:2', 'い ち_ に_ さん', 'One, two, three']];

const S0 = { intro: 0, riff: 16, verse: 32, build: 64, first: 80, solo: 112, quiet: 128, last: 144, second: 176, tag: 208, count: 212, end: 216 }, UP = 2, LOW = -1, half = { unit: .5, up: LOW };   // written in B minor for easy reading, sung in B flat minor, high but not out of a person's reach
export const lyrics = () => sung(verse(S0.verse, VERSE, { ...half, vel: .5 }), verse(S0.build, BUILD, { ...half, vel: .6 }), verse(S0.first, FIRST, { ...half, vel: .72 }), verse(S0.quiet, QUIET, { ...half, vel: .48 }), verse(S0.last, FIRST, { ...half, up: UP + LOW, vel: .66 }), verse(S0.second, SECOND, { ...half, up: UP + LOW, vel: .68 }), verse(S0.count, COUNT, { ...half, vel: .52 }));

// ---- chords, one or two to a bar. The first note is the bass
const V = Object.fromEntries(Object.entries({ Bm: 'B1 F#3 B3 D4 F#4', Bm9: 'B1 F#3 A3 C#4 D4', G: 'G1 G3 B3 D4 F#4', Gx: 'G1 G3 A3 B3 D4', D: 'D2 F#3 A3 D4 E4', A: 'A1 E3 A3 C#4 E4', Em7: 'E2 G3 B3 D4 E4', Em9: 'E2 F#3 G3 B3 D4', 'F#m7': 'F#1 E3 A3 C#4 E4', 'F#s': 'F#1 F#3 B3 C#4 E4', 'F#': 'F#1 F#3 A#3 C#4 E4', 'G#s': 'G#1 F#3 G#3 C#4 D#4', 'G#': 'G#1 F#3 G#3 C4 D#4' }).map(([n, s]) => [n, keys(s)]));
const bars = (at, text, up = 0) => text.trim().split(/\s+/).flatMap((w, i) => w.split('+').map((n, j, a) => { if (!V[n]) throw Error('no chord ' + n); return { t: at + i * 4 + j * 4 / a.length, d: 4 / a.length, n, up, bass: V[n][0] + up, tones: V[n].slice(1).map(k => k + up) }; }));
const RIFF = 'Bm G D A', CHORUS = 'G A F#m7 Bm Em7 F#m7 G+A Bm', C = {
  riff: [...bars(S0.intro, RIFF), ...bars(S0.riff, RIFF)], verse: bars(S0.verse, 'Bm9 Bm9 Gx Gx+A Em9 F#m7 Gx F#s+F#'), build: bars(S0.build, 'Em7 F#m7 G+A F#'), first: bars(S0.first, CHORUS), solo: bars(S0.solo, RIFF), quiet: bars(S0.quiet, 'G A F#m7 G#s+G#'),
  last: bars(S0.last, CHORUS, UP), second: bars(S0.second, 'G A F#m7 Bm Em7 F#m7 G+A Gx', UP), tag: bars(S0.tag, 'Em7', UP), end: bars(S0.end, 'Bm9', UP) };
const all = Object.values(C).flat(), at = b => all.findLast(c => c.t <= b + 1e-6);

/** The second singer: a third or so under the tune, on a note of the chord whenever the note is long enough to notice. */
const SCALE = [2, 4, 6, 7, 9, 11, 1];
const under = (words, up) => words.map(w => { const c = at(w.t), k = w.key + 12 - LOW, deg = d => SCALE.includes(((k - d - up) % 12 + 12) % 12), fits = [3, 4, 5, 7, 8].filter(d => c.tones.some(x => ((x - (k - d)) % 12 + 12) % 12 === 0));return { ...w, key: w.key - (w.d >= .75 && fits.length ? fits[0] : [3, 4].find(deg) ?? 5), vel: w.vel * .95 }; });
const part = (a, b) => lyrics().filter(w => w.t >= a && w.t < b);
export const harmony = () => [...under(part(S0.first + 16, S0.solo), 0), ...under(part(S0.last, S0.tag), UP)];
export const DOUBLE = [{ from: S0.first, to: S0.solo, gain: -13, seat: -.85, seed: 41 }, { from: S0.first, to: S0.solo, gain: -13, seat: .85, seed: 57 }, { from: S0.last, to: S0.tag, gain: -12, seat: -.9, seed: 42 }, { from: S0.last, to: S0.tag, gain: -12, seat: .9, seed: 58 }, { of: 'harmony', from: S0.last, to: S0.tag, gain: -9.5, seat: -.6, seed: 71 }, { of: 'harmony', from: S0.last, to: S0.tag, gain: -9.5, seat: .6, seed: 83 }];

export const MIX = { hyper: 2, supersaw: -1, pluck: -2, synbass: 4, acid: -4, wire: 5.5, crunch: 0, gust: 5, dance: 2, piano: 1.5, dulcimer: 3.5, halo: 3, fantasy: 5, crystal: 1, brass: 2, hands: 7 };
export const FX = {
  duck: { by: ['dance.36'], depth: 9, back: .5, on: ['supersaw', 'hyper', 'pluck', 'synbass', 'gust', 'strings', 'halo', 'fantasy'] },
  sweep: { hyper: { lp: [[0, 260], [12, 5200], [15.9, 15000], [S0.build - .1, 15000], [S0.build, 420], [S0.build + 12, 9000], [S0.build + 16, 17000]], res: .32 },
    gust: { lp: [[0, 240], [15.5, 11000], [16, 11000], [22, 300], [S0.build, 260], [S0.build + 15.5, 12000], [S0.build + 16, 11000], [S0.build + 22, 300], [S0.quiet, 300], [S0.last - .5, 12000], [S0.last, 11000], [S0.last + 6, 300]], res: .45 }, acid: { lp: [[S0.verse, 700], [S0.build + 12, 9000]], res: .1 } },
  drive: { crunch: { by: 30, cab: 1, out: -18 }, wire: { by: 14, out: -5 }, dance: { by: 3 } },
  echo: { beats: .75, feedback: .42, cut: 4200, send: { pluck: -7, dulcimer: -15, crystal: -8, wire: -11, voice: -19, hyper: -21 } }, glue: { above: -15.5, ratio: 2 }, wide: { supersaw: 2, hyper: 1.7, pluck: 2.2, crunch: 1.3, halo: 1.5, fantasy: 1.5, crystal: 2 }, tone: [['peak', 11000, .45, 4], ['peak', 260, .8, -1.5]], send: { dance: -8, synbass: -16, crunch: -7, acid: -5, voice: -1 } };

const HOOK = ['F#5:3 D5:3 B4:2 F#5:3 E5:3 D5:2', 'E5:3 D5:3 A4:2 D5:6 C#5:2', 'F#5:3 D5:3 A4:2 A5:3 G5:3 F#5:2', 'E5:3 F#5:3 C#5:2 E5:6 r:2'], TURN = 'E5:3 F#5:3 A5:2 C#6:3 B5:3 A5:2';
const SOLO = 'F#5:3 B5:3 A5:2 F#5:2 E5:2 D5:2 E5:2 D5:2 B4:2 D5:2 G5:4 F#5:2 E5:1 D5:1 B4:2 r:1 A4:1 D5:2 F#5:2 A5:6 B5:2 A5:2 C#6:3 B5:3 A5:2 E5:2 F#5:1 E5:1 C#5:4', OVER = 'r:2 C#5:2 F#5:4 E5:8 r:2 A4:2 C#5:2 E5:4 F#5:6';
const HIT = { 35: 104, 36: 118, 38: 112, 40: 108, 39: 100, 42: 98, 44: 100, 46: 112, 49: 114, 51: 96, 53: 92, 54: 88, 55: 92, 57: 120, 37: 88, 47: 100, 45: 104, 41: 110, 52: 90 }, HOW = { X: 1.05, x: .92, o: .68, '-': .48 };

export function song() {
  const S = sheet(3), put = (ch, t, d, k, vel, o) => S.N.push({ ch, t, d, key: ch === 'dance' || ch === 'gust' || ch === 'hands' ? k : k + LOW, vel: Math.round(Math.min(127, vel)), ...o, ...(o?.line && { line: o.line.map(([a, b, q, v]) => [a, b, q + LOW, v]) }) });
  const parse = (text, unit) => { let t = 0; return text.trim().split(/\s+/).flatMap(w => { const [p, d] = w.split(':'), n = { t, d: d * unit, key: p === 'r' ? null : key(p) }; t += d * unit; return p === 'r' ? [] : [n]; }); };
  /** A pattern for each drum, a letter for each sixteenth. */
  const beat = (from, times, kit, vel = 1) => { for (const [k, text] of Object.entries(kit)) { const p = text.replace(/[ |]/g, ''); for (let n = 0; n < times; n++) [...p].forEach((c, i) => c !== '.' && put('dance', from + (n * p.length + i) / 4, .1, +k, HIT[k] * HOW[c] * vel)); } };
  /** Notes of a sliding synth, as one phrase per call. joined: which notes slide into the next. */
  const slide = (ch, from, notes, vel, joined = () => true) => { const N = notes.filter(n => n.key !== null); let run = []; const flush = () => { if (run.length) { const a = run[0].t; put(ch, from + a, run.at(-1).t + run.at(-1).d - a, run[0].key, vel, { line: run.map((n, i) => [+(n.t - a).toFixed(4), i < run.length - 1 && joined(n, i) ? +(run[i + 1].t - n.t).toFixed(4) : n.d * .8, n.key, Math.round(n.vel ?? vel)]) }); run = []; } }; for (const n of N) { if (run.length && n.t - run[0].t > 7.9) flush(); run.push(n); } flush(); };

  const hook = (from, up, vel, turn, high = true) => HOOK.forEach((h, i) => parse(turn && i === 3 ? TURN : h, .25).forEach(n => { put('hyper', from + i * 4 + n.t, n.d * .9, n.key + up, vel); if (high) put('hyper', from + i * 4 + n.t, n.d * .85, n.key + up - 12, vel - 12); }));
  const pads = (list, vel, ch = 'halo') => list.forEach(c => c.tones.forEach((k, i) => { put('supersaw', c.t, c.d + .02, k, vel); put(ch, c.t, c.d + .02, k + (i === 1 ? 12 : 0), vel + 6); }));
  /** Two hammers going round the chord, the motif of the song: high, low, and always coming back to one note. */
  const hammers = (list, vel, up = 12, every = 1) => list.forEach(c => { const T = [...c.tones, ...c.tones.map(k => k + 12)], O = [4, 2, 3, 2, 5, 2, 3, 4]; for (let i = 0; i < c.d * 4; i++) { const n = Math.round(c.t * 4 + i); if (n % every) continue; let k = T[O[n % 8]] + up; while (k > 88) k -= 12; put('dulcimer', c.t + i / 4 + (n % 2 ? .008 : 0), .25, k, vel * (n % 4 === 0 ? 1.1 : n % 2 ? .78 : .92)); } });
  const sparkle = (list, vel, at = [.5, 1.75, 3]) => list.forEach((c, j) => at.filter(a => a < c.d).forEach((a, i) => put('crystal', c.t + a, .5, c.tones[(i + j) % 4] + 24, vel - i * 8)));
  const percuss = (from, times, kit, vel = 1) => { const V = { 54: 92, 60: 96, 61: 98, 62: 96, 63: 104, 64: 106, 65: 104, 66: 104, 70: 90, 75: 90, 81: 84, 82: 90 }; for (const [k, text] of Object.entries(kit)) { const p = text.replace(/[ |]/g, ''); for (let n = 0; n < times; n++) [...p].forEach((c, i) => c !== '.' && put('hands', from + (n * p.length + i) / 4, .1, +k, V[k] * HOW[c] * vel)); } };
  const keysOf = (list, vel, hits = [0, .75, 1.5, 2.5, 3.25]) => list.forEach(c => hits.filter(h => h < c.d).forEach((h, i) => [c.bass + 24, ...c.tones.map(k => k + 12)].forEach(k => put('piano', c.t + h, .55, k, vel - (i % 2 ? 10 : 0)))));
  const stab = (t, c, vel = 108) => c.tones.forEach(k => put('brass', t, .4, k + 12, vel));
  /** Power chords from both sides, played twice, as in a studio. */
  const guitars = (list, how, vel = 112) => list.forEach(c => [-.85, .85].forEach((seat, s) => { let r = c.bass + 12; while (r > 47) r -= 12; while (r < 38) r += 12; const late = s ? .022 : .004, both = (t, d, v, tones) => tones.forEach((q, i) => put('crunch', c.t + t + late + i * .006, d, r + q, v, { seat }));
    if (how === 'long') both(0, c.d * .97, vel, [0, 7, 12]); else for (let t = 0; t < c.d; t += .5) { const hit = how.includes(t % 4); both(t, hit ? .7 : .34, hit ? vel : 62, hit ? [0, 7, 12] : [0, 7]); } }));
  const rolling = (list, vel) => list.forEach(c => { for (let t = 0; t < c.d; t += .25) { const i = Math.round(t * 4) % 4; if (i) put('synbass', c.t + t, .2, c.bass + (c.bass < 31 ? 12 : 0) + (i === 3 ? 12 : 0), vel - (i === 1 ? 14 : 0)); } });
  const ORDER = [0, 2, 1, 3, 2, 4, 3, 5], arps = (list, vel, up = 12) => list.forEach(c => { const T = [...c.tones, ...c.tones.map(k => k + 12)]; for (let i = 0; i < c.d * 4; i++) { const n = Math.round(c.t * 4 + i); put('pluck', c.t + i / 4, .22, T[ORDER[n % 8]] + up, vel * (n % 4 === 0 ? 1.08 : n % 2 ? .82 : .95)); } });
  const FLOOR = { 36: 'X...x...X...x...', 38: '....X.......X...', 46: '..x...x...x...x.', 42: 'x.oox.oox.oox.oo' }, BREAK = { 35: 'x......-..x.....|x.........x..-..', 40: '....x..-.-..x..-|....x..-.-..x.-o', 44: 'x.o.x.o.x.o.x.o.|x.o.x.o.x.o.xoo.' };
  const rise = (from, d, vel) => put('gust', from, d, 60, vel, { swell: [-24, 0] }), fall = (from, d, vel) => put('gust', from, d, 60, vel, { swell: [0, -30] }), back = b => put('dance', b - 1.8 * BPM / 60, .1, 55, 100), land = b => { put('dance', b, .1, 57, 122); put('dance', b, .1, 49, 108); };

  // the hook behind a closed filter, opening
  hook(S0.intro, 0, 96, false, false); HOOK.slice(0, 4).forEach((h, i) => parse(h, .25).forEach(n => put('dulcimer', S0.intro + i * 4 + n.t, n.d, n.key + 12, 76 + i * 7))); C.riff.slice(0, 4).forEach(c => c.tones.forEach(k => put('fantasy', c.t, c.d + .02, k + 12, 62))); arps(C.riff.slice(2, 4), 70); put('hands', S0.riff - 3.8, .1, 85, 70); beat(S0.intro + 8, 1, { 36: 'x...x...x...x...|x...x...x.......', 42: '................|x.x.x.x.x.x.xxxx' }, .8); rise(S0.intro, 15.5, 100); back(S0.riff);
  // and in full
  land(S0.riff); fall(S0.riff, 6, 90); hook(S0.riff, 0, 112, true); guitars(C.riff.slice(4), [0, 1.5, 3]); rolling(C.riff.slice(4), 108); pads(C.riff.slice(4), 78); beat(S0.riff, 2, { ...FLOOR, 38: '....X.......X...|....X.......X...', ...BREAK }); HOOK.forEach((h, i) => parse(i === 3 ? TURN : h, .25).forEach(n => put('dulcimer', S0.riff + i * 4 + n.t, n.d, n.key + (n.key > 80 ? 0 : 12), 112))); percuss(S0.riff, 4, { 54: 'x-o-X-o-x-o-X-o-' }); beat(S0.riff + 14, 1, { 47: '....x.x.', 45: '......xx' });
  // verse: half time
  put('dance', S0.verse, .1, 49, 84); pads(C.verse, 52); arps(C.verse, 58); C.verse.forEach(c => { put('synbass', c.t, Math.min(1.4, c.d * .8), c.bass + (c.bass < 31 ? 12 : 0), 104); if (c.d > 2) { put('synbass', c.t + 1.75, .2, c.bass + (c.bass < 31 ? 12 : 0) + 12, 84); put('synbass', c.t + 2.5, .8, c.bass + (c.bass < 31 ? 12 : 0), 96); } });
  beat(S0.verse, 4, { 36: 'X......x..x.....|X..x...x..x.....', 40: '........X.......|........X......-', 39: '........x.......|........x.......', 44: 'x.o.x.o.x.o.x.o.|x.o.x.o.x.ooxoo.' }, .8);
  percuss(S0.verse, 4, { 70: 'x-o-x-o-x-o-x-oo|x-o-x-o-x-o-xoxo', 62: '......x.......x.|......x.....x...', 64: '..x.......xx....|..x.......x...xx', 63: '................|..............o.' }, .9); hammers(C.verse, 74, 12, 2); sparkle(C.verse, 84, [3.5]); put('hands', S0.verse, .1, 84, 62);
  slide('acid', S0.verse + 16, C.verse.filter(c => c.t >= S0.verse + 16).flatMap(c => Array.from({ length: c.d * 4 }, (_, i) => { const b = c.bass + 24 - (c.bass > 33 ? 12 : 0), n = (i + c.t * 4) % 16; return { t: c.t + i / 4 - S0.verse - 16, d: .25, key: b + [0, 0, 12, 0, 7, 0, 12, 10, 0, 0, 12, 0, 3, 7, 12, 7][n] * (1), vel: [110, 60, 84, 60, 96, 60, 100, 70][n % 8] }; })).map(n => ({ ...n, key: near(n.key, at(S0.verse + 16 + n.t).tones, n.key % 12 === at(S0.verse + 16 + n.t).bass % 12) })), 100, (n, i) => i % 8 === 5 || i % 8 === 2);
  // build
  pads(C.build, 74); C.build.slice(0, -1).forEach(c => { for (let t = 0; t < c.d; t += .5) { c.tones.forEach(k => put('hyper', c.t + t, .3, k + 12, 92)); put('synbass', c.t + t, .4, c.bass + (c.bass < 31 ? 12 : 0), 100); } });
  beat(S0.build, 1, { 36: 'X...x...X...x...|X...x...X...x...|X...X...X...X...', 38: 'o...o...o...o...|o.o.o.o.o.o.o.o.|oooooooooooooooo' }, .86); for (let i = 0; i < 12; i++) put('dance', S0.build + 9 + i / 4, .1, 38, 62 + i * 4); beat(S0.build + 12, 1, { 37: 'x...x...x.......', 52: '..............x.' });
  put('synbass', S0.build + 12, .4, 42, 108); rise(S0.build, 15.4, 106); back(S0.first); percuss(S0.build, 1, { 54: 'x.o.X.o.x.o.X.o.|x.o.X.o.x.o.X.o.|x-o-X-o-x-o-X-o-' }); hammers(C.build.slice(0, -1), 88); put('hands', S0.first - 3.7, .1, 85, 76);
  // chorus
  const chorus = (from, list, big) => { land(from); fall(from, 6, 92); pads(list, big ? 90 : 84); guitars(list, 'long', big ? 116 : 108); rolling(list, 112); arps(list, big ? 78 : 70); beat(from, 4, { ...FLOOR, 38: '....X.......X...|....X.......X...', ...BREAK }); put('dance', from + 16, .1, 49, 98); percuss(from, 4, { 54: 'x-o-X-o-x-o-X-o-|x-o-X-o-x-o-X-oo' }); keysOf(list, big ? 100 : 94); hammers(list, big ? 90 : 84); sparkle(list, big ? 104 : 98, [0, .75, 1.5]); put('hands', from, .1, 84, 66); [15, 15.5].forEach(b => stab(from + b, at(from + b))); percuss(from + 30, 1, { 65: '..x.xx..', 66: '......xx' }); beat(from + 28, 1, { 40: '........x.xxxxxx', 47: '............x...', 45: '..............x.' }); };
  chorus(S0.first, C.first);
  // the solo
  land(S0.solo); guitars(C.solo, [0, 1.5, 3]); rolling(C.solo, 110); pads(C.solo, 80); beat(S0.solo, 2, { ...FLOOR, 38: '....X.......X...|....X.......X...', ...BREAK }); parse(SOLO, .25).filter(n => n.t < 8).forEach(n => { for (let q = 0; q < n.d - .01; q += .25) put('dulcimer', S0.solo + n.t + q, .3, n.key + (n.key < 76 ? 12 : 0), (q ? 84 : 116)); }); slide('wire', S0.solo + 8, parse(SOLO, .25).filter(n => n.t >= 8).map(n => ({ ...n, t: n.t - 8 })), 112, n => n.d < .9); percuss(S0.solo, 4, { 54: 'x-o-X-o-x-o-X-o-' }); keysOf(C.solo, 92); beat(S0.solo + 12, 1, { 40: '........x.x.xxxx' });
  // quiet
  put('dance', S0.quiet, .1, 57, 96); C.quiet.forEach(c => { const T = [c.bass + 12, ...c.tones, ...c.tones.map(k => k + 12)]; for (let i = 0; i < c.d * 2; i++) S.add('piano', c.t + i / 2, i ? 1 : c.d, LOW + T[[0, 2, 3, 4, 6, 4, 3, 5][i % 8]], 62 - (i ? 8 : 0) + (i % 4 === 0 ? 5 : 0), .012); c.tones.forEach(k => put('fantasy', c.t, c.d + .05, k + 12, 84)); }); rise(S0.quiet + 4, 11.4, 104); beat(S0.quiet + 12, 1, { 36: 'x...x...x.x.....', 38: 'o.o.o.o.oooooooo' }, .85); back(S0.last);
  // last chorus, a tone higher
  chorus(S0.last, C.last, true); chorus(S0.second, C.second, true); for (const b of [S0.last, S0.second]) slide('wire', b, parse(OVER, .5).map(n => ({ ...n, key: n.key + UP + 12 })), 84);
  // end: the count with nobody else in the room, then the thunder
  hookEnd(put, parse); guitars(C.tag, [0, 1.5, 3]); rolling(C.tag, 112); pads(C.tag, 86); beat(S0.tag, 1, FLOOR); beat(S0.count, 1, { 37: 'x...x...x.......' });
  land(S0.end); put('hands', S0.end + 1, .1, 84, 72); C.end.forEach(c => { [0, 1, 2, 3, 4, 5].forEach(i => put('dulcimer', c.t + i * .5, 3, [...c.tones, ...c.tones.map(k => k + 12)][i] + 12, 108 - i * 9));  c.tones.forEach(k => put('supersaw', c.t, 8, k, 92, { swell: [0, -30] })); [-.85, .85].forEach((seat, s) => [0, 7, 12].forEach(q => put('crunch', c.t + s * .02, 9, 37 + q, 118, { seat, swell: [0, -26] }))); put('synbass', c.t, 2, c.bass, 116); put('hyper', c.t, 7, c.tones[0] + 24, 100, { swell: [0, -34] }); put('hyper', c.t, 7, c.tones[3] + 12, 100, { swell: [0, -34] }); });
  return S.done();
}
/** The nearest note of the chord, unless it is the bass note already. */
function near(k, tones, keep) { if (keep) return k; return [0, 1, -1, 2, -2, 3, -3].map(d => k + d).find(x => tones.some(y => (y - x) % 12 === 0)) ?? k; }
function hookEnd(put, parse) { parse(HOOK[0], .25).forEach(n => { put('hyper', S0.tag + n.t, n.d * .9, n.key + UP, 114); put('hyper', S0.tag + n.t, n.d * .85, n.key + UP - 12, 102); }); }
