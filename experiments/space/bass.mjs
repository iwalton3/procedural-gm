import {P,SR,stats,row,BANDS,db,biquad} from './lib.mjs'; const {rng}=await import(P+'src/dsp.js');const {sub808}=await import(P+'src/garage.js');
const V=[];for(let k=0;k<6;k++){const a=[28,33,36,31,38,30][k];V.push({t:k*.8,d:k%2?.8:.7,key:a,vel:114})}
const mk=()=>{const b=sub808(V).l;for(let i=0;i<b.length;i++)b[i]=Math.tanh(b[i]*63)*.5;biquad(b,'peak',45,.6,-8);biquad(b,'peak',600,.45,7);biquad(b,'lp',3600,.7);biquad(b,'lp',3600,.7);return b};const b=mk();
const taps=(K,ms,seed,dec=3)=>{const r=rng(seed),o=[];let e=0;for(let i=0;i<K;i++){const g=(r()<.5?-1:1)*Math.exp(-dec*i/K);o.push([Math.floor((i+r())/K*ms*SR/1000),g]);e+=g*g}return o.map(([a,g])=>[a,g/Math.sqrt(e)])};
const fir=(x,T)=>{const o=new Float32Array(x.length);for(const [d,g] of T)for(let i=d;i<x.length;i++)o[i]+=x[i-d]*g;return o};
row('band to Hz',BANDS.map(x=>String(x[1])));{const s=stats(b,b);row('808 now: energy',s.map(x=>x.e))}
for(const [K,ms] of [[30,30],[16,15],[12,24]])for(const [cut,g] of [[140,.5],[140,.71],[140,1]]){const C=[];for(const seed of [3,8,21,40]){const s=fir(b,taps(K,ms,seed));biquad(s,'hp',cut,.54);biquad(s,'hp',cut,1.3);const L=b.map((v,i)=>v+g*s[i]),R=b.map((v,i)=>v-g*s[i]);C.push(stats(L,R))}row(`side ${K} taps/${ms}ms hp${cut} g${g}`,BANDS.map((_,i)=>C.reduce((a,x)=>a+x[i].corr,0)/C.length))}
// two distortions with different bias/drive instead: harmonics differ between the ears
{const x=sub808(V).l,y=x.slice();const A=x.map(v=>Math.tanh(v*63+.35)*.5),B=y.map(v=>Math.tanh(v*40-.35)*.5);row('different drive L/R corr',stats(A,B).map(q=>q.corr))}
// Haas on everything above 140
{const lo=b.slice();biquad(lo,'lp',140,.54);biquad(lo,'lp',140,1.3);const hi=b.slice();biquad(hi,'hp',140,.54);biquad(hi,'hp',140,1.3);const d=.012*SR|0,L=lo.map((v,i)=>v+hi[i]),R=lo.map((v,i)=>v+(i>=d?hi[i-d]:0)),m=L.map((v,i)=>(v+R[i])/2),A=stats(L,L),M=stats(m,m);row('Haas 12 ms >140 Hz: corr',stats(L,R).map(q=>q.corr));row('   mono sum loses dB',M.map((x,i)=>x.e-A[i].e))}
// what a phone hears: >200 Hz share
