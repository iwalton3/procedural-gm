// The sound of the page through a media element instead of a Web Audio graph. Firefox on Android gives every graph an output buffer of 6 ms, so even one oscillator crackles (Mozilla bug 2087144); an <audio> element gets 200 ms or more.
// ElementContext has what page.html uses of an AudioContext: buffer sources at whole samples, one gain each, and a last gain, which is the volume of the element. It mixes a little ahead of the playhead, packs that as FLAC in fragments of MP4
// and appends them to a MediaSource. Two clocks: currentTime is what one hears, `edge` is how far the sound is written; whatever begins, begins behind the edge.
import { frame, streamInfo } from './flac.js';
export const BLOCK = 2048, TYPE = 'audio/mp4; codecs="flac"';
const u16 = x => [x >> 8 & 255, x & 255], u32 = x => [x >>> 24, x >>> 16 & 255, x >>> 8 & 255, x & 255], zeros = n => Array(n).fill(0), box = (name, ...parts) => { const b = parts.flat(); return [...u32(b.length + 8), ...[...name].map(c => c.charCodeAt(0)), ...b]; }, MATRIX = [65536, 0, 0, 0, 65536, 0, 0, 0, 1 << 30].flatMap(u32);
/** What comes first in the stream: an MP4 without sound that says fragments of FLAC will follow. */
export const intro = rate => { const info = streamInfo(rate, BLOCK);
  const sound = box('fLaC', zeros(6), u16(1), zeros(8), u16(2), u16(16), zeros(4), u16(rate), u16(0), box('dfLa', zeros(4), [128, 0, 0, info.length], info));
  return new Uint8Array([...box('ftyp', [...'iso5'].map(c => c.charCodeAt(0)), u32(0), [...'iso5mp41'].map(c => c.charCodeAt(0))), ...box('moov', box('mvhd', zeros(12), u32(rate), u32(0), u32(65536), u16(256), zeros(10), MATRIX, zeros(24), u32(2)),
    box('trak', box('tkhd', [0, 0, 0, 3], zeros(8), u32(1), zeros(20), u16(256), zeros(2), MATRIX, zeros(8)), box('mdia', box('mdhd', zeros(12), u32(rate), u32(0), u16(0x55c4), u16(0)), box('hdlr', zeros(8), [...'soun'].map(c => c.charCodeAt(0)), zeros(13)),
      box('minf', box('smhd', zeros(8)), box('dinf', box('dref', zeros(4), u32(1), box('url ', [0, 0, 0, 1]))), box('stbl', box('stsd', zeros(4), u32(1), sound), box('stts', zeros(8)), box('stsc', zeros(8)), box('stsz', zeros(12)), box('stco', zeros(8)))))),
    box('mvex', box('trex', zeros(4), u32(1), u32(1), u32(BLOCK), u32(0), u32(0x2000000))))]); };
/** Some frames in a row as one fragment. no: the block it begins with. */
export function fragment(no, frames) {
  const at = no * BLOCK, moof = off => box('moof', box('mfhd', zeros(4), u32(no + 1)), box('traf', box('tfhd', [0, 2, 0, 0], u32(1)), box('tfdt', [1, 0, 0, 0], u32(Math.floor(at / 2 ** 32)), u32(at >>> 0)), box('trun', [0, 0, 2, 1], u32(frames.length), u32(off), frames.flatMap(f => u32(f.length)))));
  const n = moof(0).length, size = frames.reduce((a, f) => a + f.length, 0), o = new Uint8Array(n + 8 + size); o.set(moof(n + 8)); o.set([...u32(size + 8), 109, 100, 97, 116], n); let p = n + 8; for (const f of frames) { o.set(f, p); p += f.length; } return o;
}

class Param {
  constructor() { this.v = 1; this.list = []; this.told = null; }
  get value() { return this.v; } set value(v) { this.v = v; this.told?.(v); }
  put(e) { let i = this.list.length; while (i && this.list[i - 1].t > e.t) i--; this.list.splice(i, 0, e); return this; }
  setValueAtTime(v, t) { return this.put({ t, v }); } linearRampToValueAtTime(v, t) { return this.put({ t, v, ramp: true }); } setTargetAtTime(v) { this.value = v; return this; }
  cancelScheduledValues(t) { this.list = this.list.filter(e => e.t < t); return this; }
  at(t) { let a = null, b = null; for (const e of this.list) if (e.t <= t) a = e; else { b = e; break; } return !a ? this.v : b?.ramp ? a.v + (b.v - a.v) * (t - a.t) / (b.t - a.t) : a.v; }
  /** Does it stay as it is between these times? */
  still(from, to) { const i = this.list.findIndex(e => e.t > from); return i < 0 || (this.list[i].t > to && !this.list[i].ramp); }
}
class Source {
  constructor(c) { this.c = c; this.buffer = this.to = this.onended = null; this.end = Infinity; }
  connect(to) { this.to = to; return to; } disconnect() { this.c.sources.delete(this); }
  start(when = 0, offset = 0) { const R = this.c.sampleRate; this.from = Math.round(when * R); this.skip = Math.round(offset * R) - this.from; this.end = this.from + this.buffer.length - Math.round(offset * R); this.c.sources.add(this); }
  stop(when = 0) { this.end = Math.min(this.end, Math.round(when * this.c.sampleRate)); }
}
/** Adds what the sources play during one block to l and r. */
export function mix(sources, no, l, r, rate) {
  l.fill(0); r.fill(0); const at = no * BLOCK; for (const s of sources) { const a = Math.max(at, s.from), z = Math.min(at + BLOCK, s.end), g = s.to.gain; if (a >= z) continue; const [x, y] = s.buffer.data, d = s.skip;
    if (g.still(a / rate, z / rate)) { const v = g.at(a / rate); if (v) for (let i = a; i < z; i++) { l[i - at] += x[i + d] * v; r[i - at] += y[i + d] * v; } } else for (let i = a; i < z; i++) { const v = g.at(i / rate); l[i - at] += x[i + d] * v; r[i - at] += y[i + d] * v; } }
}

/** May and should this browser play through an element? ?sound=element and ?sound=graph decide it for any browser. A phone that asks for the desktop version of a page calls itself Linux, but its pointer is still a finger. */
export function elementWanted() {
  const asked = /[?&]sound=(element|graph)\b/.exec(location.search)?.[1] ?? globalThis.SOUND, ua = navigator.userAgent; if (asked === 'graph' || !globalThis.MediaSource?.isTypeSupported?.(TYPE)) return false;
  return asked === 'element' || (/\bGecko\/\d/.test(ua) && (/\bAndroid\b/.test(ua) || (/\bLinux\b/.test(ua) && matchMedia('(pointer: coarse)').matches)));
}
// Seconds written ahead: by a page that is seen, at most, and by a hidden one, whose timers come once a second. What the element has not got SPARE seconds before it is heard may come too late: decoder and loudspeaker take about .25 s of it, on a phone as well
const FRONT = .6, BUSY = .8 /* at first: it still has much to do */, MOST = 2.5, HIDDEN = 12, SPARE = .4;
// Silence after every start and jump: Firefox stutters once about .2 s after them when the loudspeaker has a large buffer
const CALM = .35;
export class ElementContext {
  constructor({ sampleRate, ahead = 0 }) {
    this.sampleRate = sampleRate; this.sources = new Set(); this.no = 0; this.ahead = Math.max(BUSY, Math.min(1.2, ahead)); this.brave = 0; this.held = this.going = this.cut = false; this.jobs = []; this.gaps = 0; this.gone = this.spent = this.since = 0; this.least = 9; this.l = new Float32Array(BLOCK); this.r = new Float32Array(BLOCK); this.destination = {};
    /** Set by the page: up to which second everything that will sound is known. Nothing is written beyond it. */
    this.sure = () => Infinity; this.onfail = null; this.moved = { at: 0, since: 0 };
    const el = this.el = new Audio(), ms = new MediaSource(); el.src = URL.createObjectURL(ms); el.onerror = () => this.fail(el.error?.message || 'error of the element');
    ms.addEventListener('sourceopen', () => { URL.revokeObjectURL(el.src); const sb = this.sb = ms.addSourceBuffer(TYPE); sb.onupdateend = () => this.work(); this.jobs.unshift(() => sb.appendBuffer(intro(sampleRate))); this.work(); this.pump(); }, { once: true });
    el.onwaiting = () => { if (!this.going || this.held || this.short || el.seeking || !this.moved.at || performance.now() - this.moved.cut < 1000) return; this.gaps++; this.ahead = Math.min(MOST, this.ahead + .2); this.pump(); };
    this.tick = () => this.pump(); el.ontimeupdate = this.tick; this.timer = setInterval(this.tick, 50); document.addEventListener('visibilitychange', this.tick);
  }
  get currentTime() { return this.el.currentTime; }
  get edge() { return this.no * BLOCK / this.sampleRate; }
  get state() { return this.going ? 'running' : 'suspended'; }
  /** From where on a change can be heard: at the edge, or, where much is written or the music rests, soon after the playhead, and back() has to cut off what is written there. */
  get soon() { return this.near ? this.edge || CALM : Math.min(this.edge, this.first * BLOCK / this.sampleRate) + CALM; }
  get near() { return this.going && this.edge - this.currentTime < 1.6; }
  get first() { return Math.ceil((this.currentTime + .1) * this.sampleRate / BLOCK); }
  createGain() { const gain = new Param(); return { gain, connect: to => { if (to === this.destination) { gain.told = v => { this.el.volume = Math.max(0, Math.min(1, v)); }; gain.told(gain.v); } return to; }, disconnect() {} }; }
  createBuffer(channels, length) { const data = []; return { length, data, copyToChannel: (x, c) => { data[c] = x; } }; }
  createBufferSource() { return new Source(this); }
  resume() { this.going = true; this.held = false; this.moved.since = performance.now(); this.pump(); this.el.play().catch(() => {}); return Promise.resolve(); }
  suspend() { this.going = false; this.el.pause(); return Promise.resolve(); }
  /** The page has to compute first: nothing more is written until resume(). The element runs dry and waits by itself, because Android may put away a page whose element is paused. */
  hold() { this.held = true; }
  /** Takes back what is written, if there is much, and says whether it did. The element has decoded some of it already and only forgets that when it is told to jump: to where it is. */
  back() { if (this.near) return false; const no = Math.min(this.no, this.first); if (no < this.no) { this.no = no; this.job(() => this.sb.remove(no * BLOCK / this.sampleRate, Infinity)); } this.cut = true; this.moved.cut = performance.now(); return true; }
  /** Before this page is busy for a while: is that much written? If not, it will be soon. */
  ready(secs) { const t = this.currentTime, ok = this.sb && !this.sb.updating && !this.jobs.length && this.edge > Math.min(t + secs, this.sure()) - .1; this.brave = ok ? 0 : secs; if (!ok) this.pump(); return ok; }
  job(f) { this.jobs.push(f); this.work(); }
  work() { const sb = this.sb; if (!sb || sb.updating || !this.jobs.length) return; const f = this.jobs.shift(); try { f(); } catch (e) { if (e.name !== 'QuotaExceededError') return this.fail(e.message); this.jobs.unshift(f); sb.remove(0, Math.max(.01, this.currentTime - 1)); return; } if (!sb.updating) this.work(); }
  /** Writes on, as far as it should. */
  pump() {
    if (!this.sb || this.failed) return; const R = this.sampleRate, el = this.el, t = this.currentTime, t0 = performance.now(); for (const s of [...this.sources]) if (s.end <= t * R) { this.sources.delete(s); s.onended?.(); }
    const lead = Math.max(this.ahead, this.brave, document.hidden ? HIDDEN : 0), sure = this.sure(), to = Math.floor(Math.min(t + lead, sure + 1e-6) * R / BLOCK), no = this.no; this.short = sure < t + lead;
    if (this.going && !this.held && !this.short && !this.cut && t > 1 && !el.seeking) { const left = this.edge - t; if (left < SPARE) this.ahead = Math.min(MOST, this.ahead + SPARE - left + .05); this.least = Math.min(this.least, left); if (t - this.since > 30 || t < this.since) { if (this.least > SPARE + .1) this.ahead = Math.max(FRONT, this.ahead - .1); this.least = 9; this.since = t; } }   // a page that is busy for longer writes more ahead, until it is quiet again
    if (!this.held && to > no) { const F = []; for (; this.no < to; this.no++) { mix(this.sources, this.no, this.l, this.r, R); F.push(frame(this.l, this.r, this.no, R)); } const part = fragment(no, F); this.tap?.(part); this.job(() => this.sb.appendBuffer(part)); this.spent += performance.now() - t0; }
    if (this.cut && this.edge > t + .3) { this.cut = false; this.job(() => { this.el.currentTime = this.el.currentTime; }); }
    if (t - this.gone > 30) { this.gone = t; this.job(() => this.sb.remove(0, t - 10)); }
    const m = this.moved; if (t !== m.at || !this.going || this.held || this.edge < t + .3) { m.at = t; m.since = t0; } else if (t0 - m.since > 8000) this.fail('it does not play'); else if (t0 - m.since > 1500) this.ahead = Math.max(this.ahead, 2);   // perhaps it wants more before it begins
  }
  fail(why) { if (this.failed) return; this.failed = why; this.onfail?.(why); this.close(); }   // in this order: the page asks once more what time it is
  close() { clearInterval(this.timer); document.removeEventListener('visibilitychange', this.tick); const el = this.el; el.onpause = el.onplay = el.onerror = el.onwaiting = el.ontimeupdate = null; el.pause(); el.removeAttribute('src'); el.load(); this.sources.clear(); }
}
