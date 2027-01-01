// how often each kind and way comes up in station2, and how long composing takes
const R=new URL('../../radio/v2/', import.meta.url).href;
const { LIVING, track } = await import(R+'catalogue.js');
const T={}; for (const st of ['a1','b2','c3','d4']) for (let n=1;n<=17*25;n++){ const s=track(st,n), o=s.options, way=o.who.way?.start??(o.who.way?JSON.stringify(o.who.way):'-'); const k=(o.feel??'-')+(way!=='-'?' ('+way+')':''); ((T[s.genre]??={})[k]??=0); T[s.genre][k]++; }
for (const [g,o] of Object.entries(T)) console.log(g.padEnd(11), Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,c])=>`${k} ${c}`).join(', '));
