// What no built page may contain: PRIVATE.test(html). Names that must not even stand in this file are in refs/private-words.txt, one a line, which is never committed.
import fs from 'node:fs'; const own = new URL('../refs/private-words.txt', import.meta.url), more = fs.existsSync(own) ? fs.readFileSync(own, 'utf8').split('\n').map(w => w.trim()).filter(Boolean).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) : [];
export const PRIVATE = new RegExp(['izzie', 'iwalton', '/home/', '/working/', ...more].join('|'), 'i');
