// node experiments/singing/bright-even.mjs <part> <of>   the bright women (small() in radio/v2/styles.js), one song each: how far loudness and brightness jump from one syllable to the next (dB, median/worst tenth), as now, with the even words of the warm ones, and with a quarter of the leaning as well. Then the words that stick out most
globalThis.CRAFT = undefined; globalThis.SINGERS = globalThis.STYLES = globalThis.TYPICAL = true;
const R = new URL('../../', import.meta.url).href, { artist } = await import(R + 'radio/v2/artist.js'), { disc } = await import(R + 'radio/v2/catalogue.js'), { compose } = await import(R + 'radio/v2/compose.js'), { sung } = await import(R + 'experiments/singing/faults.mjs'), { biquad } = await import(R + 'src/dsp.js');
const [part, of] = process.argv.slice(2).map(Number), WANT = 2;
const db = (y, a, b) => { let q = 0, n = 0; for (let i = Math.round(a * 44100); i < b * 44100; i++, n++) q += y[i] ** 2; return 10 * Math.log10(q / n + 1e-12); };
function look(s, singer) {
  const O = []; for (const { P: p, x, t0 } of sung(s, singer, undefined, 120)) {
    const e = biquad(biquad(x.slice(), 'hp', 100, .6), 'peak', 3000, .7, 4), h = biquad(x.slice(), 'hp', 1500, .7), L = p.segs.filter(g => g.vow && g.t1 - g.t0 >= .06).map(g => ({ t: t0 + g.t0, w: (g.note.text ?? '').trim() || '-', ear: db(e, g.t0 + .015, g.t1 - .015), high: db(h, g.t0 + .015, g.t1 - .015) }));
    if (L.length < 3) continue; for (const k of ['ear', 'high']) { const m = L.map(o => o[k]).sort((a, b) => a - b)[L.length >> 1]; L.forEach(o => o[k] -= m); } O.push(...L); }
  const st = k => { const D = O.slice(1).map((o, i) => Math.abs(o[k] - O[i][k])).sort((a, b) => a - b); return [D[D.length >> 1], D[Math.floor(D.length * .9)]].map(x => x.toFixed(1)).join('/'); };
  return [`level ${st('ear')} bright ${st('high')}`, [...O].sort((a, b) => b.ear - a.ear).slice(0, 5).map(o => `${o.w} +${o.ear.toFixed(0)}`).join(' ')];
}
let n = 0; for (let i = part; n < WANT && i < 4000; i += of) {
  const id = '_women ' + i, a = artist(id); if (!a.singer || a.singer.body || a.singer.voice !== 'clear' || ['anime', 'breakcore'].includes(a.home)) continue;
  const x = disc(id, 1).songs.find(s => s.options.voice && s.genre === a.home); if (!x) continue; const s = compose(x.options); if (!s.words?.length || !s.singer.as?.jaw) continue; n++;
  const lean = k => ({ inflect: { ...s.singer.inflect, effort: s.singer.inflect.effort * k } }), T = { now: s.singer, even: { ...s.singer, as: { ...s.singer.as, push: .4, evens: .7 } }, both: { ...s.singer, ...lean(.25), as: { ...s.singer.as, push: .4, evens: .7 } } };
  console.log(`${id} ${x.n ?? ''} ${s.info.genre} ${Math.round(s.bpm)} ${s.info.title}\n` + Object.entries(T).map(([k, v]) => '   ' + k.padEnd(5) + look(s, v).join('  | ')).join('\n'));
}
