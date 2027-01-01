"""python3 -I experiments/consonants/pressure.py <folder of twincheck.py>[,<folder>] [records.json]   does a stop burst harder, and hiss longer, the longer it was shut? Every P T K B D G of made-up people that is let go, one record each: shut, ms from the moment the sound before it is 15 dB down until it is let go; burst, dB of its loudest 5 ms over 1 kHz against the loudest 20 ms of the vowels beside; hiss, ms until the noise over 1 kHz is 15 dB under that or the voice is back; hum, dB of the voice (80-400 Hz) 10 20 30 40 50 ms after it was shut. Then, with everybody's own mean for every sound in every place taken off (place: before a vowel with or without anything before it, at the end, before another consonant), how the burst goes with the closure, in bins, and for how many people it rises."""
import sys, os, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
UP = butter(4, (1000, 11000), "bandpass", fs=SR, output="sos"); LOW = butter(4, (80, 900), "bandpass", fs=SR, output="sos"); HUM = butter(4, (80, 400), "bandpass", fs=SR, output="sos")
def stops(f):
    try: c = Clip(f)
    except Exception: return []
    U, V, H = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (UP, LOW, HUM)); who = os.path.basename(f)[:-4].split("-")[1] if os.path.basename(f).count("-") == 2 else os.path.basename(f)[:-4]; R = []
    for i, (w, p, a, b, *_) in enumerate(c.T):
        if p not in list("PTKBDG") or not i: continue
        ref = c.ref(i); pv, nx = c.T[i-1], c.T[i+1] if i+1 < len(c.T) else [-1, "SIL", b, b]; near = nx[2]-b < .03; t = np.arange(a-.03, min(b+.06, c.T[i+1][3] if near and nx[1] in "PTKBDG" else 9e9), .001); u = c.lev(U, t, .004)-ref
        if len(u) < 20: continue
        g = np.array([u[k+2:k+8].max()-u[max(0, k-7):k-1].mean() if k > 7 and k+8 < len(u) else 0 for k in range(len(u))]); g[u < -50] = 0; k = int(np.argmax(g)); before = "S" if pv[1] in ("S", "Z", "SH", "F", "TH") else "N" if pv[1] in ("N", "M", "NG") else "V" if pv[1] in VOW else "0" if pv[1] in ("SIL", ".") else "L" if pv[1] in ("L", "R", "W", "Y") else "C"; after = "V" if nx[1] in VOW and near else "0" if nx[1] in ("SIL", ".") or not near else "R" if nx[1] in ("L", "R", "W", "Y") else "C"; r = {"who": who, "p": p, "before": before, "after": after, "same": w == nx[0], "prev": pv[1], "next": nx[1]}
        if g[k] < 9 or u[k+2:k+10].max() < -45: r["burst"] = None; R.append(r); continue
        tb = t[k]+.002; m = np.arange(tb-.002, tb+.014, .001); B = c.lev(U, m, .005)-ref; kb = int(np.argmax(B)); q = np.arange(tb-.004, tb-.17, -.001); ALL = c.lev(c.all, q, .006)-ref; UPs = c.lev(U, q, .006)-ref; loud = -15-8*(before in "N"); s = next((j for j in range(len(q)) if (V_ := c.lev(V, q[j:j+1], .008)[0]-ref) > loud or UPs[j] > max(-28, B[kb]-12) and before == "S"), None)
        if s is None: continue
        r["shut"] = 1.*s+3; r["burst"] = float(B[kb]); z = np.arange(m[kb], m[kb]+.2, .001); N_ = c.lev(U, z, .008)-ref; W = c.lev(V, z, .012)-ref; e = next((j for j in range(len(z)) if N_[j] < N_[0]-15 or W[j] > -9), 200); r["hiss"] = float(e); t0 = q[s]; r["hum"] = [float(c.lev(H, np.array([t0+x/1000]), .010)[0]-ref) if t0+x/1000 < tb-.004 else None for x in (10, 20, 30, 40, 50, 60)]; R.append(r)
    return R
if __name__ == "__main__":
    F = [f for d in sys.argv[1].split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".json")]
    if len(sys.argv) > 2 and os.path.exists(sys.argv[2]): R = json.load(open(sys.argv[2]))
    else:
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: R = [r for L in ex.map(stops, F, chunksize=8) for r in L]
        if len(sys.argv) > 2: json.dump(R, open(sys.argv[2], "w"))
    print(len(F), "lines,", len(R), "stops,", sum(r["burst"] is not None for r in R), "let go")
    # everybody's own mean for every sound in every place off, so that neither the person nor the place makes the slope
    ok = [r for r in R if r.get("shut") and r["burst"] is not None]; G = collections.defaultdict(list); cell = lambda r: (r["who"], r["p"], r["before"], r["after"], r["prev"] in VOW)
    for r in ok: G[cell(r)].append(r)
    for name, L in (("P T K after a vowel or L R, any place", [r for r in ok if r["p"] in "PTK" and r["before"] in "VL"]), ("P T K at the end", [r for r in ok if r["p"] in "PTK" and r["after"] == "0" and r["before"] in "VL"]), ("P T K before a vowel", [r for r in ok if r["p"] in "PTK" and r["after"] == "V" and r["before"] in "VL"]), ("B D G after a vowel or L R", [r for r in ok if r["p"] in "BDG" and r["before"] in "VL"]), ("P T K after S", [r for r in ok if r["p"] in "PTK" and r["before"] == "S"]), ("D T K after N", [r for r in ok if r["before"] == "N"])):
        X = [(r["who"], r["shut"], r["burst"]-np.mean([q["burst"] for q in G[cell(r)]]), r["hiss"]-np.mean([q["hiss"] for q in G[cell(r)]]), r["shut"]-np.mean([q["shut"] for q in G[cell(r)]]), r["burst"], r["hiss"]) for r in L if len(G[cell(r)]) > 1]
        if len(X) < 20: print(name, "too few", len(X)); continue
        S = np.array([x[1:] for x in X]); W = np.array([x[0] for x in X]); s = np.polyfit(S[:, 3], S[:, 1], 1)[0]; h = np.polyfit(S[:, 3], S[:, 2], 1)[0]; up = [np.polyfit(S[W == w, 3], S[W == w, 1], 1)[0] > 0 for w in set(W) if (W == w).sum() > 5]; rho = np.corrcoef(S[:, 3], S[:, 1])[0, 1]
        print(f"{name}: {len(X)} of {len(set(W))} people; burst {10*s:+.1f} dB and hiss {10*h:+.1f} ms for 10 ms more, r {rho:.2f}, rises in {sum(up)} of {len(up)} people\n   shut (ms) "+"  ".join(f"{a}-{b}: {np.median(S[m, 4]):.0f} dB ({m.sum()})" for a, b in ((0, 20), (20, 35), (35, 50), (50, 65), (65, 85), (85, 120), (120, 170)) for m in [(S[:, 0] >= a) & (S[:, 0] < b)] if m.sum() > 7))
    print("\nwhat stands before it, everybody's middle, dB of the burst / ms shut / ms of hiss / share let go")
    for p in "PTKBDG":
        for a in "0V":
            line = []
            for b in ("V", "L", "N", "S", "0"):
                L = [r for r in R if r["p"] == p and r["after"] == a and r["before"] == b]; K = [r for r in L if r.get("shut") and r["burst"] is not None]
                if len(L) >= int(os.environ.get("LEAST", 10)) and len({r["who"] for r in L}) > min(5, int(os.environ.get("LEAST", 10))-1): m = lambda k: np.median([np.median([r[k] for r in K if r["who"] == w]) for w in {r["who"] for r in K}]) if K else np.nan; line.append(f"after {b} {m('burst'):.0f} / {m('shut'):.0f} / {m('hiss'):.0f} / {100*len([r for r in L if r['burst'] is not None])/len(L):.0f}% ({len(L)})")
            if line: print(f"{p} {'before a vowel' if a == 'V' else 'at the end'}: "+", ".join(line))
    print("\nthe voice while B D G are shut, dB at 10 20 30 40 50 60 ms, middle of the people")
    for k in ("man", "warm", "high"):
        for b in "VN":
            L = [r["hum"] for r in ok if r["p"] in "BDG" and r["before"] == b and r["who"].startswith(k)]; print(k, "after", "a vowel:" if b == "V" else "N:", " ".join(f"{np.median([x[j] for x in L if x[j] is not None]):.0f} ({sum(x[j] is not None for x in L)})" for j in range(6) if sum(x[j] is not None for x in L) > 5))
