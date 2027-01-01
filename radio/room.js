// The engine room: renders songs in pieces and hands them over. It runs in a worker, or on the page itself where no worker may start; either way it is told and tells by messages.
//   in:  { do: 'open', id, song, from: seconds, rate, want: seconds, rank }   { do: 'want', id, want, rank }   { do: 'drop', id }
//   out: { id, l, r, at: seconds into the song, end: true when the song is over, pace: seconds of music per second of work }
//   in:  { do: 'save', id, song, tags }   out: { id, saved: seconds so far, of: seconds in all }, and at the end { id, saved, of, file: parts of a .flac file }. It is worked on when nobody wants anything else, so the music never waits for it by more than one piece.
// Of the songs that have less ready than they want, the one with the lowest rank goes first.
import { SR } from '../src/dsp.js';
import { Stream } from '../src/stream.js';
import { Limiter, Rate } from './finish.js';
import { FlacFile } from './flac.js';
export function room(post, { piece = 16384, rest = 0 } = {}) {
  const jobs = new Map(); let busy = false;
  const work = () => {
    let j = null; for (const x of jobs.values()) if (!x.end && x.made < x.want && (!j || x.rank < j.rank || (x.rank === j.rank && x.made < j.made))) j = x; if (!j) { busy = false; return; }
    const t0 = performance.now(); try { j.stream ??= new Stream(j.song, { from: j.from, jump: j.from > 0 }); let o = j.stream.read(j.made < 1.5 ? 4096 : piece); if (!o) { j.end = true; o = [new Float32Array(256), new Float32Array(256)]; } o = j.limit.run(...o); if (j.file) { j.file.add(...o); j.made += o[0].length / SR; const m = { id: j.id, saved: j.made, of: j.stream.length / SR }; if (j.end) { m.file = j.file.end(j.tags); jobs.delete(j.id); } post(m, m.file?.map(p => p.buffer)); setTimeout(work, rest); return; } if (j.rate) o = j.rate.run(...o); const at = j.from + j.made; j.made += o[0].length / j.hz; post({ id: j.id, l: o[0], r: o[1], at, end: j.end, quiet: j.limit.used, pace: o[0].length / j.hz * 1000 / Math.max(1, performance.now() - t0) }, [o[0].buffer, o[1].buffer]); }
    catch (e) { j.end = true; if (j.file) jobs.delete(j.id); post({ id: j.id, error: String(e?.stack || e) }); }
    setTimeout(work, rest);
  };
  return m => {
    if (m.do === 'save') jobs.set(m.id, { ...m, from: 0, want: Infinity, rank: 99, made: 0, limit: new Limiter(), file: new FlacFile(SR) }); else if (m.do === 'open') jobs.set(m.id, { ...m, made: 0, hz: m.rate, limit: new Limiter(), rate: m.rate !== SR && new Rate(SR, m.rate) }); else if (m.do === 'want') { const j = jobs.get(m.id); if (j) { j.want = m.want; j.rank = m.rank ?? j.rank; } } else if (m.do === 'drop') jobs.delete(m.id);
    if (!busy) { busy = true; setTimeout(work, 0); }
  };
}
