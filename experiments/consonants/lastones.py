"""python3 -I experiments/consonants/lastones.py <out.json> name=<folder of twincheck.py or humsay.mjs, LIST=lost.json>[,<folder>] ...   the last consonant of a word, before a pause (p), a vowel (v) and a consonant (c), as people make it and as ours do; the word of lost.json, clip -a. From the very moment the mouth opens:
let go: percent of the clips with a jump of 8 dB over 1.2 kHz; shut: ms from where the vowel is over (15 dB down, 0.8 to 4 kHz) to there; murmur: dB of 80 to 400 Hz in the middle of that; noise: ms after it with more than -42 dB over 1.2 kHz and no voice; vowel: ms before; then dB against the loudest 20 ms of the vowels beside it in seven bands (lower edges in kHz) at 4, 14, 27, 45, 67 and 95 ms, as long as the next voice is not back. WHO=man,warm,high,slow: only these"""
import sys, os, glob, json, warnings, collections, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, BANDS; from courses import UP, HUM, LOW, sosfiltfilt; from scipy.signal import butter
MID = butter(4, (800, 4000), "bandpass", fs=SR, output="sos"); AT = [4, 14, 27, 45, 67, 95]; T = {t[1]: t for t in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), os.environ.get("LIST", "lost.json"))))}
def look(f):
    name, who, side = os.path.basename(f)[:-4].split("-")
    if side != "a" or name not in T: return None
    try: c = Clip(f)
    except Exception: return None
    what, ctx = T[name][0].split()[:2]; w = c.words.index(T[name][4]); L = [i for i, q in enumerate(c.T) if q[0] == w]
    if not L or c.T[L[-1]][1] != what: return None
    i = L[-1]; _, p, a, b, *_ = c.T[i]; v = next(q for q in c.T[i-1::-1] if q[1] in VOW); nx = next((q for q in c.T[i+1:] if q[0] != -1), None); ref = c.ref(i); end = min(b+.1, len(c.x)/SR-.03) if ctx == "p" else (nx[2] if ctx == "v" else nx[2]+.02)
    U, H, V, M = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (UP, HUM, LOW, MID)); t = np.arange(v[2]+.4*(v[3]-v[2]), a+.05, .001); m = c.lev(M, t, .006); top = m.max(); shut = next((t[k] for k in range(len(t)) if t[k] > v[3]-.05 and m[k] < top-15), a)
    t = np.arange(shut+.004, max(end, b)+.02, .001); u = c.lev(U, t, .004); g = np.where(u[4:] > ref-45, u[4:]-u[:-4], 0); j = int(np.argmax(g[:max(1, int(1000*(b-shut))+15)])); o = dict(what=what, ctx=ctx, who=who, word=T[name][4], ref=float(ref), jump=float(g[j]), long=1000*(v[3]-v[2]))
    if g[j] < 8: return o
    r = t[j]+.004; fine = np.arange(r-.006, r+.004, .00025); e = c.lev(U, fine, .001); r = float(fine[np.argmax(e > c.lev(U, np.arange(r, r+.012, .0005), .002).max()-12)])
    tt = np.arange(0, .22, .001); vv = c.lev(V, r+tt, .008); hv = c.lev(V, np.arange(v[2], v[3], .005), .02).max(); back = next((float(1000*x) for x, y in zip(tt, vv) if y > hv-(10 if what in ("JH", "B") else 14) and x > .004), 220.); up = c.lev(U, r+tt, .006); quiet = next((float(1000*x) for x, y in zip(tt, np.convolve(up, np.ones(9)/9, "same")) if y < ref-42 and x > .006), 220.); stop = min(back, 1000*(end-r) if ctx != "p" else 220)
    o.update(shut=1000*(r-shut), murmur=float(c.lev(H, (shut+r)/2, min(.03, max(.01, r-shut)))-ref), noise=min(quiet, back, stop if ctx != "p" else 220), S=[(c.bands(r+q/1000, .008 if q < 10 else .014)-ref).tolist() if q < stop else None for q in AT]); return o
if __name__ == "__main__":
    OUT, *A = sys.argv[1:]; WHO = os.environ.get("WHO", "").split(",") if os.environ.get("WHO") else None; R = {}
    with cf.ProcessPoolExecutor(6) as EX:
        for a in A: n, D = a.split("=", 1); R[n] = [r for r in EX.map(look, [f for d in D.split(",") for f in sorted(glob.glob(d+"/*-a.wav"))], chunksize=8) if r and (not WHO or any(x in r["who"] for x in WHO))]
    json.dump(R, open(OUT, "w")); med = lambda L: float(np.median(L)) if len(L) else float("nan")
    for what in "JH CH P B K T".split():
        for ctx in "pvc":
            if not any(r["what"] == what and r["ctx"] == ctx for q in R.values() for r in q): continue
            print(f"\n{what} before a "+dict(p="pause", v="vowel", c="consonant")[ctx]+"        "+" ".join(f"{b[0]/1000:4.1f}" for b in BANDS))
            for n, L in R.items():
                Q = [r for r in L if r["what"] == what and r["ctx"] == ctx]; G = [r for r in Q if "S" in r]
                if not Q: continue
                print(f"  {n}: {len(Q)}, let go {100*len(G)/len(Q):.0f}%, shut {med([r['shut'] for r in G]):.0f} ms, murmur {med([r['murmur'] for r in G]):.0f} dB, noise {med([r['noise'] for r in G]):.0f} ms, vowel {med([r['long'] for r in Q]):.0f} ms")
                for k, q in enumerate(AT):
                    X = [r["S"][k] for r in G if r["S"][k]]
                    if len(X) > max(3, .35*len(G)): print(f"     {q:3d} ms ({len(X):3d})      "+" ".join(f"{x:4.0f}" for x in np.median(X, 0)))
