"""python3 -I experiments/consonants/popped.py name=<folder>[,<folder>] ... [BY=what]   a P inside a word before another consonant (pinside.json: trapdoor, upbeat, chapter, snapshot, shipment), one voice at a time, middle of the kinds: the last 60 ms of the vowel, how much .4 to .9, .9 to 1.8 and 1.8 to 3.5 kHz fall from 60 to 10 ms before its end (dB); how fast it ends (ms from 3 to 15 dB down); ms of silence until the next consonant is heard; in it the pop: heard in how many (6 dB out of its surroundings over 25 ms), when (share of the silence), how loud against the vowel and against the next consonant, dB, at .5 to 1.5 and 1.5 to 8 kHz"""
import sys, os, glob, json, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
B = [(90, 400), (400, 900), (900, 1800), (1800, 3500), (500, 1500), (1500, 8000)]; O = [butter(3, b, "bandpass", fs=SR, output="sos") for b in B]; L = {t[1]: t for t in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "pinside.json")))}
def one(f):
    b = os.path.basename(f)[:-4].split("-"); t = L.get(b[0])
    if not t or b[2] != "a": return None
    try: c = Clip(f)
    except Exception: return None
    S = [q for q in c.T if 0 <= q[0] < len(c.words) and c.words[q[0]] == t[4]]; i = next((i for i, q in enumerate(S) if q[1] == "P" and 0 < i < len(S)-1), None)
    if i is None or S[i-1][1] not in VOW: return None
    Y = [np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in O]; v, p, n = S[i-1], S[i], S[i+1]; ref = c.lev(c.all, np.arange(v[2], v[3], .005), .02).max(); u = np.arange(v[2]+.02, n[3], .001); l = c.lev(c.all, u, .01)-ref; top = int(np.argmax(l[:max(5, int((v[3]-v[2]+.02)*1000))])); a = next((k for k in range(top, len(l)) if l[k] < -3 and l[k:k+30].max() < -2), None); z = next((k for k in range(a or top, len(l)) if l[k] < -15), None)
    if a is None or z is None: return None
    e = float(u[z]); g = lambda y, q, w=.008: c.lev(Y[y], q, w)-ref; q = np.arange(e, n[3]+.03, .001)
    if n[1] in ("M", "N"): on = g(0, q); k = np.flatnonzero(on > on.max()-8)
    else: on = g(5, q); k = np.flatnonzero((on > on.max()-6) & (q > n[2]+(.02 if n[1] in "TDBPKG" else -.02)))
    if not len(k): return None
    h = float(q[k[0]]); r = dict(what=t[0], word=t[4], kind=next((k for k in ("man", "warm", "high") if b[1].startswith(k)), "?"), fast=1000*(e-float(u[a])), gap=1000*(h-e)); s = float(u[a])
    for y, nm in ((1, "f1"), (2, "f2"), (3, "f3")): r[nm] = float(g(y, np.array([s-.01]), .02)[0]-g(y, np.array([s-.06]), .02)[0])
    m = np.arange(e+.012, h-.012, .001); r["pop"] = np.nan
    if len(m) > 12:
        for y, nm in ((5, "hi"), (4, "lo")):
            w = g(y, m, .006); j = int(np.argmax(w)); r[nm] = float(w[j]); r[nm+"n"] = float(w[j]-g(y, np.arange(h, h+.03, .002), .006).max())
            if y == 5: base = np.median(w[max(0, j-25):j+26]); r["pop"] = float(w[j]-base > 6); r["when"] = float((m[j]-e)/(h-e))
    return r
if __name__ == "__main__":
    A = {}
    for a in sys.argv[1:]:
        n, D = a.split("=", 1); F = [f for d in D.split(",") for f in glob.glob(d+"/i[0-9]*.wav")]
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 4))) as X: A[n] = [r for r in X.map(one, F, chunksize=8) if r]
    print(f"{'':20s} n | last 50 ms: .4-.9 .9-1.8 1.8-3.5 kHz | ends in | silence | pop heard, at | pop to vowel: high low | to the next consonant: high low")
    for w in sorted({r["what"] for R in A.values() for r in R})+[""]:
        for n, R in A.items():
            K = [[r for r in R if (not w or r["what"] == w) and r["kind"] == k] for k in ("man", "warm", "high")]; K = [q for q in K if len(q) > 2]
            if not K: continue
            m = lambda k: np.mean([np.nanmedian([r.get(k, np.nan) for r in q]) for q in K]); print(f"{w or 'all':9s} {n:8s}{sum(map(len, K)):4d} | {m('f1'):+4.0f} {m('f2'):+4.0f} {m('f3'):+4.0f} | {m('fast'):3.0f} ms | {m('gap'):4.0f} ms | {100*np.mean([np.nanmean([r['pop'] for r in q]) for q in K]):3.0f}% {m('when'):.2f} | {m('hi'):+4.0f} {m('lo'):+4.0f} | {m('hin'):+4.0f} {m('lon'):+4.0f}")
