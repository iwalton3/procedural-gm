"""python3 -I tools/typical/larynx_tables.py [ours]   what a high and a low larynx change against a neutral one, for the same take, vowel and note, and what the register changes: prints every table of docs/research/larynx-height.md and writes docs/research/larynx-height.json. Differences only. ours: the same tables of our own singer beside what is true (the errors of the yardstick)."""
import sys, json, pickle, pathlib, collections, numpy as np
ROOT = pathlib.Path(__file__).resolve().parents[2]; WORK = ROOT/"refs/lem-singing/work"; VS = "iy ih eh ae aa ao ah uh uw er ax a i u e o".split(); OUT = []
BANDS = {"A2-A3": (45, 57), "A2-E3": (45, 52), "F#3-A3": (54, 57), "E4-F#4": (64, 66), "C#4-F#4": (61, 66)}; HZ = "0-0.5 0.5-1 1-2 2-3 3-4.5 4.5-7 7-10".split()
q3 = lambda a: np.percentile(a, [50, 25, 75]); db = lambda e: 10*np.log10(np.maximum(e, 1e-16))
def res(f, F, B): x = f/F; return -10*np.log10((1-x*x)**2+(x*B/F)**2)
def put(what, pair, vowel, note, reg, x, unit, digits=3, least=6):
    x = np.asarray(x, float); x = x[np.isfinite(x)]
    if len(x) < least: return None
    m, a, b = q3(x); OUT.append(dict(quantity=what, compare=pair, vowel=vowel, notes=note, register=reg, unit=unit, median=round(float(m), digits), q1=round(float(a), digits), q3=round(float(b), digits), n=len(x))); return m, a, b
def load(name, s): O = pickle.load(open(WORK/name, "rb")); return O[s]
def paired(S, a, b, reg):
    """the same take, place, vowel and note in two postures"""
    A = {(t["take"], t["j"], t["v"], t["key"]): t for t in S[a, reg]}; return [(A[k], t) for t in S[b, reg] if (k := (t["take"], t["j"], t["v"], t["key"])) in A]
def raw(name):
    V, K = pickle.load(open(WORK/name, "rb")); return V, K
def together(fitname, readname, s):
    """the answer for all vowels, single vowels with their partials, and hisses"""
    G, S = pickle.load(open(WORK/fitname, "rb"))[s]; V, K = pickle.load(open(WORK/readname, "rb")); by = {(t["who"], t["key"], t["take"], t["j"]): t for t in V}; h = np.arange(1, 91)
    for (who, reg), L in S.items():
        g = G[who, reg]
        for t in L:
            r = by[who, t["key"], t["take"], t["j"]]; f = r["f0"]*h; t.update(H=r["H"], N=r["N"], bands=np.array(r["bands"]), q=r["q"]); t["tract"] = sum(res(f, t["F"][i], t["B"][i]) for i in range(5))+sum(res(f, g["up"][i], g["upB"][i]) for i in range(3)); t["src"] = t["H"]-t["tract"]
    return G, S, K
def byvowel(P, fun):
    """one number for each vowel, the median of its pairs, then all vowels alike"""
    D = collections.defaultdict(list); [D[a["v"]].append(fun(a, b)) for a, b in P]; return np.array([np.nanmedian(np.array(D[v]), axis=0) for v in VS if len(D[v]) >= 6])
def resonances(S, a, b, reg, band, name, show=True):
    P = [p for p in paired(S, a, b, reg) if BANDS[band][0] <= p[0]["key"] <= BANDS[band][1]]; rows = {}
    for v in VS+["all"]:
        r = np.array([np.r_[y["F"]/x["F"], y["B"][:3]/x["B"][:3]] for x, y in P if x["v"] == v]) if v != "all" else byvowel(P, lambda x, y: np.r_[y["F"]/x["F"], y["B"][:3]/x["B"][:3]])
        if len(r) < 6: continue
        rows[v] = [put(f"resonance {i+1}", name, v, band, reg, r[:, i], "times") for i in range(5)]; W = [put(f"width of resonance {i+1}", name, v, band, reg, r[:, 5+i], "times", 2) for i in range(3)]; rows[v] += W
    if show:
        print(f"\n{name}, {reg}, {band}: resonances 1 to 5, then widths of 1 to 3, times. Median [quartiles]")
        for v, r in rows.items(): print(f"  {v:4}", "  ".join(f"{m:.2f} [{p:.2f} {q:.2f}]" for m, p, q in r[:5]), " |", " ".join(f"{m:.2f}" for m, *_ in r[5:]), " n", sum(x["v"] == v for x, _ in P) if v != "all" else len(rows)-1)
    return rows
def source(S, a, b, reg, band, name, show=True):
    P = [p for p in paired(S, a, b, reg) if BANDS[band][0] <= p[0]["key"] <= BANDS[band][1]]; n = 16; to1 = lambda z: z[:n]-z[0]
    A = byvowel(P, lambda x, y: to1(y["src"])-to1(x["src"])); R = byvowel(P, lambda x, y: y["H"][:n]-db((10**(y["bands"]/10)).sum())-(x["H"][:n]-db((10**(x["bands"]/10)).sum()))); B = byvowel(P, lambda x, y: (y["bands"]-db((10**(y["bands"]/10)).sum()))-(x["bands"]-db((10**(x["bands"]/10)).sum())))
    s = [put(f"source, partial {h+1} against partial 1", name, "all", band, reg, A[:, h], "dB", 1) for h in range(1, 12)]; r = [put(f"partial {h+1} as heard, against all of the voice", name, "all", band, reg, R[:, h], "dB", 1) for h in range(n)]; z = [put(f"band {HZ[i]} kHz as heard, against all of the voice", name, "all", band, reg, B[:, i], "dB", 1) for i in range(7)]
    for v in VS:
        L = [p for p in P if p[0]["v"] == v]
        for i in range(7): put(f"band {HZ[i]} kHz as heard, against all of the voice", name, v, band, reg, [(y["bands"][i]-db((10**(y["bands"]/10)).sum()))-(x["bands"][i]-db((10**(x["bands"]/10)).sum())) for x, y in L], "dB", 1)
    if show:
        f = lambda L: " ".join("    . " if x is None else f"{x[0]:+6.1f}" for x in L); print(f"\n{name}, {reg}, {band}, dB, median over {len(A)} vowels\n  source, partials 2 to 12 against the 1st  ", f(s), "\n     half of the vowels lie within           ", " ".join("    . " if x is None else f"{x[2]-x[1]:6.1f}" for x in s), "\n  as heard, partials 1 to 16 against the whole", f(r), "\n  as heard, bands", " | ".join(f"{k} {x[0]:+.1f}" for k, x in zip(HZ, z)))
    return A, R, B
def edge(t, down=15):
    """without any fitted resonance: where the group of resonances 3 to 5 ends, the first place above its top that lies so many dB lower; and where its middle is"""
    f = t["f0"]*np.arange(1, 91); k = np.isfinite(t["H"]); g = np.arange(2300, 6000, 20.); y = np.interp(g, f[k], 10**(t["H"][k]/10)); y = db(np.convolve(np.pad(y, 6, "edge"), np.ones(13)/13, "valid")); top = int(np.argmax(y[g < 4200])); below = np.flatnonzero((y < y[top]-down) & (np.arange(len(y)) > top)); m = (g > 2300) & (g < 5000); p = 10**(y[m]/10); return np.array([g[below[0]] if len(below) else np.nan, (g[m]*p).sum()/p.sum()])
def edges(S, a, b, reg, band, name):
    P = [p for p in paired(S, a, b, reg) if BANDS[band][0] <= p[0]["key"] <= BANDS[band][1]]; r = byvowel(P, lambda x, y: edge(y)/edge(x)); L = [put(f"upper end of the group of resonances 3 to 5, 15 dB below its top", name, "all", band, reg, r[:, 0], "times"), put("middle of the energy from 2.3 to 5 kHz", name, "all", band, reg, r[:, 1], "times")]; print(f"  {name} {reg} {band}: without a fit, upper end of resonances 3 to 5 times {L[0][0]:.2f} [{L[0][1]:.2f} {L[0][2]:.2f}], middle of the energy from 2.3 to 5 kHz times {L[1][0]:.2f} [{L[1][1]:.2f} {L[1][2]:.2f}]")
def noise(S, a, b, reg, band, name):
    P = [p for p in paired(S, a, b, reg) if BANDS[band][0] <= p[0]["key"] <= BANDS[band][1]]; E = [(0, 1000), (1000, 2000), (2000, 3000), (3000, 4500), (4500, 7000), (7000, 10000)]; h = np.arange(1, 91)
    def f(x):
        z = x["f0"]*h; return np.array([db((10**(x["H"][k]/10)).sum())-db((10**(x["N"][k]/10)).sum()) if (k := (z >= lo) & (z < hi) & np.isfinite(x["H"])).any() else np.nan for lo, hi in E])
    A = byvowel(P, lambda x, y: f(y)-f(x)); r = [put(f"partials over the noise between them, {lo/1000:g}-{hi/1000:g} kHz", name, "all", band, reg, A[:, i], "dB", 1) for i, (lo, hi) in enumerate(E)]; print(f"  {name} {reg} {band}: partials over the noise between them, dB:", " | ".join(f"{lo/1000:g}-{hi/1000:g} {x[0]:+.1f}" for (lo, hi), x in zip(E, r) if x))
def spacing(S, a, b, reg, band, name):
    P = [p for p in paired(S, a, b, reg) if BANDS[band][0] <= p[0]["key"] <= BANDS[band][1]]; r = byvowel(P, lambda x, y: np.r_[np.diff(y["F"])/np.diff(x["F"]), (y["F"][4]-y["F"][2])/(x["F"][4]-x["F"][2])]); L = [put(f"distance between resonances {i}", name, "all", band, reg, r[:, k], "times", 2) for k, i in ((1, "2 and 3"), (2, "3 and 4"), (3, "4 and 5"), (4, "3 and 5"))]; print(f"  {name} {reg} {band}: distance times, R2-R3 {L[0][0]:.2f}, R3-R4 {L[1][0]:.2f}, R4-R5 {L[2][0]:.2f}, R3-R5 {L[3][0]:.2f} [{L[3][1]:.2f} {L[3][2]:.2f}]")
def notes_apart(S, a, b, reg, name):
    """single notes: here every partial has one place"""
    NAME = {45: "A2", 49: "C#3", 52: "E3", 54: "F#3", 57: "A3", 61: "C#4", 64: "E4", 66: "F#4"}; P = paired(S, a, b, reg)
    for k in sorted({x["key"] for x, _ in P}):
        A = byvowel([p for p in P if p[0]["key"] == k], lambda x, y: (y["H"][:24]-db((10**(y["bands"]/10)).sum()))-(x["H"][:24]-db((10**(x["bands"]/10)).sum()))); L = [put(f"partial {h+1} as heard, against all of the voice", name, "all", NAME[k], reg, A[:, h], "dB", 1) for h in range(24)]; print(f"  {name} {NAME[k]:3} partials 1 to 24 as heard", " ".join("  . " if x is None else f"{x[0]:+4.0f}" for x in L))
def registers(S):
    """the light register against the full one. No note was sung in both: the step between the two is taken with one slope over the notes for both, and beside it stands the plain difference of the two nearest notes"""
    whole = lambda t: t["bands"]-db((10**(t["bands"]/10)).sum()); what = lambda t: np.r_[t["src"][:12]-t["src"][0], t["H"][:12]-t["H"][0], whole(t), 12*np.log2(t["F"]), 10*np.log10(t["B"][:3])]; NAMES_ = [f"source, partial {h+1} against partial 1" for h in range(12)]+[f"partial {h+1} against partial 1 as heard" for h in range(12)]+[f"band {z} kHz as heard, against all of the voice" for z in HZ]+[f"resonance {i+1}" for i in range(5)]+[f"width of resonance {i+1}" for i in range(3)]; as_ = lambda D, c: D if c < 31 else 2**(D/12) if c < 36 else 10**(D/10); g = lambda L, d=1: " ".join("   . " if not np.isfinite(x) else f"{x:+5.1f}" if d else f"{x:5.2f}" for x in L); A = {}
    for who in ("neutral", "high", "low"):
        ks = [(reg, k) for reg in ("M1", "M2") for k in sorted({t["key"] for t in S[who, reg]}) if k > 48]; M = np.array([[np.nanmedian([what(t) for t in S[who, reg] if t["key"] == k and t["v"] == v], axis=0) for v in VS] for reg, k in ks]); X = np.array([[1, k-59, reg == "M2"] for reg, k in ks], float); step = np.linalg.lstsq(X, np.nan_to_num(M).reshape(len(ks), -1), rcond=None)[0][2].reshape(len(VS), -1); n1 = max(i for i, (r, _) in enumerate(ks) if r == "M1"); near = M[n1+1]-M[n1]; nm = "light / full register, "+who; between = f"{ks[n1][1]} and {ks[n1+1][1]}"; A[who] = near
        for c in range(near.shape[1]):
            if c in (0, 12): continue
            if c < 12 or 24 <= c < 31 or c >= 31: put(NAMES_[c], nm, "all", "one slope for all notes", "M2 / M1", as_(step[:, c], c), "dB" if c < 31 else "times", 1 if c < 31 else 2)
            put(NAMES_[c], nm, "all", {"57 and 61": "A3 against C#4", "57 and 64": "A3 against E4"}[between], "M2 / M1", as_(near[:, c], c), "dB" if c < 31 else "times", 1 if c < 31 else 2)
        m = lambda D, a, b: [np.nanmedian(as_(D[:, c], c)) for c in range(a, b)]
        print(f"\n{nm}, dB, median over the vowels; first with one slope over all notes, then the two nearest notes, {between}\n  source, partials 2 to 12 against the 1st", g(m(step, 1, 12)), "\n                                          ", g(m(near, 1, 12)), "\n  as heard, bands", " ".join(HZ), g(m(step, 24, 31)), " / ", g(m(near, 24, 31)), "\n  resonances 1 to 5, times", g(m(step, 31, 36), 0), " / ", g(m(near, 31, 36), 0), "\n  widths of 1 to 3, times", g(m(step, 36, 39), 0), " / ", g(m(near, 36, 39), 0))
def hisses(K):
    """does the noise of a consonant move with the larynx? The mean spectrum of the same places, and by how much one has to be stretched to lie on the other"""
    f = np.arange(257)*44100/512; same = {"hh": "H", "h": "H", "s": "S", "sh": "SH", "ch": "CH", "t": "T", "k": "K", "f": "F", "th": "TH", "p": "P"}; B = {}
    for t in K: B.setdefault((same.get(t["p"]), t["who"], t["key"] < 60), {})[(t["take"], t["j"], t["key"])] = db(t["S"])
    u = np.arange(np.log2(500), np.log2(15000), 1/48); at = lambda y: np.interp(2**u, f, y); W = np.r_[-20:21]                    # up to 5 semitones each way
    def shift(a, b, lo, hi):
        k = (u > np.log2(lo)) & (u < np.log2(hi)); i = np.flatnonzero(k); i = i[(i > 20) & (i < len(u)-21)]; e = []
        for w in W: z = b[i+w]-a[i]; e.append(((z-z.mean())**2).mean())
        e = np.array(e); j = int(np.argmin(e)); j = min(max(j, 1), len(W)-2); d = .5*(e[j-1]-e[j+1])/(e[j-1]-2*e[j]+e[j+1]+1e-9); return 2**((W[j]+np.clip(d, -1, 1))/48)
    print("\nconsonants: how far the noise moves, times, whole (0.7 to 12 kHz) | up to 4 kHz | from 4 kHz on. Median [quartiles] of 40 random halves of the takes")
    rng = np.random.default_rng(1)
    for c in ("S", "SH", "CH", "T", "K", "H", "F", "P"):
        for a, b, nm in (("neutral", "high", "high / neutral"), ("neutral", "low", "low / neutral"), ("low", "high", "high / low")):
            for low in (True, False):
                A, Z = B.get((c, a, low), {}), B.get((c, b, low), {}); keys = [k for k in A if k in Z]
                if len(keys) < 30: continue
                X, Y = np.array([at(A[k]) for k in keys]), np.array([at(Z[k]) for k in keys]); r = []
                for _ in range(40): i = rng.choice(len(keys), len(keys)//2, replace=False); x, y = X[i].mean(0), Y[i].mean(0); r.append([shift(x, y, 700, 12000), shift(x, y, 700, 4000), shift(x, y, 4000, 12000)])
                r = np.array(r); reg = "M1" if low else "M2"; L = [put(f"{c}: noise moves, {w}", nm, "-", "all", reg, r[:, i], "times") for i, w in enumerate(("0.7-12 kHz", "0.7-4 kHz", "4-12 kHz")) if c != "H" or i == 1]; print(f"  {c:2} {nm:14} {reg}", " | ".join(f"{x[0]:.2f} [{x[1]:.2f} {x[2]:.2f}]" for x in L), f" n {len(keys)}")
def main_():
    G, S, K = together("fit.pkl", "read.pkl", ("neutral", "high", "low")); PAIRS = (("neutral", "high", "high / neutral"), ("neutral", "low", "low / neutral"), ("low", "high", "high / low"))
    for reg, bands in (("M1", ("A2-A3", "A2-E3", "F#3-A3")), ("M2", ("E4-F#4",))):
        for a, b, name in PAIRS:
            for band in bands+(("C#4-F#4",) if reg == "M2" and a == "low" else ()): resonances(S, a, b, reg, band, name); source(S, a, b, reg, band, name); spacing(S, a, b, reg, band, name); edges(S, a, b, reg, band, name); noise(S, a, b, reg, band, name)
            notes_apart(S, a, b, reg, name)
    registers(S); hisses(K); (ROOT/"docs/research/larynx-height.json").write_text(json.dumps(dict(readme=README, rows=[r for r in OUT if r["vowel"] in ("all", "-") or r["notes"] in ("A2-A3", "E4-F#4")]), ensure_ascii=False).replace('{"quantity"', '\n{"quantity"')); print("written")
README = "What a high and a low larynx change in one singer, and what the light register (M2) changes against the full one (M1). Only differences: times for resonances and widths, dB for levels. Median, first and third quartile. vowel 'all': one number for each of 16 vowels, then the quartiles over them (n = vowels); else n = pairs of the same take, vowel and note. iy to ax are English vowels (ARPABET), a i u e o Japanese syllables. Made by tools/typical/larynx_tables.py; how far to trust it is in larynx-height.md. Source: wik_wav, singing corpus, https://huggingface.co/datasets/wik-wav/lem-singing-corpus, CC BY 4.0; changed: only measured, no sound and no absolute value is here."
def ours_():
    """the same measuring of our own singer, where the truth is in the source"""
    import warnings; h = np.arange(1, 13); NONE = np.zeros(11); true_src = dict(high=NONE, low=NONE, small=NONE, wide=NONE, even=NONE, light=-3*np.minimum(np.log2(h[1:]), 2.3), root=-5+0*NONE, highlight=-3-3*np.minimum(np.log2(h[1:]), 2.3)); O = pickle.load(open(WORK/"fit-ours.pkl", "rb"))
    for s in O:
        G, S, _ = together("fit-ours.pkl", "ours.pkl", s)
        for who in s[1:]:
            for reg, bands in (("M1", ((45, 52), (54, 57))), ("M2", ((61, 66), (69, 69)))):
                for lo, hi in bands:
                    P = [p for p in paired(S, "base", who, reg) if lo <= p[0]["key"] <= hi]; e = lambda x, y: 100*np.log(y["F"]/x["F"]*np.array(x["true"][:5])/np.array(y["true"][:5])); by = collections.defaultdict(list); [by[x["v"]].append(e(x, y)) for x, y in P]; E = np.array([np.median(z, axis=0) for z in by.values()]); D = byvowel(P, lambda x, y: (y["src"][:12]-y["src"][0])-(x["src"][:12]-x["src"][0])) if min(len(z) for z in by.values()) >= 6 else np.array([np.median([(y["src"][:12]-y["src"][0])-(x["src"][:12]-x["src"][0]) for x, y in P if x["v"] == v], axis=0) for v in by]); W = np.array([np.median([y["B"][:3]/x["B"][:3] for x, y in P if x["v"] == v], axis=0) for v in by])
                    print(f"{who:9} {reg} notes {lo}-{hi}: ratios of resonances 1 to 5 wrong by %, middle vowel {np.array2string(np.median(E, 0), precision=1, suppress_small=True)}, usual size {np.array2string(np.median(abs(E), 0), precision=1)}, worst vowel {np.array2string(abs(E).max(0), precision=1)} | source 2 to 12 against 1st, wrong by dB {np.array2string(np.nanmedian(D[:, 1:], 0)-true_src[who], precision=1, suppress_small=True, max_line_width=300)} | widths of 1 to 3 times {np.array2string(np.median(W, 0), precision=2)}")
if __name__ == "__main__":
    import warnings; warnings.simplefilter("ignore")
    ours_() if "ours" in sys.argv else main_()
