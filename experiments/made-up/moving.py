"""KIND=high|warm|man python3 -I experiments/made-up/moving.py <folder of made-up voices> <scratch of gaps.py>   how a mouth gets from one sound to the next, in made-up people and in ours, who says the same (run gaps.py first: it leaves both there). Izzie: "a rubber silicone tube, with air going through it, and a few servo motors that push different parts of the tube around."
far: how unlike the two sounds are (mel cepstrum without loudness). ms: how long the middle 60% of the way takes. apart: ms between the first and the last of three regions (200 to 900, 900 to 2500, 2500 to 7000 Hz) to be half way. steepest: the quickest 5 ms, share of the way.
still: how much a vowel goes on moving in its middle half, share of how unlike vowels are."""
import sys, os, json, glob, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; import numpy as np, alike as A, beside as B
SR, HOP, W, NF = B.SR, 60, 480, 2048; KIND = A.KIND
KINDS = {"nasal": "M N NG", "glide": "L R W Y", "buzz": "V DH Z ZH", "b d g": "B D G", "p t k": "P T K", "hiss": "S SH F TH CH JH HH"}; OF = {p: k for k, v in KINDS.items() for p in v.split()}; OF.update({v: "vowel" for v in A.VOW})
mel = lambda f: 2595*np.log10(1+f/700); E = 700*(10**(np.linspace(mel(150), mel(8000), 34)/2595)-1); fr = np.arange(NF//2+1)*SR/NF; TRI = np.array([np.interp(fr, E[i:i+3], [0, 1, 0]) for i in range(32)]); MID = E[1:-1]; DCT = np.cos(np.pi*np.arange(1, 13)[:, None]*(np.arange(32)+.5)/32)*np.sqrt(2/32)
REG = [(MID > a) & (MID <= b) for a, b in ((200, 900), (900, 2500), (2500, 7000))]
def picture(x):
    w = np.hanning(W); x = np.r_[np.zeros(W//2), x, np.zeros(W)]; F = np.lib.stride_tricks.sliding_window_view(x, W)[::HOP]*w; L = 10*np.log10(abs(np.fft.rfft(F, NF))**2@TRI.T+1e-7*(x**2).mean()*W); return np.maximum(L, L.max()-70)
def way(X, a, b, i, j):
    """X: frames; the sounds lie at a = (from, to) and b. Share of the way from the middle of one to that of the other"""
    d = b-a; n = (d@d); p = np.convolve(np.pad((X[i:j]-a)@d/n, 2, "edge"), np.ones(5)/5, "valid"); up = lambda s: next((k for k in range(len(p)) if p[k] >= s), len(p)-1)
    lo = max([k for k in range(up(.8)+1) if p[k] <= .2] or [0]); return np.sqrt(n), (up(.8)-lo)*HOP/SR*1000, up(.5), np.diff(p).max()*(.005*SR/HOP)
def read(x, path, got):
    L = picture(x); C = L@DCT.T; k = lambda f: int(f*A.STEP*SR/HOP); mid = lambda X, a, b: X[k(a)+(k(b)-k(a))//3:max(k(a)+(k(b)-k(a))//3+1, k(b)-(k(b)-k(a))//3)].mean(0); V = []
    for (w, p, a, b), (w2, q, c, d) in zip(path, path[1:]):
        if w < 0 or w2 < 0: continue
        i, j = (k(a)+k(b))//2, (k(c)+k(d))//2+1
        if j-i < 6: continue
        n, ms, _, st = way(C, mid(C, a, b), mid(C, c, d), i, j); R = [L[:, m]-0 for m in REG]; half = [way(r, mid(r, a, b), mid(r, c, d), i, j)[2] for r in R if np.linalg.norm(mid(r, c, d)-mid(r, a, b)) > 6]
        got[" ".join(sorted({OF[p], OF[q]}, key=lambda z: z != "vowel")) if OF[p] != OF[q] else OF[p]+" "+OF[q]].append([n, ms, (max(half)-min(half))*HOP/SR*1000 if len(half) > 1 else np.nan, st])
    for w, p, a, b in path:
        if p in A.VOW and b-a >= 6: q = (k(b)-k(a))//4; s = C[k(a)+q:k(b)-q]; V.append((s.mean(0), np.sqrt(((s-s.mean(0))**2).sum(1).mean()), abs(np.diff(s, axis=0)).sum(1).mean()*SR/HOP/1000))
    M = np.array([v[0] for v in V]); got["vowels"].append([np.sqrt(((M-M.mean(0))**2).sum(1).mean()), np.median([v[1] for v in V]), np.median([v[2] for v in V])])
def job(a):
    f, path = a; g = collections.defaultdict(list); read(B.load(f), path, g); return dict(g)
if __name__ == "__main__":
    from phones import Model; import concurrent.futures as cf; M = Model(); folder, OUT = sys.argv[1:3]; T = sorted(glob.glob(OUT+"/*.json")); J = [(folder+"/"+os.path.basename(t)[:-5], json.load(open(t))["path"]) for t in T]; O = [(OUT+"/ours-"+os.path.basename(t)[:-5], A.heard(OUT+"/ours-"+os.path.basename(t)[:-5], M)[1]) for t in T]
    def pool(R): G = collections.defaultdict(list); [G[k].extend(v) for r in R for k, v in r.items()]; return G
    with cf.ThreadPoolExecutor(8) as ex: G = [pool(ex.map(job, z)) for z in (J, O)]
    print(f"{KIND}: {len(J)} made-up people | ours: far, ms, ms apart, steepest")
    for k in sorted(G[0], key=lambda k: -len(G[0][k])):
        a, b = (np.array(g[k]) for g in G)
        if len(a) > 25: q = lambda z: " ".join(f"{v:6.2f}" for v in np.nanmedian(z, 0)); print(f"  {k:14s} {len(a):4d}  {q(a)} | {q(b)}")
    a, b = (np.array(g["vowels"]) for g in G); print("  vowels: how unlike each other, how much one moves, how quickly:", np.median(a, 0).round(2), "|", np.median(b, 0).round(2))
