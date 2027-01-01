"""python3 tools/harmonics.py <voice> <reference voice>: harmonic levels in held vowels, and how each one moves over time."""
import sys, json; from common import *
A,Bv=sys.argv[1:3]; X={v:load(ROOT/f"out/voice_{v}.wav").mean(axis=1) for v in (A,Bv)}; J=[g for g in json.load(open(ROOT/f"out/voice_{A}.json"))["segs"] if g["v"] and g["t1"]-g["t0"]>.7]
def track(x,g,f0,h):   # complex demodulation of harmonic h at 200 frames a second
    a=min(g["t0"]+.6,g["t1"]-.5); i=np.arange(int(a*SR),int((a+.4)*SR)); w=np.hanning(1024); s=x[i]*np.exp(-2j*np.pi*f0*h*i/SR); return np.abs(np.convolve(s,w,"valid")[::220])/w.sum()*2
D=[]; W={A:[],Bv:[]}
print("levels in dB, relative to each voice's own average vowel power; one row per held syllable")
for g in J:
    f0=440*2**((g["key"]-69)/12); out={}
    for v,x in X.items():
        T=[track(x,g,f0,h) for h in range(1,17) if h*f0<9000]; L=np.array([10*np.log10((t**2).mean()+1e-12) for t in T]); out[v]=L-10*np.log10((10**(L/10)).sum())
        W[v].append(np.mean([20*np.log10(t+1e-9).std() for t in T[:8]]))
    print(f"{g['text']:7s}{f0:4.0f}Hz "+" ".join(f"{d:+4.0f}" for d in out[A]-out[Bv])+f"   | {A} H1..H4 "+" ".join(f"{q:4.0f}" for q in out[A][:4])+f" | {Bv} "+" ".join(f"{q:4.0f}" for q in out[Bv][:4])); D.append((np.arange(1,len(out[A])+1)*f0,out[A]-out[Bv]))
f=np.concatenate([d[0] for d in D]); d=np.concatenate([d[1] for d in D]); print("\naverage difference by frequency:"); 
for a,b in ((0,400),(400,800),(800,1500),(1500,2500),(2500,3500),(3500,4500),(4500,6000),(6000,9000)):
    m=(f>=a)&(f<b); print(f"  {a:5d}-{b:5d} Hz {d[m].mean():+5.1f} dB  (spread {d[m].std():.1f})")
print("harmonic level wobble while held, dB:", {v:round(float(np.mean(w)),2) for v,w in W.items()})
