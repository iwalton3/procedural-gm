"""KIND=high|warm|man python3 -I experiments/made-up/closures.py <folder with <clip>.wav.json> <folder of the made-up people> [<folder of the same clips of ours>]   P T K, the time around the opening, people and ours: how long after the beginning of the sound it opens and what share of the sound that is, when the voice is back (after the opening, and against the border of the next sound), before a vowel in front or at the back, a glide, or no voice; and how the low voice (100 to 600 Hz) dies away in the closed mouth, 60 to 4 ms before the opening, dB against the vowels. What it sounds like after the opening: bursts.py. For the pool only."""
import sys; ARGS = sys.argv[1:]; sys.argv = ["", "x", "y", "z"]
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from airs import *
import warnings; warnings.filterwarnings("ignore"); FRONT, GLIDE = set("IY IH EY EH AE".split()), set("R L W Y".split()); VOICED = set(A.VOW) | GLIDE | set("M N NG V DH Z ZH".split()); db = lambda P: 10*np.log10(P)
def fine(s):
    """2 ms steps, 13 regions"""
    w = np.hanning(97); w /= w.sum(); return np.array([np.convolve(sosfiltfilt(butter(4, (a, b), "band", fs=SR, output="sos"), s)**2, w, "same")[::48]+1e-12 for a, b in zip(ED, ED[1:])])
def one(n):
    T = json.load(open(f"{ARGS[0]}/{n}.json")); S_ = [(q.replace("AX", "AH"), a, b) for m in T["notes"] for q, a, b in m["phones"]]; L = int((max(b for *_, b in S_)+.1)*SR); out = []
    for w, D in enumerate(ARGS[1:]):
        x = B.load(f"{D}/{n}"); E = fine(np.pad(x, (0, max(0, L-len(x))))[:L]); tot = db(E.sum(0)); r0 = np.median([tot[int((a+b)*250)] for q, a, b in S_ if q in A.VOW]); hf, lf = db(E[4:].sum(0))-r0, db(E[:2].sum(0))-r0
        for i, (q, a, b) in enumerate(S_):
            if q not in "PTK": continue
            nx = S_[i+1][0] if i+1 < len(S_) and S_[i+1][1]-b < .02 else "SIL"; pv = S_[i-1][0] if i and a-S_[i-1][2] < .02 else "SIL"; j0, j1 = int(a*500), min(int((b+.06)*500), E.shape[1]-1)
            if j1-j0 < 20 or pv == "S": continue
            d = hf[j0+3:j1]-hf[j0:j1-3]; g = [k for k in range(len(d)) if d[k] > 9 and hf[j0:j0+k+1].min() < -42]
            if not g: continue                                                # never really shut, or never let go
            t = j0+g[0]+int(np.argmax(d[g[0]:g[0]+5]))+1; back = next((m for m in range(t+2, min(t+80, len(lf)-4)) if (lf[m:m+4] > -12).all()), None) if nx in VOICED else None
            out.append((w, q, "a glide" if nx in GLIDE else "a front vowel" if nx in FRONT else "another vowel" if nx in A.VOW else "no voice" if nx not in VOICED else "", t*2-a*1000, (t*2-a*1000)/(b-a)/1000, (back-t)*2 if back else np.nan, back*2-b*1000 if back else np.nan, lf[t-30:t][[0, 5, 10, 15, 20, 25, 28]] if t >= 30 and pv in VOICED else np.full(7, np.nan)))
    return out
if __name__ == "__main__":
    F = [n[:-5] for n in sorted(os.listdir(ARGS[0])) if n.endswith(".wav.json") and all(os.path.exists(f"{D}/{n[:-5]}") for D in ARGS[1:])]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 9))) as ex: R = [r for l in ex.map(one, F) for r in l]
    print("==", A.KIND, len(F), "clips")
    for q in "PTK":
        for c in ("a front vowel", "another vowel", "a glide", "no voice"):
            for w, name in list(enumerate(("people", "ours")))[:len(ARGS)-1]:
                X = [r for r in R if r[:3] == (w, q, c)]
                if len(X) > 4: m = lambda j: np.nanmedian([r[j] for r in X]); print(f"{q} before {c:14s}{name:7s}{len(X):3d}: opens after {m(3):3.0f} ms ({m(4):.2f} of it), voice back {m(5):3.0f} ms later, {m(6):+3.0f} from the border | low voice before", " ".join(f"{v:4.0f}" for v in np.nanmedian([r[7] for r in X], 0)))
