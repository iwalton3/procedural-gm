// squeeze(code): the same JavaScript without comments and needless space. No names are changed, so an error in it can still be read. A tokenizer and nothing more: test/tts.test.js holds the squeezed voice against the source, sample for sample.
const WORD = /[\w$\u0080-\uffff]/, BEFORE_REGEX = /^(return|typeof|case|in|of|new|delete|void|throw|else|do|instanceof|yield|await)$/;
export function tokens(code) {
  const out = []; let i = 0, last = null; const put = (kind, to) => { const text = code.slice(i, to); i = to; const t = { kind, text }; out.push(t); if (kind !== 'space') last = t; };
  const quoted = (i, q) => { for (i++; code[i] !== q; i++) { if (i >= code.length) throw Error('a string without an end'); if (code[i] === '\\') i++; } return i + 1; };
  /** The end of a template, with whatever stands inside ${ } of it. */
  const template = i => { for (i++; code[i] !== '`'; i++) { if (i >= code.length) throw Error('a template without an end'); if (code[i] === '\\') i++; else if (code[i] === '$' && code[i + 1] === '{') { let deep = 1; for (i += 2; ; i++) { const c = code[i]; if (c === '{') deep++; else if (c === '}') { if (!--deep) break; } else if (c === '`') i = template(i) - 1; else if (c === "'" || c === '"') i = quoted(i, c) - 1; else if (i >= code.length) throw Error('a template without an end'); } } } return i + 1; };
  while (i < code.length) { const c = code[i], d = code[i + 1];
    if (/\s/.test(c)) { let j = i; while (/\s/.test(code[j] ?? '')) j++; put('space', j); }
    else if (c === '/' && d === '/') { let j = code.indexOf('\n', i); const to = j < 0 ? code.length : j; out.push({ kind: 'space', text: ' ', raw: to - i }); i = to; }
    else if (c === '/' && d === '*') { const j = code.indexOf('*/', i) + 2; out.push({ kind: 'space', text: code.slice(i, j).includes('\n') ? '\n' : ' ', raw: j - i }); i = j; }
    else if (c === "'" || c === '"') put('string', quoted(i, c)); else if (c === '`') put('template', template(i));
    else if (c === '/' && (!last || last.kind === 'sign' && !/^[)\]}]$/.test(last.text) || last.kind === 'word' && BEFORE_REGEX.test(last.text))) { let j = i + 1, set = false; for (; set || code[j] !== '/'; j++) { if (code[j] === '\n' || j >= code.length) throw Error('a pattern without an end: ' + code.slice(i, i + 40)); if (code[j] === '\\') j++; else if (code[j] === '[') set = true; else if (code[j] === ']') set = false; } j++; while (/[a-z]/.test(code[j] ?? '')) j++; put('regex', j); }
    else if (WORD.test(c) || c === '.' && /\d/.test(d ?? '')) { let j = i + 1; while (WORD.test(code[j] ?? '') || code[j] === '.' && /^[\d.]/.test(code.slice(i, i + 1)) && /^[\d.][\d_.]*$/.test(code.slice(i, j + 1)) || /[+-]/.test(code[j] ?? '') && /^[\d.][\d._]*e$/i.test(code.slice(i, j))) j++; put('word', j); }
    else put('sign', i + 1); }
  return out;
}
export function squeeze(code) {
  let out = '', gap = '', prev = null; for (const t of tokens(code)) {
    if (t.kind === 'space') { gap = gap === '\n' || t.text.includes('\n') ? '\n' : ' '; continue; }
    if (gap && prev) { const a = out.at(-1), b = t.text[0], safe = prev.kind === 'sign' && /[{(\[,;=&|?:<>*%^!~]/.test(a) || t.kind === 'sign' && /[)\],;?:=&|*%^<>}]/.test(b) || t.kind === 'sign' && b === '.' && prev.kind !== 'word'; if (gap === '\n' ? !safe : WORD.test(a) && WORD.test(b) || /[+-]/.test(a) && a === b || a === '/' && (b === '/' || WORD.test(b)) || prev.kind === 'word' && /^[\d.]/.test(prev.text) && b === '.') out += gap; }
    out += t.text; prev = t; gap = '';
  }
  return out;
}
/** code without the bodies of these functions, which stand at the beginning of a line. Whoever calls one all the same is told so. */
export function without(code, names) {
  for (const name of names) {
    const head = code.match(new RegExp(`^(export )?function ${name}\\(`, 'm')); if (!head) throw Error('no function ' + name); const from = head.index + (head[1]?.length ?? 0); let to = from, open = 0;
    for (const t of tokens(code.slice(from))) { to += t.raw ?? t.text.length; if (t.kind !== 'sign') continue; if (/[({[]/.test(t.text)) open++; else if (/[)}\]]/.test(t.text) && !--open && t.text === '}') break; }   // the first } at the level of the name ends it; what stands in ( ) before it does not count
    code = `${code.slice(0, from)}function ${name}() { throw Error('tts.js is without ${name}()'); }${code.slice(to)}`;
  }
  return code;
}
