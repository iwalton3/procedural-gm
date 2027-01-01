"""python3 -I experiments/consonants/bypair.py <JSON of fallsover.py> [clusters,trains]   the pairs of these lists by what they differ in: how many voices are right with the first and with the second word of a pair, nats of both together, and the difference to the first way after people, paired by voice. WORDS=1: every word alone. The tune of a line hangs on its place in the list: compare ways only within one run"""
import json, os, sys, collections, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); E = json.load(open(sys.argv[1])); L = [t for l in (sys.argv[2] if len(sys.argv) > 2 else "clusters,trains").split(",") for t in json.load(open(f"{D}/{l}.json"))]; W = [w for w in E if w != "people"]
if os.environ.get("WORDS"):
    print(" "*20+" ".join(f"{w:>13s}" for w in E))
    for t in L:
        for s, a, b in (("a", t[4], t[5]), ("b", t[5], t[4])): print(f"{a+' as '+b:20s}"+" ".join((lambda v: f"{100*np.mean([x > 0 for x in v]):4.0f}% {np.mean(v):+5.1f}  " if v else " "*13)(list(E[w].get(f"{t[1]}-{s}", {}).values())) for w in E))
    sys.exit()
G = collections.OrderedDict()
for t in L: G.setdefault(t[0], []).append(t[1])
G["ALL"] = [t[1] for t in L]; print(" "*12+" | ".join(f"{w:^34s}" for w in E))
for g, I in G.items():
    o, ref = [], None
    for w in E:
        a, b = [{(i, k): v for i in I for k, v in E[w].get(f"{i}-{s}", {}).items()} for s in "ab"]; K = [k for k in a if k in b]
        if not K: o.append(""); continue
        s = {k: a[k]+b[k] for k in K}; x = f"{100*np.mean([a[k] > 0 for k in K]):3.0f} {100*np.mean([b[k] > 0 for k in K]):3.0f} % {np.mean(list(s.values())):5.1f}"
        if w == W[0]: ref = s
        elif w != "people" and ref: d = np.array([s[k]-ref[k] for k in K if k in ref]); x += f" ({d.mean():+.1f} ± {d.std(ddof=1)/len(d)**.5:.1f})"
        o.append(x)
    print(f"{g:11s} "+" | ".join(f"{x:34s}" for x in o))
