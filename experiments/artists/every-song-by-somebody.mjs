// node --import ./experiments/artists/every-song-by-somebody.mjs --test radio/test/compose.test.js   the radio's own tests, with every song by an artist: each seed gets another one, on one of their albums.
// ARTISTS=20 for so many different ones, PART=habits (or taste, gear) for artists who have nothing else.
import { registerHooks } from 'node:module';
const HERE = import.meta.url, REAL = new URL('../../radio/v2/compose.js', HERE).href, OURS = new URL('./compose-by-somebody.mjs', HERE).href;
registerHooks({ resolve(what, from, next) { const o = next(what, from); return o.url === REAL && /radio\/(test\/|rules\.mjs|measure\.mjs)/.test(from.parentURL ?? '') ? { ...o, url: OURS } : o; } });
