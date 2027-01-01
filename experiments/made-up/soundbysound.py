"""KIND=.. python3 -I experiments/made-up/soundbysound.py <folder with <clip>.json of alike.py> <people> <ours>   a made-up person and our engine say the same at the same times with the same mouth, and yet only ours has a plugged nose. Sound by sound, at its beginning, in its middle and at its end: by how many dB ours is louder in six regions, against the loudness of all vowels of the clip, not against the sound itself: so a consonant that is too loud or too soft and a border that comes too early show as well. In brackets how much that differs from case to case."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; TMP, PEO, OUR = sys.argv[1:4]; sys.argv = ["", "", ""]; import numpy as np, alike as A, beside as B; import concurrent.futures as cf
SR = B.SR; BD = [(100, 400), (400, 900), (900, 1500), (1500, 2500), (2500, 4500), (4500, 9000)]; H = int(.005*SR); W = int(.02*SR); w = np.hanning(W+1)[:W]; fr = np.fft.rfftfreq(1024, 1/SR)
def bands(x): x = np.pad(x, W//2); K = (len(x)-W)//H; P = abs(np.fft.rfft(np.array([x[k*H:k*H+W]*w for k in range(K)]), 1024))**2; return np.array([P[:, (fr >= a) & (fr < b)].sum(1) for a, b in BD]).T+1e-9
def one(c):
    T = json.load(open(f"{TMP}/{c}.json")); L = [p for q in T["notes"] for p in q["phones"]]; a, b = bands(B.load(f"{PEO}/{c}")), bands(B.load(f"{OUR}/{c}")); n = min(len(a), len(b)); out = []; v = [int((x+y)/2*200) for p, x, y in L if p in A.VOW]; g = [np.median(10*np.log10(z[[i for i in v if i < n]].sum(1))) for z in (a, b)]; a, b = 10*np.log10(a[:n])-g[0], 10*np.log10(b[:n])-g[1]
    for i, (p, x, y) in enumerate(L):
        if y*200 >= n-2: continue
        was = L[i-1][0] if i and x-L[i-1][2] < .03 else "-"; nxt = L[i+1][0] if i+1 < len(L) and L[i+1][1]-y < .03 else "-"; at = [int((x+(y-x)*u)*200) for u in (.1, .5, .9)]; out.append((p, was, nxt, y-x, a[at], b[at]))
    return out
if __name__ == "__main__":
    C = [os.path.basename(f)[:-5] for f in sorted(glob.glob(TMP+"/v*.wav.json")) if os.path.exists(f"{OUR}/{os.path.basename(f)[:-5]}")]
    with cf.ProcessPoolExecutor(9) as ex: R = [r for o in ex.map(one, C) for r in o]
    G = {}; NAS = ("M", "N", "NG")
    for p, b, a, d, x, y in R: G.setdefault(p, []).append((x, y))
    for p, b, a, d, x, y in R:
        if p in A.VOW: G.setdefault("vowel before M N" if a in NAS else "vowel after M N" if b in NAS else "vowel after B D G DH" if b in ("B", "D", "G", "DH") else "vowel before B D G DH" if a in ("B", "D", "G", "DH") else "vowel, others", []).append((x, y))
    print(A.KIND, len(C), "clips; ours against the person, dB, at .1 .5 .9 of the sound;", " ".join(f"{a/1000:g}-{b/1000:g}" for a, b in BD), "kHz")
    for p in sorted(G, key=lambda p: (len(p) < 4, p)):
        X = np.array([y-x for x, y in G[p]]); P = np.array([x for x, y in G[p]])
        if len(X) < 6: continue
        m, s = np.median(X, 0), X.std(0); print(f"{p:22s}{len(X):4d}  "+" | ".join(" ".join(f"{v:5.1f}" for v in r) for r in m)+f"   (± {s[1].mean():.0f})   person, middle: "+" ".join(f"{v:4.0f}" for v in np.median(P[:, 1], 0)))
