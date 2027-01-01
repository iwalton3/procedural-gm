import { compose as plain } from '../../radio/v2/compose.js'; import { album, artist } from '../../radio/v2/artist.js'; import { dice } from '../../radio/v2/theory.js'; import { only } from './people.mjs';
export * from '../../radio/v2/compose.js';
const MANY = +(process.env.ARTISTS || 1e6), known = new Map();
export const compose = o => { const r = dice(`${o.seed}|who`), id = 'p' + r.int(1, MANY), a = known.get(id) ?? artist(id); known.set(id, a); const who = album(a, r.int(1, a.albums.length)); return plain({ ...o, who: { taste: process.env.PART ? only(who, process.env.PART) : who } }); };
