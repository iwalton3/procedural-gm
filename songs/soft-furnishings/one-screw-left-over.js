// C major, then D. Every fourth bar of the tune has a fifth beat, and nobody plays on it but one bell, always the same E. In the piano's chorus the bars are right, so nothing is left over.
// Four choruses with two spare beats each make eight, and eight beats are two whole bars: they are bars 58 and 59.
import { orchestra } from './ceiling.mjs';
export const TITLE = 'One Screw Left Over', ABOUT = 'Crisp and square, except that every fourth bar has a beat too many, marked by one small bell. Eight are left over in the end, which is exactly two bars.', BPM = 118, BAR = 4, WET = 1.05, MIX = { acoustic: 10, trumpet: 5, trombone: 2, glock: 3, flute: 5, oboe: 4, grand: 4, upright: -1.5 };
const A = [4, 4, 4, 5, 4, 4, 4, 5], B = [3, 4, 3, 4, 3, 4, 3, 4], BARS = [4, 4, ...A, ...A, ...B, ...A, 4, 4, 4, 4, 4, 4, 4, 4, ...B, ...A, 4, 4, 4, 4, 4];
const HARM = 'C^7 | Am9 | F^7 | G13sus | Em7 | A7#5 | Dm9 | G13', LAST = HARM.replace(/G13$/, 'G13:2 C69:3'), SQUARE = 'C^7 | Am9 | F^7 | G13sus | Em7 | A7#5 | Dm9 | G13', BRIDGE = 'Ab^9 | Db^9 | Bbm9 | Eb13 | Cm9 | F13 | Dm9 | G13sus:2 G7b9:2';
// the tune is two short knocks and a shrug
const TUNE = `E5e' E5' re G5e -q B4q' | C5e' C5' re E5e -q G4q' | A4e' A4' re C5e D5 E5 G5 A5 | F5e E5 F5 D5 C5h rq | G5e' G5' re B5e -q D5q' | E5e' E5' re G5e -q C#5q' | F5e' F5' re A5e G5 F5 E5 C5 | D5e E5 D5 B4 G4h rq`, HOME = TUNE.replace('D5e E5 D5 B4 G4h rq', 'D5e E5 D5 B4 C5h rq');
const TWO = `C5e' C5' re E5e -q G4q' | A4e' A4' re C5e -q E4q' | F4e' F4' re A4e B4 C5 E5 F5 | D5e C5 D5 B4 G4h rq | E5e' E5' re G5e -q B4q' | C#5e' C#5' re E5e -q A4q' | D5e' D5' re F5e E5 D5 C5 A4 | B4e C5 B4 G4 E4h rq`;
const LOW = `E3e' E3' re B3e -q C3q' | C3e' C3' re G3e -q B2q' | A2e' A2' re E3e -q C3q' | C3e C3 C3 G3 F3h rq | D3e' D3' re G3e -q E3q' | C#3e' C#3' re F3e -q G3q' | C3e' C3' re A3e -q F3q' | F3e F3 F3 F3 E3h rq`;
const BASS = `C3q. C3e G2q E2 | A2q. A2e E2q G2 | F2q. F2e C3q F2 | G2q. G2e D3q G2q' rq | E2q. E2e B2q E2 | A2q. A2e C#3q A2 | D3q. D3e A2q D2 | G2q. G2e D3q B2q' rq`, BASSEND = BASS.replace(`G2q. G2e D3q B2q' rq`, `G2q G2 C3q C2q' rq`);
const DROP = `C5q G5q. F5e | F5h. Eb5q | C5q F5q. Eb5e | C5h. Bb4q | Bb4q Eb5q. D5e | D5h. C5q | A4e C5 E5q. F5e | E5h F5q Ab5`, BASSB = `Ab2q. Eb3e Ab2q | Db3q. Ab2e -q Db3 | Bb2q. F2e Bb2q | Eb2q. Bb2e -q Eb2 | C3q. G2e C3q | F2q. C3e -q F2 | D3q. A2e D2q | G2q. D3e -q G2`;
const BEAT = ['x.x.x.x.', 'x.x.x.x.', 'x.x.x.x.', 'x.x.x.x...'], BACK = ['..p...p.', '..p...p.', '..p...p.', '..p...p...'], FOOT = ['k..k....', 'k..kk...', 'k..k....', 'k..kk.....'];
function write() {
  const O = orchestra(118, BPM, { bar: BARS }), { line, pluck, chart, voices, bowed, bed, comp, loop, kit, at, put } = O;
  const v1 = (b, t, v, o) => line('violin', b, t, v, { desks: 4, seat: -.55, ...o }), v2 = (b, t, v, o) => line('violin', b, t, v, { desks: 3, seat: -.2, wide: .24, ...o }), bell = (t, v = 84) => { put('glock', t, 1.5, 88, v); };
  // two trumpets and a trombone, played softly and close, which is as near as they come to a mute
  const brass = (b, vel, up = 0, end = false) => { line('trumpet', b, end ? HOME : TUNE, vel, { seat: .18, up }); line('trumpet', b, TWO, vel - 4, { seat: .34, up }); line('trombone', b, LOW, vel - 4, { up }); };
  const rhythm = (b, up, more, end) => { pluck('upright', b, end ? BASSEND : BASS, 78 + more, { up, lay: -3 }); loop(b, 8, BEAT, more); loop(b, 8, BACK, more + 6); loop(b, 8, FOOT, more + 8); for (const i of [3, 7]) bell(at(b + i) + 4); };
  const keys = (b, up, vel, grid, harm = HARM) => comp('grand', voices(chart(b, harm, up), { n: 4, lo: 53, hi: 72, aim: 62 }), b, grid, vel, { roll: 3, stab: 170, push: false }), KEYS = `..x...x.|..x...x.|..x...x.|..x.x.....|..x...x.|..x...x.|..x...x.|..x.x.....`;

  // 0: tap it to see if it is hollow
  kit(0, `p..p..p.|p..p.pp.`, 6); pluck('upright', 0, `R | rh G2e G2 A2 B2`, 74);
  // 2: the brass, close together
  brass(2, 78); rhythm(2, 0, 0); keys(2, 0, 54, KEYS);
  // 10: once more. Flutes on top, strings underneath, and it ends at home
  brass(10, 80, 0, true); rhythm(10, 0, 3, true); keys(10, 0, 56, KEYS, LAST); loop(10, 8, ['..g...g.', '..g...g.', '..g...g.', '..g.......'], 12); const C2 = chart(10, LAST); bowed(voices(C2, { n: 3, lo: 55, hi: 76, aim: 66, top: HOME, from: 10 }).map((c, i) => ({ ...c, d: c.d - (c.t + c.d >= at(14) - .01 && c.t < at(14) || c.t + c.d >= at(18) - .01 ? 1.1 : 0) })), [['viola', .16, 2, 58], ['violin', -.2, 2, 58], ['violin', -.55, 2, 58]], { every: 12 });
  line('flute', 10, `rh rq E6e' D6' | rh rq C6e' B5' | R | rh re E6e G6q' rq | rh rq G6e' F#6' | rh rq E6e' C#6' | R | rh re G6e E6q' rq`, 78); line('oboe', 10, `rh rq C6e' B5' | rh rq A5e' G5' | R | rh re C6e D6q' rq | rh rq E6e' D6' | rh rq C#6e' A5' | R | rh re D6e C6q' rq`, 68);
  // 18: the instructions, in A flat, in bars of three and four. Strings, and a horn that points at things
  const bridge = (b, up, vel) => { const C = chart(b, BRIDGE, up); v1(b, DROP, vel, { up: up + (up ? 12 : 0) }); v2(b, DROP, vel - 6, { up }); bowed(voices(C, { n: 2, lo: 50, hi: 65, aim: 58, top: DROP, from: b, up }), [['cello', .42, 2, 66], ['viola', .16, 2, 64]], { every: 12 }); pluck('upright', b, BASSB, 74, { up }); comp('harp', voices(C, { n: 4, lo: 56, hi: 78, aim: 67 }), b, `x..x..|x..x..x.|x..x..|x..x..x.|x..x..|x..x..x.|x..x..|x..x..x.`, 52, { roll: 12, stab: 500, push: false });
    line('horn', b, `R | rq C4e Db4 F4h | R | rq G3e Bb3 Db4h | R | rq Eb4e F4 A4h | R | C4h B3h`, 72, { up }); line('clarinet', b, `R | rh re Ab4e C5 Eb5 | R | rh re Bb4e C5 Db5 | R | rh re C5e Eb5 G5 | R | R`, 62, { up }); loop(b, 8, ['x.x.x.', 'x.x.x.x.'], 0); loop(b, 8, ['..p...', '..p...p.'], 0); loop(b, 8, ['k.....', 'k..k....'], 4); };
  bridge(18, 0, 92);
  // 26: brass again, and the strings have learned the shrug
  brass(26, 86, 0, true); rhythm(26, 0, 6, true); keys(26, 0, 60, KEYS, LAST); loop(26, 8, ['..g...g.', '..g...g.', '..g...g.', '..g.......'], 18); v1(26, `rh re D5e E5 G5 | rh re B4e C5 E5 | R | rh re D5e E5q' rq | rh re F#5e G5 B5 | rh re D5e E5 G5 | R | rh re B4e C5q' rq`, 84, { up: 12 }); v2(26, `rh re B4e C5 E5 | rh re G4e A4 C5 | R | rh re B4e C5q' rq | rh re D5e E5 G5 | rh re B4e C#5 E5 | R | rh re A4e G4q' rq`, 80, { up: 12 }); line('flute', 26, HOME, 74, { up: 12 }); loop(26, 8, ['j.j.j.j.', 'j.j.j.j.', 'j.j.j.j.', 'j.j.j.....'], 0);
  // 34: a pianist who counts properly
  pluck('grand', 34, `v86 E5e' G5' B5 G5 E5q' D5e B4 | C5e' E5' G5 E5 C5q' B4e G4 | A4e C5 E5 G5 A5q' G5e E5 | F5e E5 D5 C5 E5q' D5q' | v90 B5e' G5' E5 D5 B4q' G5q' | C#5e E5 F5 A5 G5q' F5e E5 | F5e A5 C6 A5 G5 F5 E5 C5 | B4+D5e' B4+D5' G4+B4e A4+C5 B4+E5q' r`, 86, { lay: 6 }); keys(34, 0, 50, `x..x..x.|...x..x.|x..x..x.|...x..x.|x..x..x.|...x..x.|x..x..x.|...x..x.`, SQUARE); pluck('upright', 34, BASS.replaceAll(`q' rq`, `q'`), 78); loop(34, 7, ['x.xxx.xx']); loop(34, 7, ['..s...s.', '..s..gs.'], 4); loop(34, 7, ['k..kk...', 'k..k..k.'], 10); kit(41, `k.k.s.ss`, 12); bed(voices(chart(38, SQUARE.split(' | ').slice(4).join(' | ')), { n: 3, lo: 55, hi: 74, aim: 65 }), 44);
  // 42: the instructions again, for a slightly larger model
  bridge(42, 2, 98); line('trumpet', 48, `C5h D5q | E5h Eb5h`, 74, { up: 2 }); kit(49, `....s.ss`, 14);
  // 50: D major, everybody
  brass(50, 94, 2, true); rhythm(50, 2, 10, true); keys(50, 2, 66, KEYS, LAST); loop(50, 8, ['..S...S.', '..S...S.', '..S...S.', '..S.S.....']); loop(50, 8, ['J.j.J.j.', 'J.j.J.j.', 'J.j.J.j.', 'J.j.J.....'], 4); kit(50, `Z.......`, -4); line('flute', 50, HOME.replace('B5e -q', 'D5e -q'), 82, { up: 14 }); line('oboe', 50, HOME, 80, { up: 2 }); v1(50, `B5w | A5w | C6w | B5h C6q' r r | B5w | C#6w | A5h C6h | B5h E6q' r r`, 92, { up: 2 }); v2(50, `G5w | E5w | E5h A5 | F5h F5q' r r | G5w | G5h F5 | F5h A5h | F5h G5q' r r`, 86, { up: 2 }); line('cello', 50, `E4h D4q C4 | C4h B3q A3 | A3h C4 | D4h C4q' r r | D4h E4q G4 | F4h. E4q | F4h E4 | F4h E4q' r r`, 90, { desks: 2, seat: .42, up: 2 }); line('horn', 50, `E4h D4q C4 | C4h B3q A3 | A3h C4 | D4h C4q' r r | D4h E4q G4 | F4h. E4q | F4h E4 | F4h E4q' r r`, 78, { up: 2 });
  // 58: everything that was left over, on the table. Then they put it away
  for (let i = 0; i < 8; i++) bell(at(58) + i, 80 + (i === 7 ? 10 : 0)); kit(58, `R|R`.replaceAll('R', '....'));
  line('trumpet', 60, `D5e' D5' re F#5e' rh`, 92, { up: 0, seat: .18 }); line('trumpet', 60, `B4e' B4' re E5e' rh`, 88, { seat: .34 }); line('trombone', 60, `F#3e' F#3' re C#4e' rh`, 88); v1(60, `F#5e' F#5' re A5e' rh`, 96, { up: 12 }); v2(60, `D5e' D5' re E5e' rh`, 92, { up: 12 }); line('cello', 60, `A3e' A3' re A3e' rh`, 92, { desks: 2, seat: .42 }); pluck('upright', 60, `D3e' D3' re D2e -h`, 90); pluck('grand', 60, `F#4+B4+D5e' F#4+B4+D5' re F#4+B4+E5+A5e' rh`, 84); kit(60, `S.....|S.......`.split('|')[1].replace('S.......', 'SS.Z....'), 6); kit(60, `KK.K....`, 6); line('flute', 60, `A5e' A5' re A5e' rh`, 84, { up: 12 });
  return O.finish(61, [[0, 1], [57, 1], [58, .97], [59, .97], [59.9, .94], [60, 1], [62, 1]]);
}
export const song = () => write()[0], BEATS = write()[1];
