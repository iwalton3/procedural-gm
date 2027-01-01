"""python3 -I experiments/consonants/closes.py name=<folder>[,<folder>] ...   how far L R W Y close: how loud they are at eight moments, dB against the loudest 30 ms of the vowel beside them (the one behind; for a last L or R the one before), by what stands before and behind: _ pause, V vowel, N another voiced sound without hiss, O stop or hiss. Folders of twincheck.py (people) and humsay.mjs (ours: the same lines, true times). The first name is the measure: differences to it at the end. Middle of the kinds of voices, over all clips of a kind. heard: the level is weighted as ears do (A). REGIONS=1: four regions as well. ONLY='W L': these. JSON=<file>: everything"""
import sys, os, glob, json, collections, numpy as np, soundfile as sf, concurrent.futures as cf
VOW = set("AA AE AH AO AW AX AY EH ER EY IH IY OW OY UH UW".split()); OBS = set("P T K B D G CH JH S SH Z ZH F TH V DH HH".split()); SN = os.environ.get("ONLY", "W Y R L").split(); REG = [(90, 300), (300, 900), (900, 1800), (1800, 3500)]
def tracks(f):
    x, sr = sf.read(f); x = x if x.ndim == 1 else x[:, 0]; N = int(.024*sr); H = int(.004*sr); x = np.pad(x, N//2); n = (len(x)-N)//H; P = np.abs(np.fft.rfft(np.stack([x[k*H:k*H+N] for k in range(n)])*np.hanning(N), 2048))**2; F = np.fft.rfftfreq(2048, 1/sr); q = F**2; A = (12194**2*q*q/((q+20.6**2)*np.sqrt((q+107.7**2)*(q+737.9**2))*(q+12194**2)))**2; b = (F > 70) & (F < 12000)
    return [10*np.log10(v+1e-10) for v in [(P*A)[:, b].sum(1)]+[P[:, (F >= lo) & (F < hi)].sum(1) for lo, hi in REG]]
def one(f):
    j = f[:-4]+".json"
    if not os.path.exists(j): return []
    J = json.load(open(j)); J = J["sounds"] if isinstance(J, dict) else J; S = []
    for w, s, a, b, *_ in J:
        s = s.rstrip("012")
        if S and S[-1][0] == s and a-S[-1][2] < .002 and s in SN: S[-1][2] = b; continue
        S.append([s, a, b])
    T = None; out = []; who = os.path.basename(f).rsplit("-", 2)[1]; kind = next((k for k in ("man", "warm", "high") if who.startswith(k)), "?")
    for i, (s, a, b) in enumerate(S):
        if s not in SN or b-a < .025: continue
        p, q = S[i-1] if i else None, S[i+1] if i+1 < len(S) else None; cl = lambda z, gap: "_" if z is None or z[0] == "SIL" or gap > .03 else "V" if z[0] in VOW else "O" if z[0] in OBS else "N"; way = cl(p, a-(p[2] if p else 0))+cl(q, (q[1] if q else 9)-b); near = q if way[1] == "V" else p if way[0] == "V" else None
        if near is None: continue
        T = T or tracks(f); lev = []
        for t in T:
            n0, n1 = int(near[1]/.004), max(int(near[1]/.004)+3, int(near[2]/.004)); v = np.convolve(10**(t[max(0, n0-3):n1+3]/10), np.ones(8)/8, "valid" if n1-n0+6 >= 8 else "same").max(); lev.append([float(np.interp((a+u*(b-a))/.004, np.arange(len(t)), t)-10*np.log10(v)) for u in U])
        out.append((s, way, kind, (b-a)*1000, lev))
    return out
U = [-.15, .05, .2, .35, .5, .65, .8, .95, 1.15]
if __name__ == "__main__":
    A = [a.split("=", 1) for a in sys.argv[1:]]; R = {}
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 5))) as ex:
        for n, d in A:
            G = collections.defaultdict(lambda: collections.defaultdict(list))
            for o in ex.map(one, sorted(f for e in d.split(",") for f in glob.glob(e+"/*.wav")), chunksize=16):
                for s, w, k, ms, lev in o: G[s, w][k].append((ms, lev))
            R[n] = G
    if os.environ.get("JSON"): json.dump({n: {" ".join(k): v for k, v in G.items()} for n, G in R.items()}, open(os.environ["JSON"], "w"))
    first = A[0][0]; print("dB against the vowel beside, at", *U, "of the sound (heard, middle of the kinds)")
    for key in sorted(R[first], key=lambda k: (SN.index(k[0]), -sum(map(len, R[first][k].values())))):
        for r in range(5) if os.environ.get("REGIONS") else [0]:
            base = None
            for n, _ in A:
                K = [v for v in R[n].get(key, {}).values() if len(v) >= 4]
                if not K: continue
                m = np.mean([np.median([q[1][r] for q in v], 0) for v in K], 0); base = m if base is None else base; print(f"{key[0]} {key[1]} {'heard' if not r else '%d-%d' % REG[r-1]:9s} {n:9s} n {sum(map(len, K)):4d} {np.mean([np.median([q[0] for q in v]) for v in K]):4.0f} ms | "+" ".join(f"{x:4.0f}" for x in m)+("" if n == first else "   | "+" ".join(f"{x:+4.0f}" for x in m-base)))
