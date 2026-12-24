import { orchestra, tremolo, ahead } from '../../tools/old-music.mjs';
export const TITLE = "Anitra's Dance", ARTIST = 'Edvard Grieg', ABOUT = 'A mazurka in the desert, from Peer Gynt, op. 46: bowed strings, plucked strings and one triangle, with every repeat.', BPM = 158, BAR = 3, WET = 1.8;
export const CREDIT = { composer: 'Edvard Grieg', by: 'Deborah Lowrey', source: 'https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=281', licence: 'Public Domain' };
// The file has one sound per staff, so which notes are bowed and which are plucked is written here, in bars of the file.
const inFile = n => (n.bar <= 22 ? n.bar : n.bar <= 37 ? n.bar - 16 : n.bar === 38 ? 23 : n.bar <= 104 ? n.bar - 15 : n.bar <= 169 ? n.bar - 81 : n.bar - 80) + n.pos / 3, inside = (n, W) => W.some(([a, z]) => inFile(n) >= a - .02 && inFile(n) < z - .02);
const BOW = { v1: [[1, 21], [22.4, 23], [24, 88], [92, 94]], v2: [[1, 3], [24, 28], [32, 36], [92, 94]], va1: [[1, 3], [55, 70], [92, 94]], va2: [[1, 3], [92, 94]], vc1: [[15, 19.5], [28, 31], [36, 39], [54, 86.3]], vc2: [[28, 31], [36, 39]] };
const touch = n => n.d > .4 && n.d < .6 ? n.next && n.next.key - n.key > 3 && n.next.key - n.key < 9 && n.pos < .1 ? .95 : .58 : n.d > .9 && n.d < 1.1 ? .8 : undefined;
const pair = (track, id, range, bow, pluck) => [{ track, range, touch, ...bow, name: id, only: n => inside(n, BOW[id]) }, { ch: 'pizz', track, range, name: id + ' pizz', touch: () => 1, ...pluck, only: n => !inside(n, BOW[id]) }];
const P = orchestra({
  midi: new URL('./midi/anitras-dance.mid', import.meta.url), bpm: BPM, bar: 3, seed: 46, marked: true, form: [[0, 66], [18, 63], [66, 69], [69, 267], [69, 264], [267, 279]],
  fix: T => { ahead(T[1], 66, [69, 71], 0, .055); for (const n of T[1]) if (n.shake) n.vel = 81; tremolo(T[8], n => n.t < 1, .2); for (const n of T[8]) { n.key = 105; n.vel = n.stroke ? 50 : 62; } },
  phrases: '1 6.667 11 15 19 22.667 27 31 35 39 43 47 51 53 57.667 61.667 64.667 69.8333 73.8333 77.8333 81.8333 84.6667 89 93 97 101 105 109 113 117 119 123.6667 127.6667 130.6667 135.8333 139.8333 143.8333 147.8333 150.6667 155 159 163 167 170'.replace(/\n/g, ' '), rubato: .025, arc: 5,
  tempo: '1 120 3 158 21 162 22.5 156 39 154 53 160 70 164 82 ~ 84.5 134 84.667 158 105 156 119 160 136 164 148 ~ 150.5 130 150.667 158 167 164 169 160 171 ~ 173 130', holds: { 2.3: 1.3, 173.3: 2 }, level: '1 0 119 1 136 1.5 151 0',
  parts: [...pair(1, 'v1', [.2, 1], { ch: 'violin', desks: 5, seat: -.55, lines: 2, db: 5 }, { seat: -.5, db: -1 }), ...pair(2, 'v2', [.2, 1], { ch: 'violin', desks: 4, seat: -.2, lines: 2, db: -1 }, { seat: -.2, db: -9 }), ...pair(3, 'va1', [0, 1], { ch: 'viola', desks: 3, seat: .1, db: 2.5 }, { seat: .1, db: -10 }), ...pair(4, 'va2', [0, 1], { ch: 'viola', desks: 2, seat: .2, db: -1 }, { seat: .2, db: -10.5 }),
    ...pair(5, 'vc1', [0, 1], { ch: 'cello', desks: 3, seat: .42, db: 3.5 }, { seat: .4, db: -8 }), ...pair(6, 'vc2', [0, 1], { ch: 'cello', desks: 2, seat: .5, db: 0 }, { seat: .5, db: -9 }), { ch: 'pizz', name: 'basses', track: 7, range: [0, 1], seat: .62, db: -5, touch: () => 1 }, { ch: 'glock', name: 'triangle', track: 8, seat: -.1, range: [0, 1], db: -8, touch: () => 1.5 }], after: 2,
});
export const BEATS = P.beats, song = () => structuredClone(P.notes);
