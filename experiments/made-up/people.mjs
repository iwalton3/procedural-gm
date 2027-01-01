// node experiments/made-up/people.mjs   puts experiments/made-up/space.json, the space of the people, into the radio: radio/v2/people.js
import fs from 'node:fs'; const T = JSON.parse(fs.readFileSync(new URL('space.json', import.meta.url))); if (T.who) throw Error('a table that still knows its people one by one'); const s = JSON.stringify(T); if (/['\\]/.test(s)) throw Error('needs escaping');
fs.writeFileSync(new URL('../../radio/v2/people.js', import.meta.url), `// Made by experiments/made-up/people.mjs, do not edit. How 2,304 made-up people move their mouths, and how they differ: means and spreads, nobody in particular (docs/research/made-up-voices.md).
import { PEOPLE } from '../../src/mouths.js';
PEOPLE.table = JSON.parse('${s}');
/** The three kinds of people in it. */
export const KINDS = PEOPLE.table.kinds;
`); console.log('radio/v2/people.js', (s.length / 1024).toFixed(0), 'KB');
