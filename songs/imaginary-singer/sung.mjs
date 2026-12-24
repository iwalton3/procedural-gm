// How the songs of this album write their words. A line is [beat, tune, words, translation]. The tune is written as for solo(), 'A4:1 r:.5 D5:2',
// at the pitch it sounds, and each note takes the next word: 'さ' or 'ゆき_' (_ is a space, は=わ says how a particle is read), 'some-=S.AH.M' in English.
import { key, rubato } from '../../src/score.js';
const ROWS = { '': 'あいうえお', K: 'かきくけこ', G: 'がぎぐげご', S: 'さ すせそ', SH: ' し', Z: 'ざ ずぜぞ', JH: ' じ', T: 'た  てと', CH: ' ち', TS: '  つ', D: 'だ  でど', N: 'なにぬねの', HH: 'はひ へほ', F: '  ふ', B: 'ばびぶべぼ', P: 'ぱぴぷぺぽ', M: 'まみむめも', Y: 'や ゆ よ', DX: 'らりるれろ', W: 'わ' }, SOUND = {};
for (const [c, row] of Object.entries(ROWS)) [...row].forEach((k, i) => { if (k !== ' ') SOUND[k] = [c, 'aiueo'[i]]; });
SOUND['を'] = ['', 'o']; SOUND['づ'] = SOUND['ず']; SOUND['ぢ'] = SOUND['じ']; const LONG = ['aあ', 'iい', 'uう', 'eえ', 'eい', 'oお', 'oう'];
/** One sung syllable of kana as phonemes: 'きゃ' -> 'K Y a', 'ばん' -> 'B a N', 'たっ' -> 'T a Q'. */
function kana(text) {
  const [first, ...rest] = [...text].map(c => /[ァ-ヶ]/.test(c) ? String.fromCharCode(c.charCodeAt(0) - 96) : c); if (!SOUND[first]) throw Error('not kana: ' + text); let [c, v] = SOUND[first], end = '';
  for (const k of rest) { const small = 'ゃゅょ'.indexOf(k), other = 'ぁぃぅぇぉ'.indexOf(k); if (small >= 0) { v = 'auo'[small]; if (!['SH', 'CH', 'JH'].includes(c)) c += ' Y'; } else if (other >= 0) v = 'aiueo'[other]; else if (k === 'ん') end = ' N'; else if (k === 'っ') end = ' Q'; else if (k !== 'ー' && !LONG.includes(v + k)) throw Error('more than one syllable: ' + text); }
  return (c + ' ' + v + end).trim();
}
const split = s => s.trim().split(/\s+/);
/** Lines moved to a beat of the song. unit: beats per 1 in the tunes. octave: 0 for the low voice, whose keys are written where they sound. */
export const verse = (at, list, { up = 0, vel = .83, unit = 1, octave = -12 } = {}) => list.map(([t0, tune, words, en]) => {
  const W = split(words), out = []; let t = at + t0;
  for (const w of split(tune)) { const [n, len] = w.split(':'), d = len * unit; if (!(d > 0)) throw Error('bad note: ' + w); if (n !== 'r') { if (!W.length) throw Error('more notes than words: ' + words); const raw = W.shift(), [text, ph = text] = raw.replace('_', '').split('=');
    out.push({ text: text + (raw.endsWith('_') ? '　' : ''), ph: /[A-Z]/.test(ph) ? ph.replaceAll('.', ' ') : kana(ph), key: key(n) + up + octave, t, d, vel: vel + (d >= 1 ? .03 : 0) + (t % 1 ? 0 : .02), ...(en && { en }) }); } t += d; }
  if (W.length) throw Error('words without a note: ' + W.join(' ')); return out; });
/** Verses in order, as lyrics() or harmony() must return them. */
export const sung = (...verses) => verses.flat().flatMap((l, line) => l.map(s => ({ ...s, line })));
/** Words bent in time together with the band's rubato(notes, beats, points). Given to rubato() directly, their `line` numbers would pass for phrases. */
export function bend(words, beats, points) { const when = words.map(({ t, d }) => ({ t, d })); rubato(when, beats, points); return words.map((w, i) => ({ ...w, ...when[i] })); }
/** For the bass player: the chord tone nearest a fifth above the bass note. A plain fifth is wrong whenever the bass is not the root. chord: [bass, ...upper notes] */
export const fifth = ([b, ...c]) => c.map(k => b + ((k - b) % 12 + 12) % 12).filter(k => k > b + 2).sort((x, y) => Math.abs(x - b - 7) - Math.abs(y - b - 7))[0];
