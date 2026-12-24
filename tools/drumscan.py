"""Per drum: energy by band (dB, 0 = loudest band), each band's time to fall 30 dB, and the strongest low modes."""
from common import *; import sys
from scipy.signal import butter, sosfilt
DR=[35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,59]; BE=[(40,120),(120,300),(300,800),(800,2000),(2000,5000),(5000,9000),(9000,16000)]
def scan(x):
    x=x[onset(x):][:2*SR].mean(axis=1); pk=abs(x).max(); L=[];T=[]
    for a,b in BE:
        y=sosfilt(butter(3,[a,b],"band",fs=SR,output="sos"),x); e=np.convolve(y**2,np.ones(441)/441,"same")[::88]; m=e.max(); L.append(10*np.log10(m+1e-14)); i=int(np.argmax(e)); d=np.nonzero(e[i:]<m*1e-3)[0]; T.append((d[0]*88/SR) if len(d) else 9.9)
    L=np.array(L)-max(L); s=abs(np.fft.rfft(x[:SR//3]*np.hanning(2*(SR//3))[SR//3:][:len(x[:SR//3])],1<<17)); f=np.arange(len(s))*SR/(1<<17); g=20*np.log10(s+1e-9); g-=g.max(); pk=[]
    for i in np.argsort(-g):
        if g[i]<-26 or len(pk)>=6: break
        if all(abs(f[i]/q-1)>.07 for q,_ in pk): pk.append((f[i],g[i]))
    return " ".join(f"{l:4.0f}/{t:3.2f}" for l,t in zip(L,T))+"  | "+" ".join(f"{a:.0f}:{b:.0f}" for a,b in pk)
w={s:load(ROOT/p) for s,p in (("fluid","refs/sf2/fluid_drums.wav"),("sgm","refs/sf2/sgm_drums.wav"),("ours","out/drums.wav"))}
print("key src    "+" ".join(f"{a}-{b}" for a,b in BE))
for i,k in enumerate(DR):
    if len(sys.argv)>1 and str(k) not in sys.argv[1:]: continue
    for s in w: print(k,f"{s:5s}",scan(sf_note(w[s],i)))
