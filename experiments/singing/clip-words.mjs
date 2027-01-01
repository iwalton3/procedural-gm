// node experiments/singing/clip-words.mjs <artist> <part> <beats> > words.json   the words of a clip with their times in it, for perword.py
globalThis.CRAFT = undefined; globalThis.SINGERS = globalThis.STYLES = globalThis.TYPICAL = true;
const R = new URL('../../', import.meta.url).href, { perform } = await import(R + 'radio/v2/edition.js'), [artist, part, beats] = process.argv.slice(2);
const s = perform({ artist }), spb = 60 / s.bpm, z = s.info.sections.find(x => x.role === part && s.words.some(w => w.t >= x.t && w.t < x.t + x.d)), from = Math.max(0, z.t * spb - .15);
console.log(JSON.stringify(s.words.filter(w => w.t >= z.t - 1 && w.t < z.t + +beats).map((w, i, L) => ({ text: w.text, ph: w.ph, t: +(w.t * spb - from).toFixed(3), d: +(w.d * spb).toFixed(3) }))));
