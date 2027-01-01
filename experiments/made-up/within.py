"""KIND=.. python3 -I experiments/made-up/within.py <wav of sung.mjs ...>   the partials 1 to 8 and all over 2.5 kHz in the vowels of a singer, dB against the whole voice, beside the made-up people when they speak (dice.py prints those: put them into PEOPLE), and in how many spreads of them the singer lies"""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; F = sys.argv[1:]; sys.argv = ["", "", ""]; import numpy as np, alike as A, beside as B; SR = B.SR
PEOPLE = {"man": ([-5.9, -8.1, -12.1, -14.3, -18.1, -21.5, -23.7, -25.2, -20.2], [4.3, 2.3, 2.2, 3.4, 3.5, 3.1, 2.8, 2.7, 3.7]), "warm": ([-3.1, -9.2, -16.2, -19.6, -23.5, -27.1, -29.8, -31.6, -23.2], [2.2, 2.8, 3.2, 3.0, 3.1, 3.3, 3.3, 3.3, 2.5]), "high": ([-5.3, -9.4, -16.1, -21.2, -25.0, -27.5, -29.1, -30.2, -19.2], [2.6, 2.1, 2.3, 2.7, 3.1, 3.5, 3.8, 4.0, 3.7])}[A.KIND]
f = lambda v: " ".join(f"{q:5.1f}" for q in v); print(f"{'people':14s}", f(PEOPLE[0]))
for w in F:
    x = B.load(w)[:SR*16]; hz = A.follow(x, *A.RANGE[A.KIND]); S = [s for s in json.load(open(w.replace(".wav", ".json"))) if s["p"] == "V" and s["t1"] < len(x)/SR-.1]; R = []
    for s in S:
        for t in np.arange(s["t0"]+.03, s["t1"]-.03, .02):
            g = hz[min(len(hz)-1, int(t/.005))]
            if g <= 0: continue
            q = x[int(t*SR)-768:int(t*SR)+768]
            if len(q) < 1536: continue
            P = abs(np.fft.rfft(q*np.hanning(1536), 8192))**2; e = lambda a, b: P[int(a*8192/SR):int(b*8192/SR)+1].sum(); al = e(70, 9000)
            if al <= 0: continue
            R.append([10*np.log10(e((h-.3)*g, (h+.3)*g)/al+1e-7) for h in range(1, 9)]+[10*np.log10(e(2500, 9000)/al+1e-7), g])
    R = np.array(R); m = R.mean(0); print(f"{os.path.basename(w)[:-4]:14s}", f(m[:9]), f"  at {np.median(R[:, 9]):.0f} Hz; spreads off", f((m[:9]-PEOPLE[0])/PEOPLE[1]), "  moves", f(R.std(0)[:9]))
