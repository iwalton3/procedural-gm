"""python3 -I experiments/instruments/inside.py <file or folder> ...   what goes on inside a shaker after its loudest moment, over 3.5 kHz: level 20, 40, 60, 80, 100, 130, 160 ms after it (dB), the strongest second swell and when,
how uneven it is at 40-120 and 120-400 Hz against noise with the same slow course (1 = as noise, more = clusters), before the peak / to 40 ms after it / later, and how far narrow bands stand out of the spectrum (dB, 90th percentile over a third-octave mean)"""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]/"tools")); from common import *; from scipy.signal import butter, sosfilt
HP=butter(3,3500,"high",fs=SR,output="sos"); win=lambda ms:(lambda k:k/k.sum())(np.hanning(int(ms*SR/1e3)|1)); smooth=lambda e,ms:np.convolve(np.concatenate([e,np.zeros(max(0,int(ms*SR/1e3)+2-len(e)))]),win(ms),"same")[:len(e)]; G=np.random.default_rng(1)
def uneven(x,E,m):
    """power of the envelope's ripple in two bands, against its slow course E, in the samples m"""
    q=(smooth(x**2,.8)/(E+1e-12*E.max()))[m]; q=q-q.mean(); n=len(q)
    if n<1500: return [np.nan]*2
    P=np.abs(np.fft.rfft(q*np.hanning(n)))**2/n; f=np.fft.rfftfreq(n,1/SR); return [P[(f>a)&(f<b)].mean() for a,b in ((40,120),(120,400))]
def look(p):
    x=sosfilt(HP,load(p).mean(axis=1)); E=smooth(x**2,8); i=int(np.argmax(E)); d=lambda ms:10*np.log10(E[min(len(x)-1,i+int(ms*SR/1e3))]/E[i]+1e-7); L=[d(t) for t in (20,40,60,80,100,130,160)]
    S=10*np.log10(smooth(x**2,24)/E[i]+1e-7); low=np.inf; best=(0,0)
    for j in range(i+int(.03*SR),min(len(x)-600,i+int(.3*SR)),200):
        low=min(low,S[j])
        if S[j]-low>best[0] and S[j]>-45: best=(S[j]-low,(j-i)/SR*1e3)
    t=np.arange(len(x)); T=smooth(x**2,30); alive=T>T.max()*10**-3.6; M=[(t>i-int(.07*SR))&(t<=i)&alive,(t>i)&(t<i+int(.04*SR)),(t>=i+int(.04*SR))&(t<i+int(.25*SR))&alive]; U=[]
    F=np.abs(np.fft.rfft(x*np.sqrt(1/(T+1e-9*T.max()))*alive))**2; ref=np.zeros((3,2))
    for _ in range(12):
        ph=np.fft.irfft(np.sqrt(smooth(F,45*1e3*len(x)/SR/SR*20))*np.exp(2j*np.pi*G.random(len(F))),len(x)); z=ph/ph.std()*np.sqrt(T); ref+=[uneven(z,smooth(z**2,30),m) for m in M]
    U=np.array([uneven(x,T,m) for m in M])/(ref/12)
    s=x[max(0,i-3000):i+9000]; P=10*np.log10(np.mean([np.abs(np.fft.rfft(s[a:a+1024]*np.hanning(1024),1024))**2 for a in range(0,len(s)-1024,256)],axis=0)+1e-12); b=np.arange(90,330); C=np.array([P[k-int(k*.12):k+int(k*.12)].mean() for k in b]); return L,best,U,np.percentile(P[b]-C,90)
if __name__=="__main__":
    print("name".ljust(32)+"   20   40   60   80  100  130  160 ms | second swell  | uneven: before, after, late (two bands each) | narrow bands")
    for a in sys.argv[1:]:
        for q in sorted(pathlib.Path(a).glob("*.wav")) if pathlib.Path(a).is_dir() else [pathlib.Path(a)]:
            if not any(k in q.stem.lower() for k in ("shak","old_","new_","in_")) or "roll" in q.stem.lower() or "tamb" in q.stem.lower(): continue
            L,b,U,n=look(q); print(q.stem.ljust(32)+" ".join(f"{x:4.0f}" for x in L)+f"    | {b[0]:4.1f} dB {b[1]:4.0f} ms | "+"  ".join(" ".join(f"{u:4.1f}" for u in r) for r in U)+f"  | {n:.1f}")
