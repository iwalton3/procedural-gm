"""How long, how loud and how bright the breaths of the nine real singers in refs/vocalset are, between two lines. python3 tools/breaths.py"""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from phrases import *
B=[(150,500),(500,1000),(1000,1800),(1800,2800),(2800,4000),(4000,6000),(6000,9000),(9000,14000)]
def go(p):
    x=load(p).mean(axis=1); f=f0track(x); n=len(f); E=rms(x,80,15000)[:n]; v=f>0; ref=np.median(E[v]); on=v&(E>ref-22); floor=np.percentile(E,2); X=[rms(x,a,b)[:n] for a,b in B]; hf=rms(x,1000,14000)[:n]; out=[]; hfl=np.percentile(hf,3)
    V=[(a,b) for a,b in runs(on) if b-a>8]
    for (a0,b0),(a,b) in zip(V,V[1:]):
        if not .25*FR<a-b0<2.2*FR: continue
        s=slice(b0+int(.08*FR),a-int(.02*FR)); m=hf[s]>hfl+8; R=[(i,j) for i,j in runs(m) if j-i>.09*FR]
        if not R: continue
        i,j=max(R,key=lambda t:t[1]-t[0]); i+=s.start; j+=s.start; k=slice(i,j); pk=E[k].max()
        out.append(dict(who=p.name[:7],gap=(a-b0)/FR,len=(j-i)/FR,to=(a-j)/FR,lev=pk-ref,rise=int(np.argmax(E[k]))/max(1,j-i),bands=[float(np.median(z[k][E[k]>pk-8]))-pk for z in X]))
    return out
P=sorted((ROOT/"refs/vocalset").glob("f*_row_straight.wav"))+sorted((ROOT/"refs/vocalset").glob("f*_dona_straight.wav"))
with cf.ProcessPoolExecutor(12) as ex: A=sum(ex.map(go,P),[])
for r in A: print(r["who"],*(f"{r[k]:6.2f}" for k in("gap","len","to","lev","rise"))," ".join(f"{z:4.0f}" for z in r["bands"]))
print("median",*(f"{np.median([r[k] for r in A]):6.2f}" for k in("gap","len","to","lev","rise")),*(f"{z:4.0f}" for z in np.median([r["bands"] for r in A],axis=0)))
