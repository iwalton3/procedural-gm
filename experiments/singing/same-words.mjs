// node experiments/singing/same-words.mjs <way> [part/of] ['{"tune":{...},"as":{...},"habits":{...},"only":["a singer"]}']   our singers on the words, notes and times of real ones (tools/typical/same_words.py pieces): a bright woman for every woman, a man for every man, as the beta has them. Sounds, and when each of them really is, go to refs/typical-singing/work/same-words/<way>/ and stay there: the words belong to published songs
import fs from 'node:fs'; import { dressed } from '../../radio/v2/styles.js'; import { Stream, ofSinger } from '../../src/stream.js'; import { forSong } from '../../src/taught.js'; import { VOICES } from '../../src/index.js'; import { plan } from '../../src/plan.js'; import { pulseVoice } from '../../src/pulse-voice.js'; import { execFileSync } from 'node:child_process';
export const HOME = new URL('../../refs/typical-singing/work/same-words/', import.meta.url).pathname; globalThis.SINGERS = globalThis.STYLES = globalThis.TYPICAL = true;
const mixed = (a, b) => ({ ...a, ...Object.fromEntries(Object.entries(b).map(([k, x]) => [k, x && typeof x === 'object' && !Array.isArray(x) && a?.[k] && typeof a[k] === 'object' && !Array.isArray(a[k]) ? mixed(a[k], x) : x])) });
/** Men sing in every genre (radio/v2/singers.js): these, in turn, with both voices. */
const MEN = [['anime', 'clear'], ['dancepop', 'natural'], ['synthpop', 'clear'], ['easy', 'natural'], ['house', 'clear'], ['shoegaze', 'natural'], ['sovietwave', 'clear']];
/** The settings of somebody of the beta. who: a number for each real singer. */
export function singer(sex, who, more = {}) {
  const man = sex === 'men', seed = 37 + who * 29, [genre, voice] = man ? MEN[who % MEN.length] : ['dancepop', 'clear'], words = [{ t: 0, d: 1, key: 60, ph: 'AA', text: 'a ' }], s = dressed({ bpm: 60, beats: 9, wet: 1, voice, words, notes: [], singer: { voice, seed, size: 1, ...(man ? { body: 'man' } : { high: true }) }, info: { genre, sections: [{ t: 0, d: 999, role: 'a', n: 1 }], lines: [{ t: 0, d: 999 }] } }), v = ofSinger(VOICES[voice], s.singer);
  return { ...v, seed, tune: mixed(v.tune, more.tune ?? {}), habits: { ...v.habits, ...more.habits }, ...more.as, ...(more.as?.vowels && { vowels: { ...v.vowels, ...more.as.vowels } }) };
}
/** One piece as { x, sounds: [[syllable, sound, from, to, kind]] } in seconds. Phrases are computed one by one, as in stream.js. */
export function piece(p, more = {}) {
  const v0 = singer(p.sex, p.who, more), v = forSong({ ...v0, up: 0 }, p.notes), out = new Float32Array(Math.ceil((p.b - p.a + .5) * 44100)), sounds = [], W = p.notes; let k = 0;
  for (let i = 0, j = 1; i < W.length; i = j++, k++) { while (j < W.length && (W[j].t - W[j - 1].t - W[j - 1].d < .3 || W[j].t - W[i].t < 3)) j++;
    const part = W.slice(i, j), rest = i ? W[i].t - W[i - 1].t - W[i - 1].d : 9, t0 = part[0].t - .6, notes = part.map((n, q) => ({ ...(!q && { rest }), ...(n.held && { held: true }), ...(n.inner && { inner: true }), ...(q && n.t - part[q - 1].t - part[q - 1].d < .45 && n.line === part[q - 1].line && { quiet: true }), heavy: n.heavy, arc: .35, ph: n.ph, vel: .85, t: n.t - t0, d: n.d, key: n.key })), V = { ...v, seed: v.seed + k * 7 + (more.dice ?? 0) }, P = plan(notes, V), x = pulseVoice(P, V).x, at = Math.round(t0 * 44100);
    for (let q = Math.max(0, -at); q < x.length && q + at < out.length; q++) out[q + at] += x[q]; let g = 0; const put = (n, ph, kind) => { const s = P.segs[g++]; sounds.push([n, ph, +(s.t0 + t0).toFixed(4), +(s.t1 + t0).toFixed(4), kind]); };
    P.notes.forEach((n, q) => { const s = part[q].syl; n.on.forEach(c => put(s, c.by, c.f ? 'f' : c.asp ? 'h' : c.av ? 'v' : '-')); if (n.head === n) put(s, 'vowel', 'V'); n.co.forEach(c => put(s, c.ph, c.f ? 'f' : c.asp ? 'h' : c.av ? 'v' : '-')); }); if (g !== P.segs.length) throw Error('sounds do not add up'); }
  return { x: out, sounds };
}
/** Lines of English songs of the radio, as sounds and as notes: `n` songs for women and as many for men. node same-words.mjs pool */
async function pool(n) {
  const R = '../../radio/v2/', { artist } = await import(R + 'artist.js'), { disc } = await import(R + 'catalogue.js'), { compose } = await import(R + 'compose.js'), out = [], got = { women: 0, men: 0 };
  for (let i = 0; i < 9000 && Math.min(got.women, got.men) < n; i++) { const id = '_same ' + i, a = artist(id).singer; if (a?.way !== 'words') continue; const sex = a.body === 'man' ? 'men' : 'women'; if (got[sex] >= n) continue; const x = disc(id, 1).songs.find(s => s.options.voice); if (!x) continue; const s = compose(x.options), spb = 60 / s.bpm, had = new Set(); if (!s.words?.length) continue; got[sex]++;
    s.info.lines.forEach((l, k) => { if (had.has(l.text) || l.text === 'Ah') return; had.add(l.text); const to = s.info.lines[k + 1]?.t ?? 1e9, W = s.words.filter(w => w.t >= l.t - .01 && w.t < to - .01), syl = [], notes = []; let word = 0; for (const w of W) { const p = w.ph.split(' '); if (w.text === '- ' && syl.length) syl.at(-1).ph.push(...p.slice(1)); else { const o = syl.at(-1); if (o?.end) word++; syl.push({ ph: p, heavy: w.heavy ? 1 : 0, first: !o || o.end, end: w.text.endsWith(' '), word }); } notes.push({ t: +((w.t - l.t) * spb).toFixed(4), d: +(w.d * spb).toFixed(4), key: w.key + (sex === 'men' ? 0 : 12), syl: syl.length - 1, held: w.text === '- ' }); }
      const words = l.text.toUpperCase().replace(/[^A-Z' -]/g, '').split(/[ -]+/).filter(Boolean); if (words.length === word + 1) out.push({ sex, song: id, words, syl, notes }); }); }
  return out;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  if (process.argv[2] === 'pool') { fs.writeFileSync(HOME + 'pool.json', JSON.stringify(await pool(+process.argv[3] || 60))); process.exit(); }
  const flac = (x, f) => { let pk = 0; for (const y of x) pk = Math.max(pk, Math.abs(y)); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', '-', '-ar', '16000', '-sample_fmt', 's16', f], { input: Buffer.from(x.map(y => y * .8 / pk).buffer) }); };
  if (process.argv[2] === 'try') {   // for tools/typical/same_try.py: many changes, some singers, both sets of pieces. node same-words.mjs try <file> <part/of>
    const { ways, singers, sets } = JSON.parse(fs.readFileSync(process.argv[3])), [part, of] = process.argv[4].split('/').map(Number), L = sets.flatMap(set => JSON.parse(fs.readFileSync(HOME + (set === 'same' ? '' : set + '/') + 'pieces.json')).filter(p => singers.includes(p.singer)).map(p => [set, p])); let i = 0;
    for (const [name, more] of Object.entries(ways)) for (const [set, p] of L) { if (i++ % of !== part - 1) continue; const dir = `${HOME}try/${name}/${set}/`; fs.mkdirSync(dir, { recursive: true }); flac(piece(p, more).x, `${dir}${p.id}.flac`); } process.exit();
  }
  const [way, share = '1/1', json = '{}'] = process.argv.slice(2), [part, of] = share.split('/').map(Number), more = JSON.parse(json), dir = `${HOME}${way}/`; fs.mkdirSync(dir, { recursive: true }); if (part === 1) fs.writeFileSync(dir + 'more.json', json);
  JSON.parse(fs.readFileSync([dir, HOME].map(d => d + 'pieces.json').find(f => fs.existsSync(f)))).forEach((p, i) => { if (i % of !== part - 1 || more.only && !more.only.includes(p.singer)) return; const { x, sounds } = piece(p, more); flac(x, `${dir}${p.id}.flac`); fs.writeFileSync(`${dir}${p.id}.json`, JSON.stringify(sounds)); });
}
