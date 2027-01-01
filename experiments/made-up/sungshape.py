"""KIND=.. python3 -I experiments/made-up/sungshape.py <mouths of people .npz, see mouths.py> <wav of sung.mjs> ...   does a sung vowel of ours have the balance of the same vowel spoken by people at the same pitch? Vowel by vowel, in its middle: partials 1 to 6 and four regions above, dB against the whole voice; ours, people (within 2 half steps of the note) and the difference, in brackets how far people are apart. Both read with the same measure (shape() in swap.py), so its faults are in both. LEAST=.12: only vowels of people that last so long. MOVE=<table>: writes what is too much in the treble beside it; python3 -I experiments/made-up/sungshape.py move <table> then takes that off people[].treble.want (levelled() in src/mouths.js); render again and repeat until it stays."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]
if sys.argv[1] == "move":
    f = sys.argv[2]; T = json.load(open(f))
    for k, p in zip(T["kinds"], T["people"]): p["treble"]["want"] = [round(w-d, 2) for w, d in zip(p["treble"]["want"], json.load(open(f"{f}.{k}.moved"))[k])]; print(k, p["treble"]["want"])
    json.dump(T, open(f, "w"), separators=(",", ":")); sys.exit()
NPZ, *CL = sys.argv[1:]; sys.argv = ["", "", ""]; import numpy as np, beside as B, swap, alike as A; import concurrent.futures as cf
LEAST = float(os.environ.get("LEAST", 0)); D = np.load(NPZ, allow_pickle=True); HZ = D["hz"]; W = D["what"]; f_ = D["more"][:, 2]; VOW = ("AA", "AE", "AH", "AO", "AY", "EH", "ER", "EY", "IH", "IY", "OW", "UW"); REG = [(1200, 2500), (2500, 4000), (4000, 6000), (6000, 9000)]
def parts(E, f0):
    h = np.arange(1, int(9000/f0)+1)*f0; y = np.interp(h, HZ, E); y = y-10*np.log10((10**(y/10)).sum()); return np.array([*(y[:6] if len(y) > 5 else np.full(6, np.nan)), *(10*np.log10((10**(y[(h >= a) & (h < b)]/10)).sum()+1e-9) for a, b in REG)])
def one(f):
    x = B.load(f); J = [s for s in json.load(open(f[:-4]+".json")) if s.get("v")]; hz = np.zeros(len(x)//swap.HOP+1); [hz.__setitem__(slice(int(s["t0"]*B.SR/swap.HOP), int(s["t1"]*B.SR/swap.HOP)+1), 440*2**((s["key"]-69)/12)) for s in J]; g = np.maximum(hz, 60); E = swap.shape(x, np.where(hz > 0, hz, 200))*4.343; out = []
    for s in J:
        if s["t1"]-s["t0"] < .08: continue
        k = int((s["t0"]+(s["t1"]-s["t0"])*.5)*B.SR/swap.HOP)
        if k+2 < len(E): f0 = 440*2**((s["key"]-69)/12); out.append((s["v"], f0, np.interp(HZ, swap.fr, E[k-1:k+2].mean(0)), s["t1"]-s["t0"]))
    return out
if __name__ == "__main__":
    with cf.ProcessPoolExecutor(8) as ex: R = [r for o in ex.map(one, CL) for r in o]
    tot = []; print(A.KIND, len(CL), "clips;", "partial 1 2 3 4 5 6 | 1.2-2.5-4-6-9 kHz")
    for v in VOW:
        X, P, S = [], [], []
        for q, f0, E, d in R:
            if q != v: continue
            m = np.where((W[:, 1] == v) & (abs(12*np.log2(np.maximum(f_, 1)/f0)) < 2) & (D["num"][:, 0] >= LEAST))[0][:400]
            if len(m) < 12: continue
            Y = np.array([parts(e, f0) for e in D["S"][m, 2]]); X.append(parts(E, f0)); P.append(np.nanmean(Y, 0)); S.append(np.nanstd(Y, 0))
        if len(X) < 4: continue
        X, P, S = np.nanmean(X, 0), np.nanmean(P, 0), np.nanmean(S, 0); tot.append(X-P); s = lambda L: " ".join(f"{a:5.1f}" for a in L[:6])+" |"+" ".join(f"{a:5.1f}" for a in L[6:]); print(f"{v}  ours   {s(X)}\n    people {s(P)}\n    more   {s(X-P)}\n    apart  {s(S)}")
    print("all vowels, more:", s(np.nanmean(tot, 0)))
    if os.environ.get("MOVE"):
        d = np.nanmean(tot, 0)[6:]; json.dump({A.KIND: [round(float(x), 2) for x in d]}, open(f"{os.environ['MOVE']}.{A.KIND}.moved", "w"))
