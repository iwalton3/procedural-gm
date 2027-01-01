import {P,SR,stats,row,BANDS,db} from './lib.mjs'; import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
const {compose}=await import(P+'radio/compose.js'),{Stream}=await import(P+'src/stream.js');
if(!isMainThread){const {genre,seed,pick,mod}=workerData,s=compose({genre,seed,length:'short'});const sec=s.info.sections.find(x=>x.last)||s.info.sections.at(-2);if(pick)s.notes=s.notes.filter(n=>pick.includes(n.ch));if(mod==='dry'){s.wet=1e-6;delete s.fx.space;delete s.fx.reverse;delete s.fx.echo}if(mod==='nospace'){delete s.fx.space}
 const o=new Stream(s,{from:sec.t*60/s.bpm}).read(16*SR);parentPort.postMessage(stats(o[0],o[1]));}
else{const run=d=>new Promise((ok,no)=>{const w=new Worker(new URL(import.meta.url),{workerData:d});w.on('message',ok);w.on('error',no)});
 const mean=L=>L[0].map((_,i)=>({e:db(L.reduce((a,x)=>a+10**(x[i].e/10),0)/L.length),corr:L.reduce((a,x)=>a+x[i].corr,0)/L.length,sm:L.reduce((a,x)=>a+x[i].sm,0)/L.length}));
 row('band to Hz',BANDS.map(b=>String(b[1])));
 const jobs=JSON.parse(process.argv[2]);const out=await Promise.all(jobs.map(async j=>[j,mean(await Promise.all(['q1','q2','q3','q4'].map(seed=>run({...j,seed}))))]));
 for(const [j,m] of out){const n=j.genre+' '+(j.pick||'ALL')+' '+(j.mod||'');row(n,m.map(x=>x.corr));if(j.e)row('   energy',m.map(x=>x.e))}}
