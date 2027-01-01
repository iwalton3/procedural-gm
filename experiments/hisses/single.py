"""OMP_NUM_THREADS=1 python3 -I experiments/hisses/single.py <people: .wav .json as residual.py unpack writes them> <out.pkl>   every single hiss as numbers, for filter.py: its power every 94 Hz over the whole of it over five parts of its length and at EDGE samples behind its beginning and before its end (a voiced one without its voice, Turns of experiments/shape/bench.py), the spectra of the vowels beside it without their partials, and the mean spectrum of every vowel of every person. A clip belongs to a person, a take and a text, a hiss to its place in the text, so that everybody has the same places"""
import sys, os, json, glob, pickle, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE+"/../speaking", HERE+"/../shape", HERE+"/../reader"]; import numpy as np, soundfile as sf
SR, N, HOP = 24000, 256, 48; WIN = np.hanning(N+1)[:N]; WIN /= np.sqrt((WIN**2).sum()); HISS = "S SH F TH Z V DH CH JH ZH".split(); VOW = "AA AE AH AO AY EH ER EY AW IH IY OW OY UH UW".split(); M = 1024
EDGE = np.array([0, 8, 16, 24, 34, 46, 60, 80])*24
def power(x, at): i = np.asarray(at)[:, None]-N//2+np.arange(N); return np.abs(np.fft.rfft(x[np.clip(i, 0, len(x)-1)]*WIN, axis=1))**2
def smooth(x, f0, at):
    """power of a voice every 23 Hz without its partials: a window of three turns, smoothed over two thirds of the pitch (CheapTrick, as shape() of experiments/reader/hear.py), mean of the moments"""
    o = []
    for c in at:
        f = f0[min(len(f0)-1, c//120)]; h = int(1.5*SR/f); k = np.arange(-h, h+1); w = .5+.5*np.cos(np.pi*k/h); s = x[np.clip(c+k, 0, len(x)-1)]*w; s = s-w*s.sum()/w.sum(); P = np.abs(np.fft.rfft(s, M))**2/(w**2).sum(); full = np.r_[P[:0:-1], P, P[-2::-1]]; cs = np.r_[0, np.cumsum(full)]; hw = f/3/(SR/M); p = M//2+np.arange(M//2+1)+.5; q = np.arange(len(cs)); o.append((np.interp(p+hw, q, cs)-np.interp(p-hw, q, cs))/(2*hw))
    return np.mean(o, 0)
def one(f):
    from bench import Turns; R = json.load(open(f[:-4]+".json")); x, _ = sf.read(f); who = R["who"] if "#" in R["who"] else os.path.basename(f)[:-4]; k = len(x)//120; f0 = np.resize(440*2**((np.array(R["key5"])-69)/12), k); v = np.resize(np.array(R["voiced"]), k) > 0; rest = Turns(x, f0, v).rest; ph = R["phones"]; text = int(os.path.basename(f).split("-t")[1].split("-")[0]); H, V = [], collections.defaultdict(list)
    def beside(i, sign):
        """the vowel (or anything voiced) beside a hiss, 25 to 60 ms from the border"""
        j = i+sign
        if not 0 <= j < len(ph) or ph[j][0] not in VOW: return None
        a, b = ph[j][1:]; at = np.arange(b-.055, b-.02, .007) if sign < 0 else np.arange(a+.025, a+.06, .007); at = [int(t*SR) for t in at if a < t < b and v[min(k-1, int(t*200))]]; return smooth(x, f0, at) if at else None
    for i, (p, a, b) in enumerate(ph):
        if p in VOW and b-a > .06:
            at = [int(t*SR) for t in np.arange(a+(b-a)*.3, a+(b-a)*.7, .01) if v[min(k-1, int(t*200))]]
            if at: V[p].append(smooth(x, f0, at))
        if p not in HISS or b-a < .045: continue
        at = np.arange(int((a+.006)*SR), int((b-.006)*SR), HOP)
        if len(at) < 5: continue
        P = power(rest, at); u = np.linspace(0, 1, len(at)); five = [P[(u >= c-1e-9) & (u <= c+.2+1e-9)].mean(0) for c in (0, .2, .4, .6, .8)]; nb = lambda j: ph[j][0] if 0 <= j < len(ph) and max(ph[j][1]-b, a-ph[j][2]) < .05 else "-"
        H.append(dict(who=who.split("#")[0], take=who.split("#")[-1], kind="mwh".index(os.path.basename(f).split("-")[0][-1]), text=text, i=i, p=p, secs=b-a, prev=nb(i-1), next=nb(i+1), voiced=float(v[int(a*200):max(int(a*200)+1, int(b*200))].mean()), mid=P[(u > .2) & (u < .8)].mean(0).astype(np.float32), five=np.array(five, np.float32), after=np.array([power(rest, [int(a*SR)+e-24, int(a*SR)+e+24]).mean(0) if e < (b-a)*SR+240 else np.full(N//2+1, np.nan) for e in EDGE], np.float32), before=np.array([power(rest, [int(b*SR)-e-24, int(b*SR)-e+24]).mean(0) if e < (b-a)*SR+240 else np.full(N//2+1, np.nan) for e in EDGE], np.float32), n=len(at), vp=beside(i, -1), vn=beside(i, 1), f=os.path.basename(f), a=a, b=b))
    return H, {(who.split("#")[0], p): (np.sum(s, 0), len(s)) for p, s in V.items()}, (who.split("#")[0], float(np.median(f0[v])) if v.any() else 0)
if __name__ == "__main__":
    import concurrent.futures as cf; D, OUT = sys.argv[1:3]
    with cf.ProcessPoolExecutor(6) as ex: R = list(ex.map(one, sorted(glob.glob(D+"/*.wav")), chunksize=8))
    H = [h for r in R for h in r[0]]; V = {}; F0 = collections.defaultdict(list)
    for _, v, (w, f) in R:
        F0[w].append(f)
        for q, (s, n) in v.items(): a, b = V.get(q, (0, 0)); V[q] = (a+s, b+n)
    pickle.dump(dict(H=H, V={q: (s/n, n) for q, (s, n) in V.items()}, f0={w: float(np.median(f)) for w, f in F0.items()}), open(OUT, "wb")); print(len(H), "hisses,", len(F0), "people,", collections.Counter(h["p"] for h in H))
