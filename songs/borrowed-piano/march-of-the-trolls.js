import { pianist } from '../../tools/old-music.mjs';
export const TITLE = 'March of the Trolls', ARTIST = 'Edvard Grieg', ABOUT = 'Troldtog, from the Lyric Pieces, op. 54: a procession that starts far off, tramples everything, and admires the view for a minute in between.', BPM = 136, BAR = 2, WET = 1.3;
export const CREDIT = { composer: 'Edvard Grieg', by: 'Anonymous', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2014', licence: 'Public Domain' };
const trio = b => b >= 71 && b < 121, march = '1 42 11 50 14 46 22 48 24 < 30 104 44 98 50 90 56 > 57 62 63 > 69 34', slow = b => trio(b);
const P = pianist({
  midi: new URL('./midi/march-of-the-trolls.mid', import.meta.url), right: 1, left: 2, bpm: BPM, bar: 2, seed: 54,
  phrases: '1 2.75 6.75 10.9 14.5 18.5 22 30 34.75 38.75 42.9 46 50 56 60 63.75 71 75 79 83 87 91 95 97 101 105 109 113 117 121 125.75 129.75 133.9 137.5 141.5 145 153 157.75 161.75 165.9 169 173 179 183 186.75', rubato: .02, loose: .005, arc: 4,
  tempo: '1 134 14 138 24 ~ 30 142 56 138 63 ~ 69 128 69.75 ~ 71 84 71 100 78 ~ 78.9 88 79 102 86 ~ 86.9 90 87 104 95 ~ 96.9 82 97 104 101 110 104 ~ 104.9 90 105 100 112 ~ 112.9 86 113 100 118 ~ 120.9 80 121 ~ 124 132 124 134 137 138 147 ~ 153 142 179 138 186 ~ 192 126 192.75 100 194 132',
  level: march + ' 71 50 77 < 77.9 74 78.5 > 79.5 50 82 < 82.9 68 83.5 > 84.5 52 86 62 87 60 89 < 90.5 74 91 54 93 < 94.5 70 95 46 96.5 < 97 62 100 66 102 < 103.9 90 104.5 > 105 76 108 < 109 88 111 > 113 54 117 46 120 > 121.9 38 122 > 124 36 124.1 42 134 50 137 46 145 48 147 < 153 104 167 98 173 90 179 > 180 62 186 > 192 34 193.9 34 194 116',
  holds: { 72: 0, 69.99: .5, 193.4: .9 }, parts: { tune: { up: 1.8, sing: true, lead: .004 }, chord: { up: -2 }, left: { up: -3.4 }, bass: { up: -1.6 }, drone: { up: -3 } },
  part: n => trio(n.bar) ? n.hand === 0 ? n.top && n.d > .2 ? 'tune' : 'chord' : n.low ? 'bass' : 'left' : n.hand ? 'drone' : n.top ? 'tune' : 'chord',
  beat: n => trio(n.bar) ? n.pos < .02 ? 2 : 0 : n.hand ? n.pos < .02 ? 5 : n.pos % 1 < .02 ? 2 : -3 : Math.abs(n.pos % 1 - .5) < .02 && n.d > .4 ? 3 : 0,
  touch: n => trio(n.bar) || n.d < .3 || n.d > 1.2 ? undefined : n.hand ? .5 : .55, ring: n => !trio(n.bar) && n.d < .3 ? 'legato' : undefined, pedal: b => trio(b) ? [0] : b === 69 ? [0] : b === 70 ? [] : b >= 121 && b < 124 ? [0] : null, hang: .9,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
