"""KIND=.. python3 -I experiments/made-up/whistles.py <folder with <clip>.wav.json> <folder of the made-up people> [name=<folder of the same clips of ours> ...] [@N]   Izzie: the original "has an almost whistly quality, like how wind howls, or if I blow out of my mouth you can hear a resonance". Does the air of a voice have resonances narrow enough to be heard as a pitch? For every single hiss (harmonics taken out), 40 ms and longer: its strongest narrow line between .6 and 6 kHz, and between 6 and 11: dB over what lies .35 to .9 octaves beside it, and how many Hz wide it is 3 dB lower; and how many lines stand out by 6 dB. And the breath inside the vowels, 60 ms at a time. Middle, upper quarter."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = [a for a in sys.argv[1:] if a[0] != "@"]; LOTS = int(([a[1:] for a in sys.argv[1:] if a[0] == "@"]+[48])[0]); MINE = ARG; sys.argv = ["", "x", "y", "z"]
from airs import *; from scipy.signal import find_peaks
SAID, SETS = MINE[0], [("people", MINE[1])]+[tuple(a.split("=", 1)) for a in MINE[2:]]; WANT = {"S": ["S"], "SH CH": ["SH", "CH"], "F TH": ["F", "TH"], "HH": ["HH"], "P T K": ["P", "T", "K"], "Z V DH": ["Z", "V", "DH"], "in vowels": []}; NF = 4096; fr = np.fft.rfftfreq(NF, 1/SR); NW = 480; W = np.hanning(NW+2)[1:-1]
def lines(s):
    """a spectrum over 20 ms pieces, 100 Hz fine, tilted flat"""
    s = np.r_[s[0], s[1:]-.9*s[:-1]]; P = sum(abs(np.fft.rfft(s[i:i+NW]*W, NF))**2 for i in range(0, len(s)-NW+1, 120)); L = 10*np.log10(P+1e-14); out = []; pk, _ = find_peaks(L, distance=12); n = 0
    beside = {}
    for k in pk:
        if 600 < fr[k] < 11000: d = abs(np.log2(np.maximum(fr, 1)/fr[k])); beside[k] = L[k]-np.median(L[(d > .35) & (d < .9) & (fr < 11600) & (fr > 200)])
    for lo, hi in ((600, 6000), (6000, 11000)):
        c = [(v, k) for k, v in beside.items() if lo <= fr[k] < hi]; v, k = max(c) if c else (0, 400); a = np.where(L[k:] < L[k]-3)[0]; b = np.where(L[:k][::-1] < L[k]-3)[0]; out += [v, ((a[0] if len(a) else 99)+(b[0] if len(b) else 99))*SR/NF]
    c = [(v, k) for k, v in beside.items() if fr[k] < 6000]; return out+[sum(v > 6 for v in beside.values()), fr[max(c)[1]] if c else np.nan]
def job(n):
    T = json.load(open(f"{SAID}/{n}.json")); S_ = [(q.replace("AX", "AH"), a, b) for m in T["notes"] for q, a, b in m["phones"]]; L = int(max(b for _, _, b in S_)*SR)+SR//2; res = []
    for _, d in SETS:
        x = B.load(f"{d}/{n}"); x = np.pad(x, (0, max(0, L-len(x)))); m, r, ph, on = split(x); E = np.convolve(r**2, np.hanning(120)/60, "same"); out = []
        for q, a, b in S_:
            i, j = int(a*SR), int(b*SR); g = next((g for g, l in WANT.items() if q in l), None)
            if g:
                e = E[i:j]; t = np.where(e > e.max()/8)[0] if len(e) else []
                if len(t) and t[-1]-t[0] > .04*SR: out.append((g, lines(r[i+t[0]:i+t[-1]])))
            elif q in A.VOW and b-a > .1: k = int((a+b)/2*SR); out.append(("in vowels", lines(sosfiltfilt(butter(4, 1200, "high", fs=SR, output="sos"), r)[k-720:k+720])))
        res.append(out)
    return res
if __name__ == "__main__":
    F = sorted(n[:-5] for n in os.listdir(SAID) if n.endswith(".wav.json") and all(os.path.exists(f"{d}/{n[:-5]}") for _, d in SETS))[:LOTS]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 10))) as ex: R = list(ex.map(job, F))
    print(A.KIND, len(F), "clips. strongest line under 6 kHz: dB over its surroundings [upper quarter], Hz wide | the same over 6 kHz | lines over 6 dB | where the strongest is, Hz: tenth, quarter, middle, quarter, tenth")
    for g in WANT:
        for i, (n, _) in enumerate(SETS):
            v = np.array([r[1] for z in R for r in z[i] if r[0] == g])
            if len(v) > 7: m, u = np.median(v, 0), np.percentile(v, 75, 0); print(f"  {g:10s}{n:8s}{len(v):4d}  {m[0]:5.1f} [{u[0]:4.1f}] {m[1]:4.0f} Hz | {m[2]:5.1f} [{u[2]:4.1f}] {m[3]:4.0f} Hz | {v[:, 4].mean():.1f} | at "+" ".join(f"{q:.0f}" for q in np.nanpercentile(v[:, 5], (10, 25, 50, 75, 90), 0)))
