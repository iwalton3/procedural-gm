// Links bring what they brought on 30 December 2026: see ../frozen.mjs. If this fails, the change has to go behind a new code, not into frozen.json
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { look } from '../frozen.mjs';
const was = JSON.parse(fs.readFileSync(new URL('../frozen.json', import.meta.url))), [part, of] = (process.env.PART ?? '1/1').split('/').map(Number);
test('every link brings the songs it brought, note for note and word for word', () => { const now = look(part - 1, of), bad = Object.keys(now).filter(k => now[k] !== was[k]); assert.ok(Object.keys(now).length > 20); assert.deepEqual(bad, []); if (of === 1) assert.deepEqual(Object.keys(now).sort(), Object.keys(was).sort()); });
