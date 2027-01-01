"""python3 -I experiments/shape/breath.py <folder of readers.py> <folder> [folder ...]   how much of a voice is breath, and whether that moves as in people: vowels, nasals, L R W Y, in five regions, dB of noise against the whole there (bench.py). Beside every clip (wav) a .json with kind, f0 every 5 ms and the times of the sounds. moves: spread within a clip; hisses: S SH F T K and the like against the vowels"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from bench import *; import concurrent.futures as cf
SON = VOW | set("M N NG L R W Y".split()); HISS = set("S SH F TH HH Z ZH CH T K P".split()); RG = [(300, 800), (800, 1600), (1600, 3000), (3000, 6000), (6000, 11000)]; db = lambda a: 10*np.log10(np.maximum(a, 1e-12))
def look(f):
    J = json.load(open(f[:-4]+".json")); x = load(f); k = len(x)//HOP; g = np.array(J["f0"]) if "f0" in J else 440*2**((np.array(J["key5"])-69)/12); g = np.resize(g, k).astype(float); t = np.arange(k)*.005; v = g > 0; g = np.interp(t, t[v], g[v]); son, hiss, vow = np.zeros((3, k), bool)
    for p, a, b in J["phones"]:
        m = (t >= a+.01) & (t < b-.005); son |= m & (p in SON); hiss |= m & (p in HISS); vow |= m & (p in VOW)
    if "voiced" in J: son &= np.resize(np.array(J["voiced"]), k) > 0
    S = db(shares(x, g, son)); E = 10**(shape5(x, np.where(son, g, 0))[:k]/10)*MID; B = np.stack([S[son][:, (MID >= lo) & (MID < hi)].mean(1) for lo, hi in RG], 1); kind = J["kind"] if isinstance(J["kind"], int) else ["man", "warm", "high"].index(J["kind"]); return kind, np.r_[B.mean(0), B.std(0), db(E[hiss].sum(1).mean()/E[vow].sum(1).mean())]
if __name__ == "__main__":
    print(f"{'':22}"+"  breath, dB: "+" ".join(f"{a}-{b}" for a, b in RG)+"   | moves   | hisses")
    with cf.ProcessPoolExecutor(4) as ex: R = {d: list(ex.map(look, sorted(glob.glob(d+"/*.wav")))) for d in sys.argv[1:]}
    for k, n in enumerate(("man", "warm", "high")):
        for d, r in R.items(): q = np.mean([x for kd, x in r if kd == k], 0); print(f"{n:5}{os.path.basename(d):17}"+" ".join(f"{v:7.1f}" for v in q[:5])+"  | "+" ".join(f"{v:5.1f}" for v in q[5:10])+f"  | {q[10]:5.1f}")
