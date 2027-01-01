// The artists of these experiments, and what is left of one when only the taste, the habits or the equipment is switched on.
import { album, artist } from '../../radio/v2/artist.js';
export const only = (who, part) => part === 'all' ? who : { ...who, taste: undefined, habits: undefined, gear: undefined, [part]: who[part] };
export const PARTS = ['all', 'taste', 'habits', 'gear'];
export const people = n => Array.from({ length: n }, (_, i) => artist('maker' + i));
export { album, artist };
