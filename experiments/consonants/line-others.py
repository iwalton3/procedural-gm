"""python3 -I experiments/consonants/line-others.py <folder of line-readings.py> <out folder of line-steps.mjs> <part/of> <people>[,<people>]   is it this person's movement that our voice needs, or anybody's? Our voice with the lengths, tune and loudness of a person (LTG) and the moving spectrum of ONE other person of the same kind who says the same line, moved to these sounds (other/), or the mean of all others, two to four (crowd/). Never of the one who lends the consonant"""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+"/../shape"); IN, OUT, PART, PD = sys.argv[1:5]; from bench import *; import hear, shutil
p, of = map(int, PART.split("/")); J = [q for i, q in enumerate(json.load(open(IN+"/jobs.json"))) if i % of == p]
def merged(L):
    o = []
    for r in L:
        if r[1] == "SIL": continue
        r = list(r[:4]); r[1] = {"AW": "AA"}.get(r[1], r[1])
        if o and (o[-1][:2] == r[:2] or o[-1][1] == "AA" and r[1] == "W" and o[-1][0] == r[0]): o[-1][3] = r[3]
        else: o.append(r)
    return o
for q in J:
    k3 = ["man", "warm", "high"].index(q["kind"]); own = q["line"].split("-")[1]; lend = os.path.basename(q["lender"]).split("-")[1]
    for ab in "ab":
        name = f"{q['line']}-{ab}"; b = merged(json.load(open(f"{IN}/{name}.words"))); y = load(f"{OUT}/LTG/{name}.wav"); R = json.load(open(f"{IN}/{name}.json")); ky = len(y)//HOP; Ey = shape5(y, np.where(np.resize(np.array(R["voiced"]), ky) > 0, np.resize(440*2**((np.array(R["key5"])-69)/12), ky), 0)); ky = min(ky, len(Ey)); t = np.arange(ky)*.005; vow = np.zeros(ky, bool)
        for w, ph, s, e in b: vow[(t >= s) & (t < e)] |= ph in VOW
        G = []
        for f in [f for d in PD.split(",") for f in sorted(glob.glob(f"{d}/{q['id']}-{q['kind']}*-{ab}.wav"))]:
            who = os.path.basename(f).split("-")[1]
            if who in (own, lend) or "slow" in who: continue
            a = merged(json.load(open(f[:-4]+".json")))
            if [r[1].replace("NG", "N") for r in a] != [r[1].replace("NG", "N") for r in b]: continue
            x = load(f); Ex = shape5(x, np.resize(hear.pitch(x, k3), len(x)//HOP)); kx = len(Ex); to = np.interp(t, [v for r in b for v in (r[2], r[3]-1e-3)], [v for r in a for v in (r[2], r[3]-1e-3)])/.005; i = np.clip(to, 0, kx-1.001); j = i.astype(int); u = (i-j)[:, None]; W_ = Ex[j]*(1-u)+Ex[np.minimum(j+1, kx-1)]*u; G.append(W_-W_[vow].mean())
        if len(G) < 2: continue
        Y = stft(y); lev = Ey[:ky][vow].mean()
        for d, E in (("other", G[0]), ("crowd", np.mean(G, 0))): save(f"{OUT}/{d}", name, back(Y*gain(np.clip(E-Ey[:ky]+lev, -45, 45), len(Y)), len(y))); shutil.copy(f"{OUT}/LTG/{name}.txt", f"{OUT}/{d}/{name}.txt"); shutil.copy(f"{OUT}/LTG/{name}.json", f"{OUT}/{d}/{name}.json")
print("done", PART, flush=True)
