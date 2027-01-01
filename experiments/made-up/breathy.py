"""KIND=warm|high|man TEXTS=<lines.json> python3 -I experiments/made-up/breathy.py <folder of made-up people> [every n-th clip] [ours.wav of sung.mjs ...]   the H, and the K, T and P after which air comes, between two sounds with voice: how loud in four bands against the vowel that follows, how long, how much voice goes on through it. People speak, ours sing; an H that switches the voice off and a hiss on is "a walkie talkie"."""
import sys, os, glob, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = sys.argv[1:]; sys.argv = ["", "", ""]; import numpy as np, alike as A, beside as B; SR = B.SR; VOWEL = A.VOW
from scipy.signal import butter, sosfiltfilt
BANDS = [(100, 1000), (1000, 3000), (3000, 6000), (6000, 10500)]
def near_front(x, c, d):
    """is the vowel one of the front of the mouth, by its second resonance: more of 1.6 to 2.8 kHz than of .8 to 1.4"""
    s = x[int((c+.3*(d-c))*SR):int((c+.7*(d-c))*SR)+256]; q = abs(np.fft.rfft(s*np.hanning(len(s)), 8192))**2; g = np.arange(len(q))*SR/8192; return q[(g > 1600) & (g < 2800)].sum() > 1.*q[(g > 800) & (g < 1400)].sum()
def look(x, L):
    """L: [(sound, from, to)] seconds. Per H K T P before a vowel: bands against the vowel dB, seconds of air, voice in the air"""
    f = [sosfiltfilt(butter(4, [a, b], "bandpass", fs=SR, output="sos"), x) for a, b in BANDS]; H = int(.005*SR); W = int(.02*SR); n = len(x)//H; E = np.array([[10*np.log10((y[max(0, k*H-W//2):k*H+W//2]**2).mean()+1e-10) for k in range(n)] for y in f]); full = 10*np.log10((10**(E/10)).sum(0)); hz = A.follow(x, *A.RANGE[A.KIND]); out = []
    for i, (p, a, b) in enumerate(L[:-1]):
        q, c, d = L[i+1]
        if p not in ("HH", "K", "T", "P") or q not in VOWEL|{"V"} or c-b > .02: continue
        prev = L[i-1] if i else ("SIL", 0, 0); mid = slice(int((c+.3*(d-c))/.005), int((c+.7*(d-c))/.005)+1); v = full[mid].max(); s = slice(int(a/.005), max(int(a/.005)+1, int(b/.005))); air = E[:, s]
        if air.shape[1] < 1 or not np.isfinite(v): continue
        high = 10*np.log10((10**(air[1:]/10)).sum(0)); k = int(high.argmax()); peak = air[:, k]-v; dip = float(full[s].min()-v); out.append((p+("" if p != "K" else " ee" if near_front(x, c, d) else " ah"), "joined" if prev[0] not in ("SIL",) and a-prev[2] < .03 else "first", *peak, b-a, float((hz[s] > 0).mean()), dip, float((high > high.max()-10).sum()*.005)))
    return out
def show(name, R):
    for p in ("HH", "K ee", "K ah", "T"):
        for w in ("joined", "first") if p == "HH" else ("joined",):
            r = np.array([q[2:] for q in R if q[0] == p and q[1] == w], float)
            if len(r) >= 2: m = np.median(r, 0); print(f"{name:22s} {p:4s} {w:6s} {len(r):4d}  "+" ".join(f"{v:6.1f}" for v in m[:4])+f"   {m[4]*1000:4.0f} ms, air within 10 dB of its loudest {m[7]*1000:3.0f} ms, voice in it {m[5]*100:3.0f}%, softest {m[6]:5.1f} dB")
def person(a): f, path = a; return look(B.load(f), [("SIL" if w < 0 else p, i*A.STEP, j*A.STEP) for w, p, i, j in path])
def song(g):
    L = []
    for s in sorted(json.load(open(g.replace(".wav", ".json"))), key=lambda s: s["t0"]):
        if L and L[-1][0] == s["p"] and s["t0"]-L[-1][2] < .003: L[-1][2] = s["t1"]
        else: L.append([s["p"], s["t0"], s["t1"]])
    k = next((i for i, q in enumerate(L) if q[1] > 60), len(L)); return look(B.load(g)[:62*SR], L[:k])
if __name__ == "__main__":
    import concurrent.futures as cf; from phones import Model; M = Model(); F = sorted(glob.glob(ARG[0]+"/*.wav"))[::int(ARG[1]) if len(ARG) > 1 else 8]; J = [(f, [(int(q[0]), str(q[1]), int(q[2]), int(q[3])) for q in A.heard(f, M)[1]]) for f in F]; print(f"{'':37s} {'dB in the bands of kHz .1-1, 1-3, 3-6, 6-10.5 against the vowel':s}")
    with cf.ProcessPoolExecutor(14, mp_context=__import__("multiprocessing").get_context("spawn")) as ex:
        G = [(f, [ex.submit(song, g) for g in f.split(",")]) for f in ARG[2:]]; show("people", [r for R in ex.map(person, J) for r in R]); [show(os.path.basename(f), [r for q in Q for r in q.result()]) for f, Q in G]      # several songs of one singer: a,b,c
