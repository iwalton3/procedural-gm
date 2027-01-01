// The page is one function, put together from all modules by radio/build.mjs with rules of its own: no `import { a as b }`, for one. Tests that import the modules never see that.
import test from 'node:test'; import assert from 'node:assert/strict'; import { code } from '../../build.mjs';
test('the radio in one piece is a program', () => { const all = code(); assert.ok(all.length > 1e6); assert.doesNotThrow(() => new Function(all)); });
