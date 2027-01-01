"""python3 -I experiments/consonants/moves-rows.py <out.npz> <part/of> <folder of twincheck.py> ...   every sound of made-up people as 5 moments (fifths of the sound) x 40 bands, dB against the mean level of the vowels of its clip, nothing more than 55 dB under the loudest; with the sounds before and behind it, seconds, who and which text. For moves.py. The parts are joined by moves.py"""
import sys, os, json, glob, re; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+"/../shape"); OUT, PART, *D = sys.argv[1:]; from bench import *; import hear
p, of = map(int, PART.split("/")); X, P, T = [], [], []; F = [f for d in D for f in sorted(glob.glob(d+"/*-[ab].wav"))]; seen = set()
def split(L):
    o = []
    for r in L:
        w, s, a, b = r[:4]
        if s == "AW": o += [[w, "AA", a, a+.55*(b-a)], [w, "W", a+.55*(b-a), b]]
        else: o.append([w, s, a, b])
    return o
def fifths(E, a, b):
    """E: a row every 5 ms -> means of the fifths of a..b"""
    t = np.arange(len(E))*.005; o = np.zeros((5, 40)); e = np.linspace(a, b, 6)
    for i in range(5):
        g = (t >= e[i]) & (t < e[i+1]); o[i] = E[g].mean(0) if g.any() else E[min(len(E)-1, int((e[i]+e[i+1])/2/.005))]
    return o
if __name__ == "__main__":
    for i, f in enumerate(F):
        if i % of != p: continue
        who = os.path.basename(f).split("-")[1]
        if "slow" in who or not os.path.exists(f[:-4]+".json"): continue
        kind = ["man", "warm", "high"].index(re.match("man|warm|high", who)[0]); x = load(f); L = split(json.load(open(f[:-4]+".json"))); f0 = hear.pitch(x, kind); E = shape5(x, np.resize(f0, len(x)//HOP)); E = np.maximum(E, E.max()-55); t = np.arange(len(E))*.005; v = np.zeros(len(E), bool)
        for w, s, a, b in L: v[(t >= a) & (t < b)] |= s in VOW
        if v.sum() < 10: continue
        E = E-E[v].mean(); text = re.sub("[^a-z' ]", " ", open(f[:-4]+".txt").read().lower()); text = " ".join(text.split())
        for j, (w, s, a, b) in enumerate(L):
            if s == "SIL" or b-a < .02: continue
            pre = L[j-1][1] if j and a-L[j-1][3] < .03 else "SIL"; nx = L[j+1][1] if j+1 < len(L) and L[j+1][2]-b < .03 else "SIL"; X.append(fifths(E, a, b).astype(np.float16)); P.append((s, pre, nx, who, str(kind))); T.append((round(b-a, 3), text))
    np.savez_compressed(OUT.replace(".npz", f"-{p}.npz"), X=np.array(X), P=np.array(P), secs=np.array([q[0] for q in T]), text=np.array([q[1] for q in T])); print(PART, len(X), "sounds", flush=True)
