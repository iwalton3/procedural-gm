// The acoustic and electric instruments that belong to somebody, and what the years do to them. Synths and drum machines have been set by their owners all along (artist.js, STUDIO); this is the same for a piano, an electric piano, guitars, basses, a drum
// kit, and the strings and singers one hires. Everybody's instrument is the one of the bank, a little to one side: the middle of every range is the sound as it was built. It is kept for a career. Strings get old and are changed, a piano goes out of tune until
// somebody tunes it, and now and then there is a new one.
import { clamp, dice } from './theory.js';
import { LIKE } from './career.js';
const bell = r => (r() + r() + r() + r() - 2) * 1.732, round = (x, n = 2) => +x.toFixed(n);
/** What can be set, as octaves (times 2 ** ...) that one step of a bell curve moves it, and how far it may go. See `how` of the instruments in src/. */
const RANGE = {
  epiano: { side: [.55, .3, 2.2], hit: [.16, .75, 1.3], bell: [.5, .4, 2.4], dark: [.18, .7, 1.35] },
  clean: { spot: [.28, .55, 1.4], pickup: [.4, .38, 1.15], old: [.2, .6, 1.25], hot: [.25, .75, 1.7] },
  ebass: { spot: [.3, .5, 1.3], pickup: [.3, .5, 1.25], old: [.25, .5, 1.25], hot: [.25, .85, 1.8] },
  upright: { spot: [.2, .7, 1.25], dark: [.35, .6, 1.6], thump: [.4, .5, 1.8], long: [.2, .7, 1.2] },
  strings: { many: [.6, .27, 1.8], loose: [.5, .45, 2.4], vib: [.6, .2, 1.7], dark: [.4, .52, 1.6], slow: [.3, .62, 1.6] },
  choir: { size: [.035, .94, 1.07], many: [.3, .5, 1.5], loose: [.25, .7, 1.6], vib: [.35, .4, 1.3], slow: [.2, .8, 1.4] },
  acoustic: { kick: [.12, .84, 1.18], snare: [.12, .86, 1.2], toms: [.1, .87, 1.16], long: [.25, .55, 1.3], metal: [.12, .84, 1.2], ring: [.2, .7, 1.25] },
  grand: { felt: [.32, .5, 1.7], apart: [.25, .6, 1.6] },
};
/** Bow noise of a section, in dB over the one of the bank, which has hardly any. In blind listening 16 dB were better than none, "but just a touch too much hiss". */
const BOWS = 10;
const KEYED = ['epiano', 'ebass', 'upright', 'grand'], CREW = ['strings', 'choir'];
/** The instruments on album n: { epiano: { ... }, acoustic: { set: { ... } }, ... } for `how`, and news: what has happened to them since the album before, by instrument. */
export function owned(id, albums, n) {
  const out = {}, news = {}; for (const [name, T] of Object.entries(RANGE)) {
    const D = k => dice(`artist|${id}|own ${name} ${k}`); let bought = 0, tired = 0, old = 1, nudge = {};
    const age = D('age').range(.5, 1.5); for (let a = 2; a <= n; a++) { const r = D('album ' + a), like = LIKE[albums[a - 1].kind], fresh = r.chance({ departure: .4, onward: .12, settled: .05, home: .1 }[like] ?? .1), care = albums[a - 1].kind === 'polished' || like === 'home' || r.chance(.28), last = a === n;
      if (fresh) { bought = a; tired = 0; old = 1; nudge = {}; if (last) news[name] = 'new'; } else if (care) { if (last && tired > .9) news[name] = 'cared'; tired = 0; old = 1; } else { tired += age; old *= .92 ** age; if (last && tired > 2.2) news[name] = 'tired'; }
      for (const k of Object.keys(T)) nudge[k] = clamp((nudge[k] ?? 0) + .16 * bell(r), -.6, .6); }   // and a little of everything moves
    const S = Object.fromEntries(Object.entries(T).map(([k, [far, lo, hi]]) => [k, round(clamp(2 ** (far * (bell(D(`${k} ${bought}`)) * .8 + (nudge[k] ?? 0))), lo, hi))])), whose = D('whose ' + bought).int(1, 200);
    if ('old' in S) S.old = round(clamp(S.old * old, .45, 1.25)); if (KEYED.includes(name)) { const base = name === 'grand' ? .5 : 1; S.worn = round(Math.min(name === 'grand' ? 4 : 7, base + tired * (name === 'grand' ? .7 : 1.1)), 1); S.whose = whose; } if (CREW.includes(name)) S.seats = whose % 9; if (name === 'strings') { const m = D('mute ' + bought); S.bows = round(clamp(BOWS + 1.6 * bell(D('bows ' + bought)), 6, 13), 1); if (m.chance(.2)) S.mute = round(m.range(.55, 1)); } if (name === 'grand') { S.apart = round(S.apart * (1 + .12 * tired)); S.board = whose % 6; } if (name === 'acoustic') { S.wires = round(clamp(2.2 * bell(D('wires ' + bought)), -5, 5), 1); S.brass = whose % 7; }
    out[name] = name === 'acoustic' ? { set: S } : S; }
  return { how: out, news };
}
const CALLED = { epiano: 'electric piano', clean: 'electric guitar', ebass: 'electric bass', upright: 'double bass', acoustic: 'drum kit', grand: 'piano', strings: 'strings', choir: 'choir' };
/** What is special about an instrument, in a word or two, or undefined: only what is far from the middle. */
export const special = (name, how) => { const S = how?.set ?? how; if (!S) return; const far = (k, lo, hi, a, b) => S[k] < lo ? a : S[k] > hi ? b : null; return { epiano: () => far('side', .65, 1.55, 'it barks', 'it is a sweet one'), clean: () => far('pickup', .7, 1.1, 'thin and bright', null) ?? far('old', .72, 9, 'with old, dull strings', null), ebass: () => far('old', .68, 9, 'with strings that have been on for years', null) ?? far('hot', 0, 1.35, null, 'through an amplifier that is too loud'), upright: () => far('thump', .68, 1.4, 'a lean one', 'a big, booming one'), acoustic: () => far('long', .78, 1.18, 'a dry one', 'one that rings') ?? far('snare', .91, 1.1, 'with a deep snare', 'with a high, tight snare'), grand: () => S.worn > 2 ? 'nobody has tuned it for a while' : far('felt', .72, 1.35, 'with soft hammers', 'with hard hammers'), strings: () => S.mute ? 'they play with mutes on' : far('many', .55, 1.45, 'only a few players', 'a big section') ?? far('vib', .5, 9, 'they hold their notes still', null) ?? far('dark', .68, 1.42, 'a dark section', 'a bright section'), choir: () => far('many', .7, 1.32, 'only a few singers', 'a big one') }[name]?.() ?? undefined; };
const NEWS = { new: x => `The ${x} ${x === 'strings' ? 'are other people' : 'is a new one'} on this album.`, cared: x => `Somebody has looked after the ${x} since the last album.`, tired: x => `The ${x} ${x === 'strings' ? 'have' : 'has'} not been looked after for some albums.` };
/** For "What it did": about the instruments that play in a song, one sentence at most. used: a set of names, count: notes of each. */
export function tellOwned({ how, news }, count) { const L = Object.keys(CALLED).filter(k => count[k] > 20).sort((a, b) => count[b] - count[a]), hot = L.find(k => news[k] && !CREW.includes(k)); if (hot) return NEWS[news[hot]](CALLED[hot]); const k = L.find(k => special(k, how[k])); return k && `The ${CALLED[k]} ${k === 'strings' ? 'are' : 'is'} their own: ${special(k, how[k])}.`; }
