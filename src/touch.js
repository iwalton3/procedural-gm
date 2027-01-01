// How to bow and tongue a score nobody has marked. touch(song) reads the notes and gives every note of a soloist's phrase a mark, the ones solo.js plays: '-' new bow or tongue, '.' short, '>' accent,
// '<' from nothing, 'o' fading away, '/' the bow turns around, '_' joined. Marks that are already there stay. It knows nothing about sound, and it decides nothing by chance: the same score always gets the same marks.
import { SOLOISTS, familyOf } from './solo.js';
import { clamp, lerp } from './dsp.js';

/** How readily each player starts a note anew, 0 always to 1 hardly ever, and the seconds after which a bow or a slur has had its time, played softly and loudly. */
const WILL = { trumpet: [.26, 1.6, .9], trombone: [.3, 1.8, 1], horn: [.42, 2.4, 1.4], flute: [.46, 2.6, 1.6], oboe: [.5, 2.8, 1.8], clarinet: [.47, 2.8, 1.8], bassoon: [.46, 2.4, 1.5], violin: [.46, 2.6, 1.1], viola: [.46, 2.6, 1.1], cello: [.56, 2.8, 1.3], bass: [.42, 2.2, 1.1] };

/** How heavy the beat is at time t, 0 to 1. Where the notes sit on a grid of beats, by the grid. Where tempo has been bent, by who else comes in there, basses count twice, and by which notes are longer than their neighbours. */
function pulse(notes, bar, spb) {
  const all = notes.flatMap(n => n.line ? n.line.map(l => n.t + l[0]) : [n.t]), near = all.filter(t => Math.abs(t * 2 - Math.round(t * 2)) < .12).length / Math.max(1, all.length);
  if (near > .55) return Object.assign(t => { const at = (x, by) => Math.abs(x / by - Math.round(x / by)) * by < .07; return at(t, bar) ? 1 : bar % 2 === 0 && at(t, bar / 2) ? .7 : at(t, 1) ? .5 : at(t, .5) ? .2 : 0; }, { grid: true });
  const E = notes.flatMap(n => (n.line ?? [[0, n.d, n.key]]).map(l => ({ t: n.t + l[0], who: n.ch + (n.seat ?? ''), w: l[2] < 50 ? 2 : 1 }))).sort((a, b) => a.t - b.t), T = E.map(e => e.t), win = .045 / spb, find = t => { let a = 0, b = T.length; while (a < b) { const m = a + b >> 1; if (T[m] < t) a = m + 1; else b = m; } return a; };
  const weigh = (t, me) => { const seen = new Set(); let w = 0; for (let i = find(t - win); i < E.length && T[i] <= t + win; i++) if (E[i].who !== me && !seen.has(E[i].who)) { seen.add(E[i].who); w += E[i].w; } return w; }, some = E.filter((_, i) => i % 7 === 0).map(e => weigh(e.t, e.who)).sort((a, b) => a - b), most = Math.max(2, some[some.length * .85 | 0] || 0);
  return (t, me) => clamp(weigh(t, me) / most, 0, 1);
}

/** The song again, with marks. bar: beats in a bar. only: these instruments. */
export function touch(song, { bar = song.bar ?? 4, only = SOLOISTS } = {}) {
  const spb = 60 / song.bpm, heavy = pulse(song.notes, bar, spb), lines = song.notes.filter(n => n.line && SOLOISTS.includes(n.ch) && only.includes(n.ch)), chains = {}, said = {}, out = new Map();
  for (const n of [...lines].sort((a, b) => a.t - b.t)) (chains[n.ch + (n.seat ?? '')] ??= []).push(n);
  for (const [who, chain] of Object.entries(chains)) chain.forEach((n, x) => {
    const { ch } = n, fam = familyOf(ch), [will, soft, strong] = WILL[ch], before = chain[x - 1], after = chain[x + 1], L = n.line.map(([t, d, key, vel, m]) => ({ t: n.t + t, d, key, vel, m, sec: d * spb })), book = said[ch] ??= new Map(), usual = L.map(q => q.sec).sort((a, b) => a - b)[L.length >> 1]; let since = 0;
    const rest = before ? (n.t - before.t - before.d) * spb : 9, room = after ? (after.t - L.at(-1).t - L.at(-1).d) * spb : 9;
    L.forEach((q, i) => {
      const p = L[i - 1], nx = L[i + 1], hard = clamp((q.vel - 40) / 70, 0, 1), w = heavy.grid ? heavy(q.t) : Math.max(heavy(q.t, who), .7 * clamp(q.sec / usual - 1, 0, 1)), gap = p ? (q.t - p.t - p.d) * spb : rest, joins = p && gap < .05; if (!joins) since = q.t; if (q.m) { if (/[-.>]/.test(q.m)) since = q.t; return; }
      // players of one section, and two parts in unison, do the same
      const known = (book.get(q.key) ?? []).find(o => Math.abs(o.t - q.t) * spb < .06); let m;
      if (known && joins === known.joins) m = known.m; else {
        const share = nx ? q.d / (nx.t - q.t) : 1, near = [p, nx].filter(Boolean), over = near.length ? q.vel - near.reduce((s, o) => s + o.vel, 0) / near.length : 0, long = (q.t - since) * spb / Math.max(lerp(soft, strong, hard), usual * (fam === 'bow' ? 1.6 : 2.2));   // slow music is slurred too, two or three notes at a time
        // off the beat, and held over the next one that counts
        const late = heavy.grid && w <= .2 && q.sec > .24 && [1, 2].some(k => { const b = Math.ceil(q.t - .07) + k - 1; return b > q.t + .1 && b < q.t + q.d - .2 && heavy(b) >= .5; });
        const want = !joins || p.key === q.key ? 1 : .45 * w + .4 * clamp((Math.abs(q.key - p.key) - 4) / 8, 0, 1) + (p.sec > 1.8 * usual ? .15 : 0) + .45 * clamp(long, 0, 1.3) - ((q.t - p.t) * spb < .15 ? .3 : 0) - (w <= .2 && q.sec < .55 * p.sec ? .2 : 0);
        const anew = want > will, firm = q.vel >= 84 && (over >= 11 || late && q.vel >= 88) || !p && q.vel >= 106 && w >= .7 && fam !== 'flute', two = [p, L[i - 2]].some(o => o?.m?.includes('>'));
        m = (nx ? share < .76 && q.sec < .34 : room > .08 && q.sec < .24) ? '.' : firm && !two && (anew || over >= 11) ? '>' : !p ? rest < .15 ? '-' : '' : anew ? '-' : '_'; if (m === '.' && firm && !two) m = '.>';
        if (!book.has(q.key)) book.set(q.key, []); book.get(q.key).push({ t: q.t, m, joins });
      }
      if (/[-.>]/.test(m)) since = q.t; if (!p && rest > .25 && q.sec > 1.3 && q.vel <= 62 && !/[.>]/.test(m)) m = '<';
      if (!nx && room > .35 && q.sec > .8 && q.vel < 100 && !m.includes('.')) m += 'o'; if (fam === 'bow' && q.sec > lerp(6.5, 3.6, hard)) m += '/';
      q.m = m || undefined;
    });
    out.set(n, { ...n, line: n.line.map((l, i) => L[i].m ? [l[0], l[1], l[2], l[3], L[i].m] : l) });
  });
  return { ...song, notes: song.notes.map(n => out.get(n) ?? n) };
}
