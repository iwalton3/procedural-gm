export const P = new URL('../../', import.meta.url).href;
export const {FFT,SR,biquad}=await import(P+'src/dsp.js');
export const db=x=>10*Math.log10(x+1e-20);
export const BANDS=[[20,60],[60,120],[120,250],[250,500],[500,1000],[1000,2000],[2000,4000],[4000,8000],[8000,16000]];
// band stats: energy, L/R correlation (real part of coherence), side/mid
export function stats(l,r,N=8192){const f=new FFT(N),A=BANDS.map(()=>[0,0,0]);for(let a=0;a+N<=l.length;a+=N/2){const x=new Float64Array(N),xi=new Float64Array(N),y=new Float64Array(N),yi=new Float64Array(N);for(let i=0;i<N;i++){const w=.5-.5*Math.cos(2*Math.PI*i/N);x[i]=l[a+i]*w;y[i]=r[a+i]*w}f.forward(x,xi);f.forward(y,yi);for(let k=1;k<N/2;k++){const h=k*SR/N,b=BANDS.findIndex(([p,q])=>h>=p&&h<q);if(b<0)continue;A[b][0]+=x[k]**2+xi[k]**2;A[b][1]+=y[k]**2+yi[k]**2;A[b][2]+=x[k]*y[k]+xi[k]*yi[k]}}
 return A.map(([p,q,c])=>({e:db((p+q)/2),corr:c/Math.sqrt(p*q+1e-30),sm:db((p+q-2*c)/(p+q+2*c+1e-30))}))}
export const row=(n,a)=>console.log(n.padEnd(30),a.map(x=>(typeof x==='number'?x.toFixed(Math.abs(x)<10?2:1):x).padStart(7)).join(''));
