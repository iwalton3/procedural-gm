"""python3 -I experiments/consonants/moments.py <folder of stems.mjs> <id,id> <name> <name>   where two versions of a line differ for the ear: loudness of 22 bands every 10 ms (a simple model: power .23), the singer as she is in the song; the differences added up over every sound (up: louder in the second, down: softer), the greatest first. In front of the ear lies the band: what the band covers by more than 6 dB in its band is left out. shares: how much of all the difference lies in vowels, last stops, last hisses, other stops, other hisses, breath and silence."""
import sys, os, json, numpy as np, collections; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import load, SR, VOW; from onbeat import EDGE
def bands(x): n = 512; h = 240; w = np.hanning(480); f = np.fft.rfftfreq(n, 1/SR); P = np.array([np.abs(np.fft.rfft(x[k:k+480]*w, n))**2 for k in range(0, len(x)-480, h)]); return np.array([P[:, (f >= a) & (f < b)].sum(1) for a, b in zip(EDGE, EDGE[1:])]).T
def diff(D, id, a, b):
    X, Y, B = (bands(load(f"{D}/{id}-{n}.wav")) for n in (a+"-voice", b+"-voice", "band")); n = min(map(len, (X, Y, B))); X, Y, B = X[:n], Y[:n], B[:n]; hide = (np.maximum(X, Y) < B*10**-.6) if not os.environ.get("ALONE") else np.zeros_like(X, bool); d = np.where(hide, 0, np.maximum(Y, 1e-9)**.23-np.maximum(X, 1e-9)**.23); full = (np.maximum(X, 1e-9)**.23).sum(); return d, full
def names(D, id, n):
    T = json.load(open(f"{D}/{id}-{n}.json")); W = open(f"{D}/{id}-{n}.txt").read().split(); o = []
    for i, (w, p, a, b, *_) in enumerate(T):
        nx = T[i+1] if i+1 < len(T) else None; last = nx is None or nx[2]-b > .05 or nx[1] == "SIL"; k = "vowel" if p in VOW else ("last " if last else "")+("stop" if p in list("PTKBDG") else "hiss" if p in ("S", "Z", "SH", "F", "TH", "CH", "JH", "V", "DH", "HH") else "hum"); o.append((a, b+(.09 if last else 0), p, W[w] if 0 <= w < len(W) else "", k))
    return o
if __name__ == "__main__":
    D, ids, a, b = sys.argv[1:5]; tot = []
    for id in ids.split(","):
        d, full = diff(D, id, a, b); N = names(D, id, b); used = np.zeros(len(d), bool); R = []
        for t0, t1, p, w, k in N: i, j = int((t0-.01)*100), int((t1+.01)*100); i = max(0, i); s = d[i:j][~used[i:j]]; used[i:j] = True; R.append((np.abs(s).sum(), s[s > 0].sum(), s[s < 0].sum(), p, w, k, t0))
        rest = np.abs(d[~used]).sum(); al = sum(r[0] for r in R)+rest; S = collections.Counter(); [S.update({r[5]: r[0]}) for r in R]; S["breath, silence"] = rest; print(f"{id}: differs by {100*al/full:.1f}% of its loudness; "+", ".join(f"{k} {100*v/al:.0f}%" for k, v in S.most_common(8))); R.sort(reverse=True); print("    "+"  ".join(f"{w}:{p} {100*u/full:+.2f}{100*n/full:+.2f}" for s, u, n, p, w, k, t in R[:int(os.environ.get('TOP', 9))]))
