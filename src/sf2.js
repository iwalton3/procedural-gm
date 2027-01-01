// Minimal SoundFont 2.01 writer: bakes the procedural bank into a file any MIDI player can load.
import { SR } from './dsp.js';
const enc = s => new TextEncoder().encode(s);
const chunk = (id, data) => { const n = data.length, o = new Uint8Array(8 + n + (n & 1)); o.set(enc(id)); new DataView(o.buffer).setUint32(4, n, true); o.set(data, 8); return o; };
const join = a => { const o = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };
const list = (id, parts) => chunk('LIST', join([enc(id), ...parts]));
const zstr = s => { const b = enc(s); return b.length & 1 ? join([b, new Uint8Array(1)]) : join([b, new Uint8Array(2)]); };
const G = { pan: 17, release: 38, inst: 41, keys: 43, vels: 44, sample: 53, modes: 54, excl: 57, root: 58 };

/** presets: [{ name, program, bank, zones: [{ note, key, lo, hi, vlo, vhi, choke }] }], where note comes from render() */
export function writeSf2(presets, title = 'Procedural GM') {
  const pcm = [], shdr = [], igen = [], ibag = [], inst = [], pgen = [], pbag = [], phdr = []; let pos = 0;
  const rec = (n, fn) => { const b = new Uint8Array(n); fn(new DataView(b.buffer), b); return b; }, name = (b, s) => b.set(enc(s.slice(0, 19)));
  const gen = (to, op, v) => to.push(rec(4, d => { d.setUint16(0, op, true); d.setInt16(2, v, true); })), range = (to, op, a, b) => to.push(rec(4, (d, u) => { d.setUint16(0, op, true); u[2] = a; u[3] = b; }));
  const addSample = (nm, x, loop, key, type, link) => {
    const b = new Int16Array(x.length + 46); for (let i = 0; i < x.length; i++) b[i] = Math.max(-32768, Math.min(32767, Math.round(x[i] * 32767)));   // 46 zeros between samples, per spec
    pcm.push(new Uint8Array(b.buffer)); const s = pos, [a, z] = loop || [8, x.length - 8]; pos += b.length;
    shdr.push(rec(46, (d, u) => { name(u, nm); [s, s + x.length, s + a, s + z, SR].forEach((v, i) => d.setUint32(20 + i * 4, v, true)); u[40] = key; d.setUint16(42, link, true); d.setUint16(44, type, true); })); return shdr.length - 1;
  };
  for (const p of presets) {
    phdr.push(rec(38, (d, u) => { name(u, p.name); d.setUint16(20, p.program, true); d.setUint16(22, p.bank, true); d.setUint16(24, pbag.length, true); }));
    pbag.push(rec(4, d => d.setUint16(0, pgen.length, true))); gen(pgen, G.inst, inst.length);
    inst.push(rec(22, (d, u) => { name(u, p.name); d.setUint16(20, ibag.length, true); }));
    for (const z of p.zones) {
      const { l, r, loop, release } = z.note, mono = l.every((v, i) => v === r[i]), id = `${p.name.slice(0, 10)} ${z.key}v${z.vhi}`, n = shdr.length;
      for (const [x, pan, type, link, tag] of mono ? [[l, 0, 1, 0, '']] : [[l, -500, 4, n + 1, 'L'], [r, 500, 2, n, 'R']]) {
        const s = addSample(id + tag, x, loop, z.key, type, link); ibag.push(rec(4, d => d.setUint16(0, igen.length, true)));
        range(igen, G.keys, z.lo, z.hi); range(igen, G.vels, z.vlo, z.vhi); gen(igen, G.pan, pan); gen(igen, G.release, Math.round(1200 * Math.log2(release / .6)));   // SF2 counts the time to fall 100 dB, ours is 60
        if (z.choke) gen(igen, G.excl, z.choke); gen(igen, G.modes, loop ? 1 : 0); gen(igen, G.root, z.key); gen(igen, G.sample, s);
      }
    }
  }
  phdr.push(rec(38, (d, u) => { name(u, 'EOP'); d.setUint16(24, pbag.length, true); })); pbag.push(rec(4, d => d.setUint16(0, pgen.length, true))); pgen.push(new Uint8Array(4));
  inst.push(rec(22, (d, u) => { name(u, 'EOI'); d.setUint16(20, ibag.length, true); })); ibag.push(rec(4, d => d.setUint16(0, igen.length, true))); igen.push(new Uint8Array(4)); shdr.push(rec(46, (d, u) => name(u, 'EOS')));
  const body = join([enc('sfbk'), list('INFO', [chunk('ifil', new Uint8Array([2, 0, 1, 0])), chunk('isng', zstr('EMU8000')), chunk('INAM', zstr(title))]), list('sdta', [chunk('smpl', join(pcm))]),
    list('pdta', [['phdr', phdr], ['pbag', pbag], ['pmod', [new Uint8Array(10)]], ['pgen', pgen], ['inst', inst], ['ibag', ibag], ['imod', [new Uint8Array(10)]], ['igen', igen], ['shdr', shdr]].map(([k, v]) => chunk(k, join(v))))]);
  return chunk('RIFF', body);
}
