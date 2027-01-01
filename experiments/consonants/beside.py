"""python3 -I experiments/consonants/beside.py <people.json,...> <ours.json> [name=<more of ours.json> ...] [what=level,sone,...] [who=women|men|all] [sort=1]   our consonants beside those of many people (files of parts.py): for every sound the middle of the people [a quarter, three quarters of the persons], and ours minus theirs, with twice the error of that difference (persons drawn again and again). `ear`: how much of the loudness of a consonant lies elsewhere than in people, sone in every half bark, percent of the loudness of the vowel: the order in which a difference counts."""
import sys, json, collections; import numpy as np
ORDER = "S Z SH ZH CH JH F V TH DH HH T D K G P B M N NG L R W Y".split(); ARG = [a for a in sys.argv[1:] if "=" not in a or a.endswith(".json")]; OPT = dict(a.split("=", 1) for a in sys.argv[1:] if "=" in a and not a.endswith(".json")); G = np.random.default_rng(3)
kind = lambda r: r["who"].split("-")[0] if r["who"][0] != "v" else r["_k"]
def read(fs):
    R = []
    for f in fs.split(","):
        k = "man" if "man" in f.split("/")[-1] else "high" if "high" in f.split("/")[-1] else "warm"
        for r in json.load(open(f)): r["_k"] = k; r["who"] = r["who"]+(k if r["who"][0] == "v" else ""); r["women"] = kind(r) != "man"; R.append(r)
    return R
def persons(R, f):
    d = collections.defaultdict(list)
    for r in R:
        v = f(r)
        if v is not None and np.all(np.isfinite(v)): d[r["who"]].append(v)
    return np.array([np.median(v, 0) for v in d.values()]), sum(map(len, d.values()))
def err(a, b, n=200): return 2*np.std([np.median(a[G.integers(len(a), size=len(a))])-np.median(b[G.integers(len(b), size=len(b))]) for _ in range(n)])
def ear(P, O):
    s = lambda R: persons(R, lambda r: np.array(r["spec"])/max(r["vowelsone"], .1)*100)[0]; p, o = s(P), s(O); m = np.median(p, 0); d = np.median(o, 0)-m; half = [np.abs(np.median(p[G.permutation(len(p))[:max(3, len(p)//4)]], 0)-m).sum() for _ in range(20)]; return np.abs(d).sum(), d[20:].sum(), float(np.mean(half)), np.abs(p-m).sum(1).mean()
if __name__ == "__main__":
    P = read(ARG[0]); O = [(a.split("=")[0] if "=" in a else "ours", read(a.split("=")[-1])) for a in ARG[1:]]; what = OPT.get("what", "level,over6,sone,len").split(","); keep = {"women": lambda r: r["women"], "men": lambda r: not r["women"], "all": lambda r: True}
    if "budget" in OPT:                                          # where the sone over 5 kHz comes from, for every syllable: how often a sound comes, and what it brings, 1/1000 sone x s
        for who in OPT.get("who", "women,men").split(","):
            S = [("people", P), *O]; print(f"\n== {who}: sone over 5 kHz x 1000 s, for every syllable (and for one such sound)"); tab = {}
            for n, X in S:
                X = [r for r in X if keep[who](r)]; syl = sum(r["p"] == "vowel" for r in X); d = collections.defaultdict(list); [d[r["p"]].append(r["hot"]) for r in X]; tab[n] = {k: (1000*sum(v)/syl, 1000*np.mean(v)) for k, v in d.items()}
            for k in sorted(tab["people"], key=lambda k: -tab[S[1][0]].get(k, (0, 0))[0]): print(f"{k:6s}"+" | ".join(f"{n} {tab[n].get(k, (0, 0))[0]:6.1f} ({tab[n].get(k, (0, 0))[1]:5.0f})" for n, _ in S))
            print("all   "+" | ".join(f"{n} {sum(v[0] for v in tab[n].values()):6.1f}        " for n, _ in S))
        sys.exit()
    for who in OPT.get("who", "women,men").split(","):
        print(f"\n== {who}: people [quarter, three quarters]"+"".join(f" | {n} minus people +-" for n, _ in O)); rows = []
        for q in ORDER:
            p = [r for r in P if r["p"] == q and keep[who](r)]; o = [[r for r in x if r["p"] == q and keep[who](r)] for _, x in O]
            if len(p) < 12 or any(len(x) < 6 for x in o): continue
            line = f"{q:3s}{len(p):5d}/{len(o[0]):<4d}"; e = [ear(p, x) for x in o]; line += " ear "+" ".join(f"{a:4.0f}({h:+3.0f})" for a, h, _, _ in e)+f" of {e[0][3]:3.0f}"
            for w in what:
                a, _ = persons(p, lambda r: r.get(w)); bs = [persons(x, lambda r: r.get(w))[0] for x in o]
                if len(a) < 4 or any(len(b) < 3 for b in bs): line += f" | {w} -"; continue
                k = 100 if w in ("sone",) else 1000 if w in ("len",) else 1; fm = lambda v: f"{v*k:.0f}" if abs(v*k) >= 10 or w in ("len", "hiss", "rise", "fall") else f"{v*k:.1f}"; line += f" | {w} {fm(np.median(a))} [{fm(np.percentile(a, 25))}, {fm(np.percentile(a, 75))}]"+"".join(f" {'+' if np.median(b) >= np.median(a) else ''}{fm(np.median(b)-np.median(a))}+-{fm(err(a, b))}" for b in bs)
            rows.append((e[0][0], line))
        for _, l in (sorted(rows, reverse=True) if "sort" in OPT else rows): print(l)
