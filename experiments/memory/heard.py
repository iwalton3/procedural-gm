"""python3 experiments/memory/heard.py a.wav b.wav [b2.wav ...]   how much of a difference between two versions of the same music an ear could notice, roughly. Not a verdict: an ordering, with yardsticks.
Both are split into 40 bands of the ear's width every 10 ms, neighbours hide what is weaker (25 dB per band downwards, 10 upwards), a loud moment hides the next 100 ms, and the loudest moment counts as 80 dB, so the threshold of hearing is where it would be.
Prints: the share of moments with more than 2 dB of difference in at least 4 bands that can be heard (`moments`), the mean difference in those bands in dB (`mean`), its 95th percentile, and where along the music and in the spectrum it is largest."""
import sys, subprocess, numpy as np; from scipy.signal import lfilter
SR=44100; HOP=441; EDGE=lambda e:(10**(e/21.4)-1)/.00437
def load(p): return np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
C=EDGE(np.linspace(2.2,37,40))
def ear(x, ref):
    n=2048; w=np.hanning(n); f=np.fft.rfftfreq(n,1/SR); E=0
    e=21.4*np.log10(.00437*f+1); c=21.4*np.log10(.00437*C+1); W=np.exp(-.5*((e[None,:]-c[:,None])/.5)**2)
    for ch in (0,1):
        y=np.pad(x[:,ch],(n//2,n)); k=(len(x))//HOP; fr=np.lib.stride_tricks.sliding_window_view(y,n)[::HOP][:k]; P=np.zeros((k,len(C)))
        for a in range(0,k,2000): P[a:a+2000]=(np.abs(np.fft.rfft(fr[a:a+2000]*w,axis=1))**2)@W.T
        E=E+P
    d=c[None,:]-c[:,None]; S=10**(-np.where(d>0,10*d,-25*d)/10*1.0); E=E@S           # spread: up 10, down 25 dB a band
    g=np.exp(-1/(.03*SR/HOP)); F=E.copy()
    for i in range(1,len(F)): F[i]=np.maximum(F[i],F[i-1]*g)                               # what was loud a moment ago
    quiet=3.64*(C/1000)**-.8-6.5*np.exp(-.6*(C/1000-3.3)**2)+1e-3*(C/1000)**4
    L=10*np.log10(F/ref+1e-12)+80; return np.maximum(L,quiet[None,:]+6), L>quiet[None,:]+6
def compare(a,b,name):
    n=min(len(a),len(b)); a,b=a[:n],b[:n]; w=np.hanning(2048)
    t=np.array([ (a[i:i+4410]**2).mean() for i in range(0,n-4410,4410)])
    ref=t.max()*24*(w**2).sum()                                  # loudest tenth of a second = 80 dB over all bands, near enough
    A,ha=ear(a,ref); B,hb=ear(b,ref); D=np.abs(A-B)*(ha|hb); near=np.maximum(A,B)>np.maximum(A,B).max(1,keepdims=True)-35; D=D*near; N=(ha|hb)&near
    big=(D>2).sum(1)>=4; on=N.sum(1)>4; m=D.sum()/max(1,N.sum()); per=D.sum(1)/np.maximum(1,N.sum(1)); band=D.sum(0)/np.maximum(1,N.sum(0)); j=int(np.argmax(np.convolve(per,np.ones(100)/100,"same")))
    print(f"{name:28s} moments {100*big[on].mean():5.1f}%  mean {m:5.2f} dB  p95 {np.percentile(D[N],95):5.2f} dB  most at {j*HOP/SR:5.1f} s and {C[int(np.argmax(band))]:5.0f} Hz ({band.max():.1f} dB)   by third: low {band[:12].mean():.2f} mid {band[12:26].mean():.2f} high {band[26:].mean():.2f}")
if __name__=="__main__":
    a=load(sys.argv[1])
    for p in sys.argv[2:]: compare(a,load(p),p.split('/')[-1])
