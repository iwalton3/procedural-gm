"""KIND=.. python3 -I experiments/made-up/texture.py <folder with <clip>.wav.json> <folder of the made-up people> <folder of the same clips of ours> [@N]   Izzie: "still sounds like shaped white noise and not a breath, I'd run statistical analysis over the isolated hisses". Every single hiss by itself (harmonics taken out), never a mean of many: means are smooth, and nobody hisses like a mean. For S SH F TH HH Z V DH and the air after P T K:
rise, fall: ms from a tenth to nine tenths of its strength and back. top: where it is strongest, 0 beginning, 1 end. peaks: dB by which its own spectrum (300 Hz fine) stands out of itself an octave wide. moves: dB by which that spectrum changes from its first third to its last. edge: kHz by which its middle moves meanwhile. flick 15, 40, 100: share of its strength that flickers at 15 to 40, 40 to 100, 100 to 250 Hz. joint: how alike regions apart from each other flicker (0 noise). spiky: kurtosis against its own loudness of the moment (3 noise). level: dB against the vowels. For each: middle and spread of the people, middle and spread of ours, and the distance in spreads."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = [a for a in sys.argv[1:] if a[0] != "@"]; LOTS = int(([a[1:] for a in sys.argv[1:] if a[0] == "@"]+[48])[0]); MINE = ARG[:3]; sys.argv = ["", "x", "y", "z"]
from airs import *
SAID, FOLK, OURS = MINE; NAMES = "level rise fall top peaks moves edge flick15 flick40 flick100 joint spiky".split(); WANT = {"S": ["S"], "SH CH": ["SH", "CH"], "F TH": ["F", "TH"], "HH": ["HH"], "Z ZH": ["Z", "ZH"], "V DH": ["V", "DH"], "P T K air": ["P", "T", "K"]}; ALL = {q for L in WANT.values() for q in L}
BD = [(1200, 2400), (2600, 4000), (4300, 6000), (6400, 8300), (8700, 11300)]; W = np.hanning(256); FR = np.fft.rfftfreq(256, 1/SR); OCT = np.array([np.where((FR > f/1.45) & (FR < f*1.45), 1., 0) for f in np.maximum(FR, 200)]); OCT /= OCT.sum(1)[:, None]; FINE = np.array([np.exp(-((FR-f)/150)**2) for f in FR]); FINE /= FINE.sum(1)[:, None]; HALFK = np.array([np.exp(-((FR-f)/400)**2) for f in FR]); HALFK /= HALFK.sum(1)[:, None]; USE = (FR > 900) & (FR < 11300)
hann = lambda n: (lambda w: w/w.sum())(np.hanning(n+2)[1:-1])
def tokens(x, S_):
    m, r, ph, on = split(x); V = [q for q in S_ if q[0] in A.VOW]; ref = np.median([(x[int((a+.25*(b-a))*SR):int((a+.75*(b-a))*SR)+1]**2).mean() for _, a, b in V]); hp = sosfiltfilt(butter(4, 700, "high", fs=SR, output="sos"), r); E, SLOW = (np.convolve(hp**2, hann(k), "same") for k in (120, 960)); Y = [np.convolve(sosfiltfilt(butter(4, b, "band", fs=SR, output="sos"), r)**2, hann(96), "same")[::24] for b in BD]; out = []
    for i, (q, a, b) in enumerate(S_):
        if q not in ALL: continue
        lo, hi = int(max(0, a-.03)*SR), int((b+.03)*SR); e = E[lo:hi]; k = lo+int(np.argmax(np.convolve(e, hann(240), "same"))); pk = np.convolve(e, hann(240), "same").max(); s = np.convolve(E[max(0, k-SR//5):k+SR//5], hann(144), "same"); c = k-max(0, k-SR//5); c = min(c, len(s)-1); up = s[:c+1][::-1]; dn = s[c:]
        first = lambda z, t: (lambda w: w[0] if len(w) else len(z))(np.where(z < t*pk)[0]); x0, x1 = k-first(up, .1), k+first(dn, .1); r9, f9 = first(up, .8), first(dn, .8); L = x1-x0
        if L < .022*SR or L > .35*SR: continue
        z = hp[x0:x1]; fr = np.array([abs(np.fft.rfft(z[j:j+256]*W))**2 for j in range(0, len(z)-255, 64)]);
        if len(fr) < 4: continue
        n = max(1, len(fr)//3); lev = lambda P, K: 10*np.log10(P@K.T+1e-12); P = fr/(fr.sum(1)[:, None]+1e-12); F1, F2 = lev(P.mean(0), FINE), lev(P.mean(0), OCT); d = lev(P[:n].mean(0), HALFK)-lev(P[-n:].mean(0), HALFK); cen = lambda Q: (Q.mean(0)[USE]*FR[USE]).sum()/Q.mean(0)[USE].sum()/1000
        u = z/np.sqrt(SLOW[x0:x1]+1e-12); env = np.convolve(u**2, hann(48), "same"); env = env/env.mean()-1; w = np.hanning(len(env)); Q = abs(np.fft.rfft(env*w, 1 << 14))**2/(w**2).sum()/len(env)*2/(1 << 14)*len(env); hz = np.fft.rfftfreq(1 << 14, 1/SR); fl = [np.sqrt(Q[(hz >= p) & (hz < q_)].sum()) for p, q_ in ((15, 40), (40, 100), (100, 250))]
        j0, j1 = x0//24, x1//24; G = [np.log(y[j0:j1]+1e-12) for y in Y]; G = [g-np.convolve(np.pad(g, 15, "edge"), hann(29), "same")[15:-15] for g in G]; jo = np.mean([np.corrcoef(G[p], G[p+2])[0, 1] for p in range(3)]) if j1-j0 > 12 else np.nan
        out.append((q, [10*np.log10(pk/ref+1e-9), (first(up, .1)-r9)/SR*1000, (first(dn, .1)-f9)/SR*1000, (k-x0)/L, (F1-F2)[USE].std(), d[USE].std(), cen(fr[-n:])-cen(fr[:n]), *fl, jo, (u**4).mean()/(u**2).mean()**2]))
    return out
def job3(n):
    T = json.load(open(f"{SAID}/{n}.json")); S_ = [(q.replace("AX", "AH"), a, b) for m in T["notes"] for q, a, b in m["phones"]]; L = int(max(b for _, _, b in S_)*SR)+SR//2; pad = lambda s: np.pad(s, (0, max(0, L-len(s)))); return tokens(pad(B.load(f"{FOLK}/{n}")), S_), tokens(pad(B.load(f"{OURS}/{n}")), S_)
if __name__ == "__main__":
    F = sorted(n[:-5] for n in os.listdir(SAID) if n.endswith(".wav.json") and os.path.exists(f"{FOLK}/{n[:-5]}") and os.path.exists(f"{OURS}/{n[:-5]}"))[:LOTS]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 10))) as ex: R = list(ex.map(job3, F))
    print(A.KIND, len(F), "clips. people: middle (spread) / ours: middle (spread), distance in spreads of the people"); q3 = lambda v: (np.nanmedian(v, 0), (np.nanpercentile(v, 75, 0)-np.nanpercentile(v, 25, 0))/1.35)
    print(" "*14+" ".join(f"{n:>19s}" for n in NAMES))
    for g, L in WANT.items():
        p, o = (np.array([r[1] for z in R for r in z[i] if r[0] in L]) for i in (0, 1))
        if len(p) < 8 or len(o) < 8: continue
        (a, b), (c, d) = q3(p), q3(o); f = lambda v: f"{v:.0f}" if abs(v) >= 10 else f"{v:.1f}" if abs(v) >= 1 else f"{v:.2f}"; print(f"{g:9s}{len(p):5d}"+" ".join(f"{f(a[i])+'('+f(b[i])+')/'+f(c[i])+'('+f(d[i])+')':>14s}{(c[i]-a[i])/(b[i]+1e-9):+5.1f}" for i in range(len(NAMES))))
