// node experiments/reader/one.mjs [text]   the example of pack.py: its words as the model sees them, or the text itself
import { clauses } from '../../src/read.js'; const T = 'Did you hear that? Not the red one, the blue one.';
console.log(JSON.stringify(process.argv[2] ? T : clauses(T).flatMap(c => c.words.map((w, i) => ({ t: w.text.toLowerCase(), s: w.small ? 1 : 0, y: w.syl.map(s => [s.heavy, ...s.ph]), e: i === c.words.length - 1 ? c.end : '', ...(c.wh && { w: 1 }) })))));
