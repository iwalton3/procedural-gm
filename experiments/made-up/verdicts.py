"""python3 -I experiments/made-up/verdicts.py <TODO.md> <cache.json> [word ...]   what do all clips have in common that Izzie, blind, called nasal, plugged or stuffed (or `word ...`)? Reads every answer out of TODO.md ("[id]: pick | "A: ... / B: ..."), finds the clips by page and letter, measures them (rasp.py: six regions, what is between the partials; the first four partials; how alike the turns are) and says for each number how well it alone tells the two groups apart (1 or 0 = always, .5 = not at all), over all clips and only between clips of the same group, where song, words and notes are the same. OVER=170: only voices higher than that, women. LIST=1: every answer it found."""
import sys, os, json, re, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; TODO, CACHE, WORDS = sys.argv[1], sys.argv[2], sys.argv[3:]; sys.argv = ["", "x"]; os.environ.setdefault("KIND", "warm"); import numpy as np, rasp, alike as A, beside as B; import concurrent.futures as cf
L = os.path.join(HERE, "../../listening"); SR = B.SR; A.RANGE["warm"] = (75, 620)
NAMES = ["loud .1-.5", "loud .5-1.2", "loud 1.2-2.5", "loud 2.5-4", "loud 4-6", "loud 6-9", "between .1-.5", "between .5-1.2", "between 1.2-2.5", "between 2.5-4", "between 4-6", "between 6-9", "partial 1", "partial 2", "partial 3", "partial 4", "partial 5-8", "low minus mid", "pitch"]
def measure(f):
    try: r = np.array(rasp.one(f)[1])
    except Exception as e: return f, None
    if len(r) < 8: return f, None
    x = B.load(f)[:SR*14]; hz = A.follow(x, *A.RANGE["warm"]); P = []
    for t in np.arange(.05, len(x)/SR-.1, .02):
        g = hz[min(len(hz)-1, int(t/.005))]
        if g <= 0: continue
        q = x[int(t*SR)-768:int(t*SR)+768]
        if len(q) < 1536 or np.sqrt((q**2).mean()) < .2*np.sqrt((x**2).mean()): continue
        s = abs(np.fft.rfft(q*np.hanning(1536), 8192))**2; e = lambda a, b: s[int(a*8192/SR):int(b*8192/SR)+1].sum(); al = e(70, 9000)+1e-12; P.append([10*np.log10(e((h-.3)*g, (h+.3)*g)/al+1e-6) for h in (1, 2, 3, 4)]+[10*np.log10(e(4.5*g, 8.5*g)/al+1e-6)])
    if len(P) < 10: return f, None
    m = np.median(r, 0); p = np.mean(P, 0); return f, [*m[1::3], *m[2::3], *p, m[1]-np.logaddexp(m[4]/4.343, m[7]/4.343)*4.343, m[0]]
def answers():
    page = None; out = []
    for line in open(TODO):
        m = re.findall(r"`listening/([\w-]+)/`", line)
        if m: page = m[-1]
        m = re.search(r"\[([\w-]+)\]: [^|]*\| [\"“](.*)[\"”]", line)
        if not m or not page: continue
        gid, text = m.groups(); parts = re.split(r"(?:^|/ |\. )(?=(?:[A-F](?: & [A-F])?)(?::| is| sounds| has| warning| gets| improves| removes| almost))", text)
        for p in parts:
            q = re.match(r"\s*([A-F])(?: & ([A-F]))?\b(.*)", p, re.S)
            if q:
                said = q.group(3).strip(); like = re.search(r"(?:identical to|same as) ([A-F])\b", said); said += " ("+next((t for a, b, c, t in reversed(out) if (a, b, c) == (page, gid, like.group(1).lower())), "")+")" if like else ""
                for l in filter(None, q.groups()[:2]): out.append((page, gid, l.lower(), said))
    return out
if __name__ == "__main__":
    G = {}
    for page, gid, l, text in answers():
        J = f"{L}/{page}/clips.json"
        if not os.path.exists(J): continue
        g = next((g for g in json.load(open(J)) if str(g["id"]) == gid), None); i = "abcdef".index(l)
        if g and i < len(g["clips"]) and g["clips"][i].get("file"): f = f"{L}/{page}/{g['clips'][i]['file']}"; (G.setdefault(f, [page, gid, l, ""])).__setitem__(3, (G[f][3]+" / "+text).strip(" /")) if os.path.exists(f) else None
    C = json.load(open(CACHE)) if os.path.exists(CACHE) else {}; todo = [f for f in G if f not in C]
    with cf.ProcessPoolExecutor(14) as ex: C.update(dict(ex.map(measure, todo)))
    json.dump(C, open(CACHE, "w")); word = re.compile("|".join(WORDS) if WORDS else r"nasal|nose|plugged|stuffed", re.I); no = re.compile(r"\b(?:no|not|less|removes the|without|gets rid of|escaped)\b(?! \w*[.])[\w' -]{0,20}(?:nasal|nose|plugged)", re.I)
    R = [(g[0], g[1], g[2], bool(word.search(g[3])) and not no.search(g[3]), C[f], g[3]) for f, g in G.items() if C.get(f) and C[f][-1] > float(os.environ.get("OVER", 0))]; y = np.array([r[3] for r in R]); X = np.array([r[4] for r in R]); print(len(G), "clips with words of their own,", len(R), "with a voice,", y.sum(), "of them with the word"); auc = lambda a, b: np.mean([(p > q)+.5*(p == q) for p in a for q in b]) if len(a) and len(b) else np.nan
    if os.environ.get("LIST"): [print(f"  {'X' if r[3] else '-'} {r[0]}/{r[1]}-{r[2]}  {r[5][:150]}") for r in R]
    grp = {}; [grp.setdefault((r[0], r[1]), []).append(i) for i, r in enumerate(R)]; pairs = [(i, j) for v in grp.values() for i in v for j in v if y[i] and not y[j]]; print(len(pairs), "pairs of the same song and page"); T = []
    for k, n in enumerate(NAMES): d = np.array([X[i, k]-X[j, k] for i, j in pairs]); T.append((abs(auc(X[y, k], X[~y, k])-.5), n, auc(X[y, k], X[~y, k]), X[y, k].mean(), X[~y, k].mean(), (d > 0).mean() if len(d) else np.nan, d.mean() if len(d) else np.nan))
    for _, n, a, p, q, w, d in sorted(T, reverse=True): print(f"  {n:16s} apart {a:.2f}   with the word {p:6.1f}, without {q:6.1f}   same song: higher in {100*w:3.0f}%, by {d:+.1f} dB")
