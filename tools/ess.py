"""python3 tools/ess.py <wav> <timeline.json> ...: how the noisy consonants sit against the vowels. dB relative to the average vowel."""
import sys, json; from common import *; from scipy.signal import butter, sosfilt
E=[0,500,1000,2000,3500,5000,7000,9000,12000,16000]
def bands(s): p=np.abs(np.fft.rfft(s*np.hanning(len(s)),4096))**2; f=np.arange(len(p))*SR/4096; return np.array([p[(f>=a)&(f<b)].sum()/len(s)/1500 for a,b in zip(E,E[1:])])
db=lambda v: 10*np.log10(np.asarray(v)+1e-14); S5=butter(4,3000,"hp",fs=SR,output="sos")
print(" "*24+"  all | "+" ".join(f"{b:5d}" for b in E[1:])+" | rise ms")
for w,j in zip(sys.argv[1::2],sys.argv[2::2]):
    x=load(ROOT/w).mean(axis=1); J=json.load(open(ROOT/j))["segs"]; h=sosfilt(S5,x); print(w)
    V=np.mean([bands(x[int((g["t0"]+.05)*SR):int((g["t0"]+.13)*SR)]) for g in J if g["v"]],axis=0); ref=db(V.sum()); print(f"  {'vowels':22s}{0:5.0f} | "+" ".join(f"{v:5.0f}" for v in db(V)-ref))
    for nm,F in (("S",[320,1450,2550]),("Z",[260,1500,2550]),("F",[340,1100,2100]),("SH",[320,1850,2700])):
        G=[g for g in J if not g["v"] and g["F"]==F and g["t1"]-g["t0"]>.05]
        if not G: continue
        v=np.mean([bands(x[int((g["t0"]+.2*(g["t1"]-g["t0"]))*SR):int((g["t1"]-.2*(g["t1"]-g["t0"]))*SR)]) for g in G],axis=0); R=[]
        for g in G:
            e=np.convolve(h[int((g["t0"]-.04)*SR):int(g["t1"]*SR)]**2,np.ones(130)/130,"same"); m=e.max(); R.append((np.argmax(e>.7*m)-np.argmax(e>.05*m))/SR*1000)
        print(f"  {nm:22s}{db(v.sum())-ref:5.0f} | "+" ".join(f"{q:5.0f}" for q in db(v)-ref)+f" | {np.median(R):4.0f}")
