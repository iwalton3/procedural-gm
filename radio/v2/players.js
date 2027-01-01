// How a finished song is played, for the instruments where a player makes a difference that can be heard. played(song): nothing is composed here, no pitch and no beat changes. Which of these help was settled in blind
// listening (listening/README.md, `studies`): guitars, bows, one motor, and the strings of a piano that is alone. Not brass: tongued notes lost against slurred ones. Not the loud guitars: they lose bite.
import { fingered, gestures } from '../hands.js';
import { footing } from '../../src/memory.js';
import { touch } from '../../src/touch.js';
import { CHORUS } from '../../src/analog.js';
const STRINGS = ['clean', 'guitar'], BOWS = ['violin', 'viola', 'cello', 'bass'];
/** Is the piano nearly by itself, and does it play notes that ring? Among others nobody hears its other strings, and they cost half as much again. */
function alone(notes, bpm) {
  const P = notes.filter(n => n.ch === 'grand'), rest = notes.filter(n => n.ch !== 'grand' && !['air', 'pads'].includes(n.p)).map(n => n.t); if (P.length < 8) return false;
  let i = 0, free = 0, long = 0; for (const { t, d } of P) { while (i < rest.length && rest[i] < t - .5) i++; if (!(rest[i] < t + .5)) free++; long += d; } return free / P.length > .6 && long / P.length * 60 / bpm > .8;
}
export function played(song) {
  const has = new Set(song.notes.map(n => n.ch)), how = { ...song.how }; let s = song;
  if (STRINGS.some(x => has.has(x))) s = gestures(fingered(s, { only: STRINGS }), { parts: n => ['tune', 'answer'].includes(n.p) });
  if (BOWS.some(x => has.has(x))) s = touch(s, { bar: s.info.bar, only: BOWS });
  if (has.has('vibes')) how.vibes = { ...how.vibes, motor: 4.8 };
  if (alone(s.notes, s.bpm)) { how.grand = { ...how.grand, strings: .2 }; s = { ...s, foot: footing(s.notes.filter(n => n.ch === 'grand'), s.info.chords, 60 / s.bpm) }; }
  // one chorus behind a synth and not one in every note, unless some of its notes go through a desk of their own
  const fx = { ...s.fx }; for (const ch of Object.keys(CHORUS)) if (has.has(ch) && !s.notes.some(n => n.ch === ch && n.desk)) { how[ch] = { ...how[ch], dry: 1 }; fx.chorus = { ...fx.chorus, [ch]: CHORUS[ch] }; }
  return { ...s, fx, ...(Object.keys(how).length && { how }) };
}
