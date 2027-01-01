"""python3 -I tools/typical/effort.py: what changes when somebody sings louder, and higher. Within each singer: number = own middle + a x loudness + b x height, a for 10 dB and b for an octave; then the middle of the singers. From cycles.pkl, pulse.pkl and row.pkl. notes() is what the other tables use as well."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hear import *; from cycles import HM
BAND = [("0.5-1", 500, 1000), ("1-2", 1000, 2000), ("2-4", 2000, 4000), ("4-7", 4000, 7000)]
def numbers(n, top):
    f0 = float(np.median(n["f0"])); P = (np.abs(n["X"])**2).mean(0); N = n["N"].mean(0); F = f0*np.arange(1, HM+1); u = F < min(top, 7000); tot = P[u].sum(); d = {}
    for k in range(1, 9): d[f"partial {k} of all, dB"] = float(db(P[k-1]/tot)) if db(P[k-1]) > db(N[k-1])+3 else np.nan
    for k in (2, 3, 4, 8): d[f"1st over partial {k}, dB"] = float(db(P[0])-db(P[k-1]))
    for nm, lo, hi in BAND:
        k = (F >= lo) & (F < hi)
        if hi*1.03 <= top and k.any(): d[f"{nm} kHz of all, dB"] = float(db(P[k].sum()/tot)); d[f"voice over noise {nm} kHz, dB"] = float(db(P[k].sum())-db(N[k].sum())); d[f"noise {nm} kHz of all, dB"] = float(db(N[k].sum()/tot))
    c = np.log2(F[u]); d["centre of the sound, octaves"] = float((c*P[u]).sum()/tot); d["loudness from cycle to cycle, dB"] = n["shim"]; d["loudness, dB"] = n["lev"]
    s = db(np.abs(n["X"])**2); s = s-s.mean(0)
    if len(s) >= 5:
        for nm, a, b in (("2-4", 1, 4), ("5-10", 4, 10)): d[f"partials {nm} wander, dB"] = float(np.median(s.std(0)[a:b]))
    return d
def notes(who=lambda g, how: True):
    """[(group, singer, how, key, loudness in the recording, loudness over all, {name: number})]"""
    C_, U, W = (pickle.load(open(EAR/f"{q}.pkl", "rb")) for q in ("cycles", "pulse", "row")); out = []
    for (g, w, how, r), (*_, p), (*_, o) in zip(C_, U, W):
        if not who(g, how): continue
        top = 7400 if "n20em" in w else 10300; N = [n for n in r["notes"] if 52 <= n["key"] < 77]; assert len(N) == len(p) == len(o)
        for n, a, b in zip(N, p, o):
            d = {**numbers(n, top), **{k: v for k, v in a.items() if k not in ("key", "lev", "steady")}}; e = np.asarray(b["left"], float)
            for j in range(4): d[f"R{j+1}, %"] = 100*float(np.log(b["R"][j]))
            d["row off the smooth mouth, dB"] = float(np.sqrt(np.nanmean(e[1:15]**2))); d["dips over 4 dB"] = float(np.nansum(e[1:18] < -4)); L = np.asarray(b["L"], float); ok = np.asarray(b["S"]) > 8; q = np.array([L[i]-(L[i-1]+L[i+1])/2 for i in range(3, 16) if ok[i-1:i+2].all()]); d["single partials over their neighbours, dB"] = float(np.median(np.abs(q))) if len(q) > 3 else np.nan; d["lowest partial under its neighbours, dB"] = float(-q.min()) if len(q) > 3 else np.nan
            out.append((g, w, how, n["key"], n["lev"], n["lev"]+r["mid"]+r["peak"], d))
    return out
def slopes(L, absolute=("trained", "trained men", "radio", "found"), least=12):
    """{group: {name: [(per 10 dB, per octave) of each singer]}}"""
    G = {}; [G.setdefault((a[0], a[1]), []).append(a) for a in L]; out = {}
    for (g, w), N in G.items():
        x = np.array([(n[5] if g in absolute else n[4])/10 for n in N]); k = np.array([n[3]/12 for n in N])
        if len(N) < least: continue
        for q in N[0][-1]:
            y = np.array([np.real(n[-1].get(q, np.nan)) if not isinstance(n[-1].get(q), complex) else np.nan for n in N], float); o = np.isfinite(y)
            if o.sum() < least or min(k[o].std(), 1) < .1: continue
            flat = x[o].std() < .12; X = np.c_[np.ones(o.sum()), (x[o]-x[o].mean())*(not flat), k[o]-k[o].mean()]; w_ = np.ones(o.sum()); R = np.diag([1e-6, .15, .15])          # a little pull towards no change, for singers with few loud notes
            for _ in range(6): b = np.linalg.solve((X*w_[:, None]).T@X+R, (X*w_[:, None]).T@y[o]); e = np.abs(y[o]-X@b); w_ = 1/np.maximum(1, e/(1.5*np.median(e)+1e-9))
            out.setdefault(g, {}).setdefault(q, []).append((np.nan if flat else b[1], b[2]))
    return out
def climb(L, low=(59, 65), high=(67, 74), least=3):
    """{name: {group: {singer: high notes minus low notes}}}: B3 to E4 against G4 to C#5, songs and scales sung as usual. A line per octave hides a voice that flips over in the middle"""
    G = {}; out = {}
    for g, w, how, k, _, _, d in L:
        i = 0 if low[0] <= k < low[1] else 1 if high[0] <= k < high[1] else None
        if how in ("song", "middle") and i is not None: G.setdefault((g, w), ([], []))[i].append(d)
    for (g, w), (a, b) in G.items():
        if min(len(a), len(b)) < least: continue
        for q in a[0]:
            x, y = ([d[q] for d in z if q in d and not isinstance(d[q], complex) and np.isfinite(d[q])] for z in (a, b))
            if min(len(x), len(y)) >= least: out.setdefault(q, {}).setdefault(g, {})[w] = float(np.median(y)-np.median(x))
    return out
if __name__ == "__main__":
    L = notes(); pickle.dump(L, open(EAR/"notes.pkl", "wb")); S = slopes(L); pickle.dump(S, open(EAR/"slopes.pkl", "wb")); print({g: len(v["loudness, dB"]) for g, v in S.items()})
    for i, nm in enumerate(("for 10 dB louder", "for an octave higher")):
        print("\n"+nm); 
        for q in S["pop"]:
            c = []
            for g in ("pop", "covox", "trained", "radio", "found", "radio room", "found room", "pop men", "trained men"):
                v = quart([a[i] for a in S.get(g, {}).get(q, [])]); c.append("%7.2f [%6.2f,%6.2f]" % tuple(v) if v else " "*24)
            print(q[:44].ljust(45), " ".join(c))
