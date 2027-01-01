"""python3 -I experiments/consonants/shutting.py name=<folder>[,<folder>] ... [SLOW=1: only who half sings, 0: only who talks] [BY=word]   the last B D G and P T K of a line (lastd.json, lastp.json, and noses.json for P behind M), one voice at a time, middle of the kinds. left: how loud .3 to 3.5 kHz still are 5 to 25 ms before the mouth shuts, dB against the loudest 30 ms of the vowel; fall: dB they fall within 25 ms there; F2, F3: half steps that they move in the last 60 ms; hum: 90 to 400 Hz 15, 40, 70, 110 ms after it, dB against the vowel; let go: how many do (a rise of 8 dB over 1.5 kHz in the next 350 ms), ms after the mouth shut, how loud against the vowel over 1.5 kHz and at .3 to 1.5 kHz, and 25 and 60 ms after that"""
import sys, os, glob, json, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); from moment import Clip, VOW, SR, butter, sosfiltfilt
MID, LOW, TOP, BODY = (butter(3, b, "bandpass", fs=SR, output="sos") for b in ((300, 3500), (90, 400), (1500, 9000), (300, 1500))); L = {t[1]: t for l in ("lastd", "lastp", "noses", "lastk") for t in json.load(open(f"{H}/{l}.json")) if l != "noses" or t[0] == "M P end"}
def one(f):
    b = os.path.basename(f)[:-4].split("-"); t = L.get(b[0])
    if not t: return None
    try: c = Clip(f)
    except Exception: return None
    word = t[4] if b[2] == "a" else t[5]; S = [q for q in c.T if 0 <= q[0] < len(c.words) and c.words[q[0]] == word]
    if len(S) < 2: return None
    M, Q, T, D = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (MID, LOW, TOP, BODY)); C = S[-1]; v = next((q for q in S if q[1] in VOW), None)
    if v is None: return None
    r = dict(what=t[0], word=word, last=C[1] if C[1] in "PTKBDG" else "-", kind=next((k for k in ("man", "warm", "high") if b[1].startswith(k)), "?")); nose = len(S) > 2 and S[-2][1] == "M" and C[1] == "P"; z = np.arange(v[2], C[2] if r["last"] != "-" else C[3], .004)
    if len(z) < 6: return None
    ref, low = c.lev(M, z, .03).max(), c.lev(Q, z, .03).max(); r["nose"] = nose
    if r["last"] == "-": return r
    u = np.arange(max(v[2]+.04, C[2]-.06), C[2]+.07, .002); d = c.lev(M, u-.012, .014)-c.lev(M, u+.013, .014); k = int(np.argmax(d)); s = float(u[k]); m = lambda q, w=.02: float(c.lev(M, s+q, w)-ref); r.update(left=float(c.lev(M, np.arange(s-.025, s-.006, .003), .01).mean()-ref), fall=float(d[k]), secs=1000*(s-v[2]), shut=s)
    a, e = c.formants(s-.065), c.formants(s-.014)
    if len(a) == 3 and len(e) == 3: r["F2"], r["F3"] = 12*np.log2(e[1]/a[1]), 12*np.log2(e[2]/a[2])
    for i, q in enumerate((.015, .04, .07, .11)): r[f"h{i}"] = float(c.lev(Q, s+q, .014)-low)
    q = np.arange(s+.02, min(s+.35, len(c.x)/SR-.09), .002); h = c.lev(T, q+.004, .006)-c.lev(T, q-.005, .008); lv = c.lev(T, q+.006, .008)-ref; ok = (h > 8) & (lv > -55); r["go"] = float(ok.any())
    if ok.any(): j = int(np.argmax(np.where(ok, lv+h*.5, -99))); o = float(q[j]); r.update(at=1000*(o-s), top=float(lv[j]), body=float(c.lev(D, o+.006, .01)-ref)); r.update({n+str(x): float(c.lev(y, o+x/1000, .014)-ref) for n, y in (("t", T), ("b", D)) for x in (25, 60)})
    return r
if __name__ == "__main__":
    A = {}; slow = os.environ.get("SLOW")
    for i, a in enumerate(sys.argv[1:]):
        n, D = a.split("=", 1); F = [f for d in D.split(",") for f in glob.glob(d+"/[lqn][0-9]*.wav") if slow is None or i or ("slow" in f) == (slow == "1")]
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 4))) as X: A[n] = [r for r in X.map(one, F, chunksize=12) if r and r["last"] != "-"]
    print(f"{'':19s}   n vowel left fall |   F2   F3 | hum 15 40 70 110 | go  at  | top body | 25 ms after: top body | 60: top body")
    for w in ("D", "G", "B", "T", "K", "P", "M+P"):
        for n, R in A.items():
            for wd in sorted({r["word"] for r in R if (("M+P" if r["nose"] and r["last"] == "P" else r["last"]) == w)}) if os.environ.get("BY") else [""]:
                K = [[r for r in R if ("M+P" if r["nose"] and r["last"] == "P" else r["last"]) == w and r["kind"] == k and (not wd or r["word"] == wd)] for k in ("man", "warm", "high")]; K = [q for q in K if len(q) > 2]
                if not K: continue
                g = lambda k: np.mean([np.nanmedian([r.get(k, np.nan) for r in q]) for q in K]); print(f"{w:4s}{n:7s}{wd:7s}{sum(map(len, K)):4d}  {g('secs'):4.0f} {g('left'):4.0f} {g('fall'):4.0f} | {g('F2'):+4.1f} {g('F3'):+4.1f} | {g('h0'):3.0f} {g('h1'):3.0f} {g('h2'):3.0f} {g('h3'):3.0f} | {100*np.mean([np.mean([r['go'] for r in q]) for q in K]):3.0f}% {g('at'):3.0f} | {g('top'):3.0f} {g('body'):3.0f} | {g('t25'):3.0f} {g('b25'):3.0f} | {g('t60'):3.0f} {g('b60'):3.0f}")
