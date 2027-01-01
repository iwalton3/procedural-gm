"""python3 -I experiments/consonants/line-readings.py <out folder> <people>[,<people>]   the lines of places.json and firsts.json as single readings for experiments/speaking/reader.mjs: for every pair one man, one warm and one bright woman of twincheck.py, both lines: <pair>-<person>-<a|b>.json (sounds, pitch every 5 ms, loudness every 10), .wav, .words (the sounds with their words) and jobs.json, with another person of the same kind who will lend the consonant. For line-steps.mjs"""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE+"/../reader"]; OUT, D = sys.argv[1:3]; sys.argv = [""]; import numpy as np, soundfile as sf; from hear import pitch
T = [t for l in ("places", "firsts") for t in json.load(open(f"{HERE}/{l}.json")) if "0" not in t[0]]; os.makedirs(OUT, exist_ok=True); J = []; SR = 24000
for q, t in enumerate(T):
    for k, kind in enumerate(("man", "warm", "high")):
        have = [f[:-6] for d in D.split(",") for f in sorted(glob.glob(f"{d}/{t[1]}-{kind}*-a.wav")) if os.path.exists(f[:-5]+"b.wav") and "slow" not in f]
        if len(have) < 2: continue
        f, g = have[q % len(have)], have[(q+1) % len(have)]; ok = True
        for s in "ab":
            x, sr = sf.read(f"{f}-{s}.wav"); assert sr == SR; p = pitch(x, k); v = p > 0
            if v.mean() < .25: ok = False; break
            n = len(x)//120; i = np.arange(len(p)); key = np.interp(i, i[v], 69+12*np.log2(p[v]/440)); W = int(.03*SR); P = [list(r) for r in json.load(open(f"{f}-{s}.json")) if r[1] != "SIL"]
            for one, two in zip(P, P[1:]):   # a silence before a stop is its closure, any other short one belongs to the sound before it
                if 0 < two[2]-one[3] < .3: two[2], one[3] = (one[3], one[3]) if two[1] in ("P", "T", "K", "B", "D", "G", "CH", "JH") else (two[2], two[2])
            P = [r for u in P for r in ([[u[0], "AA", u[2], u[2]+.55*(u[3]-u[2])], [u[0], "W", u[2]+.55*(u[3]-u[2]), u[3]]] if u[1] == "AW" else [u])]   # our dictionary has two sounds there
            ph = [[a, b, c] for w, a, b, c, *_ in P if a != "SIL"]; loud = [round(float(20*np.log10(np.sqrt((x[max(0, int(i*.01*SR)-W//2):int(i*.01*SR)+W//2]**2).mean())+1e-6)), 1) for i in range(len(x)*100//SR)]
            name = f"{os.path.basename(f)}-{s}"; json.dump(dict(kind=kind, text=open(f"{f}-{s}.txt").read().strip(), secs=len(x)/SR, phones=ph, key5=[round(float(y), 2) for y in key], voiced=[int(y) for y in v], loud10=loud), open(f"{OUT}/{name}.json", "w")); json.dump([q for q in P if q[1] != "SIL"], open(f"{OUT}/{name}.words", "w")); sf.write(f"{OUT}/{name}.wav", x, SR)
        if ok: J.append(dict(id=t[1], what=t[0], kind=kind, line=os.path.basename(f), lender=g, voice=q % 6))
json.dump(J, open(f"{OUT}/jobs.json", "w")); print(len(J), "pairs of lines")
