"""KIND=.. python3 -I experiments/made-up/mirror.py <folder of made-up people> [@N]   is the treble of the speech model a voice at all? A decoder that makes many samples out of few leaves images: what is at f comes back at F+f, or upside down at F-f, F a rate inside the decoder. Coherence, in moments with a voice, between the sound at F+-f and that at f (0 = strangers, 1 = one is made of the other), by where the image lies; the same with the low sound taken 80 ms later, what chance gives; and how much of each region lies on the note's own multiples (turn by turn, four turns wide)."""
import sys, os, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = [a for a in sys.argv[1:] if a[0] != "@"]; MANY = int(([a[1:] for a in sys.argv[1:] if a[0] == "@"]+[48])[0]); sys.argv = ["", "x"]
from phases import *
SRC = [(150, 1000), (1000, 2000), (2000, 3000)]; FS = [3000, 4000, 6000, 8000, 9000, 12000]; ED = [500, 2000, 3500, 5000, 6500, 8000, 9000, 10000, 11000, 11900]
def job(f):
    x = B.load(f); ph, voiced, _ = track(x); W = 512; w = np.hanning(W); I = [i for i in range(2000, len(x)-W-2000, W//2) if voiced[i:i+W].all()]
    if len(I) < 40: return None
    n = np.arange(len(x)); spec = lambda s, d=0: np.array([np.fft.fft(s[i+d:i+d+W]*w) for i in I]); X, L = spec(x), spec(x, int(.08*SR)); fr = np.fft.fftfreq(W, 1/SR); out = np.zeros((len(FS), 2, len(SRC), 2))
    for a, F_ in enumerate(FS):
        Z = spec(x*np.exp(-2j*np.pi*F_*n/SR))                                  # what was at F+f is now at f, what was at F-f at -f
        for s, up in enumerate((1, -1)):
            for b, (lo, hi) in enumerate(SRC):
                if F_+up*lo > 11900 or F_+up*hi > 11900 or F_+up*hi < hi: out[a, s, b] = np.nan; continue
                k = np.where((fr >= lo) & (fr < hi))[0]; Y = Z[:, k] if up > 0 else np.conj(Z[:, -k]); 
                for c, Q in enumerate((X, L)): q = Q[:, k]; out[a, s, b, c] = (abs((Y*np.conj(q)).sum(0))**2/((abs(Y)**2).sum(0)*(abs(q)**2).sum(0))).mean()
    at, C, on, f0 = apart(x, ph, voiced, 11900); m = sound(C, at, ph); v = np.interp(np.arange(len(x)), ph.searchsorted(at), on) > .95; H = []
    for lo, hi in zip(ED, ED[1:]): y, r = (sosfiltfilt(butter(4, (lo, hi), "band", fs=SR, output="sos"), s)[v] for s in (x, x-m)); H.append(10*np.log10((y**2).mean()/(r**2).mean()))
    return out, H, len(I)
if __name__ == "__main__":
    F = sorted(glob.glob(ARG[0]+"/*.wav")); F = F[::max(1, len(F)//MANY)][:MANY]
    with cf.ProcessPoolExecutor(12) as ex: R = [r for r in ex.map(job, F) if r]
    O, H = np.array([r[0] for r in R]), np.array([r[1] for r in R]); M = O.mean(0); print(f"{A.KIND}: {len(R)} clips; coherence / chance, for the low sound at", " ".join(f"{a}-{b}" for a, b in SRC), "Hz")
    for a, F_ in enumerate(FS):
        for s, n in enumerate(("+f", "-f")):
            if not np.isnan(M[a, s]).all(): print(f"  {F_}{n}: ", "  ".join("   -    " if np.isnan(p) else f"{p:.3f}/{q:.3f}" for p, q in M[a, s]))
    print("  voice over what is not on its harmonics, dB, kHz", " ".join(f"{a/1000:g}-{b/1000:g}: {v:.1f}" for a, b, v in zip(ED, ED[1:], np.median(H, 0))))
