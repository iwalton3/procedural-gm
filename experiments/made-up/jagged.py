"""KIND=.. python3 -I experiments/made-up/jagged.py name=<folder or wav> ...   how evenly neighbouring harmonics follow one another. In a person every one lies near a smooth curve over the frequencies; whatever puts a grain on that curve (rooms, many small resonances, regions that drift apart) makes it jagged. dB that a harmonic lies off the mean of its two neighbours, in vowels, in five regions; stays: how much of that is the same from one moment to the next 60 ms later on the same note (1 = a fixed grain, 0 = noise). Real singers on held notes have as much of it as ours (docs/research/grain.md)."""
import sys, os, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = [a.split("=", 1) for a in sys.argv[1:]]; sys.argv = ["", "/tmp", ""]; os.environ.setdefault("KIND", "warm"); import phases as F_; from phases import *; import concurrent.futures as cf
REG = [(300, 1200), (1200, 2500), (2500, 4500), (4500, 6500), (6500, 9000)]
def one(f):
    x = B.load(f)[:SR*12]; ph, voiced, _ = track(x); at, C, on, f0 = apart(x, ph, voiced); a = 20*np.log10(abs(C)+1e-7); K = a.shape[1]; k = np.arange(K); fk = f0[:, None]*k; a[fk > 9000] = np.nan; lev = 10*np.log10((abs(C)**2).sum(1)+1e-12); ok = (on > .9) & (lev > np.percentile(lev[on > .9], 30)); t = ph.searchsorted(at)/SR
    j = np.full_like(a, np.nan); j[:, 2:K-1] = a[:, 2:K-1]-(a[:, 1:K-2]+a[:, 3:K])/2; j[(fk > 9000) | (k < 2)] = np.nan; o = []; late = np.searchsorted(t, t+.06); late = np.minimum(late, len(t)-1); same = ok & ok[late] & (abs(np.log2(f0[late]/np.maximum(f0, 1)))*12 < .5)
    for lo, hi in REG:
        m = ok[:, None] & (fk >= lo) & (fk < hi) & np.isfinite(j); q = j[m]; n = same[:, None] & m & np.isfinite(j[late]); u, v = j[n], j[late][n]; o.append((np.sqrt(np.median(q**2)/.455), np.corrcoef(u, v)[0, 1] if len(u) > 200 else np.nan))
    return o
if __name__ == "__main__":
    print(" "*18+"kHz  "+"   ".join(f"{a/1000:g}-{b/1000:g}" for a, b in REG)+"  | stays")
    with cf.ProcessPoolExecutor(12) as ex:
        for n, d in ARG:
            L = sorted(glob.glob(d+"/*.wav"))[:24] if os.path.isdir(d) else [d]; R = np.array(list(ex.map(one, L))); print(f"{n:16s}{len(L):3d}  "+"  ".join(f"{v:5.1f}" for v in np.nanmean(R[..., 0], 0))+"  | "+"  ".join(f"{v:5.2f}" for v in np.nanmean(R[..., 1], 0)), flush=True)
