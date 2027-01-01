"""python3 -I experiments/consonants/line-song.py <folder of line-readings.py> <folder of humsay.mjs with all pairs> <out folder of line-steps.mjs> <part/of>   the same at the height and in the time of a song: our singer on notes (song/), and with the moving spectrum of the person laid on, sound by sound, stretched as our sounds are (song+shape/); song+sounds, song+inside: as sounds and inside in line-parts.py; song+vowels, song+rest"""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+"/../shape"); IN, SONG, OUT, PART = sys.argv[1:5]; from bench import *; import hear
p, of = map(int, PART.split("/")); J = [q for i, q in enumerate(json.load(open(IN+"/jobs.json"))) if i % of == p]; lost = 0
def merged(L):
    o = []
    for r in L:
        if r[1] == "SIL": continue
        if o and o[-1][:2] == list(r[:2]): o[-1][3] = r[3]
        else: o.append(list(r[:4]))
    return o
for q in J:
    for ab in "ab":
        name = f"{q['line']}-{ab}"; f = f"{SONG}/{q['id']}-{q['kind']}{q['voice']}-{ab}"; y = load(f+".wav"); a, b = merged(json.load(open(f"{IN}/{name}.words"))), merged(json.load(open(f+".json"))); same = lambda u, v: u == v or {u, v} <= {"N", "NG"} or u in VOW and v in VOW
        if len(a) != len(b) or not all(same(u[1], v[1]) for u, v in zip(a, b)): lost += 1; print("no match:", name, "".join(r[1]+" " for r in a), "|", "".join(r[1]+" " for r in b)) if lost < 4 else 0; continue
        x = load(f"{IN}/{name}.wav"); R = json.load(open(f"{IN}/{name}.json")); kx = len(x)//HOP; f0 = np.where(np.resize(np.array(R["voiced"]), kx) > 0, np.resize(440*2**((np.array(R["key5"])-69)/12), kx), 0); Ex = shape5(x, f0); ky = len(y)//HOP; Ey = shape5(y, np.resize(hear.pitch(y, ["man", "warm", "high"].index(q["kind"])), ky)); ky = min(ky, len(Ey)); kx = len(Ex)
        to = np.interp(np.arange(ky)*.005, [v for r in b for v in (r[2], r[3]-1e-3)], [v for r in a for v in (r[2], r[3]-1e-3)])/.005; i = np.clip(to, 0, kx-1.001); j = i.astype(int); u = (i-j)[:, None]; D = Ex[j]*(1-u)+Ex[np.minimum(j+1, kx-1)]*u-Ey[:ky]; t = np.arange(ky)*.005; vow = np.zeros(ky, bool); M = np.zeros_like(D); seen = np.zeros(ky, bool)
        for w, ph, s, e in b: vow[(t >= s) & (t < e)] |= ph in VOW
        D -= D[vow].mean(); D = np.clip(D, -45, 45)
        for w, ph, s, e in b:
            g = (t >= s) & (t < e)
            if g.any(): M[g] = D[g].mean(0); seen |= g
        M[~seen] = D[~seen]; h = np.hanning(11)[1:-1]/np.hanning(11).sum(); M = np.apply_along_axis(lambda c: np.convolve(np.pad(c, 4, "edge"), h, "valid"), 0, M); m = np.convolve(vow.astype(float), h, "same")[:, None]; Y = stft(y); on = lambda G: back(Y*gain(np.clip(G, -45, 45), len(Y)), len(y))
        for d, z in (("song", y), ("song+shape", on(D)), ("song+sounds", on(M)), ("song+inside", on(D-M)), ("song+vowels", on(D*m)), ("song+rest", on(D*(1-m)))): save(f"{OUT}/{d}", name, z); open(f"{OUT}/{d}/{name}.txt", "w").write(R["text"]); json.dump(b, open(f"{OUT}/{d}/{name}.json", "w"))
print("done", PART, "without a match", lost, flush=True)
