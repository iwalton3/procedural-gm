"""python3 -I tools/typical/blind.py <round> <pictures> [length=1.6] [hide=noise,clean,...] [what=phrase|vowel|onset|end|join:M/N] [cols=4] [as=partials|slices] [partials=16] [top=8000: for slices] : real women and ours, shuffled, without a word about which is which, four in a picture. The key goes to work/looking/blind/<round>.json and is opened after the verdicts are written down.
In every round ours gets the hum and hiss of some real recording's pauses and a small room, or the recording is what one sees. hide: clean (noise like that of a person's voice between the partials), beads (ours rendered without the trembling of the treble: ours-radio-still, ours-found-still), treble (nothing over 5 kHz is drawn), loud (as=partials: every moment equally loud), narrow (no narrow band), pitch (no pitch and loudness curves)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from look import *; import random
B = LOOK/"blind"
def pause(T):
    """the spectrum of the quietest .3 s of a recording, and its level against the loud quarter of the voice"""
    E = T["E"]; k = int(.3*FR); m = np.convolve(E, np.ones(k)/k, "valid"); g = np.flatnonzero(m > -110); i = g[np.argmin(m[g])]; y = T["x"][i*HOP:(i+k)*HOP]; f, n = 1024, len(y)//512-1; P = np.mean([np.abs(np.fft.rfft(y[j*512:j*512+f]*np.hanning(f)))**2 for j in range(n)], axis=0)/(np.hanning(f)**2).sum(); return P, T["ref"]
def hiss(P, n, r):
    """noise with that spectrum"""
    w = r.standard_normal(n+2048); F = np.fft.rfft(w); g = np.sqrt(np.interp(np.arange(len(F))/len(F), np.arange(len(P))/len(P), P)); return np.fft.irfft(F*g)[:n]
def room(x, r, t60, wet):
    n = int(t60*1.2*SR); h = r.standard_normal(n)*np.exp(-6.9*np.arange(n)/SR/t60); from_ = int(.004*SR); h[:from_] = 0; from scipy.signal import butter, sosfilt, fftconvolve; h = sosfilt(butter(1, [150, 5000], "band", fs=SR, output="sos"), h); h *= wet/np.sqrt((h**2).sum()); return x+fftconvolve(x, h)[:len(x)]
def breathed(x, r):
    """noise in the shape of the voice itself, moment by moment, so many dB under it: about 24 at 500 Hz, 16 at 1.5 kHz, 9 at 3 kHz, 6 over 5 kHz, every time a little different"""
    n, h = 1024, 256; w = np.sqrt(np.hanning(n+1)[:-1]); y = np.r_[np.zeros(n), x, np.zeros(2*n)]; i = np.arange(0, len(y)-n, h); S = np.abs(np.fft.rfft(np.stack([y[k:k+n] for k in i])*w))**2; k = np.hanning(17); k /= k.sum(); S = np.stack([np.convolve(np.pad(s, 8, "edge"), k, "valid") for s in S]); S = (np.pad(S, ((1, 1), (0, 0)), "edge")[:-2]+S+np.pad(S, ((1, 1), (0, 0)), "edge")[2:])/3
    f = np.arange(n//2+1)*SR/n; at = np.interp(np.log2(np.maximum(f, 50)), np.log2([300, 700, 1500, 3000, 5000, 9000]), np.array([30, 24, 16, 9, 6, 5])+np.cumsum(r.normal(0, 1.6, 6))+r.normal(0, 2)); G = np.sqrt(S/n)*10**(-at/20); N = np.fft.rfft(np.stack([v for v in np.lib.stride_tricks.sliding_window_view(r.standard_normal(len(y)), n)[::h][:len(i)]])*w); F = np.fft.irfft(N*G)*w; out = np.zeros(len(y))
    for q, k in enumerate(i): out[k:k+n] += F[q]/2
    return x+out[n:n+len(x)]
def disguised(T, a, b, real, r, hide):
    """our voice as if somebody had recorded it"""
    i, j = max(0, int((a-.5)*SR)), int((b+.3)*SR); x = T["x"][i:j].astype(float); P, ref = pause(real); g = 10**((T["ref"]-ref)/20)
    if "clean" in hide: x = breathed(x, r)
    x = room(x, r, r.uniform(.15, .35), r.uniform(.05, .2)); x = x+hiss(P, len(x), r)*g; Z = np.zeros(len(T["x"]), np.float32); Z[i:i+len(x)] = x; return {**T, "x": Z, "E": level(Z, 80, 8000)[:len(T["f"])]}
def pick(T, what, L, rnd):
    """[(from, to)] of what can be shown"""
    c = T["c"]; ok = lambda a, b: -1000 < np.nanmedian(c[a:b]) < -150 if np.isfinite(c[a:b]).any() else False
    if what == "phrase": J = [(rnd.uniform(j[0]/FR-.15, max(j[0]/FR-.14, j[1]/FR-L+.1))) for j in T["J"] if j[1]-j[0] > .8*L*FR and ok(*j)]
    elif what == "onset": J = [j[0]/FR-.12 for j in T["J"] if ok(*j)]
    elif what == "end": J = [j[1]/FR-L+.15 for j in T["J"] if ok(*j)]
    elif what == "vowel": J = [a/FR+.03 for a, b, m, *_ in T["N"] if b-a > (L+.06)*FR and -1000 < m < -150]
    elif what.startswith("join:"): J = [t-L/2 for t, c in between(T, what[5:].split("/")) if ok(max(0, int((t-L/2)*FR)), int((t+L/2)*FR))]
    return [(a, a+L) for a in J if a > .05 and (a+L)*SR < len(T["x"])]
if __name__ == "__main__":
    B.mkdir(parents=True, exist_ok=True); seed, n, o = sys.argv[1], int(sys.argv[2]), dict(s.split("=") for s in sys.argv[3:]); L = float(o.get("length", 1.6)); hide = o.get("hide", "").split(","); what = o.get("what", "phrase"); rnd = random.Random("round"+seed); r = np.random.default_rng(rnd.randrange(10**9)); W = women(); G = {g: {} for g in ("real", "radio", "found")}; key = []
    for w in W: G[w[0]].setdefault(w[1], []).append(w)
    from collections import Counter; C = int(o.get("cols", 4)); kinds = (o.get("of", "real,real,radio,found").split(",")*9*n)[:C*n]; rnd.shuffle(kinds); used = set()
    for s in range(n):
        ex = []
        for q in range(C):
            g = kinds[C*s+q]
            while True:
                who = rnd.choice(sorted(G[g])); w = rnd.choice(G[g][who]); 
                if (who, g) in used and len(used) < 40: continue
                T = take(w if g == "real" or "beads" not in hide else (g, w[1], pathlib.Path(str(w[2]).replace(f"ours-{g}", f"ours-{g}-still")))); P = pick(T, what, L, rnd)
                if P: break
            used.add((who, g)); a, b = rnd.choice(P); R = take(rnd.choice(G["real"][rnd.choice(sorted(G["real"]))])) if g != "real" else T
            T = disguised(T, a, b, R, r, hide) if g != "real" else {**T, "E": level(T["x"][:], 80, 8000)[:len(T["f"])]}; ex.append((T, a, b, str(C*s+q+1))); key.append([C*s+q+1, g, w[1], round(a, 3), round(b, 3)])
        if o.get("as", "") == "slices": slices(ex, B/f"{seed}-{s+1}.png", top=int(o.get("top", 8000))); print(B/f"{seed}-{s+1}.png"); continue
        if o.get("as", "") == "partials": drawn_partials(ex, B/f"{seed}-{s+1}.png", flat="loud" in hide, H=int(o.get("partials", 16))); print(B/f"{seed}-{s+1}.png"); continue
        draw(ex, B/f"{seed}-{s+1}.png", marks=False, size=(22, 11) if "narrow" not in hide else (22, 7), top=5000 if "treble" in hide else 8000, narrow="narrow" not in hide, curves="pitch" not in hide); print(B/f"{seed}-{s+1}.png")
    (B/f"{seed}.json").write_text(json.dumps(key))
