// "Daisy Bell" (Harry Dacre, 1892), the chorus. In 1961 it became the first song sung by a computer, at Bell Labs.
import { rng } from './dsp.js';
import { drummer } from './kit.js';
export const BPM = 138, BEATS = 116, INTRO = 12;
// syllable | phonemes | key | beats. The melody is written an octave down, for a low voice.
export const LINES = `Dai-|D EY|62|3 sy,|Z IY|59|3 Dai-|D EY|55|3 sy,|Z IY|50|3 give|G IH V|52|1 me|M IY|54|1 your|Y AO R|55|1 an-|AE N|52|2 swer,|S ER|55|1 do!|D UW|50|5.4|.6
I'm|AY M|57|3 half|HH AE F|62|3 cra-|K R EY|59|3 zy,|Z IY|55|3 all|AO L|52|1 for|F AO R|54|1 the|DH AH|55|1 love|L AH V|57|2 of|AH V|59|1 you!|Y UW|57|4.4|.6
It|IH T|59|1 won't|W OW N T|60|1 be|B IY|59|1 a|AH|57|1 sty-|S T AY|62|2 lish|L IH SH|59|1 mar-|M EH|57|1 riage,|R IH JH|55|3.5|.5
I|AY|57|1 can't|K AE N T|59|2 af-|AH|55|1 ford|F AO R D|52|2 a|AH|55|1 car-|K EH|52|1 riage,|R IH JH|50|3.5|.5
but|B AH T|50|1 you'll|Y UW L|55|2 look|L UH K|59|1 sweet|S W IY T|57|2 up-|AH|50|1 on|P AA N|55|2 the|DH AH|59|1 seat|S IY T|57|1 of|AH V|59|1 a|AH|60|1 bi-|B AY|62|1 cy-|S IH|59|1 cle|K AH L|55|1 built|B IH L T|57|2 for|F AO R|50|1 two!|T UW|55|5.5|.5`
  .split('\n').map(l => l.split(/(?<=\d) (?=[^ |]+\|)/).map(w => { const [text, ph, key, d, rest] = w.split('|'); return { text, ph, key: +key, d: +d, rest: +(rest || 0) }; }));
/** The sung part. t and d in beats. */
export function lyrics() { let t = INTRO; return LINES.flatMap((l, line) => l.map((n, i) => { const o = { ...n, t, line, vel: .8 + (n.d >= 2 ? .08 : 0) + (i === 0 ? .04 : 0) }; t += n.d + n.rest; return o; })); }

const CH = { G: [43, 55, 59, 62], C: [36, 55, 60, 64], D7: [38, 54, 60, 62], Em: [40, 55, 59, 64], A7: [45, 55, 61, 64], D: [38, 54, 57, 62] };
const BARS = 'G D7 G D7 G G G G C C G G D7 D7 G G Em A7 D D7 D7 G G G G C G G G D7 G D7 G D7 G G G'.split(' ');
export function song() {
  const N = [], r = rng(8), add = (ch, t, d, key, vel) => N.push({ ch, t: Math.max(0, t + (r() - .5) * .02), d, key, vel: Math.round(Math.min(122, vel + (r() - .5) * 9)) });
  const feel = drummer(9, BPM), hit = (t, d, key, vel) => N.push({ ch: 'acoustic', t: feel(t, key), d, key, vel: Math.round(Math.min(122, vel + (r() - .5) * 7)) });
  BARS.forEach((name, bar) => {
    const b = bar * 3, [root, ...c] = CH[name], sung = bar - 4, last = bar >= 36, part = bar < 4 ? 0 : sung < 8 ? 1 : sung < 16 ? 2 : sung < 24 ? 3 : 4; if (last) return;
    add('piano', b, 1.6, bar % 2 && name === 'G' ? 38 : root, 84); for (const k of [1, 2]) c.forEach(x => add(part === 3 ? 'guitar' : 'piano', b + k, .5, x, part === 3 ? 78 : 58));
    if (part === 2 || part === 4) [...c, c[2] + 12 - 12].slice(0, 3).forEach((x, i) => add('marimba', b + i, .5, x + 12, i ? 58 : 74));
    if (part >= 3 || part === 2 && sung >= 12) c.forEach(x => add('strings', b, 3, x, 56 + part * 3)); if (part === 4) c.forEach(x => add('choir', b, 3, x + (x < 58 ? 12 : 0), 58));
    if (part) { hit(b, .1, 36, 84); for (const k of [1, 2]) { hit(b + k, .1, part % 2 ? 37 : 42, 52); if (part === 4) hit(b + k, .1, 38, 34); } if (part === 4) hit(b, .1, 51, 56); if (sung % 8 === 7) for (const k of [1.5, 2, 2.5]) hit(b + k, .1, 38, 44 + k * 10); }
  });
  [[0, 86], [1, 83], [2, 79], [3, 81], [5, 74], [6, 79], [8, 83], [9, 81], [10, 78], [11, 74]].forEach(([t, k]) => add('marimba', t, 1, k, 88));       // intro: the last line of the tune
  [[100, 74], [100.5, 79], [101, 83], [101.5, 86], [103, 83], [103.5, 86], [104, 91]].forEach(([t, k]) => add('marimba', t, 1, k, 80)); hit(24, .1, 49, 60); hit(84, .1, 49, 78);
  const e = 108; for (const k of [31, 43, 55, 59, 62, 67]) add('piano', e, 5, k, 92); for (const k of [43, 55, 59, 62]) { add('strings', e, 4.5, k, 66); add('choir', e, 4.5, k + 12, 60); } hit(e, .1, 49, 84); hit(e, .1, 36, 96); [79, 83, 86, 91].forEach((k, i) => add('marimba', e + 1 + i * .5, 1, k, 76));
  return N.sort((a, b) => a.t - b.t);
}
