import {P,SR,stats,row,BANDS,db,biquad} from './lib.mjs'; const {Space,Swell}=await import(P+'src/rooms.js');
row('band',BANDS.map(b=>String(b[1])));
for(const [n,o] of [['postrock space 5.5/3400',{secs:5.5,cut:3400}],['gaze 3.8/3800',{secs:3.8,cut:3800}],['witch 7/2300',{secs:7,cut:2300}]]){const s=new Space(o),n2=SR*8|0,x=new Float32Array(n2),y=new Float32Array(n2);x[100]=y[100]=1;for(let a=0;a<n2;a+=4096){const u=x.subarray(a,Math.min(n2,a+4096)),v=y.subarray(a,Math.min(n2,a+4096));s.run(a,u,v)}
 const st=stats(x,y);row(n+' energy',st.map(q=>q.e));row('   corr',st.map(q=>q.corr));
 // decay per band
 const t60=BANDS.map(([p,q])=>{const b=x.slice();biquad(b,'hp',p,.7);biquad(b,'hp',p,.7);biquad(b,'lp',q,.7);biquad(b,'lp',q,.7);let c=0;const e=new Float64Array(b.length+1);for(let i=b.length-1;i>=0;i--)e[i]=e[i+1]+b[i]*b[i];const t=d=>{let i=0;while(i<b.length&&db(e[i]/e[0])>d)i++;return i/SR};return (t(-25)-t(-5))*3});row('   T60 from -5..-25',t60);
 // envelope in windows
 const E=(a,b)=>{let e=0;for(let i=a*SR/1000+100|0;i<b*SR/1000+100;i++)e+=x[i]**2+y[i]**2;return e},tot=E(0,7000);console.log('   0-50,50-80,80-160,160-end dB of total',[[0,50],[50,80],[80,160],[160,7000]].map(([a,b])=>db(E(a,b)/tot).toFixed(1)).join('  '));
 let first=0;while(Math.abs(x[first])<1e-5)first++;console.log('   first sound ms',((first-100)/SR*1000).toFixed(1));}
