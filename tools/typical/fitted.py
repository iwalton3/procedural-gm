"""python3 -I tools/typical/fitted.py [folds|balance|mouth|noise|formula|ours]: folds and mouth of women and men who sing, pooled: middle [lower, upper quartile] over singers, one vote each, nothing for fewer than five, and ours beside them. Needs source.py and traits.py. Writes docs/research/women-and-men.json with everything it prints."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from same import *; import pickle, warnings; warnings.filterwarnings("ignore")
O = pickle.load(open(HERE/"source.pkl", "rb")); D = pickle.load(open(HERE/"traits.pkl", "rb")); NAMES = json.loads((HERE/"names.json").read_text()); VS = {key(p): (w, t, v) for w, t, v, p in vocalset()}; PITCH = {}
for (c, w), g in D.items():
    if c in ("n20em", "vocadito"): PITCH[c, w] = np.percentile([n["key"] for n in g], 10)
def group(c, w, take=""):
    """pop: amateurs and students, sex by how low they sing. known: singers whose sex is known, in studio or concert room. trained: VocalSet. Ours: songs, and scales on five vowels"""
    if c in ("n20em", "vocadito"): p = PITCH.get((c, w), 51); return "pop women" if p > 52 else "pop men" if p < 50 else None
    if c == "lm-ssd": return "pop women"
    if c == "covox": return "covox women" if "_cl_" not in take else None
    if c == "musdb-cc": return {"men": "studio men", "women": "studio women"}.get(NAMES.get(f"{c}/{w}"))
    if c == "vocalset": return "trained women" if w[0] == "f" else "trained men"
    if c == "ravdess": return "actors men" if int(w) % 2 else "actors women"
    if c in ("bright", "warm", "man"): return "our "+c
    return "our "+c[7:]+", scales" if c in ("scales:bright", "scales:warm", "scales:man") else None
BAND = [("G#2-A#2", 44), ("B2-C#3", 47), ("D3-E3", 50), ("F3-G3", 53), ("G#3-A#3", 56), ("B3-C#4", 59), ("D4-E4", 62), ("F4-G4", 65), ("G#4-A#4", 68), ("B4-C#5", 71), ("D5-E5", 74)]; band = lambda k: next((n for n, lo in BAND if lo-.5 <= k < lo+2.5), None); OUT = []
def cell(part, what, who, S, d=1, **more):
    """S: {singer: values}. The only way out"""
    v = [float(np.nanmedian(x)) for x in S.values() if len(x) and np.isfinite(np.nanmedian(x))]
    if len(v) < 5: return "-"
    q = np.percentile(v, [50, 25, 75]); OUT.append(dict(part=part, what=what, who=who, n=len(v), median=round(float(q[0]), 3), q1=round(float(q[1]), 3), q3=round(float(q[2]), 3), **more)); return f"{q[0]:.{d}f} [{q[1]:.{d}f}, {q[2]:.{d}f}] {len(v)}"
N = []                                                                              # every note, flat
for (c, w), L_ in O.items():
    for n in L_:
        g = group(c, w, n["tag"]["take"])
        if g: lo = n["tag"].get("how") or ("soft" if n["tag"]["lev"] < -3 else "loud" if n["tag"]["lev"] > 3 else "middle"); N.append((g, f"{c}/{w}", n["note"], band(n["note"]), n["vowel"], lo, n))
WHO = ["pop women", "covox women", "trained women", "pop men", "studio men", "trained men", "our bright", "our warm", "our man"]; SC = ["our bright, scales", "our warm, scales", "our man, scales"]
def by(test, value, least=3):
    S = {}; [S.setdefault(x[1], []).append(value(x[6])) for x in N if test(x)]; return {k: v for k, v in S.items() if len(v) >= least}
def table(title, cols, rows): print(f"\n### {title}\n| | "+" | ".join(cols)+" |\n|"+"---|"*(len(cols)+1)); [print(f"| {a} | "+" | ".join(b)+" |") for a, b in rows]
LOUDS = {"slow_forte": "loud", "forte": "loud", "belt": "belt", "slow_piano": "soft", "pp": "soft", "breathy": "breathy"}; usual = ("middle", "soft", "loud", "belt")
def folds():
    for h, nm in ((2, "1st over 2nd"), (3, "1st over 3rd"), (4, "1st over 4th"), (8, "1st over 8th")):
        table(f"The folds alone: {nm} partial, dB, by note", WHO, [(b, [cell("folds", nm, w, by(lambda x: x[0] == w and x[3] == b and x[5] in usual, lambda n: -n["S"][h-1]), note=b) for w in WHO]) for b, lo in BAND])
    for w in ("pop women", "pop men", "covox women", "studio men", "trained women", "trained men", "our bright", "our warm", "our man"):
        ls = ("soft", "middle", "loud", "belt", "breathy") if w.startswith("trained") else ("soft", "middle", "loud"); rows = []
        for b, lo in BAND[4:9] if "women" in w or w in ("our bright", "our warm") else BAND[2:8]: rows.append((b, [cell("folds by loudness", nm, w, by(lambda x: x[0] == w and x[3] == b and x[5] == l, lambda n: -n["S"][h-1], 2), note=b, loud=l) for l in ls for h, nm in ((2, "1st over 2nd"), (4, "1st over 4th"))]))
        table(f"{w}: the folds by loudness", [f"{l}, 1-{h}" for l in ls for h in (2, 4)], rows)
X8 = np.log2(np.arange(1, 9)); fall = lambda n: -float((X8*np.array(n["S"][:8])).sum()/(X8**2).sum()) if np.isfinite(n["S"][:8]).all() else np.nan
def slope():
    """one number for the folds: how many dB they fall for every doubling of the partial's number, from the 1st to the 8th"""
    table("The folds in one number: fall from the 1st to the 8th partial, dB per octave", WHO, [(b, [cell("folds", "fall, dB per octave", w, by(lambda x: x[0] == w and x[3] == b and x[5] in usual, fall), note=b) for w in WHO]) for b, lo in BAND])
    table("The same by loudness, notes G#3 to G4", WHO, [(l, [cell("folds by loudness", "fall, dB per octave", w, by(lambda x: x[0] == w and 55.5 <= x[2] < 67.5 and x[5] == l, fall), note="G#3-G4", loud=l) for w in WHO]) for l in ("soft", "middle", "loud", "belt", "breathy")])
    def per(w, f):
        S = {}
        for x in N:
            if x[0] == w and x[5] in ("middle", "soft", "loud"): S.setdefault(x[1], []).append((x[2]/12, f(x[6])))
        o = {}
        for k, v in S.items():
            a = np.array([z for z in v if np.isfinite(z[1])])
            if len(a) >= 12 and a[:, 0].std() > .2: o[k] = [np.polyfit(a[:, 0], a[:, 1], 1)[0]]
        return o
    table("How the folds change when the note rises by an octave, dB", WHO, [(nm, [cell("folds", nm+", change per octave of the note", w, per(w, f)) for w in WHO]) for nm, f in (("1st over 2nd", lambda n: -n["S"][1]), ("1st over 4th", lambda n: -n["S"][3]), ("fall per octave of partials", fall))])
def ours():
    """parameter / women / men / ours / how far off, in quartile widths of the women"""
    lo, hi = 58.5, 67.5; a = lambda f, **o: (lambda w: by(lambda x: x[0] == w and lo <= x[2] < hi and x[5] in usual, f)); r = lambda k, f=None: (lambda w: raw(lambda x: x[0] == w and lo <= x[2] < hi, (lambda n: f(n)) if f else (lambda n: n.get(k, np.nan))))
    R = [("folds: 1st over 2nd partial, dB", a(lambda n: -n["S"][1])), ("folds: 1st over 3rd, dB", a(lambda n: -n["S"][2])), ("folds: 1st over 4th, dB", a(lambda n: -n["S"][3])), ("folds: 1st over 8th, dB", a(lambda n: -n["S"][7])), ("folds: fall per octave of partials, dB", a(fall)), ("sound: 1st partial of all, dB", r("partial 1 of all")), ("sound: 2nd partial over 1st, dB", r("partial 2 - 1")), ("sound: strongest is the 1st, % of notes", lambda w: {k: [100*np.mean(v)] for k, v in r("", lambda n: top(n) == 1)(w).items()}), ("sound: 1-2 kHz of all, dB", r("1-2 kHz of all")), ("sound: 2-3 kHz of all, dB", r("2-3 kHz of all")), ("sound: 3-4.5 kHz of all, dB", r("3-4.5 kHz of all")), ("sound: 4.5-7 kHz of all, dB", r("4.5-7 kHz of all")),
        ("R3, Hz", a(lambda n: n["R"][2])), ("R4, Hz", a(lambda n: n["R"][3])), ("R4 - R3, Hz", a(lambda n: n["R"][3]-n["R"][2])), ("R5 - R4, Hz", a(lambda n: n["R"][4]-n["R"][3])), ("cliff over R4, dB", r("cliff over R4")), ("voice over noise 0-1 kHz, dB", r("voice over noise 0-1 kHz")), ("voice over noise 1-2 kHz, dB", r("voice over noise 1-2 kHz")), ("voice over noise 2-4 kHz, dB", r("voice over noise 2-4 kHz")), ("noise 2-4 kHz against the 1st partial, dB", r("", lambda n: n.get("noise 2-4 kHz of all", np.nan)-n["partial 1 of all"])), ("vibrato, cents", r("vibrato depth")), ("single partials 5-10 wander, dB", r("partials 5-10 wander")), ("neighbouring partials in step, 1 = fully", r("neighbours in step"))]
    G = ["pop women", "pop men", "trained women", "trained men", "covox women", "our bright", "our warm", "our man"]; rows = []
    for nm, f in R:
        S = {w: f(w) for w in G}; d = 2 if "in step" in nm else 0 if "Hz" == nm[-2:] and "kHz" not in nm or "%" in nm else 1; c = [cell("ours", nm, w, S[w], d, note="B3-G4") for w in G]; m = {o["who"]: o for o in OUT if o["part"] == "ours" and o["what"] == nm}; off = lambda o, w: f"{(m[o]['median']-m[w]['median'])/max(m[w]['q3']-m[w]['q1'], 1e-9):+.1f}" if o in m and w in m else "-"
        rows.append((nm, c+[f"{off('our bright', 'pop women')} / {off('our warm', 'pop women')}", f"{off('our bright', 'trained women')} / {off('our warm', 'trained women')}"]))
    table("Notes B3 to G4: parameter, women, men, ours, and how many quartile widths of the women ours lie away (bright / warm)", G+["away from pop women", "away from trained women"], rows)
def mouth():
    V = dict(i="ee", e="eh", a="ah", o="oh", u="oo")
    for j in range(5):
        G = ["pop women", "pop men", "trained women", "trained men", *SC]; rows = []
        for v in "ieaou": rows.append((V[v], [cell("mouth", f"R{j+1}", w, by(lambda x: x[0] == w and x[4] == v and x[2] < 67, lambda n: n["R"][j], 2), 0, vowel=V[v]) for w in G]))
        rows.append(("all", [cell("mouth", f"R{j+1}", w, by(lambda x: x[0] == w and x[2] < 67, lambda n: n["R"][j]), 0, vowel="all") for w in G])); table(f"Resonance {j+1}, Hz, notes up to F#4", G, rows)
    q = lambda w, v, j: next((o["median"] for o in OUT if o["part"] == "mouth" and o["what"] == f"R{j+1}" and o["who"] == w and o["vowel"] == V[v]), None)
    for a, b in (("trained women", "trained men"), ("pop women", "pop men"), ("our bright, scales", "our man, scales"), ("our warm, scales", "our man, scales")): table(f"{a} / {b}", [f"R{j+1}" for j in range(5)], [(V[v], [f"{q(a, v, j)/q(b, v, j):.2f}" if q(a, v, j) and q(b, v, j) else "-" for j in range(5)]) for v in "ieaou"]+[("middle of the vowels", [(lambda r: f"{np.median(r):.3f}" if r else "-")([q(a, v, j)/q(b, v, j) for v in "ieaou" if q(a, v, j) and q(b, v, j)]) for j in range(5)])])
    for j in range(4): table(f"Width of resonance {j+1}, Hz, notes under D4", ["pop women", "pop men", "trained women", "trained men", *SC], [("all vowels", [cell("mouth", f"width {j+1}", w, by(lambda x: x[0] == w and x[2] < 62, lambda n: n["B"][j]), 0) for w in ["pop women", "pop men", "trained women", "trained men", *SC]])])
    G = ["pop women", "pop men", "covox women", "studio men", "trained women", "trained men", *SC]; table("Upper resonances, all vowels, notes up to F#4", G, [(nm, [cell("mouth", nm, w, by(lambda x: x[0] == w and x[2] < 67, f), d) for w in G]) for nm, f, d in (("R4 - R3, Hz", lambda n: n["R"][3]-n["R"][2], 0), ("R4 / R3", lambda n: n["R"][3]/n["R"][2], 2), ("R5 - R4, Hz", lambda n: n["R"][4]-n["R"][3], 0), ("hole, Hz", lambda n: n["hole"], 0), ("hole / R4", lambda n: n["hole"]/n["R"][3], 2))])
WORDS = json.loads((HERE/"vowels.json").read_text()); RAW = []
for (c, w), L_ in D.items():
    for n in L_:
        g = group(c, w, n["take"])
        if g: v = VS[n["take"]][2] if n["take"] in VS else n["take"][-1] if c.startswith("scales") else WORDS.get(n["take"], {}).get(str(n["k"])); how = LOUDS.get(VS[n["take"]][1], "middle") if n["take"] in VS else "middle"; RAW.append((g, f"{c}/{w}", n["key"], band(n["key"]), v, how, n))
def raw(test, value, least=3):
    S = {}; [S.setdefault(x[1], []).append(value(x[6])) for x in RAW if x[5] != "breathy" and test(x)]; return {k: v for k, v in S.items() if len(v) >= least}
top = lambda n: 1+int(np.nanargmax([n[f"partial {h} of all"] for h in range(1, 13)]))
def balance():
    V = dict(i="ee", e="eh", a="ah", o="oh", u="oo"); G = ["pop women", "pop men", "covox women", "studio men", "trained women", "trained men", "our bright", "our warm", "our man"]
    for b, lo in BAND[3:10]: table(f"What a spectrogram shows, all vowels, {b}: each partial against the whole, dB", G, [(str(h), [cell("balance", f"partial {h} of all", w, raw(lambda x: x[0] == w and x[3] == b, lambda n: n[f"partial {h} of all"]), note=b, vowel="all") for w in G]) for h in range(1, 13)]+[(f"strongest is number {nm}, % of notes", [cell("balance", f"strongest partial is {nm}, %", w, {k: [100*np.mean(v)] for k, v in raw(lambda x: x[0] == w and x[3] == b, lambda n: t(top(n))).items()}, 0, note=b, vowel="all") for w in G]) for nm, t in (("1", lambda t: t == 1), ("2", lambda t: t == 2), ("3 or higher", lambda t: t > 2))])
    G = ["pop women", "pop men", "trained women", "trained men", *SC]
    for nm, lo, hi in (("G#3-C#4", 55.5, 61.5), ("D4-G4", 61.5, 67.5), ("G#4-C#5", 67.5, 73.5)):
        for v in "ieaou": table(f"What a spectrogram shows, {V[v]}, {nm}: each partial against the whole, dB", G, [(str(h), [cell("balance", f"partial {h} of all", w, raw(lambda x: x[0] == w and lo <= x[2] < hi and x[4] == v, lambda n: n[f"partial {h} of all"], 2), 0, note=nm, vowel=V[v]) for w in G]) for h in range(1, 13)]+[("strongest is number 1, % of notes", [cell("balance", "strongest partial is 1, %", w, {k: [100*np.mean(u)] for k, u in raw(lambda x: x[0] == w and lo <= x[2] < hi and x[4] == v, lambda n: top(n) == 1, 2).items()}, 0, note=nm, vowel=V[v]) for w in G])])
def noise():
    G = ["pop women", "pop men", "covox women", "trained women", "trained men", "our bright", "our warm", "our man"]
    for nm, lo, hi in (("G#3-C#4", 55.5, 61.5), ("D4-G4", 61.5, 67.5), ("G#4-C#5", 67.5, 73.5)): table(f"Noise between the partials, {nm}, dB", G, [(q, [cell("noise", q, w, raw(lambda x: x[0] == w and lo <= x[2] < hi, lambda n: n.get(k, np.nan) if not one else n.get(k, np.nan)-n["partial 1 of all"]), note=nm) for w in G]) for z in ("0-1", "1-2", "2-4", "4-7.5") for q, k, one in ((f"voice over noise, {z} kHz", f"voice over noise {z} kHz", 0), (f"noise against the 1st partial, {z} kHz", f"noise {z} kHz of all", 1))])
def formula():
    lev = lambda f, c, p: -(p/6.0206)*10*np.log10(1+(f/c)**2); from scipy.optimize import least_squares as ls; F0 = {b: 440*2**((lo+1-69)/12) for b, lo in BAND}; h = np.arange(1, 9)
    M = {"even fall: k dB per octave": (1, lambda t, f: -t[0]*np.log2(h), [8]), "corner in Hz, then a fall": (2, lambda t, f: lev(h*f, 100*abs(t[0])+1, t[1])-lev(f, 100*abs(t[0])+1, t[1]), [3, 9]), "corner tied to the note, then a fall": (2, lambda t, f: lev(h, abs(t[0])+.05, t[1])-lev(1, abs(t[0])+.05, t[1]), [1.5, 9]), "a step after the 1st, then an even fall": (2, lambda t, f: -1.*(h > 1)*t[0]-t[1]*np.log2(h), [2, 7]), "corner tied to the note, 6 dB, and a second one in Hz, 6 dB": (2, lambda t, f: lev(h, abs(t[0])+.05, 6.02)-lev(1, abs(t[0])+.05, 6.02)+lev(h*f, 1000*abs(t[1])+50, 6.02)-lev(f, 1000*abs(t[1])+50, 6.02), [1.2, .6]),
         "corner tied to the note, a fall, and a second one in Hz": (3, lambda t, f: lev(h, abs(t[0])+.05, t[2])-lev(1, abs(t[0])+.05, t[2])+lev(h*f, 1000*abs(t[1])+50, 6.02)-lev(f, 1000*abs(t[1])+50, 6.02), [1.2, .8, 6]), "corner tied to the note, then a fall that ends at the 6th": (2, lambda t, f: lev(np.minimum(h, 6), abs(t[0])+.05, t[1])-lev(1, abs(t[0])+.05, t[1]), [1.5, 9])}
    for w in ("pop women", "covox women", "trained women", "pop men", "studio men", "trained men", "our bright", "our warm", "our man"):
        Y = {}
        for b, lo in BAND[1:9]:
            S = by(lambda x: x[0] == w and x[3] == b and x[5] in usual, lambda n: n["S"][:8]); S = [np.nanmedian(np.array(v), 0) for v in S.values()]
            if len(S) >= 5: Y[b] = np.median(S, 0)
        if len(Y) < 2: continue
        print(f"\n{w}: middle of the folds, partials 1 to 8, dB: "+"; ".join(f"{b} "+" ".join(f"{x:.1f}" for x in y) for b, y in Y.items()))
        for nm, (k, f, t0) in M.items(): r = ls(lambda t: np.concatenate([f(t, F0[b])-y for b, y in Y.items()]), t0, loss="soft_l1"); e = np.concatenate([f(r.x, F0[b])-y for b, y in Y.items()]); print(f"   {nm:62s} {np.sqrt(np.mean(e**2)):.2f} dB off, numbers {np.round(np.abs(r.x), 2).tolist()}"); OUT.append(dict(part="formula", who=w, what=nm, numbers=np.round(np.abs(r.x), 3).tolist(), off=round(float(np.sqrt(np.mean(e**2))), 2), bands=list(Y)))
if __name__ == "__main__":
    for part in sys.argv[1:] or ["folds", "mouth", "formula"]: globals()[part]()
    import collections; J = ROOT/"docs/research/women-and-men.json"; old = json.loads(J.read_text()) if J.exists() else []; parts = {o["part"] for o in OUT}; J.write_text("[\n"+",\n".join(json.dumps(o) for o in [o for o in old if o["part"] not in parts]+OUT)+"\n]\n")
