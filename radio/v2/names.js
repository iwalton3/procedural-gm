// What artists are called, and how a name is an address.
// An id that begins with _ is a name: '_tea_ladys_winter_goldfish' is The Tea Lady's Winter Goldfish. Everything about somebody is drawn from their id, so whoever types the name finds the same artist, without a table, and a name that nobody has is somebody new.
// An id without it is from before (artist-fern-3-5): there the name was drawn like everything else. Those keep working. Every name that can be drawn also has a short code, by-k3f9x, worked out from where its words stand in the lists: so words are only ever added at the end of a list (64 at most), and patterns at the end (8 at most). That moves no artist, but the stations called radio-... draw their people from these lists and would meet others.
// Institutions and small jobs, in the spirit of title.js. No first names or surnames, never one word alone, and always something that belongs to a building: experiments/artists/names.mjs compares all of them with real bands.
const PLACE = 'Left Luggage|Ferry Office|Tram Depot|Ice Rink|Telephone Exchange|Weather Office|Garden Centre|Cloakroom|Bus Shelter|Laundrette|Platform Nine|Second Floor|Lost Property|Swimming Pool|Car Park|Staff Kitchen|Reading Room|Ticket Hall|Boiler House|Pier Pavilion|Night Ferry|Post Room|Pumping Station|Bowls Club|Sorting Office|Signal Box|Stationery Cupboard|Emergency Exit|Coat Check|Filing Cabinet'.split('|');
const GROUP = 'Choir|Quartet|Ensemble|Committee|Society|Orchestra|Trio|Brass Section|Department|Rehearsal|Evening Shift|Association|Dance Band|Subcommittee|Understudies|Caretakers|String Section|Reunion|Auxiliary|Singers'.split('|');
const SIDE = 'Upper|Lower|Old|New|Former|Temporary|Unofficial|Municipal|Seaside|Sunday|Winter|Second|Other|Amateur|Travelling|Combined'.split('|');
const OFFICE = 'Department of|Society for|Committee for|Bureau of|Friends of the|Ministry of|Institute of|Museum of|Campaign for|Inspectors of|Registry of|Evening Class in'.split('|'), KIND = 'Paper|Borrowed|Left|Spare|Folding|Unclaimed|Lost|Second-Hand|Overdue|Broken|Reserved|Unattended|Portable|Forgotten'.split('|'), OF = 'Cups|Ladders|Shoes|Keys|Chairs|Umbrellas|Curtain Rings|Coat Hangers|Garden Hoses|Helpings|Door Handles|Desk Fans|Tin Whistles|Gloves|Lighthouses|Elevators|Bicycle Lamps|Extension Leads|Teaspoons|Telephones|Trombones|Parcels'.split('|');
const JOB = 'Caretaker|Night Porter|Understudy|Lift Attendant|Lighthouse Keeper|Piano Tuner|Lollipop Lady|Ticket Inspector|Swimming Teacher|Substitute Organist|Stage Manager|Tea Lady|Projectionist|Museum Guard|Meter Reader|Ferry Pilot'.split('|'), THING = 'Umbrella|Fern|Ladder|Paper Crane|Snow Globe|Desk Fan|Goldfish|Tape Measure|Teaspoon|Bicycle Lamp|Folding Chair|Tuba|Raincoat|Trolley|Telephone|Filing Cabinet|Sandwich|Spirit Level|Barometer|Watering Can|Doorbell|Shoehorn|Whistle|Deckchair'.split('|'), COUNT = 'Two|Three|Four|Five|Seven|Nine|Eleven|Several'.split('|');
/** Two lists of words for stations that nobody has named (dial.js). */
export const STATIONS = [[...SIDE, ...KIND], [...THING, ...PLACE]];
const WHEN = 'after Midnight|before the Rain|at High Tide|in Late October|at Closing Time|without Electricity|under Repair|in August|on the Wrong Side|by Telephone|in the Small Hours|for One Night|after the Last Train|before Daylight|on a Weekday|during the Blackout|in First Snow|at Half Speed|with the Lights Off|Two Stops Away|in Another Town|past the Timetable|at Low Volume|until Morning'.split('|');
const plural = s => /Lady$|study$/.test(s) ? s.replace(/y$/, 'ies') : s + 's', an = s => (/^[AEIOU]/.test(s) ? 'an ' : 'a ') + s;
/** Every kind of name: how likely it is, and its lists. The last one is for people of genres that came later (LATEST in career.js): nobody draws it who does not ask for it, so all the others are met where they always were, and stay at home. */
export const NAMES = [[2, [PLACE, GROUP], (a, b) => `The ${a} ${b}`], [2.6, [SIDE, PLACE, GROUP], (a, b, c) => `The ${a} ${b} ${c}`], [2.4, [OFFICE, KIND, OF], (a, b, c) => `${a} ${b} ${c}`], [2.2, [COUNT, JOB, THING], (a, b, c) => `${a} ${plural(b)} and ${an(c)}`], [1.6, [JOB, SIDE.slice(9, 16), THING], (a, b, c) => `The ${a}'s ${b} ${c}`], [0, [[...THING.slice(0, 24), ...PLACE.slice(0, 30)], WHEN], (a, b) => `${a} ${b}`]];
const LATE = NAMES.at(-1);
export const named = (r, late) => { const [, lists, make] = late ? LATE : r.weigh(NAMES.map(x => [x, x[0]])); return make(...lists.map(l => r.pick(l))); };
const flat = s => String(s).normalize('NFD').replace(/[\u0300-\u036f'\u2019]/g, '').toLowerCase().replace(/&/g, ' and ').split(/[^a-z0-9]+/).filter(Boolean);
/** A name -> its id, or null. Capitals, accents, signs and The at the beginning do not matter. */
export const idOf = name => { const w = flat(name); while (w.length > 1 && w[0] === 'the') w.shift(); return w.length ? '_' + w.join('_').slice(0, 60).replace(/_$/, '') : null; };
export const isName = id => id[0] === '_';
let lately = null;
/** Is this one of the names of the last kind? */
export const isLate = id => isName(id) && (lately ??= new Set(LATE[1][0].flatMap(a => LATE[1][1].map(b => idOf(LATE[2](a, b)))))).has(id);
// Without vowels no code is a word by accident. Of 14 million codes 20 thousand mean somebody, so a slip of the finger leads nowhere and not to somebody else
const SIGNS = 'bcdfghjkmnpqrstvwxz23456789', MANY = SIGNS.length ** 5, coded = n => { let x = (n * 8675309 + 4711) % MANY, s = ''; for (let i = 0; i < 5; i++) { s = SIGNS[x % SIGNS.length] + s; x = Math.floor(x / SIGNS.length); } return s; };
let all = null, codes = null, ids = null; const shelf = () => { if (!all) { all = new Map(); codes = new Map(); ids = new Map(); NAMES.forEach(([, lists, make], p) => { const go = (i, w, n) => { if (i < lists.length) lists[i].forEach((x, k) => go(i + 1, [...w, x], n + k * 8 * 64 ** i)); else { const name = make(...w), id = idOf(name), c = coded(n); all.set(id, name); codes.set(id, c); ids.set(c, id); } }; go(0, [], p); }); } return all; };
/** The short code of an artist who can be met, and back. Undefined for names that somebody made up: those are their own code. */
export const shortOf = id => shelf() && codes.get(id);
export const idFrom = code => shelf() && ids.get(code);
/** The id of an artist who can be met in the radio, or null. */
export const known = name => { const id = idOf(name); return id && shelf().has(id) ? id : null; };
/** Names that have all these beginnings of words in them, a few of them. */
export function like(text, most = 8) { const w = flat(text).filter(x => x !== 'the'), out = []; if (w.join('').length < 3) return out; for (const [id, name] of shelf()) { const W = id.slice(1).split('_'); if (w.every(x => W.some(y => y.startsWith(x)))) { out.push(name); if (out.length === most) break; } } return out; }
/** How a name is written: as it was made, or else with capitals. */
export const spelled = id => shelf().get(id) ?? id.slice(1).split('_').map((w, i) => i && /^(a|an|and|at|by|for|from|in|of|on|or|the|to|with)$/.test(w) ? w : w[0].toUpperCase() + w.slice(1)).join(' ');
