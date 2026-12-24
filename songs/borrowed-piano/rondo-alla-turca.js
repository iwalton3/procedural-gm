import { pianist, trill } from '../../tools/old-music.mjs';
export const TITLE = 'Rondo alla Turca', ARTIST = 'Wolfgang Amadeus Mozart', ABOUT = 'The finale of the Sonata in A, K. 331: a Turkish band imagined at the piano, drum and cymbals included.', BPM = 124, BAR = 2, WET = 1.2;
export const CREDIT = { composer: 'Wolfgang Amadeus Mozart', by: 'Rune Zedeler and Chris Sawer', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=108', licence: 'Public Domain' };
const a = [0, 16], b = [16, 48], c = [48, 64], d = [64, 80], e = [80, 112], c2 = [112, 128], a2 = [128, 144], b2 = [144, 176], band = b => b >= 48.5 && b < 64.5 || b >= 112.5 && b < 128.5 || b >= 176.5;
const P = pianist({
  midi: new URL('./midi/rondo-alla-turca.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 2, pickup: 1, seed: 331,
  form: [a, a, b, b, c, c, d, d, e, e, c2, c2, a2, a2, b2, b2, [176, 192], [176, 191], [192, 255]], fix: N => { for (const t of [46, 174]) trill(N, t, 71, { up: 1, rate: 12, d: .75 }); },
  phrases: '0.5 4.5 8.5 12.5 16.5 20.5 24.5 28.5 32.5 36.5 40.5 44.5 48.5 52.5 56.5 60.5 64.5 68.5 72.5 76.5 80.5 84.5 88.5 92.5 96.5 100.5 104.5 108.5 112.5 116.5 120.5 124.5 128.5 132.5 136.5 140.5 144.5 148.5 152.5 156.5 160.5 164.5 168.5 172.5 176.5 180.5 184.5 188.5 192 196 200 204 208 212 218', rubato: .02, loose: .005, arc: 5,
  tempo: '0 120 48.5 126 63.5 ~ 64.5 122 80.5 124 111.6 ~ 112.5 120 112.6 126 127.5 ~ 128.5 118 128.6 120 175.5 ~ 176.5 116 176.6 126 218 ~ 223 116 223.4 96',
  level: '0.5 56 4 < 5.2 66 8.5 50 12 < 13 66 13.5 58 16.5 68 20.5 72 24.5 54 28 < 29 78 30 62 32.5 62 36.5 68 40.5 50 44 < 45 78 46 60 48.5 96 56.5 92 60 100 64.5 56 66.5 < 68.5 70 68.6 > 70 56 72.5 46 74.5 < 76.5 62 76.6 > 78 48 80.5 88 88 92 88.5 56 91 < 93 80 95 60 96.5 84 104 88 104.5 50 107 < 109 78 111 54 112.5 98 120.5 90 126 104 128.5 58 132 < 133.2 68 136.5 48 140 < 141 64 141.5 54 144.5 68 148.5 72 152.5 54 156 < 157 78 158 60 160.5 62 164.5 68 168.5 48 172 < 173 80 174 60 176.5 88 184.5 94 192 100 196 92 200 88 204 58 209 62 210 < 212 88 212.2 98 218 110 224 114',
  parts: { tune: { up: 1.6, sing: true, lead: .004 }, duet: { up: -3 }, left: { up: -5 }, bass: { up: -2.4 } }, part: n => n.hand === 0 ? n.top ? 'tune' : 'duet' : n.low && n.pos < .02 ? 'bass' : 'left',
  beat: n => (n.pos < .02 ? 5 : 0) + (band(n.bar + n.pos / 2) && n.pos < .02 ? 4 : 0), touch: n => n.shake || Math.abs(n.d - .25) < .02 || n.d < .2 ? undefined : n.d < .6 ? .5 : n.d < 1.1 ? .75 : .92,
  pedal: b => b >= 48.4 && b < 64.4 || b >= 112.4 && b < 128.4 || b >= 192 && b < 222 ? [0, 1] : null, ring: n => n.hand === 1 && n.d > .4 && band(n.bar + n.pos / 2) ? 'key' : n.d < .2 && n.hand ? 'pedal' : undefined,
  rolls: '192 193 196 197', spread: .025, hang: .8,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
