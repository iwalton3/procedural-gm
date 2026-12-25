// node radio/build.mjs -> radio/dist/radio.html, the whole radio in one file: the engine from src/ (through tools/bundle.mjs), these modules, and page.html.
// The code is one function, radio(), that the page calls itself and also puts into a worker as text.
import fs from 'node:fs'; import { bundle, ENGINE } from '../tools/bundle.mjs';
const HERE = new URL('./', import.meta.url), MODS = ['theory', 'harmony', 'melody', 'band', 'title', 'genres', 'balance', 'compose', 'finish', 'code', 'room'], FROM = { dsp: ['SR', 'rng', 'clamp'], kit: ['drummer'], score: ['rubato'], stream: ['Stream'] };
const names = t => [...t.matchAll(/^export (?:const|function|class) (?:\{ (.*?) \}|(\w+))/gm)].flatMap(m => (m[1] ?? m[2]).split(', ')).concat([...t.matchAll(/^export \{ (.*?) \};/gm)].flatMap(m => m[1].split(', '))), more = t => [...t.matchAll(/^export const .*$/gm)].flatMap(l => [...l[0].matchAll(/, ([A-Z]+) = /g)].map(m => m[1]));   // `export const A = 1, B = 2`
export function code() {
  const own = MODS.map(m => { const t = fs.readFileSync(new URL(m + '.js', HERE), 'utf8'), out = [...new Set([...names(t), ...more(t)])]; for (const l of t.match(/^import .*$/gm) || []) if (!/^import \{ [\w, ]+ \} from '(\.\/|\.\.\/src\/)[\w-]+\.js';$/.test(l)) throw Error(`${m}.js: the bundler cannot read ${l}`);
    return `// ---- radio/${m}.js\nconst $${m} = (() => {\n${t.replace(/^import \{ (.*?) \} from '(\.\/|\.\.\/src\/)([\w-]+)\.js';$/gm, (_, n, dir, f) => { if (dir !== './' && n.split(', ').some(x => !FROM[f]?.includes(x))) throw Error(`add ${n} of ${f} to FROM`); return `const { ${n} } = $${dir === './' ? f : 'src'};`; }).replace(/^export \{.*\};$/gm, '').replace(/^export /gm, '')}\nreturn { ${out.join(', ')} };\n})();`; });
  const src = `const $src = (() => {\n${bundle([...ENGINE, 'fx', 'stream', 'score'], FROM)}\nreturn { ${Object.values(FROM).flat().join(', ')} };\n})();`, all = `function radio() {\n'use strict';\n${src}\n${own.join('\n')}\nreturn { ...$compose, ...$code, ...$finish, room: $room.room, SR: $src.SR };\n}`; if (/<\/script/i.test(all)) throw Error('script tag in the source'); return all;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const page = fs.readFileSync(new URL('page.html', HERE), 'utf8'), html = page.replace('/*CODE*/', () => code()), out = new URL('dist/radio.html', HERE); if (/izzie|iwalton|\/home\/|kotoko/i.test(html)) throw Error('a name or a path in the page'); fs.mkdirSync(new URL('./', out), { recursive: true }); fs.writeFileSync(out, html); console.log(`radio/dist/radio.html ${(html.length / 1024).toFixed(0)} KB`);
}
