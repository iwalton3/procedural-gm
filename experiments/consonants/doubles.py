"""python3 -I experiments/consonants/doubles.py <folder of twincheck.py>[,<folder>] [name=<folder of stems.mjs>:<id>,<id>:<version> ...]   two stops at one place on both sides of a word border ("it draws", "about ten", "feet tall", "that door", "damp paper", "went to", "need to", "had to", "take care"): vowel, ms from the beginning of the vowel before it until it is shut; shut, ms from there until the last release; let go: how often in between (over 1 kHz, 9 dB in 6 ms); share: of vowel and shut together that is shut. People: 10, 50, 90 of a hundred. single: the same for one stop between vowels of two words or at the beginning of one."""
import sys, os, glob, collections, warnings, numpy as np; warnings.filterwarnings("ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR, butter, sosfiltfilt
SPOT = {"T": 1, "D": 1, "P": 2, "B": 2, "K": 3, "G": 3}; UP = butter(4, (1000, 11000), "bandpass", fs=SR, output="sos"); LOW = butter(4, (80, 1500), "bandpass", fs=SR, output="sos")
def pairs(c):
    T = c.T
    for i, q in enumerate(T):
        if q[1] in SPOT and i and (T[i-1][1] in VOW or T[i-1][1] in ("N", "M", "R", "L")):
            n = T[i+1] if i+1 < len(T) else None
            if n and n[1] in SPOT and n[0] != q[0] and SPOT[n[1]] == SPOT[q[1]] and n[2]-q[3] < .04: yield i, i+1, f"{c.words[q[0]].strip(',.').lower()} {c.words[n[0]].strip(',.').lower()}"
            elif n and n[1] in VOW and q[0] != T[i-1][0] and q[1] in "TPKD": yield i, i, "single "+q[1]
def look(c, i, j):
    a, b = c.T[i-1][2], c.T[j][3]; ref = c.ref(i); u, l = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (UP, LOW)); t = np.arange(c.T[i][2]-.05, b+.03, .001); U = c.lev(u, t, .004)-ref; L = c.lev(l, t, .008)-ref; dn = next((k for k in range(5, len(t)) if L[k] < -14 and L[k:k+8].max() < -12), None)
    if dn is None: return None
    g = np.array([U[k+1:k+7].max()-U[max(0, k-6):k].mean() if 7 < k < len(U)-8 else 0 for k in range(len(U))]); hits = []; k = dn+6
    while k < len(g):
        if g[k] > 9 and U[k:k+7].max() > -42: m = k+int(np.argmax(g[k:k+10])); hits.append(m); k = m+14
        else: k += 1
    return (1000*(t[dn]-a), hits[-1]-dn, len(hits)) if hits else (1000*(t[dn]-a), 1000*(c.T[j+1][2]-t[dn]) if j+1 < len(c.T) else np.nan, 0)
if __name__ == "__main__":
    G = collections.defaultdict(list)
    for d in sys.argv[1].split(","):
        for f in sorted(glob.glob(d+"/*.wav")):
            if not os.path.exists(f[:-4]+".json"): continue
            c = Clip(f)
            for i, j, n in pairs(c): r = look(c, i, j); G[n if n[0] != "s" or n[:6] != "single" else n].append(r) if r else None
    show = lambda n, L: print(f"{n:18s}{len(L):4d}  vowel "+" ".join(f"{x:4.0f}" for x in np.quantile([r[0] for r in L], [.1, .5, .9]))+"   shut "+" ".join(f"{x:4.0f}" for x in np.quantile([r[1] for r in L], [.1, .5, .9]))+f"   let go {np.mean([r[2] for r in L]):.1f} times   share {100*np.median([r[1]/(r[0]+r[1]) for r in L]):.0f}%")
    for n in sorted(G, key=lambda n: (n[:6] == "single", n)):
        if len(G[n]) > 5: show(n, G[n])
    A = [r for n, L in G.items() if n[:6] != "single" for r in L]; show("all doubles", A)
    for x in sys.argv[2:]:
        name, r = x.split("=", 1); d, ids, v = r.split(":"); print(name)
        for id in ids.split(","):
            c = Clip(f"{d}/{id}-{v}.wav")
            for i, j, n in pairs(c):
                if n[:6] != "single": r = look(c, i, j); print(f"   {id:7s}{n:18s}"+(f"vowel {r[0]:4.0f}  shut {r[1]:4.0f}  let go {r[2]}  share {100*r[1]/(r[0]+r[1]):.0f}%" if r else "voice goes on"))
