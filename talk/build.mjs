// node talk/build.mjs -> talk/dist/talk.html, "Read by nobody": any English text, read aloud by the four singers of the instrument page (src/speak.js) as the rules of src/reader-rules.js read it. One file. And out/site/talk/index.html, the same for the website, beside the radio (radio/build.mjs). And dist/tts.js, the voices for other people's pages (talk/tts.js, docs/tts.md), on the website as talk/tts.js
import fs from 'node:fs'; import { bundle } from '../tools/bundle.mjs'; import { forPage } from '../tools/singers.mjs'; import { PRIVATE } from '../tools/private.mjs'; import { squeeze, without } from '../tools/squeeze.mjs';
const root = new URL('../', import.meta.url), read = p => fs.readFileSync(new URL(p, root), 'utf8'), songs = Object.fromEntries(await Promise.all(['daisy', 'formula', 'ballad', 'moon'].map(async n => [n, await import(`../src/${n}.js`)]))), { voices } = forPage(songs), V = Object.fromEntries(['bright', 'warm', 'soft', 'deep'].map(k => [k, voices[k]]));
const ENGINE = ['kernels', 'fast', 'dsp', 'inflect', 'taught', 'plan', 'hiss', 'mouths', 'pulse-voice', 'read-rules', 'read', 'reader', 'reader-rules', 'speak'], synth = bundle(ENGINE, { 'reader-rules': ['recited'], speak: ['utter'], mouths: ['PEOPLE'] }) + '\n' + read('radio/v2/people.js').match(/^PEOPLE\.table = .*$/m)[0];
let page = read('talk/page.html'); for (const [k, v] of Object.entries({ SYNTH: synth, VOICES: JSON.stringify(V) })) { if (page.split(`/*${k}*/`).length !== 2) throw Error('no slot ' + k); page = page.replace(`/*${k}*/`, () => v); }
const put = (to, head, foot) => { let html = page; for (const [k, v] of [['<!--SITE HEAD-->\n', head], ['<!--SITE FOOT-->\n', foot]]) { if (html.split(k).length !== 2) throw Error('no slot ' + k); html = html.replace(k, () => v); } if (PRIVATE.test(html.replace(/https:\/\/(github\.com\/iwalton3|iwalton3\.github\.io)\/procedural-gm/g, ''))) throw Error('a name or a path in ' + to); const f = new URL(to, root); fs.mkdirSync(new URL('./', f), { recursive: true }); fs.writeFileSync(f, html); console.log(to, (html.length / 1024).toFixed(0), 'KB'); };
put('talk/dist/talk.html', '', ''); put('out/site/talk/index.html', '<link rel="icon" href="../icon.svg" type="image/svg+xml">\n', '<p>From the same workshop: <a href="../">Numbers station</a>, a radio that never repeats itself. <a href="https://github.com/iwalton3/procedural-gm">The source is on GitHub.</a></p>\n<p><b>Take the voices with you.</b> <a href="tts.js" download>tts.js</a> is all four of them in one file, for a page of your own: <code>const voice = tts.voice(\'warm\'); await voice.say(\'Good evening.\');</code> <a href="https://github.com/iwalton3/procedural-gm/blob/main/docs/tts.md">How to use it</a></p>\n');
// ---- tts.js
const CMU = read('src/read-rules.js').split('\n').filter(l => l.startsWith('//')).slice(1).map(l => l.replace(/^\/\/ ?/, '')).join('\n'), HEAD = `/*! tts.js: four English voices, computed by formulas. No recordings, no neural network, nothing to load.
  const voice = tts.voice('warm'); await voice.say('Good evening.');
How to use it, and the source: https://github.com/iwalton3/procedural-gm (docs/tts.md)
SPDX-License-Identifier: AGPL-3.0-only OR MIT

${read('dist/tts.LICENSE').match(/^MIT License[\s\S]*/m)[0].trim()}

Or, if you like it better: the GNU Affero General Public License, version 3 only.

How words are pronounced: ${CMU}
*/
`, library = read('talk/tts.js');
/** What no reading ever runs, so it stays out of this file: how a singer shapes a note and a line (inflect, taught, wandering), the networks that once read, and trials that are off. And what the four have set for singing only: vibrato, scoops, how they reach for a high note. test/tts.test.js holds the file against the source. */
const CUT = { inflect: 'phrases inflect', taught: 'leanings taught', mouths: 'wandering nosed', hiss: 'roomy', speak: 'score', reader: 'flow drawn mouthed moving' }, SUNG = { '': 'title light breath engine husky veiled bright crisp full sheen ring hollow hum spread hush chest push vowels most keep from air glare hole throat differ mouth2 slides begins sighs typical', habits: 'long w z lead scoop depth delay grow rate drift flutter sighing pace firm climb level hold late bend drop wave', mouths: 'sung climb alive effort starts slow longer opens front throat' };
const less = (o, names) => Object.fromEntries(Object.entries(o).filter(([k]) => !names.split(' ').includes(k))), SAID = Object.fromEntries(Object.entries(V).map(([k, v]) => [k, { ...less(v, SUNG['']), habits: less(v.habits, SUNG.habits), mouths: less(v.mouths, SUNG.mouths) }]));
const small = bundle(ENGINE, { 'reader-rules': ['recited'], speak: ['utter'], mouths: ['PEOPLE'] }, (m, t) => CUT[m] ? without(t, CUT[m].split(' ')) : t) + '\n' + read('radio/v2/people.js').match(/^PEOPLE\.table = .*$/m)[0];
 if (library.split('/*ENGINE*/').length !== 2) throw Error('no slot ENGINE in talk/tts.js');
const tts = HEAD + squeeze(library.replace('/*ENGINE*/', () => `${small}\nconst VOICES = ${JSON.stringify(SAID)};`)) + '\n'; if (PRIVATE.test(tts.replace(/iwalton3 \(https|github\.com\/iwalton3\/procedural-gm/g, ''))) throw Error('a name or a path in tts.js');
for (const to of ['dist/tts.js', 'out/site/talk/tts.js']) { fs.writeFileSync(new URL(to, root), tts); console.log(to, (tts.length / 1024).toFixed(0), 'KB'); }
