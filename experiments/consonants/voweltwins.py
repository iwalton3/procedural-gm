"""python3 -I experiments/consonants/voweltwins.py <vowelends.json> [ours]   the pairs of vowelends.py, twin against twin of the same person (ours: singer and note length): how much shorter the vowel is before the voiceless one, and what else differs, by the length of the vowel before the voiced one"""
import sys, json, re, collections, numpy as np
R = json.load(open(sys.argv[1])); G = collections.defaultdict(dict); kind = {"S": "S/Z", "T": "T/D", "P": "P/B", "K": "K/G", "F": "F/V"}; K = dict(zip("niece price loose wrote seat height rope cap back pick safe leaf".split(), "S S S T T T P P K K F F".split()))
for r in R: G[r["who"], r["pair"], r["nth"]][r["voiced"]] = r
P = [(g[0], g[1], k) for k, g in G.items() if len(g) == 2 and g[0]["next"] == g[1]["next"] and min(g[0]["vowel"], g[1]["vowel"]) > 30]
q = lambda x: np.nanpercentile([y for y in x if y is not None], (25, 50, 75)) if any(y is not None for y in x) else (np.nan,)*3
def line(name, Q):
    if len(Q) < 4: return
    ratio = [a["vowel"]/b["vowel"] for a, b, _ in Q]; share = [(a["vowel"]/(a["vowel"]+a["shut"]), b["vowel"]/(b["vowel"]+b["shut"])) for a, b, _ in Q]; d = lambda f: q([f(a)-f(b) for a, b, _ in Q if f(a) is not None and f(b) is not None])[1]; M = lambda f, i: q([f(z[i]) for z in Q])[1]
    print(f"{name:26s} {len(Q):4d} | vowel {M(lambda r: r['vowel'], 0):4.0f} {M(lambda r: r['vowel'], 1):4.0f} ms, times {q(ratio)[1]:.2f} ({q(ratio)[0]:.2f} {q(ratio)[2]:.2f}), shorter in {100*np.mean(np.array(ratio) < .95):3.0f} % | cons {M(lambda r: r['shut'], 0):4.0f} {M(lambda r: r['shut'], 1):4.0f} | share of vowel {np.median([s[0] for s in share]):.2f} {np.median([s[1] for s in share]):.2f} | fall {M(lambda r: r['fall'], 0):3.0f} {M(lambda r: r['fall'], 1):3.0f} ms | voice in it {M(lambda r: r['on'][1], 0):4.0f} {M(lambda r: r['on'][1], 1):4.0f} dB | F1 at 25 ms {M(lambda r: r['f1'][2], 0):+5.1f} {M(lambda r: r['f1'][2], 1):+5.1f} | pitch {M(lambda r: r['f0'], 0):+4.1f} {M(lambda r: r['f0'], 1):+4.1f}")
for nx in ("vowel", "end"):
    Q = [t for t in P if t[0]["next"] == nx]; print(f"-- before {'a vowel' if nx == 'vowel' else 'a pause'}: voiceless, voiced"); line("all", Q)
    for a, b in ((0, 150), (150, 250), (250, 400), (400, 700), (700, 3000)): line(f"voiced twin {a} to {b} ms", [t for t in Q if a <= t[1]["vowel"] < b])
    for k in "STPKF": line(kind[k], [t for t in Q if K[t[0]["word"]] == k])
