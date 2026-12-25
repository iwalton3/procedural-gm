// What the genres share: a few patterns, filters that belong to the form, and the effects every electronic song starts from.
export const FOUR = 'X...X...X...X...';
export const STACK = [0, 2, 1, 3, 2, 4, 3, 5];
export const PADS = ['supersaw', 'halo', 'fantasy', 'choir', 'pluck', 'gust', 'synbass'];
/** A half step apart, or that and an octave. */
export const rub = (a, b) => [1, 13].includes(Math.abs(a - b));
export const many = n => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen'][n] ?? n;
export const soft = i => i % 2 ? [0, -4] : [-5, 0];
/** A filter that belongs to the form: for each kind of section one frequency, or two to move between. */
export const curve = (secs, by) => { const pts = [], push = (t, f) => pts.push([+Math.max(t, (pts.at(-1)?.[0] ?? -1) + .05).toFixed(2), f]); for (const s of secs) { const [a, b] = [by[s.role] ?? 17000].flat(); push(s.at, a); push(s.at + s.len - .1, b ?? a); } return pts; };
export const desk = ({ duck, echo, wide, send, ...more }) => ({ ...(duck && { duck: { back: .5, ...duck } }), echo: { beats: .75, feedback: .4, cut: 3900, ...echo }, glue: { above: -16, ratio: 2 }, wide: { supersaw: 1.7, halo: 1.4, pluck: 1.8, crystal: 1.7, ...wide }, send: { synbass: -16, dance: -8, drums: -4, ...send }, ...more });
