"""How much brighter a voice gets when it gets louder, within a note and from note to note, against real singers. python3 tools/brighter.py [our.wav ...]"""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from phrases import *
def go(p):
    x=load(p).mean(axis=1); f=f0track(x); n=len(f); E=rms(x,80,15000)[:n]; lo=rms(x,150,1500)[:n]; mid=rms(x,2000,5000)[:n]; v=f>0; ref=np.median(E[v]); c=np.where(v,1200*np.log2(np.maximum(f,1)/440),np.nan)
    P=[];i=0
    while i<n:
        if np.isnan(c[i]): i+=1; continue
        j=i;m=c[i]
        while j<n and not np.isnan(c[j]) and abs(c[j]-m)<70: m+=(c[j]-m)*.08; j+=1
        if j-i>.12*FR: P.append((i,j))
        i=max(j,i+1)
    inn=[]; L=[];M=[]; fl=[]
    for a,b in P:
        a+=6;b-=4; k=E[a:b]>ref-14
        if k.sum()<14: continue
        l,m=lo[a:b][k],mid[a:b][k]; L.append(np.median(E[a:b][k])); M.append(np.median(m-l))
        if l.std()>1: inn.append(np.polyfit(l,m,1)[0]-1)
        e=E[a:b]; q=e-np.convolve(np.pad(e,4,mode="edge"),np.ones(9)/9,"valid"); fl.append(q.std())
    return np.median(inn), np.polyfit(L,M,1)[0], np.std(L), np.median(fl)
R=sorted((ROOT/"refs/vocalset").glob("f*_row_straight.wav"))+sorted((ROOT/"refs/vocalset").glob("f*_dona_straight.wav")); O=[pathlib.Path(p) for p in sys.argv[1:]]
with cf.ProcessPoolExecutor(12) as ex: A=list(ex.map(go,R+O))
print("              within a note | note to note | spread of notes dB | fine flutter dB"); print("real", np.round(np.percentile([a for a in A[:len(R)]],[25,50,75],axis=0),2).tolist())
for p,a in zip(O,A[len(R):]): print(p.stem, np.round(a,2))
