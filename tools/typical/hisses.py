"""python3 -I tools/typical/hisses.py: S, SH, T, K and H of women and men: where the noise lies (its middle, its lower edge, its strongest point) and how loud it is against the vowels beside it. Actors (sex known, the same two sentences, the same room), pop singers, and ours. Pooled over singers."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from same import *
ANY = "like S, no letters"; NEED = {ANY: .06}; NEED.update(S=.05, SH=.05, T=.02, K=.02, HH=.03)
def spots(c, p):
    """[(sound, from, to)] roughly: the unvoiced stretch around the letter"""
    if c in ("bright", "warm", "man"): return [(s[5], s[0], s[1]) for s in json.loads(p.with_suffix(".json").read_text())["sounds"] if s[5] in NEED]
    how, S = sounds(p)
    if how != "letters" or c != "ravdess" and not english(p): return []
    out = []
    for i, (t, l, q) in enumerate(S):
        nx = S[i+1][1] if i+1 < len(S) else " "; pv = S[i-1][1] if i else " "
        if q < .5: continue
        if l == "S" and nx == "H": out.append(("SH", t-.1, t+.14))
        elif l == "S" and pv in " " and nx in "AEIOU": out.append(("S", t-.12, t+.12))
        elif l == "T" and nx in "AEIOU" and pv != "S": out.append(("T", t-.08, t+.12))
        elif l in "KC" and nx in "AEIOU" and pv in " ": out.append(("K", t-.08, t+.12))
        elif l == "H" and pv in " " and nx in "AEIOU": out.append(("HH", t-.1, t+.1))
    return out
def job(a):
    c, w, p = a; P = spots(c, p) if c in ("ravdess", "vocadito", "lm-ssd", "musdb-cc", "bright", "warm", "man") else []
    x = load(p); f, q = pitch(x); E = level(x, 80, 15000)[:len(f)]; hi = level(x, 1500, 15000)[:len(f)]; v = f > 0; out = []
    if v.sum() < 50: return None
    ref = np.percentile(E[v], 75)
    for i, j in runs(~v):                             # a hiss of 60 to 350 ms whose strongest point is over 3.8 kHz: S or Z in any language, nobody has to read it
        if .06 < (j-i)/FR < .35 and i > 4 and hi[i:j].max() > np.percentile(hi, 5)+18: P.append((ANY, i/FR, j/FR))
    for s, a, b in P:
        i, j = max(0, int(a*FR)), min(len(f), int(b*FR)+1); u = max(runs(~v[i:j]), key=lambda r: r[1]-r[0], default=None)
        if not u or (u[1]-u[0])/FR < NEED[s] : continue
        i, j = i+u[0], i+u[1]; k = i+int(np.argmax(hi[i:j])); near = E[max(0, i-60):j+60][v[max(0, i-60):j+60]]
        if not len(near) or hi[k] < np.percentile(hi, 5)+12: continue
        m = int((.012 if s in "TK" else .025)*SR); z = x[max(0, k*HOP-m):k*HOP+m]; S = np.abs(np.fft.rfft(z*np.hanning(len(z)), 4096))**2; F = np.fft.rfftfreq(4096, 1/SR); use = (F > (300 if s in ("HH", "K") else 1000)) & (F < 16000); S = np.where(use, S, 0); sm = np.convolve(S, np.ones(41)/41, "same"); top = int(np.argmax(sm)); edge = np.flatnonzero(sm[:top] < sm[top]/10); d = dict(s=s, t=float(k/FR), middle=float((S*F).sum()/S.sum()), peak=float(F[top]), edge=float(F[edge[-1]]) if len(edge) else np.nan, loud=float(E[k]-np.percentile(near, 75))); 
        if s != ANY or d['peak'] > 3800 and d['loud'] > -22: out.append(d)
    return out
if __name__ == "__main__":
    from fitted import group, OUT, cell, table
    F = [f for f in everybody() if f[0] in ("ravdess", "vocadito", "covox", "lm-ssd", "musdb-cc", "bright", "warm", "man") or f[0] == "vocalset" and ".zip" in str(f[2]) and f[2].parent.parent.name == "excerpts"]
    with cf.ProcessPoolExecutor(10) as ex: R = list(ex.map(job, F, chunksize=4))
    D = {}
    for (c, w, p), r in zip(F, R):
        for d in r or []: D.setdefault((group(c, w), d["s"]), {}).setdefault(f"{c}/{w}", []).append(d)
    G = ["actors women", "actors men", "pop women", "pop men", "covox women", "studio men", "trained women", "trained men", "our bright", "our warm", "our man"]
    for s in NEED: table(f"{s}", G, [(nm, [cell("hisses", f"{s}: {nm}", g, {k: [d[q] for d in v] for k, v in D.get((g, s), {}).items() if len(v) >= 3}, 0) for g in G]) for q, nm in (("middle", "middle of the noise, Hz"), ("edge", "lower edge (10 dB under the top), Hz"), ("peak", "strongest point, Hz"), ("loud", "against the vowels beside it, dB"))])
    print("\nactors: how often a woman has more of it than a man (AUC [90%], over singers), and what share of the women and of the men lie below the middle of ours, %"); r = np.random.default_rng(3)
    for s in ("S", "T", "K"):
        for q, nm in (("middle", "middle"), ("edge", "lower edge"), ("peak", "strongest point"), ("loud", "loudness")):
            V = {g: np.array([np.nanmedian([d[q] for d in v]) for v in D.get((g, s), {}).values() if len(v) >= 3]) for g in ("actors women", "actors men", "our bright", "our warm")}; a, b = V["actors women"], V["actors men"]; a, b = a[np.isfinite(a)], b[np.isfinite(b)]; auc = lambda a, b: float((a[:, None] > b).mean()+.5*(a[:, None] == b).mean()); ci = np.percentile([auc(r.choice(a, len(a)), r.choice(b, len(b))) for _ in range(500)], [5, 95])
            print(f"| {s}: {nm} | {auc(a, b):.2f} [{ci[0]:.2f}, {ci[1]:.2f}] {len(a)}+{len(b)} | "+" | ".join(f"{100*np.mean(a < np.median(V[g])):.0f}, {100*np.mean(b < np.median(V[g])):.0f}" for g in ("our bright", "our warm"))+" |"); OUT.append(dict(part="hisses", what=f"{s}: {nm}", who="actors", auc=round(auc(a, b), 3), n=[len(a), len(b)]))
    J = ROOT/"docs/research/women-and-men.json"; old = json.loads(J.read_text()) if J.exists() else []; J.write_text("[\n"+",\n".join(json.dumps(o) for o in [o for o in old if o["part"] != "hisses"]+OUT)+"\n]\n")
