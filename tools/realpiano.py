"""python3 tools/realpiano.py [instrument...]   (after tools/pno.sh <instrument>, which renders the notes and calls this)
How a grand piano note is built, by register and strength: partial levels, two-stage decay, beating, stiffness, and the knock (whatever is
not a string partial). Prints real > ours."""
import sys, os, warnings; os.environ.setdefault("OMP_NUM_THREADS", "1")
from common import *; from concurrent.futures import ProcessPoolExecutor
hz = lambda k: 440*2**((k-69)/12)
NOTES = [("C1",24),("Gb1",30),("C2",36),("C3",48),("Gb3",54),("C4",60),("C5",72),("Gb5",78),("C6",84),("C7",96)]
DYN = [("pp",30),("mf",60),("ff",118)]   # strengths whose loudness differs by as much as the recordings do
BANDS = [(40,120),(120,300),(300,700),(700,1500),(1500,3000),(3000,6000),(6000,12000)]
def start(m):
    """the loudest rise in a 5 ms envelope, so noise before the note does not count"""
    h = 110; e = 10*np.log10((m[:len(m)//h*h].reshape(-1, h)**2).mean(axis=1)+1e-13); lim = e.max()-14
    i = int(np.argmax(e > lim)); 
    while i > 0 and e[i-1] > lim-22 and e[i-1] < e[i]: i -= 1
    return i*h
def stiff(m, f0):
    """fit stiffness on partials 1..30 by growing outward"""
    n = min(len(m), int(1.5*SR)); N = 1 << 18; S = np.abs(np.fft.rfft(m[2000:2000+n]*np.hanning(len(m[2000:2000+n])), N)); hzb = SR/N; B, f1 = 1e-4, f0; pts = []
    for k in range(1, 40):
        g = f1*k*np.sqrt(1+B*k*k); w = max(4., f0*(.06 if k < 6 else .12)); a, b = int((g-w)/hzb), int((g+w)/hzb)
        if b >= len(S) or g > 12000: break
        p = a+int(np.argmax(S[a:b])); 
        if S[p] < 6*np.median(S[max(0,a-400):b+400]): continue
        pts.append((k, p*hzb))
        if len(pts) >= 4:
            K = np.array([q[0] for q in pts]); y = (np.array([q[1] for q in pts])/K)**2; W = np.minimum(K, 12.); c = np.polyfit(K**2, y, 1, w=W); f1 = np.sqrt(max(c[1], 1)); B = max(0, c[0]/c[1])
    return f1, B
def analyse(a):
    path, key = a; x = load(path); m = x.mean(axis=1); m = m[start(m):]; f0, B = stiff(m, hz(key)); r = {"f0": 1200*np.log2(f0/hz(key)), "B": B, "rms": 20*np.log10(np.sqrt((m[:int(.4*SR)]**2).mean())+1e-9)}
    win = int(SR*max(.03, min(.2, 4.5/f0))); hop = win//4; w = np.blackman(win); T = min(len(m)-win, int(6*SR)); fr = np.array([m[i:i+win]*w for i in range(0, T, hop)]); N = 1 << int(np.ceil(np.log2(win*4))); S = np.abs(np.fft.rfft(fr, N, axis=1))/w.sum()*2
    t = np.arange(len(fr))*hop/SR+win/SR/2; ps = []
    for k in range(1, 100):
        f = f0*k*np.sqrt(1+B*k*k)
        if f > 12000: break
        c = int(round(f*N/SR)); d = max(1, int(1.0/win*N)); db = 20*np.log10(S[:, max(0, c-d):c+d+1].max(axis=1)+1e-9); top = db[:max(2, int(.12*SR/hop))].max(); fl = np.median(db[-max(3, len(db)//6):])+4
        def slope(a, b):
            u = (t >= a) & (t < b) & (db > fl); 
            return -60/min(-.5, np.polyfit(t[u], db[u], 1)[0]) if u.sum() > 4 and np.ptp(t[u]) > .5*(b-a) else np.nan
        e, l = slope(.05, .55), slope(1.2, 4); u = (t > .1) & (t < 2.5) & (db > fl); beat = np.nan
        if u.sum() > 10: q = np.polyfit(t[u], db[u], 3); beat = np.std(db[u]-np.polyval(q, t[u]))
        ps.append((f, top, e, l, beat, np.interp(1.0, t, db)-top))
    r["ps"] = ps
    # knock: short frames, energy away from the partials
    wn = 2048 if f0 > 90 else 4096; wd = np.hanning(wn); fq = np.arange(wn+1)*SR/wn/2; K = np.arange(1, 400); pf = f0*K*np.sqrt(1+B*K*K); far = np.min(np.abs(fq[:, None]-pf[None, :pf.searchsorted(16000)+1]), axis=1) > min(2.2*SR/wn, .36*f0)
    F = [np.abs(np.fft.rfft(m[max(0, i):max(0, i)+wn]*wd, wn*2))**2/wd.sum()**2*4 for i in (int(s*SR) for s in (0, .03, .06, .12, .25, .5))]; r["knock"] = []
    for lo, hi in BANDS:
        b = (fq >= lo) & (fq < hi); u = b & far; r["knock"].append([10*np.log10(q[u].mean()*b.sum()+1e-14) if u.sum() > 1 else np.nan for q in F])
    e = np.convolve(m[:int(.3*SR)]**2, np.ones(44)/44, "same"); r["rise"] = [1000*np.argmax(e > z*e.max())/SR for z in (.01, .1, .5, .9)]
    r["bands"] = [10*np.log10(F[0][(fq >= lo) & (fq < hi)].sum()+1e-14) for lo, hi in BANDS]
    return r
OCT = [50, 100, 200, 400, 800, 1600, 3200, 6400, 12000]
def table(r):
    """per octave of frequency: level under the strongest partial, early T60, late T60, beating"""
    mx = max(p[1] for p in r["ps"]); out = np.full((4, 8), np.nan)
    for j, (a, b) in enumerate(zip(OCT, OCT[1:])):
        q = np.array([p for p in r["ps"] if a <= p[0] < b and p[1] > max(mx-70, -88)])
        if len(q): 
            with warnings.catch_warnings(): warnings.simplefilter("ignore"); out[:, j] = [q[:, 1].mean()-mx, np.nanmedian(q[:, 2]), np.nanmedian(q[:, 3]), np.nanmedian(q[:, 4])]
    return out
def where(src, d, n, k, v): return ROOT/f"refs/iowa/Piano.{d}.{n}.aiff" if src == "iowa" else ROOT/f"out/pno_{src}_{k}_{v}.wav"
if __name__ == "__main__":
    srcs = ["iowa", *sys.argv[1:]]; L = [(s, n, k, d, v) for s in srcs for n, k in NOTES for d, v in DYN if (s, n, d) not in [("iowa", "C6", "pp"), ("iowa", "C7", "pp")]]   # those two are mostly room noise
    with ProcessPoolExecutor(16) as ex: R = dict(zip([(s, n, d) for s, n, k, d, v in L], ex.map(analyse, [(where(s, d, n, k, v), k) for s, n, k, d, v in L])))
    f = lambda v, p=0: f"{v:.{p}f}" if np.isfinite(v) else "-"
    keys = [(n, d) for n, _ in NOTES for d, _ in DYN if ("iowa", n, d) in R]; T = {k: table(r) for k, r in R.items()}
    if "-q" in sys.argv: sys.argv.remove("-q")
    for title, row, p in (("level by octave from 50 Hz, dB under the strongest partial", 0, 0), ("early T60, s", 1, 1), ("late T60, s", 2, 0), ("beating, dB", 3, 1)):
        print(f"\n{title}: " + " > ".join(srcs))
        for n, d in keys: print(f"  {n:4s}{d} " + " ".join(f"{'>'.join(f(T[s, n, d][row][j], p) for s in srcs):>{6*len(srcs)}s}" for j in range(8)))
    print("\nbetween the partials (knock, board, room), dB under the loudest band, start and after 60 / 250 ms; bands 80 200 500 1k 2k 4k 8k")
    for n, d in keys:
        if d == "pp": continue
        print(f"  {n:4s}{d} " + "  ".join(">".join("/".join(f(R[s, n, d]["knock"][b][i]-max(R[s, n, d]["bands"])) for i in (0, 2, 4)) for s in srcs) for b in range(7)))
    print("\nstiffness and rise to half (ms):", "  ".join(f"{n} "+">".join(f"{R[s, n, 'ff']['B']:.1e}" for s in srcs)+" "+">".join(f(R[s, n, 'ff']['rise'][2]) for s in srcs) for n, _ in NOTES))
    for s in srcs[1:]:
        D = np.array([T[s, n, d]-T["iowa", n, d] for n, d in keys]); K = np.array([[[R[s, n, d]["knock"][b][i]-max(R[s, n, d]["bands"])-R["iowa", n, d]["knock"][b][i]+max(R["iowa", n, d]["bands"]) for i in (0, 2, 4)] for b in range(6)] for n, d in keys if d != "pp"])
        q = np.array([np.log2(T[s, n, d][1]/T["iowa", n, d][1]) for n, d in keys]); print(f"\n{s}: levels off by {np.nanmean(abs(D[:, 0])):.1f} dB, early decay by a factor {2**np.nanmedian(abs(q)):.2f} (median {2**np.nanmedian(q):.2f}), beating {np.nanmedian(D[:, 3]):+.1f} dB, knock by {np.nanmean(abs(K)):.1f} dB (mean {np.nanmean(K):+.1f})")
