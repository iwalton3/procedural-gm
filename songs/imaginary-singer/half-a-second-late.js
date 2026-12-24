import { sheet, keys } from '../../src/score.js';
import { drummer } from '../../src/kit.js';
import { verse, sung, fifth } from './sung.mjs';
// 120 beats a minute, so that half a second is one beat. Whatever one side of the call does, the other side does one beat later, until the last chorus
export const TITLE = 'Half a Second Late', LANG = 'en', VOICE = 'natural', VOX = .85, BAND = .75, BPM = 120, WET = 1.1, BEATS = 384;
export const ABOUT = 'A call between two people on opposite sides of the world, for two voices and the delay between them.';

// ---- the words. The first voice has rain and a kettle, the second has bats and a staircase
const V1 = [
  [-.5, 'Bb3:.5 D4:1 C4:.5 D4:2 C4:.5 F4:1 Eb4:.5 C4:1.5', "It's=IH.T.S rain-=R.EY ing=N.IH.N here.=HH.IH.R The=DH.AH ket-=K.EH tle's=T.AH.L.Z on.=AA.N"],
  [7.5, 'Bb3:.5 D4:1 C4:.5 D4:1 F4:.5 G4:3', "Your=Y.AO.R pic-=P.IH.K ture's=CH.ER.Z al-=AO.L ways=W.EY.Z late.=L.EY.T"],
  [15.5, 'G4:.5 F4:1 Eb4:.5 F4:1 D4:.5 Bb3:1 C4:.5 Eb4:2', "I=AY ask=AE.S.K you=Y.UW some-=S.AH.M thing,=TH.IH.N then=DH.EH.N it's=IH.T.S gone.=G.AO.N"],
  [23.5, 'D4:.5 Eb4:1 D4:.5 C4:1.5 Bb3:1 C4:3', 'I=AY count=K.AA.W.N.T to=T.UW one=W.AH.N and=AE.N wait.=W.EY.T']];
const V2 = [
  [-.5, 'F4:.5 Bb4:1 A4:.5 Bb4:2 A4:.5 C5:1 Bb4:.5 A4:1.5', "It's=IH.T.S yes-=Y.EH.S ter-=T.ER day.=D.EY The=DH.AH bats=B.AE.T.S are=AA.R out.=AA.W.T"],
  [7.5, 'F4:.5 Bb4:1 A4:.5 Bb4:1 C5:.5 D5:3', "I'm=AY.M sit-=S.IH ting=T.IH.N on=AA.N the=DH.AH stair.=S.T.EH.R"],
  [15.5, 'D5:.5 D5:1 C5:.5 D5:1 Bb4:.5 G4:1 A4:.5 C5:2', 'I=AY said=S.EH.D hel-=HH.EH lo=L.OW a=AH while=W.AY.L a-=AH go.=G.OW'],
  [23.5, 'Bb4:.5 C5:1 Bb4:.5 G4:1.5 G4:1 A4:3', 'It=IH.T should=SH.UH.D be=B.IY near-=N.IH.R ly=L.IY there.=DH.EH.R']];
const V3 = [
  [-.5, 'Bb3:.5 D4:1 C4:.5 D4:1 C4:.5 D4:1 F4:.5 C4:2', "Your=Y.AO.R coat's=K.OW.T.S still=S.T.IH.L hang-=HH.AE ing=N.IH.N on=AA.N the=DH.AH door.=D.AO.R"],
  [7.5, 'Bb3:.5 D4:1 C4:.5 D4:1 F4:.5 G4:3', 'I=AY talk=T.AO.K to=T.UW it=IH.T at=AE.T night.=N.AY.T'],
  [15.5, 'G4:.5 F4:1 Eb4:.5 F4:1 D4:.5 Bb3:1 C4:.5 Eb4:2', 'It=IH.T nev-=N.EH er=V.ER once=W.AH.N.S talks=T.AO.K.S o-=OW ver=V.ER me.=M.IY'],
  [23.5, "D4:.5 Eb4:1 D4:.5 C4:1.5 Bb3:1 C4:3", "It's=IH.T.S ter-=T.EH ri-=R.AH bly=B.L.IY po-=P.AH lite.=L.AY.T"]];
const GO = [-.5, 'Bb4:.5 D5:1 C5:1 Bb4:1.5 Bb4:.5 C5:1 Bb4:1 A4:.8', 'I=AY say,=S.EY you=Y.UW first;=F.ER.S.T you=Y.UW say,=S.EY you=Y.UW first,=F.ER.S.T'], EVERY = [16, 'G4:.5 A4:.5 Bb4:1 Bb4:.5 Eb5:1 D5:.5 C5:1.5 Bb4:1', 'Eve-=EH.V ry-=R.IY thing=TH.IH.N I=AY ev-=EH er=V.ER told=T.OW.L.D you=Y.UW'];
const SLOW = [31.5, "Bb4:.5 D5:1 C5:.5 Bb4:2 Bb4:.5 C5:1 Bb4:.5 A4:1.25", 'If=IH.F light=L.AY.T is=IH.Z slow,=S.L.OW then=DH.EH.N so=S.OW am=AE.M I,=AY'], WAY = [39.5, 'F4:.5 A4:1 A4:.5 C5:1 D5:.5 F5:3', "I'm=AY.M walk-=W.AO ing=K.IH.N all=AO.L the=DH.AH way.=W.EY"];
const LAUGH = [48, 'G4:.5 A4:.5 Bb4:1 Bb4:.5 Eb5:1 D5:.5 C5:1.5 Bb4:1', 'By=B.AY the=DH.AH time=T.AY.M you=Y.UW hear=HH.IH.R me=M.IY laugh-=L.AE ing=F.IH.N'];
const CHORUS = [GO, [7, 'F4:.5 G4:.5 A4:1 C5:1.5 A4:.5 F5:3', 'and=AE.N.D we=W.IY both=B.OW.TH stop=S.T.AA.P and=AE.N wait.=W.EY.T'], EVERY,
  [24, 'D5:1 C5:1 Bb4:.5 Bb4:.5 C5:.5 Bb4:.5 Ab4:3', 'got=G.AA.T there=DH.EH.R half=HH.AE.F a=AH sec-=S.EH.K ond=AH.N.D late.=L.EY.T'], SLOW, WAY, LAUGH,
  [56, "Bb4:.5 Bb4:.5 D5:1 C5:.5 D5:1 C5:.5 Bb4:3", "it's=IH.T.S al-=AO.L read-=R.EH.D y=IY yes-=Y.EH.S ter-=T.ER day.=D.EY"]];
const BRIDGE = [
  [-.5, "D4:.5 G4:1 F4:.5 G4:2 G4:.5 Bb4:1 A4:.5 G4:1.5", "So=S.OW let's=L.EH.T.S not=N.AA.T talk.=T.AO.K Let's=L.EH.T.S on-=OW.N ly=L.IY breathe.=B.R.IY.DH"],
  [7.5, "F4:.5 F4:1 Eb4:.5 F4:1 Bb4:.5 A4:3", "Let's=L.EH.T.S leave=L.IY.V the=DH.AH line=L.AY.N a-=AH lone.=L.OW.N"],
  [15.5, "A4:.5 Bb4:1 A4:.5 Bb4:1 D5:.5 C5:1 A4:.5 F4:2", "There's=DH.EH.R.Z half=HH.AE.F the=DH.AH world=W.ER.L.D in-=IH.N side=S.AY.D the=DH.AH hiss,=HH.IH.S"],
  [23.5, "G4:.5 A4:1.5 r:.5 D5:1 C5:.5 A4:.5 B4:4", "and=AE.N.D you,=Y.UW in-=IH.N side=S.AY.D the=DH.AH phone.=F.OW.N"]];
const LAST = [GO, [7.5, 'F4:.5 A4:1 A4:.5 C5:1 A4:.5 F5:3', 'and=AE.N.D no=N.OW one=W.AH.N has=HH.AE.Z to=T.UW wait.=W.EY.T'], EVERY,
  CHORUS[3], SLOW, WAY, LAUGH, [55.5, "Bb4:.5 Bb4:.5 D5:1.5 C5:.5 D5:1 C5:.5 Bb4:5", "I'll=AY.L be=B.IY half=HH.AE.F a=AH street=S.T.R.IY.T a-=AH way.=W.EY"]];
// beats where the parts begin
const AT = { v1: 16, v2: 48, c1: 80, v3: 152, c2: 184, bridge: 248, last: 288, bye: 371 };
export const lyrics = () => sung(verse(AT.v1, V1, { vel: .7 }), verse(AT.v2, V2, { vel: .74 }), verse(AT.c1, CHORUS, { vel: .82 }), verse(AT.v3, V3, { vel: .72 }), verse(AT.c2, CHORUS, { vel: .85 }), verse(AT.bridge, BRIDGE, { vel: .62 }), verse(AT.last, LAST, { up: 2, vel: .9 }), verse(AT.bye, [[0, 'F4:1 D4:6', 'Good=G.UH.D night.=N.AY.T']], { up: 2, vel: .66 }));

/** The other end of the line. In the choruses it answers a beat late; in the bridge the delay closes; in the last chorus it sings the same words at the same time, going down where the tune goes up. */
const LATE = [[2, 'F4:1 G4:1.5 G4:.5 F4:1 Eb4:1 C4:.9', 'you=Y.UW first;=F.ER.S.T you=Y.UW say,=S.EY you=Y.UW first=F.ER.S.T'], [11.5, 'F4:.5 D5:2.5', 'and=AE.N wait.=W.EY.T'], [21, 'F4:1.5 Eb4:1', 'told=T.OW.L.D you=Y.UW'], [25, 'F4:1 D4:1 r:1 F4:.5 F4:.5 F4:2', 'got=G.AA.T there=DH.EH.R sec-=S.EH.K ond=AH.N.D late.=L.EY.T'],
  [34, 'F4:.5 G4:1.5 r:1 F4:1 Eb4:.5 C4:1.25', 'is=IH.Z slow,=S.L.OW so=S.OW am=AE.M I,=AY'], [43.5, 'A4:.5 D5:2', 'the=DH.AH way.=W.EY'], [53, 'Gb4:1.5 Eb4:1', 'laugh-=L.AE ing=F.IH.N'], [59.5, 'F4:1 Eb4:.5 D4:2', 'yes-=Y.EH.S ter-=T.ER day.=D.EY']];
const CLOSER = [[5, 'D4:1 D4:.5 D4:1', 'on-=OW.N ly=L.IY breathe.=B.R.IY.DH'], [11, 'F4:.5 F4:2.5', 'a-=AH lone.=L.OW.N'], [15.5, 'F4:.5 G4:1 F4:.5 G4:1 Bb4:.5 A4:1 F4:.5 C4:2', BRIDGE[2][2]], [23.5, 'E4:.5 F4:1.5 r:.5 A4:1 A4:.5 F4:.5 G4:4', BRIDGE[3][2]]];
const TOGETHER = [[-.5, 'G4:.5 F4:1 G4:1 G4:1.5 G4:.5 Eb4:1 F4:1 F4:.8', GO[2]], [7.5, 'F4:.5 F4:1 F4:.5 A4:1 C5:.5 D5:3', LAST[1][2]], [16, 'C5:.5 C5:.5 Bb4:1 Bb4:.5 G4:1 G4:.5 F4:1.5 F4:1', EVERY[2]], [24, 'F4:1 F4:1 G4:.5 G4:.5 F4:.5 F4:.5 F4:3', CHORUS[3][2]],
  [31.5, 'G4:.5 F4:1 G4:.5 G4:2 G4:.5 Eb4:1 F4:.5 F4:1.25', SLOW[2]], [39.5, 'F4:.5 F4:1 F4:.5 A4:1 A4:.5 D5:3', WAY[2]], [48, 'C5:.5 C5:.5 Bb4:1 Bb4:.5 G4:1 G4:.5 Gb4:1.5 Eb4:1', LAUGH[2]], [55.5, 'G4:.5 F4:.5 F4:1.5 F4:.5 F4:1 Eb4:.5 D4:5', LAST[7][2]]];
export const harmony = () => sung(verse(AT.v1, [[29, 'F4:.5 A4:1.5', 'Hel-=HH.EH lo?=L.OW']], { vel: .95 }), verse(AT.v2, [[18, 'D4:.5 F4:1', 'Hel-=HH.EH lo.=L.OW']], { vel: .9 }), verse(AT.c1, LATE), verse(AT.v3, [[12.5, 'G4:.5 Bb4:1.5', 'My=M.AY coat?=K.OW.T'], [28.5, 'A4:.5 C5:1 A4:1.5', 'I=AY heard=HH.ER.D that.=DH.AE.T']], { vel: 1 }), verse(AT.c2, LATE, { vel: .86 }), verse(AT.bridge, CLOSER, { vel: .8 }), verse(AT.last, TOGETHER, { up: 2, vel: 1 }), verse(AT.bye, [[0, 'Bb4:1 C5:1.5 D5:4.5', 'Good=G.UH.D morn-=M.AO.R ing.=N.IH.N']], { up: 2, vel: 1 }));

// ---- the band
const C = Object.fromEntries(Object.entries({ Bb: 'Bb1 Bb3 D4 F4', 'F/A': 'A1 A3 C4 F4', Gm7: 'G1 Bb3 D4 F4', Eb: 'Eb2 Bb3 D4 G4', 'Bb/D': 'D2 Bb3 D4 F4', Cm7: 'C2 Bb3 Eb4 G4', F: 'F1 A3 C4 F4', 'F/Eb': 'Eb2 A3 C4 F4', Dm7: 'D2 A3 C4 F4', Fsus: 'F1 Bb3 Eb4 G4', 'Bb7/D': 'D2 Ab3 D4 F4', 'G7/B': 'B1 G3 B3 F4', Ebm6: 'Eb2 Gb3 C4 Eb4', 'Bb/F': 'F1 Bb3 D4 F4', F7: 'F1 A3 C4 Eb4', 'F/C': 'C2 A3 C4 F4', Gsus: 'G1 G3 C4 F4', G7: 'G1 G3 B3 F4' }).map(([k, v]) => [k, keys(v)]));
const VC = 'Bb F/A Gm7 Eb Bb/D Cm7 Eb F'.split(' '), CC = ['Eb', 'F/Eb', 'Dm7', 'Gm7', 'Cm7', 'Fsus', 'Bb', 'Bb7/D', 'Eb', 'F/Eb', 'Dm7', 'G7/B', 'Cm7', 'Ebm6', 'Bb/F F7', 'Bb'];
const FORM = ['Bb', 'Eb', 'Bb', 'F', ...VC, ...VC, ...CC, 'Eb', 'F', ...VC, ...CC, ...'Gm7,Eb,Bb/D F/C,F/C,Gm7,F/A,Dm7,G7,Gsus,G7'.split(','), ...CC, ...'Eb F/Eb Bb/D Ebm6 Bb Bb Bb Bb'.split(' ')];
export function song() {
  const S = sheet(500), { add, solo, section } = S, feel = drummer(17, BPM), hit = (t, k, v) => S.N.push({ ch: 'acoustic', t: feel(t, k), d: .1, key: k, vel: Math.round(Math.min(120, v + (S.r() - .5) * 8)) });
  const each = (from, to, fn) => { for (let i = from; i < to; i++) { const p = FORM[i].split(' '); p.forEach((n, j) => fn(C[n].map(k => k + (i >= 72 ? 2 : 0)), i * 4 + j * 4 / p.length, 4 / p.length, i)); } };
  // the guitar says something and the vibraphone gets it one beat later. lag closes during the bridge
  const lag = i => i < 62 ? 1 : i < 70 ? 1 - (i - 62) / 8 : 0;
  const call = (v, w) => ([b, ...c], t, d, i) => { const up = i % 4 === 3; for (const [q, n, x] of up ? [[0, 0, 0], [.5, 2, 3], [2, 1, -4], [2.5, 2, 0]] : [[0, 0, 0], [.5, 2, 3], [2.5, 1, -3]]) if (q < d) { add('guitar', t + q, 1.8, c[n] + 12, v + x); if (w) add('vibes', t + q + lag(i), 1.9, c[n] + 24 - (c[n] > 65 ? 12 : 0), w + x, .008); } };
  const pad = v => ([b, ...c], t, d) => c.forEach((k, j) => add('epiano', t + j * .02, d - .15, k, v - j * 2)), low = (v, busy) => ([b, ...c], t, d, i) => { const n = C[(FORM[i + 1] || 'Bb').split(' ')[0]][0] + (i + 1 >= 72 ? 2 : 0), up = b < 33 ? 12 : 0; add('upright', t, d > 3 ? 2.3 : 1.8, b + up, v); if (d > 3) { add('upright', t + 2.5, 1, (busy ? fifth([b, ...c]) : b) + up, v - 10); if (busy && i % 2) add('upright', t + 3.5, .5, n + (n < 33 ? 12 : 0) - 1, v - 12); } };
  const bow = (v, up = 0) => ([b, ...c], t, d, i) => c.forEach(k => add('strings', t, d + .1, k + up, v, .016, i % 2 ? [.4, -3] : [-3, .4]));
  const kit = (from, to, v, { stick = false, ride = false } = {}) => { for (let i = from; i < to; i++) { const t = i * 4, end = i === to - 1; hit(t, 36, 104 + v); if (i % 2) hit(t + 1.5, 36, 70 + v); hit(t + 2.5, 36, 90 + v); hit(t + 2, stick ? 37 : 38, (stick ? 92 : 106) + v); if (!stick) for (const q of [.75, 3.25]) hit(t + q, 38, 36 + v); for (let s = 0; s < 8; s++) if (!(end && s > 5)) hit(t + s / 2, ride ? s % 4 === 0 && i % 4 === 0 ? 53 : 51 : 42, (s % 2 ? 66 : 86) + v); if (end) [[3, 38, 66], [3.25, 38, 54], [3.5, 47, 80], [3.75, 43, 88]].forEach(([q, k, w]) => hit(t + q, k, w + v)); } };

  each(0, 4, call(70, 62)); each(2, 4, pad(40)); each(2, 4, low(64));
  each(4, 12, call(62, 52)); each(4, 12, low(70)); each(4, 12, pad(44));
  each(12, 20, call(64, 54)); each(12, 20, low(76)); each(12, 20, pad(48)); kit(12, 20, -10, { stick: true }); solo('cello', 48, 'D3:4 C3:4 / Bb2:4 D3:4 / F3:4 G3:3 F3:1 / Eb3:4 C3:3.5', 60);
  for (const [a, v] of [[20, 0], [46, 5]]) { each(a, a + 16, call(66 + v, 56 + v)); each(a, a + 16, low(86 + v, true)); each(a, a + 16, pad(56 + v)); each(a, a + 16, bow(46 + v)); kit(a, a + 8, v); kit(a + 8, a + 16, v, { ride: true }); hit(a * 4, 49, 80 + v); }
  section('violin', 184, 'r:2 D5:1 F5:1 A5:3 G5:1 / F5:2 A5:2 G5:3 F5:1 / Eb5:2 G5:2 Bb5:2 A5:1.5 r:.5 / F5:3 D5:1 F5:3.5 r:.5 r:2 D5:1 F5:1 A5:3 C6:1 / A5:4 G5:2 F5:2 / Eb5:2 G5:2 Gb5:3 Eb5:1 / D5:2 C5:2 D5:3', 66, { seat: -.4 }); solo('cello', 80, 'G3:4 F3:4 / A3:4 D3:4 / Eb3:4 F3:4 / D3:3 F3:1 Ab3:3.5 r:.5 G3:4 A3:4 / F3:4 D3:4 / C3:4 Eb3:4 / D3:2 C3:2 Bb2:3', 62);
  each(36, 38, call(70, 62)); each(36, 38, low(80)); each(36, 38, pad(50)); kit(36, 38, -8);
  each(38, 46, call(62, 52)); each(38, 46, low(74)); each(38, 46, pad(46)); kit(38, 46, -10, { stick: true }); solo('clarinet', 152, 'r:12 D4:2 G4:2 / F4:3 D4:1 / G3:2 C4:2 r:4 C4:1 F4:1 A4:1.5', 58);
  // only breathe: the delay runs out
  each(62, 70, call(58, 56)); each(62, 70, ([b], t, d) => add('upright', t, 3.6, b + (b < 33 ? 12 : 0), 66)); each(66, 72, bow(44)); each(62, 70, pad(38)); each(70, 72, call(68, 66)); each(70, 72, low(84)); each(70, 72, pad(50)); kit(70, 72, 0); solo('cello', 280, 'C4:2 D4:1 F4:1 / G4:2 B3:2', 70, { to: 90 }); S.roll('acoustic', 284, 2.6, 38, 30, 78, 4);
  // together
  each(72, 88, call(74, 72)); each(72, 88, low(94, true)); each(72, 88, pad(62)); each(72, 88, bow(58)); each(72, 88, bow(46, 12)); kit(72, 80, 9); kit(80, 88, 9, { ride: true }); hit(288, 49, 94); hit(320, 57, 84);
  section('violin', 288, 'r:2 D5:1 F5:1 A5:3 G5:1 / F5:2 A5:2 C6:3 Bb5:1 / G5:2 Bb5:2 D6:2 C6:1.5 r:.5 / Bb5:3 F5:1 Ab5:3.5 r:.5 r:2 D5:1 F5:1 A5:3 C6:1 / F6:4 D6:2 B5:2 / C6:2 Bb5:2 C6:3 Gb5:1 / F5:2 A5:2 Bb5:3', 78, { up: 2, seat: -.4 }); solo('cello', 288, 'G3:4 F3:4 / A3:4 D3:4 / Eb3:4 F3:4 / D3:3 F3:1 Ab3:3.5 r:.5 G3:4 A3:4 / F3:4 D3:4 / C3:4 Eb3:4 / D3:2 C3:2 Bb2:3', 80, { up: 2 });
  // hanging up
  each(88, 93, call(68, 62)); each(88, 92, low(74)); each(88, 93, pad(46)); each(88, 92, bow(38)); kit(88, 91, -8, { stick: true }); solo('violin', 353, 'A5:1.5 G5:.5 E5:1 / G5:1.5 F5:.5 D5:1 r:1 r:1 E5:1.5 D5:.5 C5:1 / Eb5:1.5 D5:.5 C5:1.5', 62);
  each(93, 94, ([b, ...c], t) => { add('upright', t, 6, b + 12, 72); c.forEach((k, j) => { add('epiano', t + j * .03, 7, k, 50); add('strings', t, 7, k, 36, .016, [-4, -4]); }); }); add('guitar', 377, 3, 72, 60); add('guitar', 377.5, 4, 79, 62); add('vibes', 377, 4, 84, 50, 0); add('vibes', 377.5, 4, 91 - 12, 52, 0);
  return S.done();
}
