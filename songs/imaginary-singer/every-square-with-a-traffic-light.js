import { sheet, keys } from '../../src/score.js';
import { verse, sung, fifth } from './sung.mjs';
export const TITLE = 'Every Square with a Traffic Light', LANG = 'en', VOICE = 'pop', VOX = .85, BAND = .6, BPM = 126, BEATS = 416;
export const ABOUT = 'Someone keeps failing the test that proves you are a person. Every chorus the bass gets stuck at the lights, until the last one.';

// ---- the words. Tunes count in eighth notes
const V1 = [
  [-.5, 'G4:1 Bb4:2 G4:1 Bb4:2 G4:1 F4:1 G4:1  F4:1 Eb4:4', 'I=AY on-=OW.N ly=L.IY want-=W.AA.N ed=T.IH.D to=T.UW say=S.EY hel-=HH.EH lo;=L.OW'],
  [7.5, 'Eb4:1 F4:2 Eb4:1 Ab4:2 F4:1 Eb4:2  F4:1 G4:3', 'there=DH.EH.R was=W.AH.Z a=AH box=B.AA.K.S I=AY had=HH.AE.D to=T.UW tick.=T.IH.K'],
  [15.5, 'G4:1 Bb4:2 G4:1 C5:2 Bb4:1 G4:2  Ab4:1 C5:4', 'I=AY ticked=T.IH.K.T it=IH.T once,=W.AH.N.S I=AY ticked=T.IH.K.T it=IH.T slow;=S.L.OW'],
  [23.5, 'Bb4:1 Ab4:2 Ab4:1 Ab4:2 G4:1 F4:2  F4:1 G4:3', 'you=Y.UW said=S.EH.D I=AY ticked=T.IH.K.T it=IH.T far=F.AA.R too=T.UW quick.=K.W.IH.K']];
const V1B = [
  [-.5, 'G4:1 Bb4:2 G4:1 Bb4:2 G4:1 G4:2  F4:1 Eb4:4', "So=S.OW show=SH.OW me=M.IY streets=S.T.R.IY.T.S I've=AY.V nev-=N.EH er=V.ER crossed=K.R.AO.S.T"],
  [7.5, 'Eb4:1 F4:2 Eb4:1 Ab4:2 F4:1 Eb4:2  F4:1 G4:4', 'in=IH.N nine=N.AY.N grey=G.R.EY pie-=P.IY ces,=S.IH.Z three=TH.R.IY by=B.AY three.=TH.R.IY'],
  [15.5, 'G4:1 Bb4:2 G4:1 C5:2 Bb4:1 G4:2  Ab4:1 C5:4', 'I=AY know=N.OW a=AH hill,=HH.IH.L I=AY know=N.OW a=AH bus,=B.AH.S'],
  [23.5, 'Bb4:1 Ab4:2 G4:1 F4:3 F4:2  G4:4', 'but=B.AH.T none=N.AH.N of=AH.V them=DH.EH.M know=N.OW me.=M.IY']];
const V2 = [
  [-.5, 'G4:1 Bb4:2 G4:1 Bb4:2 G4:1 G4:2  F4:1 Eb4:4', "I've=AY.V learned=L.ER.N.D the=DH.AH chim-=CH.IH.M neys=N.IY.Z and=AE.N.D the=DH.AH stairs,=S.T.EH.R.Z"],
  [7.5, 'Eb4:1 F4:2 Eb4:1 Ab4:2 F4:1 Eb4:2  F4:1 G4:4', 'the=DH.AH hy-=HH.AY drants=D.R.AH.N.S stand-=S.T.AE.N ing=D.IH.N in=IH.N the=DH.AH snow,=S.N.OW'],
  [15.5, 'G4:1 Bb4:2 G4:1 C5:2 Bb4:1 G4:2  Ab4:1 C5:4', 'a=AH mo-=M.OW tor-=T.ER bike=B.AY.K with=W.IH.TH no=N.OW one=W.AH.N there.=DH.EH.R'],
  [24, 'C5:2 Bb4:1 Ab4:2 G4:1 F4:2  F4:1 G4:4', 'Where=W.EH.R do=D.UW all=AO.L the=DH.AH peo-=P.IY ple=P.AH.L go?=G.OW']];
const SURE = [[2, 'C5:1 Ab4:2 r:5 C5:1 A4:2', "I'm=AY.M sure.=SH.UH.R I'm=AY.M sure.=SH.UH.R"]], TRY = 'One=W.AH.N more=M.AO.R try,=T.R.AY one=W.AH.N more=M.AO.R try,=T.R.AY';
const PRE = [...SURE, [7.5, 'Bb4:1 D5:2 Bb4:1 C5:2 Bb4:1 Bb4:2  B4:1 D5:4', 'Is=IH.Z that=DH.AE.T a=AH wheel=W.IY.L or=AO.R just=JH.AH.S.T a=AH sign?=S.AY.N'],
  [16, 'Eb5:1 D5:2 C5:4 r:1 F5:1 Eb5:2 D5:4', TRY], [24, 'C5:1 Eb5:2 C5:1 Eb5:2 D5:1 C5:1  D5:5', 'one=W.AH.N cor-=K.AO.R ner=N.ER o-=OW ver=V.ER the=DH.AH line.=L.AY.N']];
const PRE2 = [...SURE, [8, 'Eb5:1 D5:2 C5:4 r:1 F5:1 Eb5:2 D5:4', TRY]];
const HOOK = 'Bb4:1 Bb4:1 Eb5:2 Eb5:1 D5:1 Eb5:2  D5:1 F5:5', LIGHT = 'Ev-=EH.V ery=R.IY square=S.K.W.EH.R with=W.IH.TH a=AH traf-=T.R.AE.F fic=IH.K light=L.AY.T';
const EVERY = [0, HOOK, LIGHT], GOT = [7.5, 'Bb4:1 C5:2 C5:1 Eb5:3 r:1 Bb4:1  Bb4:2 C5:1 D5:4', 'I=AY see=S.IY them=DH.EH.M all,=AO.L I=AY get=G.EH.T them=DH.EH.M right:=R.AY.T'];
const RED = [16, 'Eb5:2 C5:1 C5:1 Eb5:3 D5:1  C5:2 Bb4:1 Ab4:1 C5:3', 'red=R.EH.D in=IH.N the=DH.AH rain=R.EY.N and=AE.N.D green=G.R.IY.N in=IH.N the=DH.AH night.=N.AY.T'];
const WAIT = [39.5, 'Bb4:1 C5:2 C5:2 Eb5:2 Eb5:2  D5:2 Bb4:1 D5:4', "I'd=AY.D wait=W.EY.T at=AE.T each=IY.CH one=W.AH.N half=HH.AE.F my=M.AY life.=L.AY.F"], AMBER = [48, 'Eb5:2 C5:2 Eb5:2 C5:2  C5:1 Eb5:1 F5:4', 'Am-=AE.M ber,=B.ER am-=AE.M ber,=B.ER shin-=SH.AY ing=N.IH.N bright,=B.R.AY.T'];
const CHORUS = [EVERY, GOT, RED, [24, 'C5:3 C5:2 C5:1 Eb5:2  D5:1 F5:5', "Why=W.AY won't=W.OW.N.T you=Y.UW let=L.EH.T me=M.IY in?=IH.N"],
  [32, HOOK, LIGHT], WAIT, AMBER, [56, 'C5:2 C5:1 Eb5:3 D5:1 C5:1  Eb5:5', 'tell=T.EH.L me=M.IY when=W.EH.N to=T.UW be-=B.IH gin.=G.IH.N']];
const BRIDGE = [
  [0, 'Bb4:2 Bb4:1 Gb4:1 Bb4:4  Ab4:1 Bb4:3 Db5:1 Db5:3', 'No-=N.OW bod-=B.AH y=D.IY looks=L.UH.K.S this=DH.IH.S long,=L.AO.N this=DH.IH.S hard,=HH.AA.R.D'],
  [8, 'Bb4:1 Eb5:2 Eb5:1 B4:3 Bb4:1  Ab4:1 Bb4:1 Bb4:4', 'at=AE.T one=W.AH.N far=F.AA.R cor-=K.AO.R ner=N.ER of=AH.V a=AH street,=S.T.R.IY.T'],
  [16, 'Gb4:1 Bb4:4 r:1 Bb4:1 Bb4:1  Db5:1 Db5:1 Db5:2 Bb4:3', 'and=AE.N.D there,=DH.EH.R in=IH.N the=DH.AH ver-=V.EH y=R.IY last=L.AE.S.T square,=S.K.W.EH.R'],
  [24, 'Bb4:1 B4:3 B4:1 Eb5:2 Db5:1  D5:7', "the=DH.AH edge=EH.JH of=AH.V some-=S.AH.M one's=W.AH.N.Z feet.=F.IY.T"]];
const LAST = [EVERY, GOT, RED, [24, 'C5:3 C5:1 Eb5:2 D5:1 C5:1  F5:5', "Cross-=K.R.AO ing=S.IH.N o-=OW ver=V.ER to=T.UW you.=Y.UW"],
  [32, HOOK, LIGHT], [39.5, 'Bb4:1 C5:2 C5:2 Eb5:2 Eb5:2  D5:2 Eb5:1 G5:4', WAIT[2]], AMBER, [56, 'C5:3 r:1 D5:3 r:1 D5:4 D5:4 Eb5:10', 'green.=G.R.IY.N Green.=G.R.IY.N Let=L.EH.T me=M.IY through.=TH.R.UW']];
const at = (bar, list, vel) => verse(bar * 4, list, { unit: .5, vel });
export const lyrics = () => sung(at(4, V1, .64), at(12, V1B, .68), at(20, PRE, .78), at(28, CHORUS, .92), at(44, V2, .68), at(52, PRE2, .82), at(56, CHORUS, .94), at(72, BRIDGE, .62), at(82, LAST, 1));
/** The gate asks its question; in the last two choruses it sings a line of its own, mostly in the opposite direction. It gets the last word. */
const GATE = 'Are=AA.R you=Y.UW sure?=SH.UH.R', ASK = [[0, 'Eb4:1 Eb4:1 Ab4:2 r:4 F4:1 F4:1 C5:2', GATE + ' ' + GATE]];
const under = (a, b) => [[2, 'r:1 G4:1 Ab4:1 G4:1 F4:3 r:2 Ab4:5 r:1 G4:1 F4:1 G4:1 F4:3', 'Red=R.EH.D and=AE.N.D am-=AE.M ber,=B.ER wait,=W.EY.T red=R.EH.D and=AE.N.D am-=AE.M ber,=B.ER'], [16, `${a}:4 ${a}:3 r:1 ${b}:4 ${b}:3`, 'wait,=W.EY.T wait,=W.EY.T wait,=W.EY.T wait.=W.EY.T']];
export const harmony = () => sung(at(20, ASK, .95), at(52, ASK, 1), at(56, under('G4', 'Ab4'), .8), at(64, under('G4', 'A4'), .8), at(82, under('Ab4', 'Ab4'), .85), at(90, under('Ab4', 'A4'), .85), at(102, [[2, 'Eb4:1 F4:1 Bb4:3', GATE]], 1.1));

// ---- the band. A slash chord is the bass refusing to move
const C = Object.fromEntries(Object.entries({ Cm9: 'C2 Eb3 G3 Bb3 D4', 'Ab/C': 'C2 Ab3 C4 Eb4 G4', 'Fm/C': 'C2 Ab3 C4 F4 Ab4', 'Bb/C': 'C2 F3 Bb3 D4 F4', 'G7/B': 'B1 F3 B3 D4 G4', Ab: 'Ab1 Ab3 C4 Eb4 Ab4', 'F7/A': 'A1 F3 A3 C4 Eb4', Bb: 'Bb1 F3 Bb3 D4 F4', Cm7: 'C2 G3 Bb3 Eb4 G4', 'Bb/D': 'D2 F3 Bb3 D4 F4', Bbsus: 'Bb1 F3 Bb3 Eb4 F4', Eb: 'Eb2 G3 Bb3 Eb4 G4', 'Bb/Eb': 'Eb2 F3 Bb3 D4 F4', 'Ab/Eb': 'Eb2 Ab3 C4 Eb4 Ab4', Fm7: 'F1 Ab3 C4 Eb4 F4', 'Ab/Bb': 'Bb1 Ab3 C4 Eb4 F4', Gm7: 'G1 F3 Bb3 D4 G4', B: 'B1 F#3 Bb3 Eb4 F#4', 'Gb/Bb': 'Bb1 F#3 Bb3 C#4 F4', Abm7: 'Ab1 F#3 B3 Eb4 F#4', Ebm7: 'Eb2 F#3 Bb3 C#4 F#4' }).map(([k, v]) => [k, keys(v)]));
const V = 'Cm9 Ab/C Fm/C Bb/C Cm9 Ab/C Fm/C G7/B'.split(' '), RED_LIGHT = 'Eb Bb/Eb Ab/Eb Bb/Eb Cm7 Ab Fm7 Bb Eb Bb/Eb Ab/Eb Gm7 Cm7 F7/A Ab Cm7'.split(' '), GREEN_LIGHT = 'Eb Bb/D Cm7 Bb Ab Fm7 Ab Bb Eb Bb/D Cm7 Gm7 Ab F7/A Ab/Bb Bb Eb Eb'.split(' ');
const FORM = [...'Cm9 Ab/C Cm9 Ab/C'.split(' '), ...V, ...V, ...'Ab F7/A Bb G7/B Cm7 Bb/D Ab Bbsus'.split(' '), ...RED_LIGHT, ...V, ...'Ab F7/A Cm7 Bb/D'.split(' '), ...RED_LIGHT, ...'B Gb/Bb Abm7 Ebm7 B Gb/Bb Abm7 Bb Ab/Bb Bb'.split(' '), ...GREEN_LIGHT, 'Cm9', 'Ab/C', 'Eb', 'Eb'];
export function song() {
  const S = sheet(909), { chord, roll } = S, on = (ch, t, d, k, v) => S.add(ch, t, d, k, v, 0), each = (from, to, fn) => { for (let i = from; i < to; i++) fn(C[FORM[i]], i * 4, i); };
  // three lamps, one after the other, against a bar of four
  const lamps = (v, ch = 'square', up = 12) => ([, ...c], t, i) => { for (let s = 0; s < 16; s++) { const n = (i * 16 + s) % 3; on(ch, t + s / 4, .2, c[n + 1] + up, v - n * 6); } };
  const pad = (v, ch = 'supersaw') => ([, ...c], t) => chord(ch, t, 4.02, c, v);
  const wait = v => ([b], t) => { for (let s = 0; s < 8; s++) on('synbass', t + s / 2, .36, b, v - (s % 2 ? 10 : 0)); };
  const go = v => ([b, ...c], t, i) => { const n = C[FORM[i + 1]]?.[0] ?? b; for (const [q, d, up] of [[0, .4, 0], [.5, .2, 12], [.75, .4, 0], [1.5, .4, 12], [2, .4, 0], [2.5, .2, 12], [2.75, .4, fifth([b, ...c]) - b]]) on('synbass', t + q, d, b + up, v - (up ? 8 : 0)); on('synbass', t + 3.5, .4, n === b ? b + 12 : (b + n >> 1) + (b + n & 1), v - 4); };
  const pump = v => ([, ...c], t) => { for (const q of [.5, 1.5, 2.5, 3.5]) for (const k of c) on('supersaw', t + q, .34, k, v); };
  const keysOff = v => ([, ...c], t, i) => { for (const [q, d] of i % 2 ? [[0, 1.2], [2.5, .4]] : [[0, .4], [1.5, 1], [3, .4]]) for (const k of c) on('epiano', t + q, d, k, v); };
  const beat = (from, to, { floor = false, hats = true, fill = true, soft = 0 } = {}) => { for (let i = from; i < to; i++) { const t = i * 4, end = fill && i === to - 1; for (const q of floor ? [0, 1, 2, 3] : i % 2 ? [0, 1.75, 2.5] : [0, 2.5]) if (!(end && q > 2)) on('drums', t + q, .1, 36, 106 - soft); for (const q of [1, 3]) { on('drums', t + q, .1, 38, 88 - soft); on('drums', t + q, .1, 39, 78 - soft); }
    if (hats) for (let s = 0; s < 16; s++) if (!(end && s > 11) && (floor || s % 2 === 0)) on('drums', t + s / 4, .1, floor && s % 4 === 2 ? 46 : 42, (s % 4 === 2 ? 62 : s % 2 ? 38 : 54) - soft); if (end) [48, 48, 47, 45, 45, 43].forEach((k, j) => on('drums', t + 2.5 + j / 4, .1, k, 78 + j * 6)); } };

  each(0, 4, lamps(62)); each(2, 4, pad(44)); each(2, 4, wait(86)); beat(2, 4, { hats: false });
  each(4, 12, wait(76)); each(12, 20, wait(82)); each(4, 20, keysOff(54)); beat(4, 12, { soft: 20 }); beat(12, 20, { soft: 10 }); each(12, 20, lamps(44)); each(12, 20, pad(42)); each(19, 20, ([b], t) => on('synbass', t + 3.5, .4, b - 1, 90));
  for (const [a, e] of [[20, 28], [52, 56]]) { each(a, e, pad(54)); each(a, e, ([b], t) => { for (const [q, d] of [[0, 1.3], [1.5, .4], [2, 1.3], [3.5, .4]]) on('synbass', t + q, d, b, 98); }); beat(a, e, { floor: true, soft: 8 }); roll('drums', e * 4 - 4, 2.4, 38, 34, 84, 4); for (const t of [a * 4 + 1.8, a * 4 + 5.8]) { on('square', t, .25, 84, 62); on('square', t + .3, .25, 84, 54); } }
  for (const a of [28, 56]) { each(a, a + 4, wait(104)); each(a + 8, a + 11, wait(104)); each(a + 4, a + 8, go(102)); each(a + 11, a + 16, go(102)); each(a, a + 16, pump(68)); each(a, a + 16, pad(46)); each(a, a + 16, lamps(a > 28 ? 52 : 46)); beat(a, a + 8, { floor: true }); beat(a + 8, a + 16, { floor: true }); on('drums', a * 4, .1, 49, 98); on('drums', a * 4 + 32, .1, 57, 88); if (a > 28) each(a, a + 16, pad(44, 'choir')); }
  each(44, 52, wait(86)); each(44, 52, keysOff(60)); each(44, 52, lamps(48, 'marimba', 12)); beat(44, 52, { soft: 10 });
  // the photograph: nothing moves in it
  each(72, 80, ([b, ...c], t, i) => { const lean = i % 2 ? [.6, -3] : [-3, .6]; c.forEach(k => S.add('choir', t, 4, k, 56, 0, lean)); S.add('synbass', t, 3.8, b, 82, 0); S.add('epiano', t, 3.6, c[3] + 12, 58, 0); S.add('epiano', t + 1.5, 2.2, c[1] + 12, 50, 0); S.add('glock', t + 3, 2, c[2] + 24, 40, 0); }); for (const t of [290, 298, 306]) on('drums', t, .1, 37, 58);
  each(80, 82, pad(60)); each(80, 82, lamps(60)); each(80, 82, ([b], t, i) => { for (let s = 0; s < 8; s++) on('synbass', t + s / 2, .36, b, 84 + (i - 80) * 10 + s); }); roll('drums', 320, 7, 38, 30, 104, 4); for (let q = 0; q < 7; q++) on('drums', 320 + q, .1, 36, 90 + q * 3);
  // green
  each(82, 98, go(108)); each(98, 100, go(108)); each(82, 100, pump(74)); each(82, 100, pad(50)); each(82, 98, pad(48, 'choir')); each(82, 98, lamps(56)); each(82, 98, lamps(52, 'marimba', 24)); beat(82, 90, { floor: true }); beat(90, 98, { floor: true }); beat(98, 100, { floor: true, fill: false }); for (const [b, k, v] of [[82, 49, 108], [90, 57, 96], [98, 49, 108]]) on('drums', b * 4, .1, k, v);
  for (const [t, k] of [[384, 84], [386, 86], [392, 87]]) { on('glock', t, 2, k, 66); on('glock', t, 2, k + (k === 87 ? 4 : 5), 52); }
  each(100, 102, lamps(58)); each(100, 102, pad(48)); on('drums', 400, .1, 36, 104); on('synbass', 400, 3, 36, 96); on('synbass', 404, 3, 36, 84); on('square', 409, .3, 84, 66); on('square', 409.4, .3, 84, 60);
  return S.done();
}
