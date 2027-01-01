"""OMP_NUM_THREADS=1 python3 -I experiments/hisses/dice.py <out of again.py> <rule.pkl> [step to compare, rulelevel]   what single hisses have that the rule of rule.py does not know: how large (dB) by region, how much of it stands still through a hiss and how much moves, how fast (ms) and how broad (Hz) it is. What pure noise leaves after the same measuring is taken off: that is asked of hisses which again.py has painted by that very rule"""
import sys, os, json, pickle; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, HERE+"/../shape", HERE+"/../reader"]; import numpy as np, soundfile as sf; from again import stft, blur, SR, N, HOP, F, UP; from rule import paint
D0, RP, *S = sys.argv[1:]; S = S or ["rulelevel"]; R = pickle.load(open(RP, "rb")); SP = json.load(open(D0+"/spots.json")); PEOPLE = os.environ["PEOPLE"]; bins = np.arange(12, 120, 3); REG = [(1100, 2500), (2500, 4500), (4500, 7500), (7500, 11200)]; T = 26
def pictures(step, only=None):
    from bench import Turns; o = []
    for w in sorted(SP):
        J = json.load(open(f"{PEOPLE}/{w}.json")); ph = J["phones"]; x, _ = sf.read(f"{D0}/{step}/{w}.wav"); k = len(x)//120; f0 = np.resize(440*2**((np.array(J["key5"])-69)/12), k); v = np.resize(np.array(J["voiced"]), k) > 0; x = Turns(x, f0, v).rest
        for i, p, a, b in SP[w]:
            if only and p not in only or b-a < .06: continue
            nb = lambda j: ph[j][0] if 0 <= j < len(ph) and max(ph[j][1]-b, a-ph[j][2]) < .05 else "-"; lo, hi = int((a+.004)*SR), int((b-.004)*SR); P = blur(np.abs(stft(x[lo:hi]))**2, 5); P = blur(P.T, 3).T; n = len(P)
            if n < 12: continue
            env = P[:, UP].sum(1); u = np.linspace(0, 1, n); L = 10*np.log10(env/env[(u > .2) & (u < .8)].mean()); t = (lo+np.arange(n)*HOP+N/2)/SR; D = paint(R["rules"][R["half"].get(w, 0)], p, nb(i-1), nb(i+1), R["size"].get(w, 0), (t-a)*1000, (b-t)*1000, "rulelevel", L); r = (10*np.log10(P+1e-14)-D)[:, bins]; r = r-r.mean(1, keepdims=True); o.append((p, r))
    return o
def stats(Q):
    """covariances: still part and moving part by region; of the moving part by lag in time and in frequency"""
    st, mo, tl, fl, n = np.zeros(len(bins)), np.zeros(len(bins)), np.zeros(T), np.zeros(20), np.zeros(T); fs = np.zeros(20)
    for p, r in Q:
        m = r.mean(0); d = r-m; st += m**2; mo += (d**2).mean(0)
        for l in range(min(T, len(r)-2)): tl[l] += (d[l:]*d[:len(d)-l]).mean(); n[l] += 1
        for l in range(20): fl[l] += (d[:, l:]*d[:, :len(bins)-l]).mean(); fs[l] += (m[l:]*m[:len(bins)-l]).mean()
    k = len(Q); return st/k, mo/k, tl/np.maximum(n, 1), fl/k, fs/k
if __name__ == "__main__":
    for g in ("S SH Z CH JH".split(), "F TH V DH".split()):
        a, b = stats(pictures("theirs", g)), stats(pictures(S[0], g)); hz = F[bins]; print(" ".join(g)); print("  region Hz        ", "  ".join(f"{lo}-{hi}" for lo, hi in REG)); rt = lambda v: np.sign(v)*np.sqrt(np.abs(v))
        for nm, j in (("stands still, dB", 0), ("moves, dB", 1)): print(f"  {nm:18s}", "   ".join(f"{rt(a[j][(hz >= lo) & (hz < hi)].mean()):.1f} (noise {rt(b[j][(hz >= lo) & (hz < hi)].mean()):.1f}) = {rt((a[j]-b[j])[(hz >= lo) & (hz < hi)].mean()):.1f}" for lo, hi in REG))
        c = a[2]-b[2]; print("  moving part, likeness with itself after ms:", " ".join(f"{l*HOP/24:.0f}:{c[l]/c[0]:.2f}" for l in range(0, T, 2))); c = a[3]-b[3]; print("  moving part, after Hz:", " ".join(f"{l*281:.0f}:{c[l]/c[0]:.2f}" for l in range(0, 20, 1))); c = a[4]-b[4]; print("  still part, after Hz: ", " ".join(f"{l*281:.0f}:{c[l]/c[0]:.2f}" for l in range(0, 20, 1)))
