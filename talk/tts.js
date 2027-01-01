// The voices of "Read by nobody" for other people's pages, as one file (dist/tts.js, by talk/build.mjs, which puts the synthesizer where ENGINE stands). docs/tts.md says how to use it.
(() => {
  /** Everything that computes. Its own text is what the background workers run, so nothing in here may use anything outside. */
  const engine = () => {
    /*ENGINE*/
    /** key, kind for the rules of reading, and how its phrases begin and end: each as on the page (talk/page.html). */
    const WHO = { warm: [56, 1, true], bright: [62, 2, { rims: true }], soft: [56, 1, { rims: true }], deep: [45, 0, { rims: true }] };
    return {
      phrases: (who, text, o) => recited(null, text, { kind: WHO[who][1], person: 5, rate: o.speed, lively: o.melody, seed: o.seed }),
      sound: (who, p, o) => { const { x, at } = utter(p, VOICES[who], { key: WHO[who][0] + o.pitch, whisper: o.whisper, joins: true, taps: true, tip: true, level: true, beside: WHO[who][2] }); return { x, at }; },
    };
  };
  const NAMES = ['warm', 'bright', 'soft', 'deep'], RATE = 44100, AHEAD = 12, PLAIN = { speed: 1, pitch: 0, melody: 1, volume: 1, whisper: false, seed: undefined };
  // ---- workers, or this thread where there are none (Node, or a page that forbids them)
  let pool = null, here = null, jobs = 0; const waiting = new Map(), inline = async ([what, ...a]) => { await new Promise(ok => setTimeout(ok)); return (here ??= engine())[what](...a); };
  const answer = (id, ok, v) => { const w = waiting.get(id); if (!w) return; waiting.delete(id); w.worker.busy--; ok ? w.ok(v) : w.no(Error(v)); };
  const inlineAll = () => { pool = []; for (const w of waiting.values()) inline(w.job).then(w.ok, w.no); waiting.clear(); };
  function workers() {
    if (pool) return pool; if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL?.createObjectURL !== 'function' || typeof document === 'undefined') return pool = [];
    try { const url = URL.createObjectURL(new Blob([`const E=(${engine})();onmessage=e=>{const[i,n,...a]=e.data;try{const v=E[n](...a);postMessage([i,true,v],v.x?[v.x.buffer]:[])}catch(x){postMessage([i,false,String(x)])}}`], { type: 'text/javascript' }));
      pool = Array.from({ length: Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 2) - 1)) }, () => { const w = new Worker(url); w.busy = 0; w.onmessage = e => answer(...e.data); w.onerror = e => { e.preventDefault?.(); inlineAll(); }; return w; }); } catch { pool = []; }
    return pool;
  }
  const ask = (...job) => { const P = workers(); if (!P.length) return inline(job); return new Promise((ok, no) => { const worker = P.reduce((a, b) => b.busy < a.busy ? b : a), id = ++jobs; worker.busy++; waiting.set(id, { ok, no, job, worker }); worker.postMessage([id, ...job]); }); };
  // ---- a text, phrase by phrase, as loud as the first one asks for
  const options = (base, more) => { const o = { ...base, ...more }; for (const k of Object.keys(o)) if (!(k in PLAIN)) throw TypeError(`tts: there is no option "${k}". There are: ${Object.keys(PLAIN).join(', ')}`); for (const [k, lo, hi] of [['speed', .5, 2], ['pitch', -12, 12], ['melody', 0, 2], ['volume', 0, 4]]) if (!(o[k] >= lo && o[k] <= hi)) throw RangeError(`tts: ${k} goes from ${lo} to ${hi}`); o.seed = Math.abs(Math.trunc(o.seed ?? Math.random() * 1e6)) + 1; return o; };
  /** No sample over .95: the burst of a whispered T is up to three times as high as a WAV can hold. The gain is down 2 ms before it and back 50 ms after it. */
  const held = x => { const g = new Float32Array(x.length), down = Math.exp(-1 / (.0007 * RATE)), back = Math.exp(-1 / (.017 * RATE)); let r = 0; for (let i = 0; i < x.length; i++) g[i] = r = Math.max(Math.log(Math.max(1, Math.abs(x[i]) / .95)), r * back); if (!g.some(v => v > 0)) return; r = 0; for (let i = x.length; i--;) { r = Math.max(g[i], r * down); x[i] *= Math.exp(-r); } };
  async function* spoken(who, text, o) {
    const L = await ask('phrases', who, String(text), o), many = Math.max(1, workers().length), next = []; let gain;
    for (let k = 0; k < L.length; k++) { for (let j = k; j < Math.min(L.length, k + many + 1); j++) if (!next[j]) { next[j] = ask('sound', who, L[j], o); next[j].catch(() => {}); } const { x, at } = await next[k]; next[k] = true;
      if (gain === undefined) { let e = 0, n = 0; for (const v of x) if (Math.abs(v) > 1e-3) { e += v * v; n++; } gain = .13 / Math.sqrt(e / (n || 1) + 1e-9) * o.volume; } for (let i = 0; i < x.length; i++) x[i] *= gain; held(x);
      const from = L[0].t0; yield { samples: x, at: L[k].t0 - from + at, end: L[k].t0 - from + L[k].secs, words: L[k].words.map(w => ({ text: String(text).slice(w.from, w.to), index: w.from, start: w.t0 - from, end: w.t1 - from })) }; }
  }
  let context, out, line = Promise.resolve(), turn = 0, live = new Set();
  function speaker() { if (!context) { context = new AudioContext(); out = context.createDynamicsCompressor(); out.threshold.value = -6; out.ratio.value = 12; out.attack.value = .003; out.release.value = .1; out.connect(context.destination); } return context.resume(); }
  const stop = () => { turn++; for (const s of live) { try { s.stop(); } catch {} s.done(); } live.clear(); };
  async function play(who, text, o, mine) {
    await speaker(); if (mine !== turn) return false; let t0 = null, last = Promise.resolve();
    for await (const p of spoken(who, text, o)) { if (mine !== turn) return false; t0 ??= context.currentTime + .08 - Math.min(0, p.at); const late = context.currentTime + .02 - (t0 + p.at); if (late > 0) t0 += late;
      const s = context.createBufferSource(), b = context.createBuffer(1, p.samples.length, RATE); b.copyToChannel(p.samples, 0); s.buffer = b; s.connect(out); live.add(s); last = new Promise(ok => { s.done = ok; s.onended = () => { live.delete(s); ok(); }; }); s.start(t0 + p.at);
      while (mine === turn && context.currentTime < t0 + p.end - AHEAD) await new Promise(ok => setTimeout(ok, 200)); }
    await last; return mine === turn;
  }
  class Voice {
    #base; constructor(name, o) { this.name = name; this.#base = { ...PLAIN, ...o }; options(this.#base); }
    /** Says it aloud, after whatever is still being said. Resolves when it is over: true, or false if somebody stopped it. */
    say(text, more) { const o = options(this.#base, more), mine = turn, now = line.then(() => mine === turn && play(this.name, text, o, mine)); line = now.catch(() => {}); return now; }
    stop() { stop(); }
    /** The same as sound in memory: { samples: Float32Array, sampleRate, words: [{ text, index, start, end }] }. */
    async render(text, more) { const P = []; for await (const p of spoken(this.name, text, options(this.#base, more))) P.push(p); const first = Math.min(0, ...P.map(p => p.at)), samples = new Float32Array(Math.ceil(Math.max(0, ...P.map(p => p.at - first + p.samples.length / RATE)) * RATE)); for (const p of P) { const a = Math.round((p.at - first) * RATE); for (let i = 0; i < p.samples.length && a + i < samples.length; i++) samples[a + i] += p.samples[i]; } return { samples, sampleRate: RATE, words: P.flatMap(p => p.words.map(w => ({ ...w, start: w.start - first, end: w.end - first }))) }; }
    /** The same as a WAV file, 16 bits: an ArrayBuffer. */
    async wav(text, more) { const { samples: x } = await this.render(text, more), b = new ArrayBuffer(44 + 2 * x.length), v = new DataView(b), put = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0))); put(0, 'RIFF'); v.setUint32(4, 36 + 2 * x.length, true); put(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, RATE, true); v.setUint32(28, 2 * RATE, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); put(36, 'data'); v.setUint32(40, 2 * x.length, true); for (let i = 0; i < x.length; i++) v.setInt16(44 + 2 * i, Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), true); return b; }
  }
  const tts = { voices: NAMES, voice: (name = 'warm', o) => { if (!NAMES.includes(name)) throw RangeError(`tts: there is no voice "${name}". There are: ${NAMES.join(', ')}`); return new Voice(name, o); }, stop };
  globalThis.tts = tts; if (typeof module === 'object' && module.exports) module.exports = tts;
})();
