"""python3 -I experiments/shape/transplant.py <folder of readers.py> <out folder> [laying|parts|rest]   which difference between a made-up reader and our voice counts: the same sounds, pitch and loudness, and one thing at a time from the other. For judge.py; what came out: docs/research/voice-shape.md
laying: the reader's movement on our voice, laid on as lay() does it (now), then with one of its limits away (5ms, free, nogate, wide, nopause), without the pauses, with the reader's colour
parts: both in the reader's shape, cut into partials and the rest: their partials with our rest, our partials with theirs, neither; their partials with our phases, with our sizes
rest: our partials and rest, but the rest is theirs in the pauses, in what is voiced, in stops, in hisses, everywhere but the pauses, below 1, from 1 to 4, over 4 kHz; or ours with the loudness of theirs in five regions every 3 or 1 ms"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from bench import *; import concurrent.futures as cf; from scipy.signal import butter, sosfiltfilt
IN, OUT = sys.argv[1:3]; SETS = sys.argv[3:] or ["laying", "parts", "rest"]
HARD=set("P T K B D G CH JH".split()); HISS=set("S SH F TH HH Z ZH V DH".split())
BANDS=[(None,700),(700,1800),(1800,3600),(3600,6500),(6500,None)]
def cut(z,lo,hi):
    if lo: z=sosfiltfilt(butter(4,lo,'hp',fs=SR,output='sos'),z)
    if hi: z=sosfiltfilt(butter(4,hi,'lp',fs=SR,output='sos'),z)
    return z
def fine(z,want,ms):
    """the loudness of z in five regions as that of want, in steps of ms"""
    o=np.zeros_like(z); w=np.hanning(int(ms*2*SR/1000)+3)[1:-1]; w/=w.sum(); done=np.zeros_like(z)
    for lo,hi in BANDS: a,b=cut(z,lo,hi),cut(want,lo,hi); g=np.sqrt((np.convolve(b*b,w,'same')+1e-12)/(np.convolve(a*a,w,'same')+1e-12)); o+=a*np.clip(g,0,30)
    return o
def laying(f):
    s=Pair(f); n=s.n; k=min(len(s.Ex),len(s.Ey)); Y=stft(s.y); mx,my=s.Ex[:k][s.vow[:k]].mean(0),s.Ey[:k][s.vow[:k]].mean(0); raw=s.Ex[:k]-mx-s.Ey[:k]+my; put=lambda name,G:save(OUT+'/'+name,s.name,back(Y*gain(G,len(Y)),n))
    D=s.Ex[:k]-s.Ex[:k][s.vow[:k]].mean(); a=(s.Ex[:k]-mx).max(1); gate=(np.clip((a+38)/8,0,1)*np.clip((s.Ey[:k].max(1)-s.Ey[:k].max()+62)/8,0,1))[:,None]; c=lambda G,m=22,l=24:np.clip(G,-l,m)
    said=np.zeros(k,bool)
    for p,a_,b_ in s.ph: said[(s.t[:k]>=a_-.02)&(s.t[:k]<b_+.04)]=True
    put('L-now',np.stack([np.interp(np.arange(k),np.arange(0,k,2),(c(raw)*gate)[::2,b]) for b in range(40)],1))
    put('L-5ms',c(raw)*gate); put('L-free',np.clip(raw,-30,30)*gate); put('L-nogate',c(raw)); put('L-wide',np.clip(raw,-45,45)); put('L-pauses',np.where(said[:,None],np.clip(raw,-30,30),0)); put('L-nopause',np.where(said[:,None],c(raw)*gate,np.clip(raw,-30,30)))
    put('L-colour',np.clip(s.Ex[:k]-s.Ey[:k],-30,30))
def parts(f):
    s=Pair(f); n=s.n; k=min(len(s.Ex),len(s.Ey)); f0=np.where(s.v,s.f0,0); Y=stft(s.y); ys=back(Y*gain(np.clip(s.Ex[:k]-s.Ey[:k],-45,45),len(Y)),n); T,U=Turns(s.x,s.f0,s.v),Turns(ys,s.f0,s.v); eh,en=shape5(T.har+1e-7,f0),shape5(T.rest,f0); put=lambda a,z:save(OUT+'/'+a,s.name,z)
    hy,ny=match(U.har,eh,f0,k),match(U.rest,en,f0,k); put('H-ref',T.har+T.rest); put('H-ours',ys); put('H-their-partials',T.har+ny); put('H-their-noise',hy+T.rest); put('H-neither',hy+ny)
    A,B=T.C,U.C; ang=lambda c:c/np.maximum(np.abs(c),1e-12); put('P-same',T.sing(A)+T.rest); put('P-our-phases',T.sing(np.abs(A)*ang(B))+T.rest); put('P-our-sizes',match(T.sing(np.abs(B)*ang(A)),eh,f0,k)+T.rest)
def rest(f):
    s=Pair(f); n=s.n; k=min(len(s.Ex),len(s.Ey)); f0=np.where(s.v,s.f0,0); Y=stft(s.y); ys=back(Y*gain(np.clip(s.Ex[:k]-s.Ey[:k],-45,45),len(Y)),n); T,U=Turns(s.x,s.f0,s.v),Turns(ys,s.f0,s.v); eh,en=shape5(T.har+1e-7,f0),shape5(T.rest,f0); put=lambda a,z:save(OUT+'/'+a,s.name,z)
    hy,ny=match(U.har,eh,f0,k),match(U.rest,en,f0,k); t=np.arange(n)/SR; lab=np.zeros(n,int)      # 0 pause 1 voiced 2 stop 3 hiss
    for p,a,b in s.ph: lab[int(a*SR):int(b*SR)]=2 if p in HARD else 3 if p in HISS else 1
    ram=np.hanning(240); ram/=ram.sum(); M=lambda c:np.convolve((lab==c).astype(float),ram,'same')
    for c,nm in enumerate(('pause','voiced','stop','hiss')): put('R-'+nm,hy+ny*(1-M(c))+T.rest*M(c))
    talk=1-M(0); put('R-allbutpause',hy+T.rest*talk+ny*(1-talk))
    for lo,hi,nm in ((None,1000,'low'),(1000,4000,'mid'),(4000,None,'high')): put('R-'+nm,hy+ny-cut(ny,lo,hi)+cut(T.rest,lo,hi))
    for ms in (3,1): put(f'R-fine{ms}',hy+fine(ny,T.rest,ms))
if __name__ == "__main__":
    for s in SETS:
        with cf.ProcessPoolExecutor(6) as ex: list(ex.map({"laying": laying, "parts": parts, "rest": rest}[s], sorted(glob.glob(IN+"/*.json"))))
