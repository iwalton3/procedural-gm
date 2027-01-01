"""python3 -I tools/realdrums2.py [refs folder]: what strength does to the tone of hats, rides and crashes, in two real kits, measured alike: refs/drums (tools/fetch-drums.sh) and refs/drums2/rusty (tools/fetch-drums2.sh)."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from common import *; from scipy.signal import butter, sosfilt
R=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/"refs"; BE=[(120,300),(300,800),(800,2000),(2000,5000),(5000,9000),(9000,16000)]; SOS=[butter(3,b,"band",fs=SR,output="sos") for b in BE]
def one(p):
    """level of each band in dB in three stretches after the stroke (the click 0-8 ms, the wash 20-120 ms, late 300-500 ms), and seconds to fall 30 dB"""
    x=load(p).mean(axis=1); i=onset(x[:,None],.05); x=x[max(0,i-60):][:int(4*SR)]; W=[(0,.008),(.02,.12),(.3,.5)]; L=np.full((3,6),-140.); T=[]
    for b,s in enumerate(SOS):
        y=sosfilt(s,x)
        for k,(a,z) in enumerate(W): q=y[int(a*SR):int(z*SR)]; L[k,b]=10*np.log10((q**2).mean()+1e-14) if len(q)>200 else -140
        e=np.convolve(y**2,np.ones(882)/882,"same")[::88]; j=int(np.argmax(e)); d=np.nonzero(e[j:]<e[j]*1e-3)[0]; T.append(d[0]*88/SR if len(d) else np.nan)
    return L,np.array(T)
def many(ps):
    A=[one(p) for p in ps if p.exists()]; return (np.mean([a[0] for a in A],axis=0),np.nanmean([a[1] for a in A],axis=0)) if A else None
tot=lambda L:10*np.log10((10**(L/10)).sum()); f=lambda v:" ".join(f"{x:5.1f}" for x in v); g=lambda v:" ".join(f"{x:5.2f}" for x in v)
V=lambda n,vs:[(v,[R/"drums"/f"oh_{n}_vl{v}_rr{r}.flac" for r in (1,2,3,4)]) for v in vs]; Q=lambda n,vs:[(v,[R/"drums2"/"rusty"/f"{n}_vl{v}_rr{r}.flac" for r in (1,2,3,4)]) for v in vs]
SETS=[("closed hat, kit 1",V("hh_closed",(1,2,3,4))),("closed hat, kit 2, shut tight",Q("ht_tc",range(1,9))),("closed hat, kit 2",Q("ht_cl",range(1,7))),("half open hat, kit 1",V("hh_half",(1,2,3,4))),("half open hat, kit 2",Q("ht_ho",range(1,5))),("open hat, kit 1",V("hh_open",(1,2,3))),("open hat, kit 2",Q("ht_open",range(1,7))),
 ("ride, kit 1",V("ride_ride",(1,2,3))),("ride, kit 2",Q("rd",range(1,11))),("ride with rivets, kit 2",Q("rds",range(1,11))),("bell of the ride, kit 1",V("ride_bell",(1,2,3))),("bell of the ride, kit 2",Q("rd_bl",range(1,5))),("edge of the ride, kit 2",Q("rd_ed",range(1,5))),("crash, kit 1",V("crash_crash",(1,2,3))),("crash, kit 2",Q("cr",range(1,6)))]
print("bands up to Hz".ljust(44)+" ".join(f"{b:5d}" for _,b in BE))
for name,S in SETS:
    M=[(v,m) for v,m in ((v,many(p)) for v,p in S) if m]
    if not M: print(name,"none"); continue
    top=M[-1][1][0]; print(f"\n{name}: how far each band is from where it would be if only the loudness changed. wash | late (0.3 to 0.5 s) | seconds to fall 30 dB")
    for v,(L,T) in M: t=[tot(L[k])-tot(top[k]) for k in range(3)]; bright=[(10**(L[k][4:]/10)).sum()/(10**(L[k][1:4]/10)).sum() for k in range(3)]; print(f"  {v:2d} {tot(L[1])-tot(top[1]):6.1f} dB  treble against middle {10*np.log10(bright[1]):5.1f}  | {f(L[1]-top[1]-t[1])} | {f(L[2]-top[2]-t[2])} | {g(T)} | click over wash {tot(L[0])-tot(L[1]):4.1f}")
