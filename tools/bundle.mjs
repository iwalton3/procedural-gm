// Joins modules of src/ into one classic script. Each becomes a function that returns what the others import from it, so private names cannot clash.
// bundle(['dsp', ..., 'index'], { index: ['render'] }): modules in the order they depend on each other, and what to leave visible at the end.
import fs from 'node:fs';
export const ENGINE = ['kernels', 'fast', 'dsp', 'instruments', 'grand', 'solo', 'struck', 'drums', 'kit', 'club', 'dance', 'rack', 'analog', 'station', 'plan', 'hiss', 'pulse-voice', 'singer', 'garage', 'guitars', 'index'];
export function bundle(mods, show) {
  const text = mods.map(f => fs.readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8')), uses = Object.fromEntries(mods.map(m => [m, new Set(show[m] || [])]));
  for (const t of text) for (const [, names, m] of t.matchAll(/^import \{ (.*?) \} from '\.\/(.*?)\.js';/gm)) names.split(', ').forEach(n => uses[m].add(n));
  const out = mods.map((m, i) => `// ---- ${m}.js\nconst { ${[...uses[m]].join(', ')} } = (() => {\n${text[i].replace(/^import .*$/gm, '').replace(/^export \{.*\};$/gm, '').replace(/^export /gm, '')}\nreturn { ${[...uses[m]].join(', ')} };\n})();`).join('\n');
  if (/<\/script/i.test(out)) throw Error('script tag in the source'); return out;
}
