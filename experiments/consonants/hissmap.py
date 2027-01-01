"""python3 -I experiments/consonants/hissmap.py <folder of clips with .json>[,<folder>] <out.json>   a map of the hisses S SH F TH HH, Z ZH V DH, CH JH, one record for each: next (front mid round, R L W, a stop, end), before; S: 13 regions (src/hiss.js) in its first, middle and last fifth, dB against the loudest 20 ms of the vowels beside it; all: over 1 kHz; mid: centre of that, kHz, five moments; S SH Z ZH CH JH by their own edges in the sound. low: Hz of its lower edge, where it is 10 dB under its strongest third of an octave; hum: the voice (80 to 400 Hz) at five moments, dB against the vowel, share: of the time in which it is over -20; turn: how much the hiss goes up and down with the voice, 0 to 1. long: ms. hissgap.py lays people and ours beside each other"""
import sys, os, glob, json, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter; from courses import HUM, sosfiltfilt; from puffs import REG, WID
HISS = ("S", "SH", "F", "TH", "HH", "Z", "ZH", "V", "DH", "CH", "JH"); FR, RO = ("IY", "IH", "EY", "EH", "AE", "Y"), ("UW", "UH", "OW", "AO", "OY", "W"); THIRD = 1000*2**(np.arange(0, 11)/3); TOP = butter(3, (2000, 11000), "bandpass", fs=SR, output="sos"); HISSY = butter(3, (4000, 11000), "bandpass", fs=SR, output="sos")
kind = lambda p: "front" if p in FR else "round" if p in RO and p != "W" else "mid" if p in VOW else p
def spec(x, a, b):
    n = 384; i, j = int(a*SR), int(b*SR); K = range(i, max(i+1, j-n+1), 96); w = np.hanning(n); P = np.mean([np.abs(np.fft.rfft(x[k:k+n]*w, 960))**2 if k+n <= len(x) else np.zeros(481) for k in K], 0)/(w**2).sum()/SR*2; return P
F = np.arange(481)*SR/960; reg = lambda P: np.array([10*np.log10(P[(F >= a-b/2) & (F < a+b/2)].mean()*b+1e-14) for a, b in zip(REG, WID)])
def look(f):
    try: c = Clip(f)
    except Exception: return []
    H, T, TT = np.cumsum(np.r_[0, sosfiltfilt(HUM, c.x)**2]), sosfiltfilt(TOP, c.x), np.cumsum(np.r_[0, sosfiltfilt(HISSY, c.x)**2]); R = []; n = os.path.basename(f)[:-4].split("-"); who = n[1] if len(n) > 1 else "?"
    for i, (w, p, a, b, *_) in enumerate(c.T):
        if p not in HISS or b-a < .03: continue
        pre = c.T[i-1] if i else None; nx = c.T[i+1] if i+1 < len(c.T) else None; V = [q for q in (next((q for q in c.T[max(0, i-3):i][::-1] if q[1] in VOW), None), next((q for q in c.T[i+1:i+4] if q[1] in VOW), None)) if q]
        if not V: continue
        ref = max(c.lev(c.all, np.arange(q[2], q[3], .005), .02).max() for q in V); hv = max(c.lev(H, np.arange(q[2], q[3], .005), .02).max() for q in V); d = b-a
        if p in ("CH", "JH"): t = np.arange(a, b, .001); u = c.lev(np.cumsum(np.r_[0, T**2]), t, .005); a = a+.001*int(np.argmax(u > u.max()-12)); d = max(.02, b-a)
        if p in ("S", "SH", "Z", "ZH", "CH", "JH"):   # the aligner is 10 ms off, and then the end of a hiss is the beginning of its vowel: from where its treble has come up to 8 dB under its height to where it has gone down to that
            t = np.arange(max(0, a-.03), b+.03, .001); u = c.lev(TT, t, .006); core = (t > a+.2*d) & (t < b-.2*d); top = np.percentile(u[core], 80) if core.any() else u.max(); k0 = int(np.argmin(abs(t-(a+b)/2))); i0 = k0; j0 = k0
            while i0 > 0 and u[i0-1] > top-8: i0 -= 1
            while j0 < len(t)-1 and u[j0+1] > top-8: j0 += 1
            if t[j0]-t[i0] > .025: a, b = float(t[i0]), float(t[j0]); d = b-a
        else: a, b = a+min(.012, d*.12), b-min(.012, d*.12); d = b-a
        S = [spec(c.x, a+d*q-.004, a+d*(q+.2)+.004) for q in (0, .4, .8)]; five = [spec(c.x, a+d*q-.006, a+d*q+.012) for q in (.1, .3, .5, .7, .9)]; W = (F > 1000) & (F < 11500); ce = [float(2**((P[W]*np.log2(F[W])).sum()/P[W].sum())/1000) for P in five]; th = np.array([10*np.log10(S[1][(F >= q*2**(-1/6)) & (F < q*2**(1/6))].mean()+1e-14) for q in THIRD]); k = int(np.argmax(th)); low = next((THIRD[j+1] for j in range(k-1, -1, -1) if th[j] < th[k]-10), THIRD[0])
        t = np.arange(a, b, .002); hum = c.lev(H, t, .012)-hv; e = np.abs(T[int(a*SR):int(b*SR)]); m = c.low[int(a*SR):int(b*SR)]; nn = max(1, int(.001*SR)); e = np.convolve(e, np.ones(nn)/nn, "same"); turn = 0.
        if len(e) > 500:
            z = e-np.convolve(e, np.ones(360)/360, "same"); L = np.arange(int(SR/400), int(SR/80)); ac = np.array([(z[:-l]@z[l:])/np.sqrt((z[:-l]@z[:-l])*(z[l:]@z[l:])+1e-12) for l in L]); turn = float(max(0, ac.max()))
        R.append(dict(p=p, who=who, next="end" if nx is None or nx[1] == "SIL" else kind(nx[1]), same=bool(nx and nx[0] == w), before="start" if pre is None or pre[1] == "SIL" else kind(pre[1]), long=1000*(b-a), S=[(reg(P)-ref).tolist() for P in S], all=[float(10*np.log10(P[W].sum()*SR/960)-ref) for P in S], mid=ce, low=float(low), peak=float(THIRD[k]), hum=[float(hum[min(len(hum)-1, int(q*len(hum)))]) for q in (.1, .3, .5, .7, .9)], share=float((hum > -20).mean()), turn=turn))
    return R
if __name__ == "__main__":
    L = [f for D in sys.argv[1].split(",") for f in sorted(glob.glob(D+"/*.wav")) if os.path.exists(f[:-4]+".json")]
    with cf.ProcessPoolExecutor(5) as EX: R = [r for q in EX.map(look, L, chunksize=20) for r in q]
    json.dump(R, open(sys.argv[2], "w")); print(len(L), "clips,", len(R), "hisses")
