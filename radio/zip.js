// A zip with one file in it, stored as it is: in an artifact the platform hands out zip files, but no FLAC.
const TABLE = new Uint32Array(256).map((_, i) => { for (let j = 0; j < 8; j++) i = i & 1 ? i >>> 1 ^ 0xedb88320 : i >>> 1; return i; });
/** All parts of the zip. name: of the file inside, parts: its bytes, at: a Date. */
export function zipped(name, parts, at = new Date()) {
  let c = -1, size = 0; for (const p of parts) { size += p.length; for (let i = 0; i < p.length; i++) c = c >>> 8 ^ TABLE[(c ^ p[i]) & 255]; } c = ~c >>> 0;
  const two = x => [x & 255, x >>> 8 & 255], four = x => [...two(x), ...two(x >>> 16)], text = new TextEncoder().encode(name), time = at.getHours() << 11 | at.getMinutes() << 5 | at.getSeconds() >> 1, day = at.getFullYear() - 1980 << 9 | at.getMonth() + 1 << 5 | at.getDate();
  const same = [...two(20), ...two(2048), ...two(0), ...two(time), ...two(day), ...four(c), ...four(size), ...four(size), ...two(text.length), ...two(0)], head = [80, 75, 3, 4, ...same, ...text], list = [80, 75, 1, 2, ...two(20), ...same, ...zeros(14), ...text];   // 2048: the name is UTF-8
  return [new Uint8Array(head), ...parts, new Uint8Array([...list, 80, 75, 5, 6, ...zeros(4), ...two(1), ...two(1), ...four(list.length), ...four(head.length + size), 0, 0])];
}
const zeros = n => Array(n).fill(0);
