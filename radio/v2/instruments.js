// The last hand on the instruments of a finished song, for artists who are found by name: older ones keep every sound they had. No pitch and no beat changes here, only what the engine is asked for.
// REPAIRS are always on: wind and noise that never come back to where they were, a tambourine that survives being added up for one loudspeaker. CARE is for ears to decide (docs/research/instruments.md): a shaker with two strokes and a hand, pads that move for as long as they last.
import { clamp, dice } from './theory.js';
import { isName } from './names.js';
import { leadOf } from '../../src/shaker.js';
/** Which are on. shaker and warm won in blind listening (listening/README.md, players). inside: what goes on in the shaker after the beat, beads that bounce, settle and roll back. globalThis.CARE = { shaker: 1, ... } in front of everything puts others in their place, for listening. */
export const CARE = { shaker: 1, inside: 1, warm: 1, choir: 1, supersaw: 0, halo: 0 };
const bell = r => (r() + r() + r() + r() - 2) * 1.732, round = (x, n = 2) => +x.toFixed(n), near = (list, x) => list.reduce((a, b) => Math.abs(b - x) < Math.abs(a - x) ? b : a);

/** Somebody's own shaker, and how evenly their hand goes to and fro. lag: seconds that the way home is late. */
export const shakerOf = id => { const r = dice(`artist|${id}|own shaker`); return { size: round(clamp(.45 + .22 * bell(r), .05, .95)), beads: round(clamp(2 ** (.3 * bell(r)), .65, 1.5)), heavy: round(clamp(1 + .15 * bell(r), .7, 1.3)), whose: r.int(1, 200), lag: round(clamp(.003 + .004 * bell(r), -.004, .011), 3) }; };
const STRENGTH = [30, 42, 56, 72, 92, 115], PACE = [.085, .11, .14, .18];
/** The hand of somebody with a shaker never stops: it goes forth on one step of the grid and back on the next, whether there is a stroke to hear or not. So which way a stroke goes follows from where it stands, and accents fall on whichever way comes. */
export function shaken(notes, bpm, { lag }, r) {
  const S = notes.filter(n => n.ch === 'hands' && n.key === 70), spb = 60 / bpm, grid = [.5, 1 / 3, .25, 1 / 6, .125].find(g => S.filter(n => Math.abs(n.t / g - Math.round(n.t / g)) * g < .07).length >= S.length * .8) ?? .25, slow = grid * spb > .3, out = new Map(); let before = -9; const last = [-1, -1];
  for (const n of [...S].sort((a, b) => a.t - b.t)) { const back = slow ? 0 : Math.round(n.t / grid) & 1, pace = near(PACE, clamp(Math.min((n.t - before) * spb, grid * spb * 1.6), .07, .2)); before = n.t; let take = r.int(0, 2); if (take >= last[back]) take++; last[back] = take;
    out.set(n, { ...n, play: { ...n.play, back, pace, take, v: near(STRENGTH, n.vel), lead: round(leadOf(pace, back) - (back ? lag : 0), 4) } }); }
  const seen = {}; for (const n of notes) if (n.ch === 'hands' && n.key !== 70) { let take = r.int(1, 3); if (take >= seen[n.key]) take++; seen[n.key] = take; out.set(n, { ...n, play: { ...n.play, take } }); }   // whoever else is at that table has four strokes and not two
  return notes.map(n => out.get(n) ?? n);
}
const MOUTHS = [[['oo', 'ah'], 4], [['oh', 'ah'], 3], [['oo', 'oh'], 1], [['oh', 'eh'], 1]];
/** How the pads of somebody move, by instrument. The seed belongs to the song, so that no two begin at the same place of the wave. */
export function lifeOf(name, id, seed) {
  const r = dice(`artist|${id}|life of ${name}`), own = dice(`${seed}|life of ${name}`), about = (x, far) => round(x * 2 ** (far * bell(r))), life = name === 'choir' ? { deep: clamp(about(.42, .25), .25, .6), lean: .22, slow: about(12, .3), open: about(.8, .3), loose: about(1.6, .3), wide: .2 } : { deep: clamp(about(.46, .25), .25, .6), ...(name !== 'warm' && { lean: .1 }), slow: about(17, .3), open: about(1.2, .4), loose: about(2.4, .4), wide: round(r.range(.2, .5)) };
  if (name === 'choir') { const [from, to] = own.chance(.75) ? r.weigh(MOUTHS) : own.weigh(MOUTHS); Object.assign(life, { from, to }); } return { ...life, seed: own.int(1, 99) };
}
const ON = ['gust', 'cloud', 'aeolian', 'outside'];
/** song: finished. id: whose it is, seed: of the song. */
export function cared(song, id, seed) {
  if (!id || !isName(id)) return song; const on = globalThis.CARE ?? CARE, has = new Set(song.notes.map(n => n.ch)), how = { ...song.how }; let { notes } = song;
  for (const ch of ON) if (has.has(ch)) how[ch] = { ...how[ch], wander: 1 }; if (notes.some(n => n.ch === 'acoustic' && n.key === 54)) how.acoustic = { ...how.acoustic, set: { ...how.acoustic?.set, one: 1 } };
  if (on.shaker && notes.some(n => n.ch === 'hands' && n.key === 70)) { const { lag, ...shaker } = shakerOf(id); how.hands = { ...how.hands, shaker: { ...shaker, ...(on.inside && { inside: 1 }) } }; notes = shaken(notes, song.bpm, { lag }, dice(`${seed}|strokes of the shaker`)); }
  for (const ch of ['warm', 'choir', 'supersaw', 'halo']) if (on[ch] && has.has(ch)) how[ch] = { ...how[ch], life: lifeOf(ch, id, seed) };
  return { ...song, notes, ...(Object.keys(how).length && { how }) };
}
