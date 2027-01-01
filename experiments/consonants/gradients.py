"""python3 -I experiments/consonants/gradients.py <folder of clips with .json>[,<folder>] <out.json>   the course of a stop that no vowel follows at once, in steps of 5 ms from the moment it is let go: last ones (before a pause) after a vowel, L, N, S, and T D K P between two vowels inside a word or before a word that begins with a vowel. all: dB over 700 Hz against the loudest 20 ms of the vowel before; middle: kHz, centre of that noise; S: 13 regions; best: ms at which it is loudest (steps of 5); spike: dB of the first 3 ms against the loudest; long: ms until it is 20 dB under its loudest; hum: dB of the voice (80 to 400 Hz) in the 30 ms before; shut: ms of silence. Middles by sound and place"""
import sys, os, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR; from courses import UP, HUM, sosfiltfilt; from puffs import power, REG
STEP = np.arange(0, 125, 5); W = REG > 700
def look(f):
    try: c = Clip(f)
    except Exception: return []
    U, H = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (UP, HUM)); R = []; n = os.path.basename(f)[:-4].split("-"); who = n[1] if len(n) > 1 else "?"
    for i, (w, p, a, b, *_) in enumerate(c.T):
        if p not in ("P", "T", "K", "B", "D", "G") or not i: continue
        pre = c.T[i-1]; nx = c.T[i+1] if i+1 < len(c.T) else None; end = nx is None or nx[1] == "SIL" and (nx[3]-nx[2] > .08 or i+2 >= len(c.T)); V = next((q for q in c.T[i-1::-1] if q[1] in VOW), None)
        if V is None: continue
        if end and pre[0] == w and (pre[1] in VOW or pre[1] in ("L", "N", "S", "R", "K", "P", "M")): place = "last after "+("V" if pre[1] in VOW else pre[1])
        elif nx and nx[1] in VOW and pre[1] in VOW: place = "inside" if nx[0] == w and pre[0] == w else "before a vowel" if pre[0] == w else None
        else: place = None
        if place is None: continue
        ref = c.lev(c.all, np.arange(V[2], V[3], .005), .02).max(); hv = c.lev(H, np.arange(V[2], V[3], .005), .02).max(); t = np.arange(a-.01, b+.04, .001); u = c.lev(U, t, .004); g = np.where(u[4:] > ref-45, u[4:]-u[:-4], 0); j = int(np.argmax(g)); o = dict(p=p, who=who, place=place, len=1000*(b-a), vowel=1000*(V[3]-V[2]), next=1000*(nx[3]-nx[2]) if nx and nx[1] in VOW else None)
        if g[j] < 7: o["burst"] = False; o["hum"] = float(c.lev(H, [(a+b)/2], .02)[0]-hv); R.append(o); continue
        r = t[j]+.004; fine = np.arange(r-.006, r+.004, .00025); e = c.lev(U, fine, .001); r = fine[np.argmax(e > c.lev(U, np.arange(r, r+.012, .0005), .002).max()-12)]
        S = np.array([power(c.x, r+(q+2)/1000, 5) for q in STEP])-ref; A = 10*np.log10((10**(S[:, W]/10)).sum(1)); q = np.log2(REG[W]); P = 10**(S[:, W]/10); mid = 2**((P*q).sum(1)/P.sum(1))/1000; k = int(np.argmax(A[:16])); u2 = c.lev(U, np.arange(r-.2, r, .002), .006); quiet = np.where(u2 > ref-30)[0]
        o.update(burst=True, all=A.tolist(), middle=mid.tolist(), S=S.tolist(), best=float(STEP[k]), spike=float(10*np.log10((10**((power(c.x, r+.0015, 3)-ref)[W]/10)).sum())-A[k]), long=float(next((STEP[z] for z in range(k, len(A)) if A[z] < A[k]-20), 125)), hum=float(c.lev(H, [r-.015], .03)[0]-hv), shut=float(200-2*quiet[-1]-2) if len(quiet) else 200.); R.append(o)
    return R
if __name__ == "__main__":
    L = [f for D in sys.argv[1].split(",") for f in sorted(glob.glob(D+"/*.wav")) if os.path.exists(f[:-4]+".json")]
    with cf.ProcessPoolExecutor(5) as EX: R = [r for q in EX.map(look, L, chunksize=20) for r in q]
    json.dump(R, open(sys.argv[2], "w")); G = collections.defaultdict(list); [G[r["place"], r["p"]].append(r) for r in R]; m = lambda Q, k: np.median([r[k] for r in Q if r["burst"]], 0)
    for (pl, p), Q in sorted(G.items()):
        B = [r for r in Q if r["burst"]]
        if len(B) < 6: print(f"{pl:16s} {p} {len(Q):4d}, let go {len(B)}"); continue
        print(f"{pl:16s} {p} {len(Q):4d}, let go {100*len(B)/len(Q):3.0f} %, shut {m(Q, 'shut'):3.0f} ms, voice before {m(Q, 'hum'):4.0f} dB, loudest at {m(Q, 'best'):2.0f} ms (quartiles {np.percentile([r['best'] for r in B], 25):.0f} {np.percentile([r['best'] for r in B], 75):.0f}), spike {m(Q, 'spike'):4.0f} dB, 20 dB down at {m(Q, 'long'):3.0f}\n     dB  {' '.join('%4.0f' % x for x in m(Q, 'all')[:17])}\n     kHz {' '.join('%4.1f' % x for x in m(Q, 'middle')[:17])}")
