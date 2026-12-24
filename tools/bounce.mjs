// node tools/bounce.mjs <tune> <out.wav> [voice] [from=to] [seconds] -> the tune exactly as the page plays it at full volume. from=to swaps an instrument.
import fs from 'node:fs'; import { open } from './chrome.mjs';
const [tune, out, who = '', swap = '', secs = ''] = process.argv.slice(2), b = await open(); let bad;
try {
  const [n, pk] = await b.ev(`(async () => { const a = await __gm.bounce(${JSON.stringify(tune)}, ${JSON.stringify({ who, swap: swap.split('='), secs: +secs || 0 })}), l = a.getChannelData(0), r = a.getChannelData(1), o = new Int16Array(a.length * 2); let pk = 0; for (let i = 0; i < a.length; i++) for (const [c, x] of [[0, l[i]], [1, r[i]]]) { pk = Math.max(pk, Math.abs(x)); o[i * 2 + c] = Math.max(-1, Math.min(1, x)) * 32767; } window.pcm = new Uint8Array(o.buffer); return [pcm.length, pk]; })()`), S = 6e6, pcm = [];
  for (let i = 0; i < n; i += S) pcm.push(Buffer.from(await b.ev(`pcm.subarray(${i}, ${i + S}).toBase64?.() ?? (() => { let s = ''; for (let i = ${i}; i < Math.min(${n}, ${i + S}); i += 32768) s += String.fromCharCode(...pcm.subarray(i, Math.min(${n}, ${i + S}, i + 32768))); return btoa(s); })()`), 'base64'));
  const h = Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36 + n, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(176400, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(n, 40); fs.writeFileSync(out, Buffer.concat([h, ...pcm])); console.log(`${out}: ${(n / 176400).toFixed(1)} s, peak ${(20 * Math.log10(pk)).toFixed(1)} dB`); if (pk > .9) { bad = true; console.log('too loud: run tools/peaks.sh'); }
} finally { await b.close(); }
process.exit(bad ? 1 : 0);
