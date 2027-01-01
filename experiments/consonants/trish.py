"""python3 -I experiments/consonants/trish.py <folder of twincheck.py> [EACH=1]   T + R against SH and CH, said by the same made-up people (trip/ship, trout/shout, track/shack, trade/shade, train/chain). silence: ms under -32 dB (over 1 kHz) before it; rise: dB that 1 to 11 kHz gain in 10 ms; hiss: ms from there until the voice is back (100 to 1200 Hz over -12 dB); loud: its loudest 10 ms over 1 kHz; early, late: where the middle of the hiss lies in its first 15 and last 15 ms, kHz; mid: 2 to 4.5 kHz against 5 to 10 in its middle; F3: Hz 10 30 60 100 ms after the voice is back, as a share of what it is 130 ms after; voice: dB of the voice 5 and 25 ms after it is back. Then which measure tells the two apart in how many people."""
import sys, os, glob, warnings, collections, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
B = lambda *b: butter(4, b, "bandpass", fs=SR, output="sos"); UP, LO, MI, HI = (B(1000, 11000), B(100, 1200), B(2000, 4500), B(5000, 10000)); LIST = {"trip2": ("trip", "ship", "SH"), "trout": ("trout", "shout", "SH"), "track": ("track", "shack", "SH"), "trade": ("trade", "shade", "SH"), "chain": ("train", "chain", "CH")}
def look(c, i, r=False):
    u, l, m, h = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (UP, LO, MI, HI)); ref = c.ref(i); v = i+1
    while c.T[v][1] not in VOW: v += 1
    a, b = c.T[i][2], c.T[v][2]; t = np.arange(max(.02, a-.06), b+.08, .001); U = c.lev(u, t, .005)-ref; L = c.lev(l, t, .008)-ref; g = np.array([U[k+2:k+12].max()-U[max(0, k-10):k].mean() if 10 < k < len(U)-12 else 0 for k in range(len(U))]); g[U < -45] = 0; g[t > b-.01] = 0; k = int(np.argmax(g)); on = k+3
    back = next((j for j in range(on+8, len(t)) if L[j] > -12), None)
    if back is None or back-on < 12: return None
    sil = 0; j = k
    while j > 0 and U[j] < -32: sil += 1; j -= 1
    f = np.fft.rfftfreq(2048, 1/SR); hz = lambda x: (lambda p: f[int(np.searchsorted(np.cumsum(p), p.sum()/2))]/1000)(np.abs(np.fft.rfft(c.x[int(x*SR):int((x+.015)*SR)]*np.hanning(int((x+.015)*SR)-int(x*SR)), 2048))**2*(f > 1200)); ton, tb = t[on], t[back]; q = np.arange(ton+.25*(tb-ton), tb-.2*(tb-ton), .002); e = lambda z, w: 10*np.log10(np.mean(10**((c.lev(z, w, .008)-ref)/10))); F = lambda x: (c.formants(tb+x)+[np.nan]*3)[2]; end = np.nanmedian([F(.12), F(.13), F(.14)])
    return {"silence": sil, "rise": g[k], "hiss": back-on, "loud": c.lev(u, np.arange(ton, tb, .002), .01).max()-ref, "early": hz(ton), "late": hz(max(ton, tb-.018)), "mid": e(m, q)-e(h, q), **{f"F3 {x}": F(x/1000)/end for x in (10, 30, 60, 100)}, "v5": L[min(len(L)-1, back+5)], "v25": L[min(len(L)-1, back+25)]}
def one(a):
    f, w, s = a
    try: c = Clip(f); return f, look(c, c.find(w, s))
    except Exception: return f, None
KEYS = ["silence", "rise", "hiss", "loud", "early", "late", "mid", "F3 10", "F3 30", "F3 60", "F3 100", "v5", "v25"]
if __name__ == "__main__":
    D = sys.argv[1]; J = [(f, a if f[-5] == "a" else b, "T" if f[-5] == "a" else s) for n, (a, b, s) in LIST.items() for f in sorted(glob.glob(f"{D}/{n}-*.wav"))]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = [(os.path.basename(f)[:-4].split("-"), r) for f, r in ex.map(one, J) if r]
    print(f"{'':16s}"+"".join(f"{k:>8s}" for k in KEYS)); show = lambda n, L: print(f"{n:16.16s}"+"".join(f"{np.nanmedian([r[k] for r in L]):8.2f}" if k[:2] == "F3" else f"{np.nanmedian([r[k] for r in L]):8.1f}" for k in KEYS)+f"   {len(L)}")
    if os.environ.get("EACH"): [show(" ".join(n[:2]), [r]) for n, r in R if n[2] == "a"]
    for k in ("man", "warm", "high"):
        for h, w in (("a", "T+R"), ("b", "SH")): show(f"{k} {w}", [r for n, r in R if n[1].startswith(k) and n[2] == h and n[0] != "chain"])
    show("chain (all)", [r for n, r in R if n[0] == "chain" and n[2] == "b"]); P = collections.defaultdict(dict); [P[n[0], n[1]].__setitem__(n[2], r) for n, r in R]
    for what, sel in (("T+R | SH", lambda n: n != "chain"), ("train | chain", lambda n: n == "chain")):
        G = [(p["a"], p["b"]) for n, p in P.items() if len(p) == 2 and sel(n[0])]; o = [(max(u, 1-u), k) for k in KEYS for u in [np.mean([x[k] > y[k] for x, y in G if np.isfinite(x[k]) and np.isfinite(y[k])])]]; print(what, len(G), "pairs: "+", ".join(f"{k} {100*u:.0f}%" for u, k in sorted(o, reverse=True)[:8]))
