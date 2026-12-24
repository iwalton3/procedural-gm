import { loudness, dB, SR } from './dsp.js';
import { piano, epiano, marimba, organ, guitar, strings, choir, synbass, square, supersaw } from './instruments.js';
import { grand } from './grand.js';
import { drum, DRUM_KEYS } from './drums.js';
import { acoustic } from './kit.js';
export { SR, DRUM_KEYS };
/** program = General MIDI number, counted from 0. kit: a drum kit, whose program is a number on the drum channel (25 = the analog kit) */
export const BANK = {
  piano: { program: 0, title: 'Grand piano', engine: 'Additive', level: -23 }, grand: { program: 1, title: 'Acoustic piano', engine: 'Hammer, strings and soundboard', level: -23 }, epiano: { program: 4, title: 'Electric piano', engine: 'Tine and pickup model', level: -19 },
  marimba: { program: 12, title: 'Marimba', engine: 'Modal', level: -18.5 }, organ: { program: 16, title: 'Drawbar organ', engine: 'Additive, rotating speaker', level: -22 },
  guitar: { program: 24, title: 'Nylon guitar', engine: 'Waveguide', level: -19 }, strings: { program: 48, title: 'String section', engine: '11 detuned players', level: -20 },
  choir: { program: 52, title: 'Choir', engine: '12 singers, vowel formants', level: -19.5 }, synbass: { program: 38, title: 'Synth bass', engine: 'Decaying harmonics', level: -19 }, square: { program: 80, title: 'Square lead', engine: 'Odd harmonics', level: -21 }, supersaw: { program: 90, title: 'Supersaw', engine: '7 detuned saws', level: -21 },
  acoustic: { program: 0, kit: true, title: 'Acoustic kit', engine: 'Modes, noise and a room', level: 0 },
  drums: { program: 25, kit: true, title: 'Drum machine', engine: 'Modes and shaped noise', level: 0 },
};
const I = { piano, grand, epiano, marimba, organ, guitar, strings, choir, synbass, square, supersaw };
/** Strengths worth rendering separately; players pick the nearest. The acoustic piano's tone depends on strength so much that coarse steps are heard. */
export const layerOf = (name, vel) => (name === 'grand' ? [25, 38, 50, 62, 74, 86, 100, 118] : [35, 65, 95, 120]).reduce((a, b) => Math.abs(b - vel) < Math.abs(a - vel) ? b : a);
/** Singers for sing(). up = semitones above the written part, shift = semitones the whole song moves for this voice. */
export const VOICES = { low: { up: 0, size: 1, breath: .25 }, high: { up: 12, size: 1.17, breath: .5 },
  pop: { up: 12, size: 1.2, breath: .4, engine: 'pulse', habits: { w: 46, z: .64, lead: .045, scoop: .6, depth: .36, delay: .4, grow: .35, rate: 5.8, drift: .5 } },
  // the pop voice corrected against real singers, see tools/compare_real.py
  natural: { up: 12, size: 1.2, breath: .4, engine: 'pulse', husky: .3, veiled: .0007, bright: 0, crisp: 3, full: true, ring: .02, life: 2, vowels: { i: [[320, 2060, 2560]], o: [[500, 850, 2400]] }, habits: { w: 38, z: .66, lead: .055, scoop: .9, depth: .72, delay: .24, grow: .4, rate: 5.15, drift: 3.6, flutter: .4 } },
  // the same texture from a smaller throat and lighter folds, with steadier and quicker pitch. A smaller throat alone sounds like a big
  // voice pushed high, because it strengthens harmonics 2 to 4. light: 5.5 is about what real singers lose going from full to soft voice
  // (tools/weight.py). shift moves the whole song, band included.
  idol: { up: 12, shift: 2, size: 1.42, light: 5.5, breath: .4, engine: 'pulse', husky: .4, veiled: .0007, bright: 0, crisp: 9, full: true, life: 1.1, seed: 5, vowels: { i: [[320, 2060, 2560]], o: [[500, 850, 2400]] }, habits: { w: 46, z: .64, lead: .045, scoop: .45, depth: .36, delay: .38, grow: .35, rate: 5.7, drift: 1.2, flutter: .4 } } };
/** Experiments that are not on the page. */
export const LAB = {};
/** Render one note at full level. Multiply by (vel/127)^2 when playing it. */
export function render(name, key, vel = 100, variant = 0) {
  if (name === 'drums') return drum(key, vel, variant);
  if (name === 'acoustic') return acoustic(key, vel, variant);
  const n = I[name](key, vel), g = dB(BANK[name].level) / (loudness(n.l, n.r) || 1); let pk = 0;
  for (const b of [n.l, n.r]) for (let i = 0; i < b.length; i++) pk = Math.max(pk, Math.abs(b[i] *= g));
  if (pk > .98) for (const b of [n.l, n.r]) for (let i = 0; i < b.length; i++) b[i] *= .98 / pk;
  if (!n.loop) for (const b of [n.l, n.r]) { const f = Math.min(b.length >> 2, SR * .3 | 0); for (let i = 0; i < f; i++) b[b.length - 1 - i] *= i / f; }
  return n;
}
