import { loudness, dB, SR } from './dsp.js';
import { piano, epiano, marimba, organ, guitar, strings, choir, synbass, square, supersaw } from './instruments.js';
import { grand } from './grand.js';
import { violin, cello, flute, oboe, clarinet, trumpet, horn, viola, bass, bassoon, trombone, line } from './solo.js';
import { harp, pizz, glock, timpani, upright, vibes } from './struck.js';
import { drum, DRUM_KEYS } from './drums.js';
import { acoustic } from './kit.js';
import { hyper, pluck, acid, wire, comet, crunch, gust, slide, MONOS } from './club.js';
import { dance } from './dance.js';
import { scrap } from './breaks.js';
import { ebass, clean, cowbell, sub808, signal, chops, shade, CHOP_KEYS } from './garage.js';
import { axe, cloud, kept, alone, HELD } from './guitars.js';
import { slap, cutting, breath } from './session.js';
import { shout } from './shout.js';
import { rack, RACK_KEYS } from './rack.js';
import { analog, PATCHES } from './analog.js';
import { TUNE_POP } from './plan.js';
import { dulcimer, fantasy, halo, crystal, brass, hands, HAND_KEYS } from './station.js';
import { announcer } from './announcer.js';
import { bell, aeolian, outside } from './places.js';
import { dusty, surface, DUSTY_KEYS } from './dusty.js';
import { stomp, offbass, scream } from './hard.js';
import { PEOPLE } from './mouths.js';
export { SR, DRUM_KEYS };
/** program = General MIDI number, counted from 0. kit: a drum kit, whose program is a number on the drum channel (25 = the analog kit).
 *  takes: how many different strikes of the same note there are, so a repeated note is not a photocopy. The synths have one on purpose.
 *  noise: it has no pitch that could agree or rub with others.
 *  seat: where a player of the orchestra sits in a tune, -1 left to 1 right */
export const BANK = {
  piano: { program: 0, title: 'Grand piano', engine: 'Additive', level: -23 }, grand: { takes: 3, program: 1, title: 'Acoustic piano', engine: 'Hammer, strings and soundboard', level: -23, layers: [25, 38, 50, 62, 74, 86, 100, 118] }, epiano: { program: 4, title: 'Electric piano', engine: 'Tine and pickup model', level: -19 },
  marimba: { takes: 3, program: 12, title: 'Marimba', engine: 'Modal', level: -18.5 }, organ: { program: 16, title: 'Drawbar organ', engine: 'Additive, rotating speaker', level: -22 },
  guitar: { takes: 3, program: 24, title: 'Nylon guitar', engine: 'Waveguide', level: -19 }, strings: { program: 48, title: 'String section', engine: '11 detuned players', level: -20 },
  choir: { program: 52, title: 'Choir', engine: '12 singers, vowel formants', level: -19.5 }, synbass: { program: 38, title: 'Synth bass', engine: 'Decaying harmonics', level: -19 }, square: { program: 80, title: 'Square lead', engine: 'Odd harmonics', level: -21 }, supersaw: { program: 90, title: 'Supersaw', engine: '7 detuned saws', level: -21 },
  violin: { program: 40, seat: -0.4, title: 'Violin', engine: 'Harmonics through a wooden body', level: -20 }, cello: { program: 42, seat: 0.35, title: 'Cello', engine: 'Harmonics through a wooden body', level: -20 }, flute: { program: 73, seat: -0.12, title: 'Flute', engine: 'Harmonics and breath', level: -20 }, oboe: { program: 68, seat: 0.1, title: 'Oboe', engine: 'Harmonics, two formants', level: -21 },
  clarinet: { program: 71, seat: -0.22, title: 'Clarinet', engine: 'Odd harmonics', level: -20 }, trumpet: { program: 56, seat: 0.3, title: 'Trumpet', engine: 'Brightness follows breath', level: -20 }, horn: { program: 60, seat: -0.35, title: 'French horn', engine: 'Brightness follows breath', level: -20 },
  harp: { takes: 3, program: 46, seat: -0.5, title: 'Harp', engine: 'Plucked modes, free strings', level: -20 }, pizz: { takes: 4, program: 45, seat: 0.12, title: 'Pizzicato strings', engine: '5 players, wooden body', level: -19 }, timpani: { takes: 3, program: 47, seat: 0.2, title: 'Timpani', engine: 'Skin over a kettle', level: -18 }, glock: { takes: 2, program: 9, seat: -0.3, title: 'Glockenspiel', engine: 'Steel bar modes', level: -21 },
  viola: { program: 41, seat: 0.2, title: 'Viola', engine: 'Harmonics through a wooden body', level: -20 }, bass: { program: 43, seat: 0.45, title: 'Double bass', engine: 'Harmonics through a wooden body', level: -21.5 }, bassoon: { program: 70, seat: 0.18, title: 'Bassoon', engine: 'Harmonics, two formants', level: -20.5 }, trombone: { program: 57, seat: 0.4, title: 'Trombone', engine: 'Brightness follows breath', level: -20 },
  upright: { takes: 3, program: 32, title: 'Upright bass', engine: 'Plucked modes, wooden body', level: -20 }, vibes: { takes: 2, program: 11, title: 'Vibraphone', engine: 'Bar modes, turning discs', level: -20 },
  acoustic: { program: 0, kit: true, title: 'Acoustic kit', engine: 'Modes, noise and a room', level: 0 },
  hyper: { program: 81, title: 'Hyper saw', engine: '7 saws far apart', level: -20 }, pluck: { program: 84, title: 'Trance pluck', engine: 'Saws, closing filter', level: -19.5 }, acid: { program: 87, title: 'Acid line', engine: 'One saw, singing filter', level: -20 }, wire: { program: 86, title: 'Wire lead', engine: 'Sliding saws', level: -20.5 },
  crunch: { takes: 3, program: 30, title: 'Electric guitar', engine: 'Steel strings, for distortion', level: -20 }, gust: { program: 122, noise: true, title: 'Noise', engine: 'Noise', level: -24 },
  dance: { program: 24, kit: true, title: 'Dance kit', engine: 'Machine and chopped break', level: 0 },
  dulcimer: { tail: 2.2, program: 15, title: 'Hammered dulcimer', engine: 'Struck strings, sampler style', level: -20 }, fantasy: { tail: 1.5, program: 88, title: 'Bell pad', engine: 'Glass over a warm pad', level: -20 }, halo: { tail: 1.6, program: 94, title: 'Halo pad', engine: 'Voices, strings and air', level: -21 },
  crystal: { tail: 1.5, program: 98, title: 'Crystal bell', engine: 'Bent partials', level: -20 },
  brass: { program: 62, title: 'Synth brass', engine: 'One saw, opening filter', level: -19.5 }, hands: { program: 48, kit: true, keys: HAND_KEYS, title: 'Hand percussion', engine: 'Skins, wood, jingles and small bars', level: 0 },
  ebass: { takes: 3, program: 34, title: 'Electric bass', engine: 'Steel strings, two pickups', level: -19.5 }, clean: { takes: 3, program: 27, title: 'Clean electric guitar', engine: 'Steel strings, warm amplifier', level: -20 },
  cowbell: { program: 113, title: 'Tuned cowbell', engine: 'Two squares', level: -20 }, sub808: { program: 39, title: 'Sliding 808', engine: 'One sine, too loud', level: -19 }, signal: { program: 103, title: 'Beep', engine: 'One sine', level: -21 }, announcer: { program: 85, noise: true, title: 'Voice on a radio', engine: 'Syllables without words', level: -22 },
  shade: { program: 85, title: 'Slowed singer', engine: 'Voice model at the wrong speed', level: -20 }, scrap: { tail: .1, program: 85, title: 'Cut up singer', engine: 'Voice model, sampled', level: -20 }, shout: { program: 85, noise: true, title: 'Shout from a tape', engine: 'Voice model, slowed and cut', level: -20 }, chops: { program: 26, kit: true, keys: CHOP_KEYS, title: 'Chopped break', engine: 'The break, cut up', level: 0 },
  roundbass: { program: 38, title: 'Round bass', engine: 'Analog', level: -19 }, sawbass: { program: 38, title: 'Saw bass', engine: 'Analog', level: -19 }, rubber: { program: 38, title: 'Rubber bass', engine: 'Analog', level: -19 }, fmbass: { program: 39, title: 'FM bass', engine: 'Two sines', level: -19 }, pulsebass: { program: 38, title: 'Pulse bass', engine: 'Analog', level: -19 }, reese: { program: 39, title: 'Beating bass', engine: 'Analog', level: -19 }, organbass: { program: 39, title: 'Organ bass', engine: 'Four sines', level: -19 },
  tribass: { program: 38, title: 'Console bass', engine: 'A triangle in 16 steps', level: -19 },
  poly: { program: 81, title: 'Poly synth', engine: 'Analog', level: -20.5 }, reed: { program: 80, title: 'Pulse lead', engine: 'Analog', level: -20.5 }, seq: { program: 81, title: 'Sequencer', engine: 'Analog', level: -20 }, keys: { program: 5, title: 'Digital keys', engine: 'Two sines', level: -20 }, whistle: { program: 78, title: 'Whistle lead', engine: 'Analog', level: -20.5 }, stab: { program: 81, title: 'Stab', engine: 'Analog', level: -20 }, vowel: { program: 85, title: 'Vowel lead', engine: 'Analog, two bands of a voice', level: -20.5 }, chip: { program: 80, title: 'Chip lead', engine: 'One pulse', level: -21 }, stack: { program: 90, title: 'Fifth stack', engine: 'Analog', level: -20.5 },
  comet: { program: 81, title: 'Space lead', engine: 'Two saws that slide', level: -20.5 }, warm: { tail: 1.5, program: 89, title: 'Warm pad', engine: 'Analog', level: -21 }, stringer: { tail: 1.3, program: 50, title: 'String machine', engine: 'Saws through three delays', level: -21 }, phase: { program: 84, title: 'Sweeping lead', engine: 'Bent sines', level: -20.5 }, hoover: { program: 87, title: 'Hoover', engine: 'Moving pulses', level: -20.5 },
  axe: { takes: 6, program: 29, title: 'Loud guitar', engine: 'Six steel strings, for distortion', level: -20 }, bowed: { program: 27, title: 'Bowed guitar', engine: 'One string, bowed', level: -20.5 }, endless: { program: 31, title: 'Endless guitar', engine: 'One string that never dies', level: -20.5 }, cloud: { tail: 1.7, program: 95, title: 'Guitar cloud', engine: 'Bands of noise, one a harmonic', level: -21.5 },
  bell: { takes: 2, tail: 3.5, program: 14, title: 'Cast bell', engine: 'Paired modes', level: -20 }, aeolian: { tail: 2.8, program: 99, title: 'Wire in the wind', engine: 'One overtone at a time', level: -21 }, outside: { tail: 1.5, program: 122, noise: true, title: 'Outside', engine: 'Drops, insects and air', level: -26 },
  slap: { takes: 5, program: 36, title: 'Slapped bass', engine: 'One steel string that hits the frets', level: -19.5 }, cutting: { takes: 5, program: 28, title: 'Cutting guitar', engine: 'Steel strings, no amplifier', level: -20 }, breath: { program: 65, title: 'Breath lead', engine: 'One oscillator, opened by breath', level: -20.5 },
  rack: { program: 27, kit: true, keys: RACK_KEYS, title: 'Rack of drum machines', engine: 'Sines, squares and noise, set by the song', level: 0 },
  dusty: { program: 40, kit: true, keys: DUSTY_KEYS, title: 'Dusty drums', engine: 'The acoustic kit through an old sampler', level: 0 }, surface: { program: 122, noise: true, title: 'Record, tape and rain', engine: 'Clicks, drops and noise', level: -24 },
  stomp: { program: 38, title: 'Kick with a note', engine: 'One sine, distorted twice', level: -15 }, offbass: { program: 38, title: 'Bass between the kicks', engine: 'The tail of the kick, swelling', level: -17 }, scream: { program: 87, title: 'Scream', engine: 'Saws through a throat, distorted', level: -20 },
  drums: { program: 25, kit: true, title: 'Drum machine', engine: 'Modes and shaped noise', level: 0 },
};
/** Pads that are somebody's hand or mouth between two sounds: how: { life: { ... } } gives both ends of it, and stream.js goes to and fro (LIFE there). The two are made of the same voices with the same phases, so what lies between them is a filter or a mouth half open and not two pads. */
const ENDS = { warm: (key, vel, held, { life, ...how }) => { const o = I.warm(key, vel, 0, held, { ...how, ends: [{ cut: (how.cut ?? 1) * .42 }, { cut: (how.cut ?? 1) * 3.4, res: (how.res ?? 0) + .06 }] }); return [o, o.other]; }, choir: (key, vel, held, { life: { from = 'oo', to = 'ah' }, ...how }) => [[45, from], [100, to]].map(([v, vowel]) => choir(key, v, 0, held, { ...how, vowel, secs: 3 })),
  ...Object.fromEntries([['supersaw', supersaw, .32, 3.2], ['halo', halo, .3, 3.4]].map(([name, make, dark, bright]) => [name, (key, vel, held, { life, ...how }) => [dark, bright].map(x => make(key, 65, 0, held, { ...how, cut: (how.cut ?? 1) * x }))])) };
export const LIVELY = Object.keys(ENDS);
function lively(name, key, vel, held, how) {
  // A softer end may rise more slowly and be longer: between() reads both at the same place
  const [a, b] = ENDS[name](key, vel, held, how); let pk = 0; if (a.loop && b.loop && b.l.length < a.l.length) { const [A, Z] = b.loop, on = x => Float32Array.from(a.l, (_, i) => x[i < Z ? i : A + (i - Z) % (Z - A)]), one = b.r === b.l; b.l = on(b.l); b.r = one ? b.l : on(b.r); } [[a, name === 'choir' ? -.9 : -.4], [b, name === 'choir' ? .5 : 1.2]].forEach(([o, up]) => { const g = dB(BANK[name].level + up) / (loudness(o.l, o.r) || 1); for (const x of [o.l, o.r]) for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i] *= g)); });
  if (pk > .98) for (const x of [a.l, a.r, b.l, b.r]) for (let i = 0; i < x.length; i++) x[i] *= .98 / pk; return { ...a, other: [b.l, b.r] };
}
const I = { piano, grand, epiano, marimba, organ, guitar, strings, choir, synbass, square, supersaw, violin, cello, flute, oboe, clarinet, trumpet, horn, harp, pizz, timpani, glock, viola, bass, bassoon, trombone, upright, vibes, hyper, pluck, acid, wire, comet, crunch, gust, dulcimer, fantasy, halo, crystal, brass, ebass, slap, cutting, clean, cowbell, signal, announcer, bell, aeolian, outside, stomp, offbass, scream, ...Object.fromEntries(PATCHES.map(p => [p, (key, vel, take, held, how) => analog(p, key, vel, how)])), axe, cloud, surface, bowed: alone('bowed'), endless: alone('endless'), sub808: key => ({ ...sub808([{ t: 0, d: 2.4, key, vel: 110 }]), release: .05 }), shade: (key, vel) => ({ ...shade([{ t: 0, d: 2.4, key, vel }], 1, onTape('warm')), release: .1 }), breath: (key, vel, take, held, how) => ({ ...breath([{ t: 0, d: 2.4, key, vel }], how), release: .05 }), scrap: (key, vel, take, held, how) => scrap(key, vel, how, onTape('high', VOICES.clear, how?.who)), shout: (key, vel) => ({ ...shout([{ t: 0, d: .4, key, vel }], 0, onTape('man')), release: .02 }) };
/** The nearest strength worth rendering. The acoustic piano's tone depends on strength so much that coarse steps are heard. The page uses this too. */
export const layerOf = (name, vel) => (BANK[name].layers || [35, 65, 95, 120]).reduce((a, b) => Math.abs(b - vel) < Math.abs(a - vel) ? b : a);
/** Singers for sing(). up = semitones above the written part, shift = semitones the whole song moves for this voice. */
/** Who is on the tapes that songs cut up and slow down: somebody out of the space of the people, as the singers of the radio are, wherever the table of people is loaded (radio/v2/people.js). how.who: { kind, seed, breath } says who. globalThis.CUTUPS = false brings back the voice that was set by hand; it lost all three pairs in which it could be heard alone. */
const TAPES = { high: { seed: 3, breath: 2.2, mist: [5500, 9000], starts: 3.6 }, warm: { seed: 3, breath: 2.2, mist: [4500, 7000], starts: 1.2 }, man: { seed: 1, breath: 1, mist: [3600, 6800], starts: 1.2, fill: 1, weight: 9 } };
const onTape = (kind, was = VOICES.natural, who) => (globalThis.CUTUPS ?? true) && PEOPLE.table ? { ...VOICES.natural, mouths: { kind, much: .8, sung: true, level: 1, climb: true, near: true, alive: 1, hiss: 1.2, blow: 1, gate: .8, chink: 1, sigh: 1, crest: 1, murmur: 1, body: 1400, ...TAPES[who?.kind ?? kind], ...who } } : was;
export const VOICES = { low: { up: 0, size: 1, breath: .25 }, high: { up: 12, size: 1.17, breath: .5 },
  pop: { up: 12, size: 1.2, breath: .4, engine: 'pulse', husky: .5, veiled: .0012, full: true, bright: .3, sheen: .8, habits: { w: 46, z: .64, lead: .045, scoop: .6, depth: .36, delay: .4, grow: .35, rate: 5.8, drift: .5 } },
  // a studio singer for produced songs: straight notes, vibrato only at the end of long ones, breaths, and phrases that behave like the nine real singers of tools/phrases.py
  clear: { up: 12, size: 1.37, light: 2.6, breath: .4, engine: 'pulse', husky: .95, veiled: .0015, bright: 0, crisp: 3.5, full: true, sheen: 1.05, ring: .03, hollow: 11, hum: true, spread: .4, hush: .75, swing: .7, lips: .8, tune: { ...TUNE_POP, sh: .66 }, life: .6, stir: 1, chest: [[2500, .022, .37], [6000, .019, .85], [16000, .016, 1]], push: 1.6, gasp: .4, seed: 12, vowels: { i: [[320, 2060, 2560]], o: [[500, 850, 2400]] },
    habits: { live: 1.35, long: .8, w: 31, z: .46, lead: .06, scoop: 1.1, depth: .36, delay: .42, grow: .5, rate: 5.8, drift: 3.6, flutter: .8, release: .05, steady: .6 } },
  // the warm singer: `clear` with a larger throat
  natural: { up: 12, size: 1.24, light: 2.4, breath: .4, engine: 'pulse', husky: .8, veiled: .0011, bright: 0, crisp: 3.5, full: true, sheen: 1.05, ring: .03, hollow: 9, hum: true, spread: .4, hush: .75, life: .6, stir: 1, chest: [[2500, .022, .37], [6000, .019, .85], [16000, .016, 1]], push: 1.6, gasp: .4, seed: 3, vowels: { i: [[320, 2060, 2560]], o: [[500, 850, 2400]] },
    habits: { live: 1.35, long: .8, w: 31, z: .46, lead: .06, scoop: 1.1, depth: .42, delay: .4, grow: .5, rate: 5.5, drift: 3.6, flutter: .8, release: .05, steady: .6 } },
  // the same texture from a smaller throat and lighter folds, with steadier and quicker pitch. A smaller throat alone sounds like a big
  // voice pushed high, because it strengthens harmonics 2 to 4. light: 5.5 is about what real singers lose going from full to soft voice
  // (tools/weight.py). shift moves the whole song, band included.
  idol: { up: 12, shift: 2, size: 1.42, light: 5.5, breath: .4, engine: 'pulse', husky: .52, stir: 1, hum: true, chest: [[2500, .022, .37], [6000, .019, .85], [16000, .016, 1]], veiled: .0007, bright: 0, crisp: 9, full: true, sheen: .8, life: .7, seed: 5, vowels: { i: [[320, 2060, 2560]], o: [[500, 850, 2400]] }, habits: { w: 46, z: .64, lead: .045, scoop: .45, depth: .36, delay: .38, grow: .35, rate: 5.7, drift: 1.2, flutter: .4 } } };
/** Experiments that are not on the page. */
export const LAB = {};
/** A soloist playing a whole phrase, notes [{ t, d, key, vel }] in seconds. Louder notes keep their proportion; play the result at (loudest vel/127)^2. */
export function phrase(name, notes, seed = 1, how) {
  const n = name === 'sub808' ? sub808(notes, how) : HELD.includes(name) ? kept(name, notes, seed, how) : name === 'breath' ? breath(notes, how) : name === 'shade' ? shade(notes, seed, onTape('warm', undefined, how?.who)) : name === 'shout' ? shout(notes, seed, onTape('man', undefined, how?.who), how) : MONOS.includes(name) ? slide(name, notes, how) : line(name, notes, seed, how), g = dB(BANK[name].level) / (loudness(n.l, n.r) * (n.level || 1) || 1); let pk = 0; for (const b of [n.l, n.r]) for (let i = 0; i < b.length; i++) pk = Math.max(pk, Math.abs(b[i] *= g));
  if (pk > .98) for (const b of [n.l, n.r]) for (let i = 0; i < b.length; i++) b[i] *= .98 / pk; return { ...n, oneShot: true };
}
/** Render one note at full level. Multiply by (vel/127)^2 when playing it. held: seconds it will be held, so a note that rings on for longer can be cut short. */
export function render(name, key, vel = 100, variant = 0, held = Infinity, how) {
  if (name === 'drums') return drum(key, vel, variant);
  if (name === 'acoustic') return acoustic(key, vel, variant, how?.room, how?.open, how?.set);
  if (name === 'rack') return rack(key, vel, variant, how);
  if (name === 'dance') return dance(key, vel, variant, how);
  if (name === 'hands') return hands(key, vel, variant, how);
  if (name === 'chops') return chops(key, vel, variant, how);
  if (name === 'dusty') return dusty(key, vel, variant, how);
  if (how?.life && ENDS[name]) return lively(name, key, vel, held, how);
  const n = I[name](key, vel, variant, held, how), like = n.like ?? n, g = dB(BANK[name].level) / (loudness(like.l, like.r) || 1), sides = n.r === n.l ? [n.l] : [n.l, n.r]; let pk = 0;   // a mono sound may give one buffer for both
  for (const b of sides) for (let i = 0; i < b.length; i++) pk = Math.max(pk, Math.abs(b[i] *= g));
  if (pk > .98) for (const b of sides) for (let i = 0; i < b.length; i++) b[i] *= .98 / pk;
  if (n.live) { for (const b of [like.l, like.r]) for (const x of b) pk = Math.max(pk, Math.abs(x * g)); const k = Math.min(1, .98 / pk); n.live.g = g * k; if (k < 1) for (const b of sides) for (let i = 0; i < b.length; i++) b[i] *= k; delete n.like; }
  if (n.bar) { const k = g * Math.min(1, .98 / pk); for (let i = 0; i < n.bar.length; i++) n.bar[i] *= k; sides.push(n.bar); }
  if (!n.loop) for (const b of sides) { const f = Math.min(b.length >> 2, SR * .3 | 0); for (let i = 0; i < f; i++) b[b.length - 1 - i] *= i / f; }
  return n;
}
