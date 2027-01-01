// The innermost loops as WebAssembly (kernels.c), 2 to 5 times faster than in JavaScript. Where it is missing `fast.on` stays false and the callers run their own loops, which sound the same.
// Its memory never grows, because growing it would cut off every array that looks into it. Working space is a stack: const at = fast.enter(); ... fast.leave(at).
import { KERNELS } from './kernels.js';
const SIZE = 96 << 20, BIG = 1 << 16;
export const fast = (() => {
  const off = { on: false, enter: () => 0, leave() {}, fits: () => false }; try {
    const bytes = Uint8Array.from(atob(KERNELS), c => c.charCodeAt(0)), memory = new WebAssembly.Memory({ initial: SIZE >> 16, maximum: SIZE >> 16 }), run = new WebAssembly.Instance(new WebAssembly.Module(bytes), { env: { memory } }).exports, M = memory.buffer; let top = run.__heap_base.value + 15 & ~15, end = SIZE;
    const f32 = n => { const a = new Float32Array(M, top, n); top += n * 4 + 31 & ~15; return a; }, f64 = n => { const a = new Float64Array(M, top, n); top += n * 8 + 31 & ~15; return a; };
    // turns for the Fourier transform, the same for every size
    const cs = f64(BIG), sn = f64(BIG); for (let h = 1; h < BIG; h <<= 1) for (let k = 0; k < h; k++) { cs[h + k] = Math.cos(Math.PI * k / h); sn[h + k] = Math.sin(Math.PI * k / h); }
    return { on: true, sizes: BIG, memory: M, run, f32, f64, cs, sn, enter: () => top, leave: at => { top = at; }, /** Whether so many bytes are left. */ fits: bytes => fast.on && top + bytes + 4096 < end,
      /** Space that is never given back, from the far end. */ keep32: n => { end = end - n * 4 & ~15; return new Float32Array(M, end, n); }, last: () => end };
  } catch { return off; }
})();
/** Long-lived arrays in fast memory, for the rooms in halls.js. `who.data` is the array outside. What was not asked for longest is put back there when somebody else needs the place. */
export const vault = (() => {
  let mem, clock = 0; const items = [];
  return who => {
    let it = items.find(i => i.who === who); const n = who.data.length; if (!it) {
      if (!mem) { if (mem === null || !fast.fits((28 << 20) + (24 << 20))) return mem = null; mem = fast.keep32(7 << 20); } if (n > mem.length / 2) return null;
      for (;;) { items.sort((a, b) => a.at - b.at); let at = 0; for (const i of items) { if (i.at - at >= n) break; at = i.at + i.who.data.length; } if (at + n <= mem.length) { items.push(it = { who, at }); break; } const old = items.reduce((a, b) => a.used < b.used ? a : b); old.who.data.set(mem.subarray(old.at, old.at + old.who.data.length)); items.splice(items.indexOf(old), 1); }
      mem.set(who.data, it.at); }
    it.used = ++clock; return mem.subarray(it.at, it.at + n);
  };
})();
