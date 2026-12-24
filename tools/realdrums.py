"""python3 tools/realdrums.py [velocity|bleed|bloom]: what real drums do, from refs/drums (tools/fetch-drums.sh)."""
import sys, functools; from common import *; from scipy.signal import butter, sosfilt
D=ROOT/"refs/drums"; BE=[(40,120),(120,300),(300,800),(800,2000),(2000,5000),(5000,9000),(9000,16000)]
@functools.lru_cache(None)
def raw(n): p=D/f"{n}.flac"; return load(p).mean(axis=1) if p.exists() else None
def scan(x,t0=None):
    """per band: energy level in dB of the first 60 ms after the hit, and seconds to fall 30 dB from its own peak"""
    i=onset(x[:,None],.05) if t0 is None else t0; x=x[max(0,i-60):][:int(2.5*SR)]; L=[];T=[]
    for a,b in BE:
        y=sosfilt(butter(3,[a,b],"band",fs=SR,output="sos"),x); e=np.convolve(y**2,np.ones(441)/441,"same")[::88]; j=int(np.argmax(e)); d=np.nonzero(e[j:]<e[j]*1e-3)[0]; L.append(10*np.log10((y[:int(.06*SR)]**2).mean()+1e-14)); T.append(d[0]*88/SR if len(d) else 9.9)
    return np.array(L),np.array(T),i
f=lambda v,w=5:" ".join(f"{x:{w}.0f}" for x in v); g=lambda v:" ".join(f"{x:5.2f}" for x in v)
what=sys.argv[1] if len(sys.argv)>1 else "velocity"
print("bands up to Hz "+" ".join(f"{b:5d}" for _,b in BE))
if what=="velocity":
    for n,V in (("oh_snare_center",(1,6,12,18,24,30,36)),("snaremic_snare_center",(1,12,24,36)),("oh_kick_snoff",(1,2,3,4)),("kickmic_kick_snoff",(1,2,3,4)),("oh_ltom_center",(1,5,10,16)),("oh_htom_center",(1,5,10,16)),("oh_hh_closed",(1,2,3,4)),("oh_hh_half",(1,2,3,4)),("oh_hh_open",(1,2,3)),("oh_ride_ride",(1,2,3)),("oh_ride_bell",(1,2,3)),("oh_crash_crash",(1,2,3))):
        R=[(v,raw(f"{n}_vl{v}") if raw(f"{n}_vl{v}") is not None else raw(f"{n}_vl{v}_rr1")) for v in V]; R=[(v,*scan(x)[:2]) for v,x in R if x is not None]; top=R[-1][1]
        print(f"\n{n}: total level, then each band RELATIVE to the hardest hit's change in total (positive = more than its share)")
        for v,L,T in R: tot=10*np.log10((10**(L/10)).sum()); tt=10*np.log10((10**(top/10)).sum()); print(f"  vl{v:<3d} {tot-tt:5.0f}  | {f((L-tot)-(top-tt))} | T30 {g(T)}")
        print(f"  shape of hardest hit   {f(top-tt)}")
if what=="bleed":
    for h,pk in (("snare_center_vl24","snaremic"),("kick_snoff_vl3_rr1","kickmic"),("kick_snon_vl3_rr1","kickmic"),("ltom_center_vl10","oh"),("htom_center_vl10","oh")):
        t0=onset(raw(f"{pk}_{h}")[:,None],.05); print(f"\n{h}, per microphone: band levels in dB against the overheads' total | T30")
        ref=10*np.log10((10**(scan(raw(f"oh_{h}"),t0)[0]/10)).sum())
        for m in ("oh","snaremic","kickmic","room"): L,T,_=scan(raw(f"{m}_{h}"),t0); print(f"  {m:9s}{f(L-ref)} | {g(T)}")
    print("\nsnare wires set off by the kick: overheads, wires on minus wires off, dB, in 40 ms steps after the hit (2-9 kHz and 300-2000 Hz)")
    for v in (1,2,3,4):
        a,b=raw(f"oh_kick_snon_vl{v}_rr1"),raw(f"oh_kick_snoff_vl{v}_rr1"); o=[]
        for lo,hi in ((2000,9000),(300,2000)):
            s=butter(3,[lo,hi],"band",fs=SR,output="sos"); ya,yb=(sosfilt(s,x)[onset(x[:,None],.05):] for x in (a,b)); o.append([10*np.log10(((ya[i:i+1764]**2).mean()+1e-13)/((yb[i:i+1764]**2).mean()+1e-13)) for i in range(0,1764*8,1764)])
        print(f"  vl{v}  {f(o[0],4)}   |  {f(o[1],4)}")
if what=="bloom":
    print("\ncymbals: band level against its own peak, dB, at 0 5 10 20 40 80 160 320 ms after the stick")
    for n in ("oh_crash_crash_vl1_rr1","oh_crash_crash_vl3_rr1","oh_ride_ride_vl2_rr1","oh_ride_bell_vl2_rr1","oh_hh_open_vl3_rr1","oh_hh_closed_vl3_rr1"):
        x=raw(n); i=onset(x[:,None],.05); print(n)
        for a,b in ((300,800),(800,2000),(2000,5000),(5000,9000),(9000,16000)):
            y=sosfilt(butter(3,[a,b],"band",fs=SR,output="sos"),x)[i:]; e=np.sqrt(np.convolve(y[:SR]**2,np.ones(220)/220,"valid")); print(f"   {a:5d}-{b:<5d} "+f([20*np.log10(e[int(t*SR/1000)]/e.max()+1e-6) for t in (0,5,10,20,40,80,160,320)]))
