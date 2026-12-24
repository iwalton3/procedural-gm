import { sheet, rubato, keys } from '../../src/score.js';
import { drummer } from '../../src/kit.js';
import { verse, sung, bend, fifth } from './sung.mjs';
export const TITLE = 'Filed Under T', LANG = 'en', VOICE = 'low', VOX = .95, BAND = .84, BPM = 160, BAR = 3, WET = 1.1;
export const ABOUT = 'The clerk of a railway lost property office, an unclaimed trombone, and one yellow glove.';

// ---- the words, in quarter notes, four bars of three to a line
const V1 = [
  [0, 'A3:1 G3:1 A3:1 C#4:1 A3:1 B3:1 D4:1 A3:1 F3:1 A3:1.5', "Some-=S.AH.M bod-=B.AH y's=D.IY.Z left=L.EH.F.T a=AH trom-=T.R.AA.M bone=B.OW.N on=AA.N the=DH.AH train.=T.R.EY.N"],
  [11, "C4:1 D4:1 C4:1 Bb3:1 C4:1 A3:1 F3:1 G3:3", "I've=AY.V filed=F.AY.L.D it=IH.T a-=AH way=W.EY un-=AH.N der=D.ER T.=T.IY"],
  [24, 'A3:1 G3:1 A3:1 C#4:1 A3:1 B3:1 D4:1 E4:1 F4:1 Eb4:1.25', 'One=W.AH.N yel-=Y.EH low=L.OW glove,=G.L.AH.V and=AE.N a=AH watch=W.AA.CH on=AA.N a=AH chain,=CH.EY.N'],
  [34.5, 'C4:.75 C4:.75 D4:1 C4:1 Bb3:1 G3:1 Bb3:1 E3:1 F3:3', 'and=AE.N.D a=AH cake,=K.EY.K which=W.IH.CH I=AY filed=F.AY.L.D un-=AH.N der=D.ER tea.=T.IY']];
const V2 = [
  [0, 'A3:1 G3:1 A3:1 C#4:1 A3:1 B3:1 D4:1 A3:1 F3:1 A3:1.5', 'For-=F.AO.R ty=T.IY um-=AH.M brel-=B.R.EH las=L.AH.Z hang=HH.AE.N up=AH.P by=B.AY their=DH.EH.R hooks=HH.UH.K.S'],
  [11, 'C4:1 D4:1 C4:1 Bb3:1 C4:1 A3:1 F3:1 G3:3', 'like=L.AY.K bats=B.AE.T.S that=DH.AE.T are=AA.R wait-=W.EY ing=T.IH.N for=F.AO.R night.=N.AY.T'],
  [23, 'F3:1 A3:1 G3:1 A3:1 C#4:1 A3:1 B3:1 D4:1 E4:1 F4:1 Eb4:1.25', 'A=AH box=B.AA.K.S full=F.UH.L of=AH.V glass-=G.L.AE es,=S.IH.Z a=AH shelf=SH.EH.L.F full=F.UH.L of=AH.V books,=B.UH.K.S'],
  [34.5, 'C4:.75 C4:.75 D4:1 C4:1 Bb3:1 G3:1 Bb3:1 E3:1 F3:3', "and=AE.N.D a=AH left=L.EH.F.T shoe.=SH.UW I=AY hope=HH.OW.P they're=DH.EH.R all=AO.L right.=R.AY.T"]];
const CHA = [
  [0, 'D4:1 C4:1 D4:1 F4:1 Db4:1 Db4:1 C4:1 A3:1 C4:1 D4:1.25', 'Noth-=N.AH ing=TH.IH.N is=IH.Z lost.=L.AO.S.T It=IH.T is=IH.Z on-=OW.N ly=L.IY with=W.IH.TH me,=M.IY'],
  [10.5, 'D4:.75 C4:.75 Bb3:1 A3:1 Bb3:1 E4:1 D4:1 C4:1 C4:2 A3:1.5', 'on=AA.N a=AH shelf,=SH.EH.L.F with=W.IH.TH a=AH la-=L.EY bel=B.AH.L and=AE.N num-=N.AH.M ber.=B.ER'],
  [23, 'C4:1 D4:1 C4:1 D4:1 F4:1 Db4:1 Db4:1 C4:1 A3:1 C4:1 D4:1.25', 'I=AY dust=D.AH.S.T them=DH.EH.M on=AA.N Mon-=M.AH.N days=D.EY.Z from=F.R.AH.M A=EY down=D.AA.W.N to=T.UW Z,=Z.IY'],
  [34.5, 'C4:.75 C4:.75 B3:1 A3:1 B3:1 Bb3:1 G3:1 E3:1 A3:2 F3:2', 'and=AE.N I=AY try=T.R.AY not=N.AA.T to=T.UW trou-=T.R.AH ble=B.AH.L their=DH.EH.R slum-=S.L.AH.M ber.=B.ER']];
const NEAR = [
  [-1, "A3:1 F4:1 E4:1 D4:1 E4:1 C#4:1 A3:1 F4:1 E4:1 D4:1 D4:1.7", "So=S.OW come=K.AH.M when=W.EH.N it's=IH.T.S rain-=R.EY ing,=N.IH.N or=AO.R come=K.AH.M when=W.EH.N you're=Y.AO.R near,=N.IH.R"],
  [11, 'D4:1 D4:1 C4:1 Bb3:1 C4:1 A3:1 F3:1 G3:3', 'and=AE.N.D tell=T.EH.L me=M.IY the=DH.AH col-=K.AH or=L.ER and=AE.N when.=W.EH.N'],
  [23, 'C4:1 F4:1 C4:1 A3:1 E4:1 C#4:1 A3:1 D4:1 E4:1 F4:1 Db4:1.3', 'We=W.IY keep=K.IY.P eve-=EH.V ry=R.IY thing=TH.IH.N for=F.AO.R a=AH day=D.EY and=AE.N a=AH year,=Y.IH.R']];
const CHB = [...NEAR, [35, 'C4:1 C4:1 A3:1 C4:1 Bb3:1 G3:1 E3:1 F3:3', 'and=AE.N.D then=DH.EH.N we=W.IY start=S.T.AA.R.T o-=OW ver=V.ER a-=AH gain.=G.EH.N']];
const V3 = [
  [0, 'A3:1 G3:1 A3:1 C#4:1 A3:1 B3:1 D4:1 A3:1 F3:1 A3:1.5', 'Still=S.T.IH.L there=DH.EH.R is=IH.Z no-=N.OW bod-=B.AH y=D.IY for=F.AO.R the=DH.AH trom-=T.R.AA.M bone.=B.OW.N'],
  [11, 'C4:1 D4:1 C4:1 Bb3:1 C4:1 A3:1 F3:1 G3:3', 'The=DH.AH last=L.AE.S.T train=T.R.EY.N went=W.EH.N.T by=B.AY a-=AH bout=B.AA.W.T nine.=N.AY.N'],
  [23, 'F3:1 A3:1 G3:1 A3:1 C#4:1 A3:1 B3:1 D4:1 E4:1 F4:1 Eb4:1.25', "The=DH.AH rule=R.UW.L book=B.UH.K says=S.EH.Z noth-=N.AH ing=TH.IH.N (I'm=AY.M here=HH.IH.R on=AA.N my=M.AY own)=OW.N"],
  [34.5, 'C4:.75 C4:.75 D4:1 C4:1 Bb3:1 G3:1 Bb3:1 E3:1 F3:3', 'a-=AH bout=B.AA.W.T one=W.AH.N lit-=L.IH tle=T.AH.L waltz=W.AO.L.T.S by=B.AY the=DH.AH line.=L.AY.N']];
const V4 = [
  [0, 'A3:1 G3:1 A3:1 C#4:1 A3:1 B3:1 D4:1 A3:1 F3:1 A3:1.5', 'Some-=S.AH.M bod-=B.AH y=D.IY came=K.EY.M for=F.AO.R it,=IH.T late=L.EY.T in=IH.N the=DH.AH day,=D.EY'],
  [11, 'C4:1 D4:1 C4:1 Bb3:1 C4:1 A3:1 F3:1 G3:3', 'with=W.IH.TH one=W.AH.N yel-=Y.EH low=L.OW glove=G.L.AH.V and=AE.N wet=W.EH.T hair.=HH.EH.R'],
  [23, 'F3:1 A3:1 G3:1 A3:1 C#4:1 A3:1 B3:1 D4:1 E4:1 F4:1 Eb4:1.7', 'I=AY gave=G.EY.V her=HH.ER the=DH.AH oth-=AH er.=DH.ER She=SH.IY asked=AE.S.K.T me=M.IY to=T.UW play.=P.L.EY'],
  [35, "C4:1 D4:1 C4:1 Bb3:1 G3:1 Bb3:1 E3:1 F3:3", "I've=AY.V filed=F.AY.L.D it=IH.T a-=AH way=W.EY un-=AH.N der=D.ER pair.=P.EH.R"]];
const TEN = [...NEAR, [34.5, 'C4:.75 C4:.75 C4:1 A3:1 C4:1 Bb3:1 G3:1 E3:1 F3:3 r:2 C4:1 D4:1 C4:1 E4:1 F4:7', 'and=AE.N on=AA.N Thurs-=TH.ER.Z days=D.EY.Z we=W.IY play=P.L.EY un-=AH.N til=T.IH.L ten,=T.EH.N we=W.IY play=P.L.EY un-=AH.N til=T.IH.L ten.=T.EH.N']];
/** After "pair" there are two of them. */
const HER = [
  [-1, 'C4:1 A4:1 G4:1 F4:1 G4:1 E4:1 C#4:1 A4:1 G4:1 F4:1 F4:1.7', NEAR[0][2]], [11, 'F4:1 F4:1 E4:1 D4:1 F4:1 C4:1 A3:1 B3:3', NEAR[1][2]],
  [23, 'F4:1 A4:1 F4:1 C4:1 G4:1 E4:1 C#4:1 F4:1 G4:1 A4:1 F4:1.3', NEAR[2][2]], [34.5, 'E4:.75 E4:.75 F4:1 C4:1 F4:1 E4:1 Bb3:1 G3:1 A3:3 r:2 E4:1 F4:1 E4:1 G4:1 A4:7', TEN[3][2]]];
// beats where the parts begin
const AT = { v1: 24, v2: 72, a: 120, b: 168, v3: 219, solo: 267, v4: 318, a2: 369, b2: 417 }, END = 480, TIME = [[0, .9], [12, 1], [214, 1], [218, .84], [222, .98], [262, .96], [266, .78], [270, .82], [284, .98], [300, 1.03], [312, .94], [318, .92], [324, 1], [362, .96], [367, .8], [371, 1.02], [440, 1.02], [458, .94], [468, .74], [490, .7]];
const say = (at, list, vel) => verse(at, list, { octave: 0, vel });
export const lyrics = () => bend(sung(say(AT.v1, V1, .7), say(AT.v2, V2, .72), say(AT.a, CHA, .82), say(AT.b, CHB, .84), say(AT.v3, V3, .62), say(AT.v4, V4, .7), say(AT.a2, CHA, .84), say(AT.b2, TEN, .88)), END, TIME);
export const harmony = () => bend(sung(say(AT.b2, HER, .95)), END, TIME);

// ---- the band
const C = Object.fromEntries(Object.entries({ F: 'F2 C4 F4 A4', 'A7/E': 'E2 C#4 G4 A4', Dm: 'D2 D4 F4 A4', 'F7/C': 'C2 C4 Eb4 A4', Bb: 'Bb1 D4 F4 Bb4', 'F/A': 'A1 C4 F4 A4', G7: 'G2 B3 F4 G4', C7: 'C2 Bb3 E4 G4', Bbm6: 'Bb1 Db4 F4 G4', 'F/C': 'C2 C4 F4 A4', D7: 'D2 C4 F#4 A4', Gm7: 'G2 Bb3 F4 G4', 'A7/C#': 'C#2 E4 G4 A4', Bm7b5: 'B1 D4 F4 A4' }).map(([k, v]) => [k, keys(v)]));
const VERSE = 'F A7/E Dm F7/C Bb F/A G7 C7 F A7/E Dm F7/C Bb C7 F C7'.split(' '), CA = 'Bb Bbm6 F/C D7 Gm7 C7 F F/A Bb Bbm6 F/C D7 G7 C7 F F'.split(' '), CB = 'Dm A7/C# F/C Bm7b5 Bb F/A G7 C7 F A7/E Dm Bbm6 F/C C7'.split(' ');
const FORM = [...'Bb Bbm6 F/C D7 G7 C7 F C7'.split(' '), ...VERSE, ...VERSE.slice(0, 15), 'F7/C', ...CA, ...CB, 'F', 'F', 'C7', ...VERSE.slice(0, 15), 'F7/C', ...CA, 'C7', ...VERSE.slice(0, 15), 'F', 'F7/C', ...CA, ...CB, 'Dm', 'Gm7', 'C7', 'F', 'Dm', 'F', 'F'];
let length = 0;
export function song() {
  const S = sheet(615), { add, solo, section } = S, feel = drummer(61, BPM), hit = (t, k, v) => S.N.push({ ch: 'acoustic', t: feel(t, k), d: .1, key: k, vel: Math.round(Math.min(120, v + (S.r() - .5) * 9)) });
  const each = (from, to, fn) => { for (let i = from; i < to; i++) fn(C[FORM[i]], i * 3, i); };
  // guitar: a bass note and two chords, with the second one sometimes broken up. A thumb and three fingers
  const waltz = (v, low = true) => ([b, ...c], t, i) => { if (low) add('guitar', t, 1.6, b < 40 ? b + 12 : b, v + 4); const roll = i % 4 === 3; c.forEach((k, j) => { add('guitar', t + 1 + j * .018, .8, k, v - 8 - j * 2); if (roll) add('guitar', t + 2 + [0, .33, .66][j], .9, c[2 - j], v - 8); else if (i % 4 !== 1 || j) add('guitar', t + 2 + j * .015, .7, k, v - 13); }); };
  const upright = (v, busy) => ([b, ...c], t, i) => { const n = C[FORM[i + 1] || 'F'][0], up = b < 34 ? 12 : 0; add('upright', t, busy ? 1.7 : 2.6, b + (i % 2 && b < 40 ? up : 0), v); if (busy) { if (i % 2) add('upright', t + 2, .8, n === b ? fifth([b, ...c]) : n + (n < b ? 2 : -1), v - 10); else add('upright', t + 2, .8, fifth([b, ...c]), v - 13); } };
  const brushes = (from, to, v, { ride = false, tamb = false } = {}) => { for (let i = from; i < to; i++) { const t = i * 3; hit(t, 36, 74 + v); if (ride) { for (const [q, w] of [[0, 84], [1, 72], [1.66, 52], [2, 76]]) hit(t + q, i % 8 === 0 && !q ? 59 : 51, w + v); hit(t + 1, 44, 78 + v); hit(t + 2, i % 4 === 3 ? 38 : 37, 52 + v); } else { hit(t + 1, 42, 72 + v); hit(t + 2, 42, 62 + v); if (i % 2) hit(t + 2, 38, 38 + v); } if (tamb) { hit(t + 1, 54, 60); hit(t + 2, 54, 52); } if (i % 8 === 7) for (const [q, w] of [[1.33, 30], [1.66, 38], [2, 48], [2.66, 40]]) hit(t + q, 38, w + v); } };
  const bow = (v, up = 0) => ([, ...c], t, i) => c.forEach(k => add('strings', t, 3.1, k + up, v, .016, i % 2 ? [.4, -2.5] : [-3, .4])), bars = n => n / 3;

  // before opening time
  each(0, 8, waltz(68)); each(4, 8, upright(74)); solo('clarinet', 0, 'D5:1 C5:1 D5:1 F5:1 Db5:2 / C5:1 A4:1 C5:1 D5:2.5 r:.5 / B4:1 A4:1 B4:1 Bb4:1 G4:1 E4:1 / F4:3', 72);
  each(8, 24, waltz(66)); each(8, 24, upright(76)); solo('clarinet', 24, 'r:21 E4:.66 G4:.34 Bb4:1 C5:.66 Bb4:.34 A4:2 r:19.5 C5:.66 D5:.84 / C5:.66 Bb4:.34 G4:1 E4:.8', 66);
  each(24, 40, waltz(68)); each(24, 40, upright(80, true)); brushes(24, 40, 2); solo('clarinet', 72, 'r:19 D5:.66 F5:.34 E5:.66 D5:.34 C5:.66 Bb4:.34 A4:2 r:19 r:1 A4:.66 C5:.34 Eb5:1.8', 66); each(24, 40, ([, ...c], t, i) => { if (i % 2 === 0) add('vibes', t + 1, 2.4, c[2], 54); else add('vibes', t + 2, 1.6, c[1] + 12, 50); });
  // first chorus
  each(40, 72, waltz(72, false)); each(40, 72, upright(86, true)); brushes(40, 72, 8, { ride: true }); each(40, 72, bow(44));
  section('violin', 120, 'F5:3 F5:3 / A5:3 F#5:3 / G5:3 E5:2 G5:1 / A5:5 r:1 / F5:3 Db5:3 / C5:3 A5:3 / G5:3 E5:3 / F5:4', 60, { seat: -.35 }); solo('clarinet', 168, 'r:9.5 A4:.5 B4:.5 D5:.5 F5:1 r:9 r:1 C5:.66 D5:.34 E5:.66 G5:.34 A5:1.5 r:9.5 G5:.66 F5:.34 / D5:.66 C5:.34 A4:1.6', 72); solo('clarinet', 210, 'r:1 C5:.66 F5:.34 A5:1 G5:.66 F5:.34 E5:.66 C5:.34 Bb4:1 / G4:2', 72, { to: 58 });
  // after hours
  each(73, 89, waltz(60)); each(73, 89, upright(72)); solo('clarinet', 219, 'r:9 C4:3 / Bb3:3 A3:3 / B3:3 Bb3:2.5 r:.5 r:9 Eb4:3 / D4:3 C4:3 / A3:4', 56);
  // the trombone, unclaimed: it tries three notes, then three more, then sings
  each(89, 105, waltz(66)); each(89, 105, upright(80, true)); solo('trombone', AT.solo, 'D4:1 C4:1.3 r:.7 r:2 D4:1 / C4:1 A3:1.4 r:.6 r:1 F#3:1 A3:1 / D4:1 C4:1 Bb3:1 E4:1.5 D4:.5 C4:1 / C4:2 A3:1 r:1 C4:1 D4:1', 88, { to: 104 }); solo('trombone', AT.solo + 24, 'D4:1 C4:1 D4:1 F4:2 G4:1 / A4:1.5 G4:.5 F4:1 F#4:2 A4:1 / G4:1.5 F4:.5 D4:.5 B3:.5 Bb3:1 E4:1 G4:1 / F4:5', 114, { to: 104 });
  brushes(97, 105, 4, { ride: true }); each(97, 105, bow(56)); section('violin', AT.solo + 24, 'r:3 r:1 Db5:1 F5:1 / A5:3 r:1 D5:1 F#5:1 / F5:3 r:1 E5:1 G5:1 / A5:3 C6:2.5', 62, { seat: -.35 }); add('glock', 316, 3, 100, 92, 0);
  // the customer
  each(106, 122, waltz(68)); each(106, 122, upright(78, true)); brushes(106, 122, 0); solo('trombone', AT.v4, 'r:9 A3:3 / F3:3 C3:3 / B2:3 C3:2.5 r:.5 r:9 Eb3:3 / D3:3 E3:3 / F3:4 r:1 Eb4:1 / Eb4:2.6', 66); solo('violin', AT.v4, 'r:21 E5:.66 G5:.34 Bb5:1 C6:.66 Bb5:.34 / A5:2.5', 66);
  // everything in its place
  each(123, 155, waltz(74, false)); each(123, 155, upright(88, true)); brushes(123, 153, 14, { ride: true, tamb: true }); each(123, 155, bow(50)); each(139, 155, bow(42, 12)); hit(369, 49, 74); hit(417, 57, 70);
  section('violin', AT.a2, 'F5:3 F5:2 Db5:1 / C5:2 F5:1 A5:3 / Bb5:2 A5:1 G5:3 / A5:2 C6:1 A5:2.5 r:.5 / F5:3 G5:2 F5:1 / A5:3 F#5:2 A5:1 / G5:2 F5:1 E5:2 G5:1 / A5:5', 70, { seat: -.35 });
  solo('trombone', AT.a2, 'Bb3:3 Db4:3 / C4:2 A3:1 D4:2 C4:1 / Bb3:2 D4:1 C4:3 / A3:4 r:1 C4:1 / D4:2 Bb3:1 Db4:3 / A3:3 C4:2 A3:1 / B3:3 Bb3:2 G3:1 / A3:5', 74); section('violin', AT.b2, 'A5:3 G5:3 / A5:3 F5:3 / F5:3 A5:3 / F5:3 E5:3 / A5:3 G5:3 / F5:2 A5:1 G5:3 / A5:3 G5:3 / F5:3', 68, { seat: -.35 });
  solo('trombone', AT.b2, 'D3:3 C#3:3 / C3:3 B2:3 / D3:2 Bb2:1 A2:3 / B2:3 C3:3 / F3:3 E3:3 / D3:3 Db3:3 / C3:3 C3:3 / D3:3 G3:3 / C3:3 r:1 C4:1 D4:1 / F4:2 G4:1 F4:3.5', 76, { to: 88 }); solo('clarinet', 468, 'r:1.5 C5:.5 F5:.5 A5:.5 / G5:1 F5:1 D5:1 / C5:4', 64);
  each(156, 158, waltz(62)); each(156, 158, upright(80)); C.F.forEach((k, i) => add('guitar', 474 + i * .16, 5, k + (i ? 0 : 0), 70 - i * 3)); add('guitar', 474.7, 5, 77, 58); add('upright', 474, 5, 41, 80); each(156, 159, bow(44)); hit(474, 51, 50); add('glock', 477.5, 3, 100, 78, 0);
  length = rubato(S.N, END, TIME); return S.done();
}
song(); export const BEATS = Math.ceil(length);
