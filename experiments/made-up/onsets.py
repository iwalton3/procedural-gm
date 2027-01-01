"""KIND=.. python3 -I experiments/made-up/onsets.py <folder with <clip>.wav.json> <folder of the made-up people> <folder of the same clips of ours> [@N]   how the voice stops before a sound without voice and comes back after it: all that sounds (harmonics or not) in three regions, dB against the middle of the vowel, every 5 ms around the moment when the lowest region (90 to 500 Hz: the folds) is 10 dB under it. People, ours."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = [a for a in sys.argv[1:] if a[0] != "@"]; LOTS = int(([a[1:] for a in sys.argv[1:] if a[0] == "@"]+[48])[0]); MINE = ARG[:3]; sys.argv = ["", "", ""]
import numpy as np, alike as A, beside as B; import concurrent.futures as cf; from scipy.signal import butter, sosfiltfilt; SR = B.SR; SAID, FOLK, OURS = MINE; BD = [(90, 500), (500, 2000), (2000, 5000)]; T = np.arange(-30, 75, 5); HUSH = {"hiss": "S SH F TH CH".split(), "stop": "P T K".split(), "HH": ["HH"]}
def curves(x, S_):
    w = np.hanning(98)[1:-1]; w /= w.sum(); E = [10*np.log10(np.convolve(sosfiltfilt(butter(3, b, "band", fs=SR, output="sos"), x)**2, w, "same")[::24]+1e-10) for b in BD]; out = []
    slow = np.convolve(10**(E[0]/10), np.ones(9)/9, "same"); slow = 10*np.log10(slow+1e-10)
    for i, (q, a, b) in enumerate(S_):
        if q not in A.VOW or b-a < .07: continue
        m0, m1 = int((a+.35*(b-a))*1000), int((a+.65*(b-a))*1000)+1; mid = [10*np.log10((10**(e[m0:m1]/10)).mean()) for e in E]
        for side, j in ((0, i-1), (1, i+1)):
            c = next((c for c, L in HUSH.items() if 0 <= j < len(S_) and S_[j][0] in L), None)
            if not c: continue
            z = slow[max(0, int(a*1000)-60):m0] if side == 0 else slow[m1:int(b*1000)+60]
            low = np.where(z < mid[0]-10)[0]
            if not len(low): continue
            k = max(0, int(a*1000)-60)+low[-1] if side == 0 else m1+low[0]
            if k-80 < 0 or k+80 >= len(slow): continue
            t = k+T if side == 0 else k-T; out.append((c, side, [[E[r][n]-mid[r] for n in t] for r in range(3)]))
    return out
def job(n):
    J = json.load(open(f"{SAID}/{n}.json")); S_ = [(q.replace("AX", "AH"), a, b) for m in J["notes"] for q, a, b in m["phones"]]; return [curves(np.pad(B.load(f"{d}/{n}"), (0, SR//2)), S_) for d in (FOLK, OURS)]
if __name__ == "__main__":
    F = sorted(n[:-5] for n in os.listdir(SAID) if n.endswith(".wav.json") and os.path.exists(f"{FOLK}/{n[:-5]}") and os.path.exists(f"{OURS}/{n[:-5]}"))[:LOTS]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 10))) as ex: R = list(ex.map(job, F))
    print(A.KIND, "ms from the voice being 10 dB down, into the vowel:", " ".join(f"{t:4d}" for t in T))
    for side, n in ((0, "comes back after"), (1, "stops before")):
        for c in HUSH:
            p, o = (np.array([r[2] for z in R for r in z[i] if r[0] == c and r[1] == side]) for i in (0, 1))
            if len(p) < 8 or len(o) < 8: continue
            for r, b in enumerate(BD): print(f"  {n} {c} {len(p)}/{len(o)} {b[0]}-{b[1]}", "\n     people", " ".join(f"{v:4.0f}" for v in np.median(p[:, r], 0)), "\n     ours  ", " ".join(f"{v:4.0f}" for v in np.median(o[:, r], 0)))
