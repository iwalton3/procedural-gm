"""python3 experiments/breath/shapes.py <group part...>   the course of loudness (L), treble (T, over 5 f0 and 2 kHz) and hiss (H, between the harmonics) of short and accented notes: medians over a group, dB against each note's top, from 20 dB under it on."""
import sys; from measure import *
T = [0, 5, 10, 15, 20, 30, 40, 50, 60, 80, 100, 120, 150, 180, 220, 260, 320, 400, 500]
def job(a):
    p, k, group, first = a; x = load(p).mean(axis=1)
    if first: return None
    x = sosfiltfilt(butter(2, 35, "high", fs=SR, output="sos"), x); e0 = np.sqrt(np.convolve(x**2, np.ones(441)/441, "same")); s = int(np.argmax(e0 > .05*e0.max())); k, f0 = pitch(x[s+1500:s+1500+16384], k) if "ours" not in group else (k, hz(k)); x = np.r_[np.zeros(4410), x[max(0, s-4410):s+SR], np.zeros(SR//2)]
    E = 20*np.log10(env(x, f0)+1e-7); split = max(2000, 5*f0); hi = 20*np.log10(env(sosfiltfilt(butter(4, split, "high", fs=SR, output="sos"), x), f0)+1e-7); n = np.arange(len(x)); W = int(min(.04, max(.02, 5/f0))*SR)|1; w = np.hanning(W); w /= w.sum(); H = [h for h in range(1, 40) if h*f0 < 9000]
    Q = 20*np.log10(np.sqrt(sum(np.abs(np.convolve(x*np.exp(-2j*np.pi*(h+.5)*f0*n/SR), w, "same")[::HOP])**2 for h in H)/len(H))*2+1e-7); s = 40; pk = s+int(np.argmax(E[s:s+200])); t0 = pk-int(np.argmax(E[pk::-1] < E[pk]-20)); i = [min(len(E)-1, t0+int(t/1000*SR/HOP)) for t in T]
    return group, E[i]-E[pk], hi[i]-E[pk], Q[i]-E[pk]
if __name__ == "__main__":
    J = [j for j in jobs() if any(w in j[2] for w in sys.argv[1:])]; G = {}
    with ProcessPoolExecutor(4) as ex:
        for r in ex.map(job, J):
            if r: G.setdefault(r[0], []).append(r[1:])
    print(" "*36+"".join(f"{t:5d}" for t in T)+" ms")
    for g in sorted(G):
        for i, c in enumerate("LTH"): print(f"{g if not i else '':32s}{c} {len(G[g]):1d} "+"".join(f"{v:5.0f}" for v in np.median([q[i] for q in G[g]], axis=0)))
