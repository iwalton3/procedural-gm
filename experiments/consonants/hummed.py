"""python3 -I experiments/consonants/hummed.py name=<folder>[,<folder>] ... [SLOW=1: only who half sings, SLOW=0: only who talks]   how long and how loud M N NG are before a last P T K CH and alone (noses.json), one voice at a time, then the middle of the kinds: ms of the vowel, of the hum (from the steepest fall of .8 to 3.5 kHz to the moment the voice is 15 dB down), of the silence until the mouth opens; hum against the loudest 30 ms of its vowel, dB, at its beginning, middle and end; the hum's share of vowel and hum; the loudest noise over 1.5 kHz after it, dB. By place in the line: end, in"""
import sys, os, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
MID, LOW, TOP = (butter(3, b, "bandpass", fs=SR, output="sos") for b in ((800, 3500), (90, 500), (1500, 9000))); L = {t[1]: t for t in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "noses.json")))}
def one(f):
    b = os.path.basename(f)[:-4].split("-"); t = L.get(b[0])
    if not t: return None
    try: c = Clip(f)
    except Exception: return None
    word = t[4] if b[2] == "a" else t[5]; w = c.words.index(word) if word in c.words else -1; S = [q for q in c.T if q[0] == w]; i = next((i for i, q in enumerate(S) if q[1] in ("M", "N", "NG") and i), None)
    if i is None or S[i-1][1] not in VOW: return None
    M, Q, T = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (MID, LOW, TOP)); v, n = S[i-1], S[i]; end = S[-1][3]; after = next((q for q in c.T if q[2] >= end-.001 and q[0] != w), None); u = np.arange(max(v[2]+.02, n[2]-.07), n[2]+.06, .002); d = c.lev(M, u-.008, .012)-c.lev(M, u+.008, .012); n0 = float(u[np.argmax(d)]); ref = c.lev(c.all, np.arange(v[2], n0, .005), .03).max()
    z = np.arange(n0+.01, end+.12, .001); l = c.lev(Q, z, .012); top = l[:max(5, int(.03*1000))].max(); stop = i+1 < len(S); low = np.flatnonzero(l < top-15); limit = end if not stop and after is not None and after[1] in VOW else end+.12; e = float(z[low[0]]) if len(low) and z[low[0]] < limit else limit
    at = lambda q: float(c.lev(c.all, n0+q*(e-n0), .02)-ref); r = dict(what=t[0], stop=stop, kind=next((k for k in ("man", "warm", "high") if b[1].startswith(k)), "?"), who=b[1], word=word, vowel=1000*(n0-v[2]), hum=1000*(e-n0), l0=at(.2), l1=at(.5), l2=at(.8))
    if stop:
        q = np.arange(e-.005, S[-1][3]+.06, .002)
        if len(q) < 8: q = np.arange(n0+.03, S[-1][3]+.06, .002)      # the voice goes on through the stop
        if len(q) < 8: return None
        g = c.lev(T, q+.004, .007)-c.lev(T, q-.004, .007); o = float(q[np.argmax(g > .75*g.max())]); r.update(gap=1000*max(0, o-e), burst=float(c.lev(T, np.arange(o, o+.05, .002), .008).max()-ref))
    return r
if __name__ == "__main__":
    A = {}; slow = os.environ.get("SLOW")
    for a in sys.argv[1:]:
        n, D = a.split("=", 1); F = [f for d in D.split(",") for f in glob.glob(d+"/n[0-9]*.wav") if slow is None or ("slow" in f) == (slow == "1") or n != sys.argv[1].split("=")[0]]
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 4))) as X: A[n] = [r for r in X.map(one, F, chunksize=12) if r]
    print(f"{'':22s}   n  vowel  hum  gap  | share | hum dB: begins middle ends | noise")
    for w in ("M P", "N T", "NG K", "N CH", ""):
        for p in ("end", "in"):
            for stop in (True, False):
                for n, R in A.items():
                    K = [[r for r in R if (r["what"] == f"{w} {p}" if w else r["what"].endswith(" "+p)) and r["stop"] == stop and r["kind"] == k] for k in ("man", "warm", "high")]; K = [q for q in K if len(q) > 3]
                    if not K: continue
                    m = lambda k: np.mean([np.median([r[k] for r in q if k in r]) for q in K]) if any(k in r for q in K for r in q) else np.nan; s = np.mean([np.median([r["hum"]/(r["hum"]+r["vowel"]) for r in q]) for q in K]); print(f"{w or 'all':5s}{p:4s}{'stop ' if stop else 'alone'} {n:7s}{sum(map(len, K)):4d}  {m('vowel'):4.0f} {m('hum'):5.0f} {m('gap'):4.0f}  |  {100*s:3.0f}%  | {m('l0'):+4.0f} {m('l1'):+4.0f} {m('l2'):+4.0f} | {m('burst'):+4.0f}")
