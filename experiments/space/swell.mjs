// how smooth is the backwards room, against a full-density convolution of the same length? kurtosis of the response in 20 ms windows: 3 = noise, more = single clicks
import {P,SR,db} from './lib.mjs'; const {Swell,Space}=await import(P+'src/rooms.js');
const kurt=(x,a,b)=>{let m2=0,m4=0,n=0;for(let i=a;i<b;i++){m2+=x[i]**2;m4+=x[i]**4;n++}return m4/n/((m2/n)**2+1e-30)};
const go=(room,secs)=>{const n=secs*SR|0,x=new Float32Array(n),y=new Float32Array(n);x[0]=y[0]=1;for(let a=0;a<n;a+=4096)room.run(a,x.subarray(a,Math.min(n,a+4096)),y.subarray(a,Math.min(n,a+4096)));return x};
{const x=go(new Swell({secs:.85,cut:4600}),1.2),K=[];for(let t=.05;t<.84;t+=.1){const a=t*SR|0;K.push(kurt(x,a,a+SR*.05|0).toFixed(0))}const E=(a,b)=>{let e=0;for(let i=a*SR|0;i<b*SR;i++)e+=x[i]**2;return e};console.log('Swell .85 s kurtosis per 50 ms (noise=3):',K.join(' '),' level per 100 ms:',[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1].map(t=>db(E(t,t+.1)).toFixed(0)).join(' '))}
{const x=go(new Space({secs:5.5,cut:3400}),3),K=[];for(const t of [.05,.1,.15,.2,.3,.5,1,2]){const a=t*SR|0;K.push(t+':'+kurt(x,a,a+SR*.05|0).toFixed(1))}console.log('Space kurtosis',K.join(' '))}
