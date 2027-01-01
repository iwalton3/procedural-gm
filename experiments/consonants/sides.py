"""python3 -I experiments/consonants/sides.py <folder of twincheck.py> name=<folder of sing.mjs>[,<folder>] ...   on which side do the consonants of whole songs lie? The borders come from made-up people who say both words (traits.py), or are what nine of ten of them reach; then every such consonant in the songs, percent on the side of the sound that is sung, by kind of singer (how many)."""
import sys, os, glob, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); np.seterr(all="ignore"); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from moment import Clip, VOW, SR; from traits import traits, WHERE, border, one
#  name: [trait, pairs whose border counts, or (clips, word, sound) and a share of people], which sounds of a song it is asked of
QUIET = set("P T K CH S SH F TH HH".split()); hears = lambda p, *L: p[1] in L
ASK = {"F at the beginning is no V: mute, ms": ("mute", ["floors", "fan", "few", "ferry"], lambda a, p, z: hears(p, "F") and a and a[1] in VOW),
 "CH is no J: air, ms": ("air", ["chips", "cheap"], lambda a, p, z: hears(p, "CH") and z and z[1] in VOW),
 "B after a sound without voice is no W: gone, ms": ("gone", ["board"], lambda a, p, z: hears(p, "B") and a and a[1] in QUIET and p[2]-a[3] < .02),
 "W after D is no TH: hiss, dB": ("hiss", ["we're"], lambda a, p, z: hears(p, "W") and a and a[1] in ("D", "T") and a[0] != p[0] and p[2]-a[3] < .02),
 "P opens into S and is no K or F: top, dB": ("top", ["pipes", "pikes"], lambda a, p, z: hears(p, "P") and z and z[1] == "S" and z[0] == p[0] and z[2]-p[3] < .02),
 "D before a consonant is no T or K: air, ms": ("air", ["said", "stood"], lambda a, p, z: hears(p, "D") and z and z[0] != p[0] and z[1] not in VOW and z[2]-p[3] < .02 and a and a[1] in VOW),
 "T at the end of a phrase: hiss, dB": ("hiss", [("seat", "seat T:-1"), ("light", "light T:-1")], lambda a, p, z: hears(p, "T") and a and a[1] in VOW and (z is None or z[2]-p[3] > .06)),
 "S at the end of a phrase: hiss, dB": ("hiss", [("shops", "shops S:-1"), ("cups", "cups S:-1")], lambda a, p, z: hears(p, "S") and (z is None or z[2]-p[3] > .06)),
 "Z at the end of a phrase is no V: hiss, dB": ("hiss", ["nose"], lambda a, p, z: hears(p, "Z") and (z is None or z[2]-p[3] > .06))}
def song(f):
    c = Clip(f); R = []; T = c.T
    for i, p in enumerate(T):
        a = T[i-1] if i and p[2]-T[i-1][3] < .05 else None; z = T[i+1] if i+1 < len(T) else None
        if p[3] > len(c.x)/SR-.45: continue
        for n, (k, _, ask) in ASK.items():
            if ask(a, p, z):
                try: v = traits(c, i)[k]
                except Exception: continue
                R.append((n, os.path.basename(f).split("-")[0], v))
    return R
if __name__ == "__main__":
    D = sys.argv[1]; O = dict(a.split("=", 1) for a in sys.argv[2:])
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 9))) as ex:
        B = {}
        for n, (k, pairs, _) in ASK.items():
            if isinstance(pairs[0], tuple): v = [t[k] for q, w in pairs for _, t in ex.map(one, [(f, w) for f in glob.glob(f"{D}/{q}-*-a.wav")]) if isinstance(t, dict)]; B[n] = (np.quantile(v, .1), 1, len(v), .9); continue
            X, Y = [], []
            for q in pairs:
                wa, wb = WHERE[q].split("|"); g = {"said": "good", "cheap": "jeep"}.get(q, q); u, v = "ba" if q == "cheap" else "ab"; X += [t[k] for _, t in ex.map(one, [(f, wa) for f in glob.glob(f"{D}/{g}-*-{u}.wav")]) if isinstance(t, dict)]; Y += [t[k] for _, t in ex.map(one, [(f, wb) for f in glob.glob(f"{D}/{g}-*-{v}.wav")]) if isinstance(t, dict)]
            X, Y = np.array(X), np.array(Y); b, s = border(X, Y); B[n] = (b, s, len(X), (s*(X-b) > 0).mean())
        R = {o: [r for l in ex.map(song, [f for d in dirs.split(",") for f in sorted(glob.glob(d+"/*.wav")) if os.path.exists(f[:-4]+".txt")]) for r in l] for o, dirs in O.items()}
    for n in ASK:
        b, s, m, own = B[n]; print(f"\n{n}  border {b:.0f}, {100*own:.0f}% of {m} in people who say it")
        for o in O: print(f"  {o:8s}"+"  ".join(f"{k} {100*np.mean([s*(v-b) > 0 for q, w, v in R[o] if q == n and w == k]) if any(q == n and w == k for q, w, v in R[o]) else 0:3.0f}% ({sum(q == n and w == k for q, w, v in R[o])}), middle {np.median([v for q, w, v in R[o] if q == n and w == k] or [0]):.0f}" for k in ("man", "warm", "high")))
