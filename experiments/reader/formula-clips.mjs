// node experiments/reader/formula-clips.mjs <out folder> [seed, 5] [text ...]   pairs for a blind page: the small network against its rules (formula.mjs), same voice, same person, same text, equally loud: <text>-<voice>-<0 the network, 1 the rules>.mp3. Only who says how long, how high, how loud and where to pause is another one: the mouth is that of the page talk/ in both, which for Warm is our own. The dice cannot be the same ones: two readings of one person, not one reading twice. --older: also 2, score() of src/speak.js, which knows no loudness. SIGNS: two texts of the first page whose questions fell as in a textbook; that lost and is gone (commit 0339ad1 has it). ASKED and WHO_ASKS: the second round
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import { tmpdir } from 'node:os'; import { SR } from '../../src/dsp.js'; import { score, utter } from '../../src/speak.js'; import { made } from '../../src/reader.js'; import { READER } from '../../src/reader-model.js'; import { writeWav } from '../../tools/wav.mjs'; import { ear } from '../../listening/voice2/make.mjs'; import { voices } from '../speaking/reader.mjs'; import { read } from './formula.mjs'; import { recited } from '../../src/reader-rules.js'; import { MOUTH } from '../../src/mouth-model.js';
const A = process.argv.slice(2), older = A.includes('--older'), [OUT, seed = '5', ...want] = A.filter(a => a !== '--older'), PAD = .5;
/** As the page has them: middle of the voice, kind for the network, its mouth or ours. */
const WHO = { warm: [56, { kind: 1, moves: false }], bright: [62, { kind: 2, moves: true }], soft: [56, { kind: 1, moves: true }], deep: [45, { kind: 0, moves: true }] };
export const TEXTS = {
  ferry: ['deep', 'Is the ferry running today? The board says yes, but the captain is still at breakfast.'],
  picnic: ['bright', 'We packed bread, cheese, a melon and two spoons. Who forgot the knife?'],
  key: ['soft', 'If the green door is locked, try the window. You did bring the key?'],
  goat: ['warm', 'Nobody told me about the goat. It ate the curtains, the calendar and half of my hat.'],
  clock: ['bright', 'Did you wind the clock in the hall? It stopped at four, and nobody noticed until dinner.'],
  bridge: ['deep', 'Walk to the bridge, count the boats, and come straight back. Can you do that for me?'],
};
export const SIGNS = {
  salad: ['bright', 'Would you like the soup or the salad? The salad is mostly onions.'],
  museum: ['deep', 'At what time does the museum open? I want to be the first one in.'],
};
/** The second round: 0 the network, 1 its lengths with the rest from the rules, questions that always go up and commas that are always heard. */
export const ASKED = {
  scarf: ['warm', 'I cannot find the blue scarf. Did somebody put it in the wash?'],
  spoon: ['deep', 'We need flour, eggs, butter and a very large spoon. Do we have a spoon?'],
  yellow: ['bright', 'The neighbours have painted their door yellow. Is that allowed? I rather like it.'],
  shoes: ['soft', 'Sit down, take your shoes off, and tell me everything. Was it raining in the north as well?'],
  tram: ['deep', 'The last tram leaves at nine, the first one at five. In between, you can walk.'],
};
/** 0 like 1 above, 1 the same, and questions with who, what, where go up as well. */
export const WHO_ASKS = {
  pigeon: ['warm', 'Who left the window open? There is a pigeon on the stove.'],
  hat: ['bright', 'Where did you find that hat? It looks like a cake.'],
  ladder: ['soft', 'Why is there a ladder in the bath? Never mind, I do not want to know.'],
};
/** The third: the network against itself with asks: true of made(). With yes/no questions the seed is the first one from the given one on with which 0 does not go up, or there is nothing to compare. */
export const GOES_UP = {
  soup: ['deep', 'Is there any soup left? I came all the way from the harbour.'],
  piano: ['bright', 'Who put the piano in the garden? It has been raining since Monday.'],
  curtains: ['warm', 'Where are the purple curtains? They looked smaller in the shop.'],
  bakery: ['soft', 'When does the bakery close? I promised my aunt a loaf of rye.'],
};
/** The fourth: 0 the network, 1 the rules with lengths of their own, dice for the steps of the tune (steps) and questions that go up. Where the text asks, the seed is the first one with which the network goes up by itself: asks has an answer of its own to wait for. */
export const STAIRS = {
  bees: ['deep', 'The man at the lighthouse keeps bees, and on Sundays he sells the honey from a wheelbarrow. Would you like a jar?'],
  parcel: ['warm', 'There is a parcel for you in the kitchen. It is heavy, it smells of oranges, and it has no stamp.'],
  geese: ['soft', 'Turn left at the bakery, cross the little bridge, and do not talk to the geese.'],
  mice: ['bright', 'Is this your umbrella? It was under the table all winter, and now it has a family of mice in it.'],
  choir: ['deep', 'The choir meets on Thursday, not on Wednesday. Last week, only the piano came.'],
  soap: ['bright', 'My uncle collects soap. He has four hundred pieces, and he has never used one of them.'],
};
/** The fifth: 0 the network after the repair of its quiet phrases, 1 the rules with questions as they are taught; every sound as loud as the reading says in both (level). Dice as they fall. */
export const SHAPES = {
  parrot: ['deep', 'Who taught the parrot to sing? It only knows the second verse.'],
  canoe: ['bright', 'Is there any room in the canoe? I can hold the lamp, the map and the dog.'],
  scissors: ['warm', 'Where do you keep the good scissors? I looked in the drawer, under the bed and behind the clock.'],
  cinnamon: ['soft', 'Did the baker open early today? The whole street smells of cinnamon.'],
  lift: ['deep', 'The old lift stops between the floors, so take the stairs. There are ninety of them, and the last one squeaks.'],
};
/** With it: the network against itself, 1 with level. The seed is the one of twenty whose loudness strays furthest from the reading in 0. */
export const LEVELS = {
  heron: ['bright', 'Every morning a heron stands on our roof. Nobody knows what it is waiting for.'],
  matches: ['deep', 'My brother builds tiny bridges out of matches. The longest one goes from his desk to the window.'],
};
/** Half steps from the middle of the last heavy vowel of the first question to the end of its last sound with a voice. */
const rise = L => { const p = L.find(x => x.end === '?'), y = t => p.curve.reduce((a, c) => Math.abs(c[0] - t) < Math.abs(a[0] - t) ? c : a)[1], v = p.notes.findLast(x => x.heavy).phones.find(x => /^[AEIOU]/.test(x[0])), e = p.notes.flatMap(x => x.phones).findLast(x => !/^(P|T|K|CH|F|TH|S|SH|HH)$/.test(x[0])); return y(e[2] - .1 * (e[2] - e[1])) - y((v[1] + v[2]) / 2); };
/** The mouth: the network reads the same twice, every sound as loud as the reading says in both (level): 0 the mouth of the second network, 1 ours. A rematch of "Four small texts" of 30 December, which that network won 3 : 1 because ours was "mostly harmonic": its loudness was counted twice then, and its hisses were 4 to 7 dB softer against the voice. Dice as they fall. */
export const MOUTHS = {
  snow: ['bright', 'The first snow fell on the harbour this morning. The gulls are not impressed.'],
  cheese: ['bright', 'She sells six kinds of cheese, and she has a story about each of them.'],
  sofa: ['soft', 'Put the sofa by the window, please. Then sit down and watch the ships with me.'],
  fox: ['soft', 'A fox crossed the street in front of us, stopped, and looked at its own shadow.'],
  choice: ['deep', 'This is the last chance to choose a chair. The short one is yours, I suppose.'],
  forest: ['deep', 'Half of the forest is older than the village. Nobody has ever counted the rest.'],
};
/** Our own mouth after six faults were mended (beside of utter(), docs/research/beside.md), read as the pages read since 31 December 2026: 1 that; 0 our mouth as it is (MENDED) or the one of the network (AGAINST). Texts made for what changes most: two of a sound in a row, S before T, S behind K, K before T, F, a tapped T. */
export const MENDED = {
  boots: ['warm', 'It\u2019s still dark at six, and Nina looked for her boots first.'],
  stew: ['bright', 'It\u2019s still too hot to eat. Put the lid back on and wait ten minutes.'],
  street: ['soft', 'The street is quiet tonight, and the last shop has closed.'],
  tools: ['deep', 'Take the small screws first, and keep them in a cup.'],
};
export const AGAINST = {
  coats: ['bright', 'Max looked for his coat, and Nina looked for her keys.'],
  tea: ['soft', 'Cold tea tastes fine if you forget that it was hot.'],
  tree: ['deep', 'They cut back the old tree, and now the kitchen has more light.'],
};
/** The edges of a phrase (rims, docs/research/rims.md), after "excessive fade in and out at the beginning and ends of vocal activity": 1 our mended mouth with rims; 0 the same without (RIMMED) or the mouth of the network (EDGED). Texts with stops and open vowels where a phrase ends. */
export const RIMMED = {
  attic: ['warm', 'Take the lamp up to the attic. The dog is asleep on the top step.'],
  bucket: ['deep', 'Bring a bucket and a cloth. The pipe under the sink has a leak.'],
  ticket: ['bright', 'Keep the ticket in your pocket. You will need it on the way back.'],
};
export const EDGED = {
  bike: ['deep', 'The car would not start, so we took the bike. It was a good ride, and nobody got wet.'],
  bench: ['deep', 'Paint the bench first, and the gate after that. Both should be dry by tonight.'],
  letter: ['bright', 'The letter came today. I read it twice, and I still do not know who wrote it.'],
  fire: ['soft', 'Put some wood on the fire, and close the door. Tomorrow it will snow.'],
};
/** dB by which the step in loudness between two neighbouring vowels of a phrase is at most another one than the reading asks for. */
const strays = (L, who, key) => Math.max(...L.map(p => { const { x, at } = utter(p, voices[who], { key, joins: true, taps: true, tip: true }), near = t => p.loud.reduce((a, c) => Math.abs(c[0] - t) < Math.abs(a[0] - t) ? c : a)[1], V = p.notes.flatMap(n => n.phones).filter(s => /^[AEIOU]/.test(s[0])).map(([, a, b]) => { let e = 0, m = 0; for (let i = Math.round((p.t0 - at + a + .2 * (b - a)) * SR); i < (p.t0 - at + b - .2 * (b - a)) * SR; i++, m++) e += x[i] ** 2; return 10 * Math.log10(e / m + 1e-12) - near((a + b) / 2); }); return Math.max(0, ...V.slice(1).map((v, i) => Math.abs(v - V[i]))); }));
if (process.argv[1]?.endsWith('formula-clips.mjs')) { fs.mkdirSync(OUT, { recursive: true }); for (const [id, [who, text]] of Object.entries({ ...TEXTS, ...ASKED, ...WHO_ASKS, ...GOES_UP, ...STAIRS, ...SHAPES, ...LEVELS, ...MOUTHS, ...MENDED, ...AGAINST, ...RIMMED, ...EDGED })) {
  if (want.length && !want.includes(id)) continue; const [key, how] = WHO[who], o = { ...how, person: 5, seed: +seed };
  const sure = { ...o, model: READER, sure: true, lengths: true }, ways = id in GOES_UP ? (() => { while (rise(made(READER, text, { ...o, moves: false })) > 0) o.seed++; return [false, true].map(asks => { const L = made(READER, text, { ...o, asks }); console.log(id, 'seed', o.seed, asks, 'rise', rise(L).toFixed(1)); return L; }); })() : id in MENDED || id in AGAINST || id in RIMMED || id in EDGED ? [recited(id in AGAINST || id in EDGED ? MOUTH : null, text, { kind: how.kind, person: 5, seed: +seed }), recited(null, text, { kind: how.kind, person: 5, seed: +seed })] : id in MOUTHS ? [made(READER, text, o), made(READER, text, { ...o, moves: false })] : id in SHAPES ? [made(READER, text, o), read(text, { ...o, model: READER, sure: true, steps: true, taught: true })] : id in LEVELS ? (() => { const all = Array.from({ length: 20 }, (_, k) => made(READER, text, { ...o, seed: o.seed + k })), off = all.map(L => strays(L, who, key)), k = off.indexOf(Math.max(...off)); console.log(id, 'seed', o.seed + k, 'furthest from the reading', off[k].toFixed(1), 'dB, middle of twenty', off.slice().sort((a, b) => a - b)[10].toFixed(1)); return [all[k], all[k]]; })() : id in STAIRS ? (() => { while (text.includes('?') && rise(made(READER, text, { ...o, moves: false })) < 1.5) o.seed++; console.log(id, 'seed', o.seed); return [made(READER, text, o), read(text, { ...o, model: READER, sure: true, who: true, steps: true })]; })() : id in ASKED ? [made(READER, text, o), read(text, sure)] : id in WHO_ASKS ? [read(text, sure), read(text, { ...sure, who: true })] : [made(READER, text, o), read(text, { ...o, model: READER }), ...(older ? [score(text, { seed: +seed })] : [])];
  const clips = ways.map((L, k) => { const out = new Float32Array(Math.ceil((L.at(-1).t0 + L.at(-1).secs + 1.4) * SR)); for (const p of L) { const { x, at } = utter(p, voices[who], { key, joins: true, taps: true, tip: true, beside: id in RIMMED || id in EDGED ? k === 1 ? { rims: true } : id in RIMMED : k === 1 && (id in MENDED || id in AGAINST), level: who === 'warm' || id in SHAPES || id in MOUTHS || id in MENDED || id in AGAINST || id in RIMMED || id in EDGED || id in LEVELS && k === 1 }), a = Math.round((at + PAD) * SR); for (let i = Math.max(0, -a); i < x.length && i + a < out.length; i++) out[i + a] += x[i]; }
    const g = 10 ** (-19 / 20) / ear(out, out); let pk = 0; for (let i = 0; i < out.length; i++) pk = Math.max(pk, Math.abs(out[i] *= g)); if (!Number.isFinite(pk) || !pk) throw Error(`${id} ${who} ${k}: silent`); return { out, pk }; }), low = Math.min(1, .98 / Math.max(...clips.map(c => c.pk)));      // one too high: all of them softer
  for (const [k, { out, pk }] of clips.entries()) { for (let i = 0; i < out.length; i++) out[i] *= low; const wav = `${tmpdir()}/formula-${process.pid}.wav`; writeWav(wav, out, out); execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-b:a', '192k', `${OUT}/${id}-${who}-${k}.mp3`]); fs.unlinkSync(wav); console.log(id, who, k, `${(out.length / SR).toFixed(1)} s, peak ${(pk * low).toFixed(2)}, loudness ${(20 * Math.log10(ear(out, out))).toFixed(2)}`); }
} }
