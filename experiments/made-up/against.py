"""KIND=warm python3 -I experiments/made-up/against.py <a made-up person's sentence.wav> <sounds.json: {"sounds": [[name, from, to], ...]}> <ours.wav, same times and pitch> ...   what is left between the original and our engine, for fitting: harmonics and breath apart, 13 regions, moment by moment (10 ms), dB against the vowels of the same voice: bias (ours minus hers), spread around it, and whether ours goes up and down when hers does; how deeply and when in a turn the folds let the breath through; the level of the breath against the harmonics as the voice gets softer. To be checked with ours against itself: the parts of the engine are known."""
import sys; NAMES = sys.argv[1:]; sys.argv = ["", "x", "y", "z"]
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from airs import *
NAMES = [a for a in NAMES if a[0] != "@"]; VOW = set(A.VOW); SON = set("M N NG L R W Y".split())
def bands(s):
    w = np.hanning(241); w /= w.sum(); return np.array([np.convolve(sosfiltfilt(butter(4, (a, b), "band", fs=SR, output="sos"), s)**2, w, "same")[::240] for a, b in zip(ED, ED[1:])])
def folded(s, ph, ok, n=16):
    """power of every region over the turn of the folds, mean 1"""
    q = (ph[ok] % 1*n).astype(int); out = []
    for a, b in zip(ED, ED[1:]): p = abs(hilbert(sosfiltfilt(butter(4, (a, b), "band", fs=SR, output="sos"), s)))[ok]**2; out.append(np.bincount(q, p, n)/np.bincount(q, minlength=n)/p.mean())
    return np.array(out)
def take(f, S_, L):
    x = B.load(f); x = np.pad(x, (0, max(0, L-len(x))))[:L]; m, r, ph, on = split(x); i = np.arange(0, L, 240); t = i/SR; kind = np.zeros(len(i), int)
    for q, a, b in S_:
        k = 1 if q in VOW else 2 if q in SON else 0
        if k: kind[(t > a+.012) & (t < b-.012)] = k
    kind[on[i] < .95] = 0; ref = bands(x).sum(0)[kind == 1]; return {"H": 10*np.log10(bands(m)/np.median(ref)+1e-9), "R": 10*np.log10(bands(r)/np.median(ref)+1e-9), "kind": kind, "fold": (folded(r, ph, on > .95), folded(m, ph, on > .95)), "L": 10*np.log10(bands(x).sum(0)/np.median(ref)+1e-9)}
def sharp(F):
    """depth of the first and the second beat of a turn, and when it is strongest"""
    n = F.shape[1]; z = (F*np.exp(2j*np.pi*(np.arange(n)+.5)/n)).mean(1); y = (F*np.exp(4j*np.pi*(np.arange(n)+.5)/n)).mean(1); return 2*abs(z), 2*abs(y), np.angle(z)/2/np.pi
def both(n):
    T = json.load(open(f"{NAMES[1]}/{n}.json")); S_ = [(q.replace("AX", "AH"), a, b) for m in T["notes"] for q, a, b in m["phones"]]; L = int((max(b for *_, b in S_)+.1)*SR); out = []
    for f in (f"{NAMES[2]}/{n}", f"{NAMES[3]}/{n}"):
        z = take(f, S_, L); v = z["kind"] == 1; a, b, _ = sharp(z["fold"][0]); c = sharp(z["fold"][1]); when = (sharp(z["fold"][0])[2]-c[2][6]+.5) % 1-.5; l = z["L"][v]; e = l > -25; l = l[e]; R, H = z["R"][:, v][:, e], z["H"][:, v][:, e]; loud, soft = l > np.percentile(l, 60), l < np.percentile(l, 25)
        out.append([a, b, when, np.median(R[:, loud], 1), np.median(R[:, soft], 1), np.median(H[:, loud], 1), np.median(H[:, soft], 1), np.full(NB, np.median(l[loud])-np.median(l[soft]))])
    return np.array(out)
if __name__ == "__main__" and NAMES[0] == "pool":
    F = sorted(os.path.basename(f) for f in glob.glob(NAMES[3]+"/*.wav") if os.path.exists(f"{NAMES[2]}/{os.path.basename(f)}"))[:int(os.environ.get("MANY", 24))]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 9))) as ex: R = np.array(list(ex.map(both, F)))
    row = lambda n, v, f="5.2f": print(f"  {n:44s}", " ".join(f"{q:{f}}" for q in v)); print("==", KIND, len(F), "clips"); row("up to kHz", np.array(ED[1:])/1000, "5.1f")
    for j, n in ((0, "breath, once a turn"), (1, "breath, twice a turn"), (2, "strongest after the harmonics by turns")):
        for w, k in (("people", 0), ("ours", 1)): row(f"{n}, {w}", np.median(R[:, k, j], 0)); w == "people" and j == 0 and [row(f"   quarter {q}", np.percentile(R[:, 0, 0], q, 0)) for q in (25, 75)]
    for w, k in (("people", 0), ("ours", 1)): d = R[:, k, 7]; row(f"soft moments, voice softer by {np.median(d):.0f} dB: breath, {w}", np.median(R[:, k, 4]-R[:, k, 3], 0), "+5.1f"); row("   harmonics", np.median(R[:, k, 6]-R[:, k, 5], 0), "+5.1f")
    sys.exit()
if __name__ == "__main__":
    J = json.load(open(NAMES[1])); S_ = J["sounds"]; L = int((max(b for *_, b in S_)+.1)*SR)
    with cf.ProcessPoolExecutor(8) as ex: X = list(ex.map(take, [NAMES[0]]+NAMES[2:], [S_]*(len(NAMES)-1), [L]*(len(NAMES)-1)))
    h = X[0]; row = lambda n, v, f="+5.1f": print(f"  {n:30s}", " ".join(f"{q:{f}}" for q in v)); row("up to kHz", np.array(ED[1:])/1000, "5.1f")
    for name, o in zip(NAMES[2:], X[1:]):
        print("==", "/".join(name.split("/")[-2:]))
        for k, what in ((1, "vowels"), (2, "M N L R W Y")):
            ok = (h["kind"] == k) & (o["kind"] == k)
            for p, n in (("H", "harmonics"), ("R", "breath")):
                d = (o[p]-h[p])[:, ok]; row(f"{what}, {n}: hers", np.median(h[p][:, ok], 1), "5.0f"); row("   ours minus hers", np.median(d, 1)); row("   spread around it", np.percentile(d, 84, 1)/2-np.percentile(d, 16, 1)/2, "5.1f"); row("   up and down together", [np.corrcoef(o[p][j, ok], h[p][j, ok])[0, 1] for j in range(NB)], "5.2f")
        for q, n in ((0, "breath"), (1, "harmonics")):
            for z, w in ((h, "hers"), (o, "ours")): a, b, c = sharp(z["fold"][q]); row(f"{n}, once a turn, {w}", a, "5.2f"); row(f"   twice a turn", b, "5.2f"); row("   when (0 to 1)", (c-sharp(z["fold"][1])[2][6]) % 1, "5.2f")
        for z, w in ((h, "hers"), (o, "ours")):
            v = z["kind"] == 1; row(f"breath, dB for a dB of voice, {w}", [np.polyfit(z["L"][v], z["R"][j, v], 1)[0] for j in range(NB)], "5.2f")
