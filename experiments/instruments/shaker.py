"""python3 -I experiments/instruments/shaker.py <file or folder> ...   one stroke of a shaker: when it peaks, how fast it comes and goes, its bands before and after the peak, and how grainy it is"""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]/"tools")); from common import *; from scipy.signal import butter, sosfilt
BE=[(300,1200),(1200,2500),(2500,5000),(5000,8000),(8000,12000),(12000,18000)]; SOS=[butter(3,b,"band",fs=SR,output="sos") for b in BE]; f=lambda v:" ".join(f"{x:5.0f}" for x in v)
def stroke(x):
    x=sosfilt(butter(2,300,"high",fs=SR,output="sos"),x.mean(axis=1)); w=int(.004*SR); e=np.convolve(x**2,np.hanning(w)/np.hanning(w).sum(),"same"); p=int(np.argmax(e)); d=10*np.log10(e/e[p]+1e-9)
    back=lambda q:(p-next((i for i in range(p,-1,-1) if d[i]<-q),0))/SR*1e3; on=lambda q:(next((i for i in range(p,len(d)) if d[i]<-q and d[i:i+400].max()<-q+3),len(d))-p)/SR*1e3
    a,z=x[max(0,p-int(.05*SR)):max(1,p-int(.008*SR))],x[p:p+int(.05*SR)]; B=lambda y:np.array([10*np.log10((sosfilt(s,y)**2).mean()+1e-12) for s in SOS])
    y=sosfilt(SOS[3],x)[max(0,p-int(.03*SR)):p+int(.05*SR)]; k=np.array([(q**4).mean()/((q**2).mean()**2) for q in (y[i:i+221] for i in range(0,len(y)-221,110))]); A,Z=B(a),B(z); t=lambda L:L-10*np.log10((10**(L/10)).sum())
    return p/SR*1e3,back(10),back(20),on(10),on(20),on(30),t(A),t(Z),np.median(k)
print("name".ljust(34)+"peak at | up from -10, -20 | down to -10 -20 -30, all ms | bands before the peak (to 1.2 2.5 5 8 12 18 kHz) | after it | grain (3 = smooth noise)")
for a in sys.argv[1:]:
    for q in sorted(pathlib.Path(a).glob("*.wav")) if pathlib.Path(a).is_dir() else [pathlib.Path(a)]:
        if "Roll" in q.name: continue
        r=stroke(load(q)); print(q.stem.ljust(34)+f"{r[0]:5.0f}   | {r[1]:4.0f} {r[2]:4.0f} | {r[3]:4.0f} {r[4]:4.0f} {r[5]:4.0f} | {f(r[6])} | {f(r[7])} | {r[8]:.1f}")
