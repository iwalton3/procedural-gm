"""python3 -I experiments/speaking/pace.py <pace.json of pace.mjs> <people of residual.py unpack> [<takes>]   how the reading voice paces a text and carries its tune, beside single made-up readers of the same texts (docs/research/reading-prosody.md). Every clip gives one number for each habit; what the text asks for (mean of its readers) is taken off, so readings of different texts can be laid together. people: middle [5, 95 of 100]; ours: the same, and out: how many of a hundred of our readings lie where only 5 of 100 readers lie on either side (10 = like people); low, high: on which side. Then how far two readings of one text lie apart: two readers, two takes of one person, two of ours
sounds: lengths are logarithms, so .1 is a tenth longer"""
import sys, os, json, glob, collections; import numpy as np
VOW = set("AA AE AH AO AY EH ER EY IH IY OW UH UW".split()); KIND = "mwh"; P, A, B, AT, HEAVY, SMALL, FIRST, LAST, SIGN, Y1, Y2, Y3, LOUD, GAP = range(14); HOLE = .07
def reader(f, sign):
    """a clip as pace.mjs writes a reading"""
    R = json.load(open(f)); t = int(os.path.basename(f).split("-t")[1].split("-")[0]); S = sign[t]; ph = R["phones"]
    if [p[0] for p in ph] != [s[0] for s in S]: return None
    v = np.array(R["voiced"]) > 0; y = np.array(R["key5"]); y = y-np.median(y[v]); E = np.load(f[:-5]+".npy")[::2]; p = (10**(E/10)).mean(1)
    if (np.abs(y[v]) > 16).mean() > .02: return None
    at = lambda s: np.interp(s/.005, np.arange(len(y)), y); loud = np.array([10*np.log10(p[min(len(p)-1, int(a*100)):max(int(a*100)+1, int(b*100))].mean()+1e-12) for _, a, b in ph]); vow = np.array([q[0] in VOW for q in ph]); loud = np.clip(loud-loud[vow].mean(), -45, 15)
    return dict(t=t, kind=KIND.index(os.path.basename(f).split("-")[0][-1]), who=os.path.basename(f), rows=[[s[0], a, b, *s[3:9], *at(np.array([a+u*(b-a) for u in (.1, .5, .9)])), l, max(0, ph[i+1][1]-b) if i+1 < len(ph) else 0] for i, ((_, a, b), s, l) in enumerate(zip(ph, S, loud))])
def habits(R, typical):
    """one number for each habit of a reading"""
    r = R["rows"]; n = len(r); d = np.array([q[B]-q[A] for q in r]); vow = np.array([q[0] in VOW for q in r]); heavy = np.array([q[HEAVY] > 0 and not q[SMALL] for q in r]); small = np.array([q[SMALL] > 0 for q in r]); gap = np.array([q[GAP] for q in r]); y = np.array([q[Y1:Y3+1] for q in r], float); loud = np.array([q[LOUD] for q in r]); ld = np.log(np.maximum(d, .02)); off = ld-np.array([typical[q[0]] for q in r]); br = np.cumsum(np.r_[0, gap[:-1] > HOLE]); H = {}; endv = np.zeros(n, bool)
    for b in np.unique(br): v = np.flatnonzero((br == b) & vow); endv[v[-1:]] = True
    mid = vow & ~endv; o = lambda m: off[m].mean() if m.sum() > 1 else np.nan; H["sounds a second, pauses left out"] = n/d.sum(); H["vowel: stressed over the others"] = o(mid & heavy)-o(mid & ~heavy); H["vowel of small words"] = o(mid & small)-o(mid & ~small & ~heavy) if (mid & ~small & ~heavy).sum() > 1 else np.nan; H["last vowel of a breath over others"] = o(endv)-o(mid)
    cons = ~vow; lastc = np.array([cons[i] and gap[i] > HOLE or i == n-1 and cons[i] for i in range(n)]); H["last consonant of a breath"] = o(lastc)-o(cons & ~lastc); H["spread of lengths, sound taken off"] = off.std(); H["spread of vowels"] = off[mid].std(); H["spread of consonants"] = off[cons & ~lastc].std()
    rate = [off[br == b].mean() for b in np.unique(br) if (br == b).sum() > 5]; H["speed from breath to breath, spread"] = np.std(rate) if len(rate) > 1 else np.nan
    for b in np.unique(br):
        m = np.flatnonzero((br == b)); 
        if len(m) >= 12: H.setdefault("_slow", []).append(np.polyfit(np.linspace(0, 1, len(m)), off[m], 1)[0])
    H["slowing down through a breath"] = np.mean(H.pop("_slow", [np.nan])); word = np.array([q[LAST] > 0 for q in r]); sign = np.array([q[SIGN] for q in r]); inner = word & (np.arange(n) < n-1)
    for nm, m in (("comma", inner & (sign == 1)), ("full stop or question", inner & (sign >= 3))):
        if m.any(): H[f"pause at a {nm}, s"] = np.median(gap[m]); H[f"no pause at a {nm}, share"] = (gap[m] <= HOLE).mean()
    m = inner & (sign == 0); H["pauses without a sign, of 10 words"] = 10*(gap[m] > HOLE).sum()/max(1, m.sum()); H["silence, share of all"] = gap[:-1][gap[:-1] > HOLE].sum()/(r[-1][B]-r[0][A])
    v = np.flatnonzero(vow); Y = y[v]; H["tune: spread, half steps"] = Y[:, 1].std(); H["tune: from 5 to 95 of 100"] = np.subtract(*np.percentile(Y, [95, 5])); same = br[v][1:] == br[v][:-1]; H["step from vowel to vowel"] = np.abs(np.diff(Y[:, 1]))[same].mean(); H["movement inside a vowel"] = np.abs(Y[:, 2]-Y[:, 0]).mean(); mh = heavy[v]; H["stressed vowel higher by"] = Y[mh & ~endv[v], 1].mean()-Y[~mh & ~endv[v], 1].mean(); H["loudness: spread, dB"] = loud[v].std(); H["stressed vowel louder by, dB"] = loud[v][mh & ~endv[v]].mean()-loud[v][~mh & ~endv[v]].mean(); H["last vowel softer by, dB"] = loud[endv].mean()-loud[mid].mean(); fall = []; top = []; sink = []
    for b in np.unique(br):
        w = v[br[v] == b]
        if len(w) > 3: u = np.linspace(0, 1, len(w)); fall.append(np.polyfit(u, y[w, 1], 1)[0]); sink.append(np.polyfit(u, loud[w], 1)[0]); top.append(y[w, 1].mean())
    H["tune falls through a breath by"] = np.mean(fall) if fall else np.nan; H["loudness falls through a breath by"] = np.mean(sink) if sink else np.nan; H["height from breath to breath, spread"] = np.std(top) if len(top) > 1 else np.nan
    H["loud goes with high"] = np.corrcoef(Y[:, 1], loud[v])[0, 1]; H["loud goes with long"] = np.corrcoef(off[v][~endv[v]], loud[v][~endv[v]])[0, 1]; H["high goes with long"] = np.corrcoef(off[v][~endv[v]], Y[~endv[v], 1])[0, 1]
    s = [i for i in range(n) if sign[i] == 3 and word[i]]; H["end of a statement"] = np.mean([y[max(k for k in v if k <= i), 2] for i in s]) if s else np.nan; q = [i for i in range(n) if sign[i] == 5 and word[i]]; H["end of a yes/no question"] = np.mean([y[max(k for k in v if k <= i), 2] for i in q]) if q else np.nan; return H
def apart(R, S):
    """two readings of one text: how unlike in lengths (log), tune (half steps), loudness (dB), pauses (s)"""
    r, s = R["rows"], S["rows"]; ld = [np.log([max(.02, q[B]-q[A]) for q in x]) for x in (r, s)]; ld = [x-x.mean() for x in ld]; v = [i for i in range(len(r)) if r[i][0] in VOW]; return [np.std(ld[0]-ld[1]), np.std([r[i][Y2]-s[i][Y2] for i in v]), np.std([r[i][LOUD]-s[i][LOUD] for i in v]), np.mean([abs(min(1.5, r[i][GAP])-min(1.5, s[i][GAP])) for i in range(len(r)-1) if r[i][SIGN] > 0 or r[i][GAP] > HOLE or s[i][GAP] > HOLE] or [np.nan])]
if __name__ == "__main__":
    O = json.load(open(sys.argv[1])); sign = {}
    for q in O["page"]: sign.setdefault(q["t"], q["rows"])
    people = [r for f in sorted(glob.glob(sys.argv[2]+"/*.json")) for r in [reader(f, sign)] if r]; takes = [r for f in sorted(glob.glob(sys.argv[3]+"/*.json")) for r in [reader(f, sign)] if r] if len(sys.argv) > 3 else []; typical = {p: np.mean([np.log(max(.02, q[B]-q[A])) for r in people for q in r["rows"] if q[0] == p]) for p in {q[0] for r in people for q in r["rows"]} | {q[0] for r in O["page"] for q in r["rows"]}}
    H = {n: [(r, habits(r, typical)) for r in X] for n, X in (("people", people), ("page", O["page"]), ("strangers", O["strangers"]))}; print({n: len(x) for n, x in H.items()}); print(f"{'':44s} {'people':>22s} | {'page (person 5)':>22s} out  low/high | {'somebody else each time':>24s} out  low/high")
    for h in H["people"][0][1]:
        G = collections.defaultdict(list); [G[r["t"], r["kind"]].append(x.get(h, np.nan)) for r, x in H["people"]]; T = {k: (np.nansum(v), np.isfinite(v).sum()) for k, v in G.items()}; mid = np.nanmedian([x.get(h, np.nan) for _, x in H["people"]]); val = {}
        for n, X in H.items():
            a = []
            for r, x in X:
                s, c = T.get((r["t"], r["kind"]), (0, 0)); z = x.get(h, np.nan)
                if n == "people": s, c = s-(z if np.isfinite(z) else 0), c-1       # not with oneself
                if c >= 3 and np.isfinite(z): a.append((z-s/c, r["kind"]))
            val[n] = np.array(a)
        if len(val["people"]) < 40: continue
        lo, hi = np.percentile(val["people"][:, 0], [5, 95]); f = lambda a: f"{np.median(a)+mid:6.2f} [{np.percentile(a, 5)+mid:6.2f}, {np.percentile(a, 95)+mid:6.2f}]"; g = lambda a: f"{100*((a < lo) | (a > hi)).mean():3.0f}  {100*(a < lo).mean():3.0f}/{100*(a > hi).mean():3.0f}"; print(f"{h:44s} {f(val['people'][:, 0])} | {f(val['page'][:, 0])} {g(val['page'][:, 0])} | {f(val['strangers'][:, 0])} {g(val['strangers'][:, 0])}"+"  by kind, middle: "+" ".join(f"{np.median(val['people'][val['people'][:, 1] == k, 0])+mid:.2f}/{np.median(val['page'][val['page'][:, 1] == k, 0])+mid:.2f}" for k in range(3)))
    print("\ntwo readings of one text: lengths (log), tune (half steps), loudness (dB), pauses (s)"); by = lambda X: {k: [r for r in X if (r["t"], r["kind"]) == k] for k in {(r["t"], r["kind"]) for r in X}}; BP, BO, BS = by(people), by(O["page"]), by(O["strangers"]); pr = lambda n, L: L and print(f"  {n:34s} n {len(L):5d} "+" ".join(f"{v:6.3f}" for v in np.nanmedian(np.array(L), 0)))
    pr("two readers", [apart(a, b) for v in BP.values() for i, a in enumerate(v) for b in v[:i]]); tk = collections.defaultdict(list); [tk[r["who"].rsplit("_", 1)[0].split("-", 2)[2]].append(r) for r in takes]; pr("two takes of one person", [apart(*v) for v in tk.values() if len(v) == 2]); pr("two readings of the page", [apart(a, b) for v in BO.values() for i, a in enumerate(v[:6]) for b in v[:i]]); pr("two of our strangers", [apart(a, b) for v in BS.values() for i, a in enumerate(v[:6]) for b in v[:i]]); pr("page against a reader", [apart(a, b) for k, v in BP.items() for a in v for b in BO.get(k, [])[:4]])
