"""python3 -I experiments/consonants/courses.py <folder of twincheck.py>[,<folder>] <out.json>   how the noise of every P T K B D G runs from the moment the mouth opens, and how the voice stops and comes back: one record each, for burst.py. place: first (before a vowel, begins a word, nothing voiceless before it), last (before a pause). noise: dB over 1.2 kHz at 2 5 10 15 20 30 40 50 60 80 ms after the release, windows of 5 ms, against the loudest 20 ms of the vowels beside it; voice: 80-400 Hz at 0 10 ... 120 ms after it, against that band in the vowel; back: ms until the voice is within 10 dB of the vowel's; shut: ms of closure; hum: 80-400 Hz 5 10 20 30 40 50 ms after the mouth shut, against 15 ms before. Also Z and V between vowels: voice and noise in their middle"""
import sys, os, glob, json, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
UP = butter(3, (1200, 11000), "bandpass", fs=SR, output="sos"); HUM = butter(3, (80, 400), "bandpass", fs=SR, output="sos"); LOW = butter(3, (80, 900), "bandpass", fs=SR, output="sos"); AT = [2, 5, 10, 15, 20, 30, 40, 50, 60, 80]
def look(f):
    try: c = Clip(f)
    except Exception: return []
    U, H, V = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (UP, HUM, LOW)); R = []; name = os.path.basename(f)[:-4].split("-"); who = name[1]; line = name[0]
    for i, (w, p, a, b, *_) in enumerate(c.T):
        pre = c.T[i-1] if i else None; nx = c.T[i+1] if i+1 < len(c.T) else None
        if p in ("Z", "V") and pre and nx and pre[1] in VOW and nx[1] in VOW and b-a > .04:
            m = (a+b)/2; ref = c.ref(i); hv = max(c.lev(H, np.arange(q[2], q[3], .005), .02).max() for q in (pre, nx)); R.append(dict(p=p, who=who, line=line, place="mid", voice=float(c.lev(H, [m], .02)[0]-hv), noise=float(c.lev(U, [m], .02)[0]-ref), shut=1000*(b-a))); continue
        if p not in ("P", "T", "K", "B", "D", "G"): continue
        end = nx is None or nx[1] == "SIL" and nx[3]-nx[2] > .08 or nx[1] == "SIL" and i+2 >= len(c.T)
        if nx and nx[1] in VOW and (pre is None or pre[1] in VOW or pre[1] in ("SIL", "N", "M", "L", "R")): place = "first"
        elif end and pre and pre[1] in VOW: place = "last"
        else: continue
        ref = c.ref(i); t = np.arange(a-.02, b+.03, .001); u = c.lev(U, t, .004); g = u[4:]-u[:-4]; ok = (u[4:] > ref-42); g = np.where(ok, g, 0); j = int(np.argmax(g))
        if g[j] < 8: continue
        r = t[j]+.004; fine = np.arange(r-.006, r+.004, .00025); e = c.lev(U, fine, .001); top = c.lev(U, np.arange(r, r+.012, .0005), .002).max(); k = np.argmax(e > top-12); r = fine[k]
        vows = [q for q in (pre, nx) if q and q[1] in VOW]; hv = max(c.lev(H, np.arange(q[2], q[3], .005), .02).max() for q in vows)
        noise = (c.lev(U, r+np.array(AT)/1000, .004)-ref).tolist(); voice = (c.lev(H, r+np.arange(0, 121, 10)/1000, .012)-hv).tolist(); tt = np.arange(0, .2, .002); vv = c.lev(V, r+tt, .010); hv2 = max(c.lev(V, np.arange(q[2], q[3], .005), .02).max() for q in vows); back = next((1000*x for x, y in zip(tt, vv) if y > hv2-10 and x > .004), None) if place == "first" else None
        d = dict(p=p, who=who, line=line, place=place, noise=noise, voice=voice, back=back)
        if pre and pre[1] in VOW:
            s = np.arange(pre[2]+.02, r, .001); L = c.lev(U, s, .006); A = c.lev(c.all, s, .008); base = np.median(A[:max(3, len(A)//3)]); up = np.where(L > np.median(L[:max(3, len(L)//3)])-14)[0]; z = s[up[up < len(s)-8][-1]] if len(up[up < len(s)-8]) else None      # shut where the vowel's treble has gone
            if z is not None and .012 < r-z < .2: d["shut"] = 1000*(r-z); h0 = float(c.lev(H, [z-.015], .02)[0]); d["hum"] = [float(c.lev(H, [z+q/1000], .012)[0]-h0) if z+q/1000 < r-.004 else None for q in (5, 10, 20, 30, 40, 50)]
        R.append(d)
    return R
if __name__ == "__main__":
    F = [f for D in sys.argv[1].split(",") for f in sorted(glob.glob(D+"/*.wav"))]
    with cf.ProcessPoolExecutor(3) as EX: R = [r for q in EX.map(look, F, chunksize=20) for r in q]
    json.dump(R, open(sys.argv[2], "w")); import collections; print(len(F), "clips", collections.Counter((r["place"], r["p"]) for r in R)); med = lambda L: " ".join(f"{np.median(np.array([x for x in q if x is not None], float)):4.0f}" for q in zip(*L))
    for pl in ("first", "last"):
        for p in "PTKBDG":
            Q = [r for r in R if r["place"] == pl and r["p"] == p]
            if len(Q) > 5: B = [r["back"] for r in Q if r["back"]]; S = [r["shut"] for r in Q if "shut" in r]; M = [r["hum"] for r in Q if "hum" in r]; print(f"{pl:5s} {p} {len(Q):4d} noise {med([r['noise'] for r in Q])} | back {np.median(B) if B else float('nan'):4.0f} | shut {np.median(S) if S else 0:4.0f} | hum {med(M) if M else ''}")
    for p in "ZV": Q = [r for r in R if r["p"] == p]; print(p, len(Q), "voice %.0f noise %.0f" % (np.median([r["voice"] for r in Q]), np.median([r["noise"] for r in Q])))
