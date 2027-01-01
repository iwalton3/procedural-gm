// A singer of the radio for tests and measuring. By itself, because the tests use it and the public repository has no listening/
import { VOICES } from '../../src/index.js'; import { ofSinger } from '../../src/stream.js'; import { dressed } from '../../radio/v2/styles.js';
globalThis.SINGERS = globalThis.STYLES = globalThis.TYPICAL = true;
/** Somebody of the radio, finished, on a tune around these keys (as sung). */
export function singer(kind, seed, keys, { mouths, says, as, breath = 1 } = {}) {
  const man = kind === 'man', voice = kind === 'high' ? 'clear' : man ? 'clear' : 'natural', words = keys.map((key, t) => ({ t, d: 1, key: key - (man ? 0 : 12), ph: 'AA', text: 'a ' })), s = dressed({ bpm: 60, beats: 9, wet: 1, vox: .85, voice, words, notes: [], singer: { voice, seed, size: 1, who: { kind, seed }, ...(man && { body: 'man' }) }, info: { genre: 'dancepop', sections: [{ t: 0, d: 99, role: 'a', n: 1 }], lines: [{ t: 0, d: 99 }] } }, {}).singer;
  const m = s.as.mouths; return ofSinger(VOICES[voice], { ...s, says: { ...s.says, ...says }, as: { ...s.as, ...as, mouths: { ...m, breath: +(m.breath * breath).toFixed(3), ...mouths } } });
}
