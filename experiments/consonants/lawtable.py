"""python3 -I experiments/consonants/lawtable.py   how far is the formula (ROOMS and FINER in src/hiss.js) from the tables of experiments/hisses/rule.json, in the middle of a hiss, sound by sound, for a man's, a warm and a bright mouth? dB, 1 to 10.8 kHz, level taken off, every octave alike. floor: how far two takes of one person lie apart there (docs/research/hiss-filter.md) is about 1"""
import json, os, subprocess, numpy as np; H = os.path.dirname(os.path.abspath(__file__))+"/../.."; J = json.load(open(H+"/experiments/hisses/rule.json")); R = json.loads(subprocess.run(["node", "--input-type=module", "-e", "import { ROOMS, FINER } from './src/hiss.js'; console.log(JSON.stringify({ rooms: ROOMS, finer: FINER }))"], cwd=H, capture_output=True, text=True).stdout)
hz = np.array(J["hz"], float); BODY = {"man": 2514/2800, "warm": 3168/2800, "bright": 3443/2800}; MOUTH = {"man": [350, 1500, 2514, 3500, 4550, 5560, 6550], "warm": [430, 1800, 3168, 3950, 5000, 6250, 7460], "bright": [480, 1950, 3443, 4450, 5650, 6800, 7990]}; WID = [160, 220, 270, 360, 420, 500, 620]; LINES = [22, 22, 17, 13, 8, 3, 0]
def middle(R, s, kind, f):
    p = R["like"].get(s, s); o = R["of"][p]; b = BODY[kind]; cm = max(.35, R["reach"]/b-o["front"]); c = 8750/cm; k1 = c/1000; d2 = (o["dip"][0]*c)**2; y = f*f; V = ((y-d2)**2+y*d2*o["dip"][1]**2)/((y-c*c)**2+y*(1000*(o["loss"]+R["opens"]*k1*k1))**2)*10**(o["lean"]*np.maximum(0, np.log2(f/c))/10)
    if "under" in o: T = o["under"]; at = np.log2(T[1]*1000)+T[3]*np.log2(b) if len(T) > 3 else np.log2(c*T[1]); V = V+10**(T[0]/10)*np.exp(-((np.log2(f)-at)/T[2])**2)
    M = 10**(o["behind"][1]*(np.log2(f/1000)-1)/10)
    for j in range(1, 7): w = f/MOUTH[kind][j]; e = (1-w*w)**2; n = (w*WID[j]/MOUTH[kind][j])**2; M = M*(e+n*10**(R["ring"]*LINES[j]/10))/(e+n)
    r = R.get("rule"); lin = np.arange(900, 11400, 100.)
    if r and s in r["fall"] and len(f) == len(hz): F = middle({**R, "rule": None, "of": {**R["of"], p: {**o, "behind": [-99, *o["behind"][1:]]}}}, s, kind, lin); G = np.interp(lin, f, M); return V+M*10**(np.mean(r["open"][s])/10)*F.mean()/G.mean()
    return V+M*10**(o["behind"][0]/10)
W = np.gradient(np.log(hz)); K = (hz >= 1000); W = W[K]/W[K].sum(); off = lambda d: float(np.sqrt((W*(d-(W*d).sum())**2).sum()))
print("sound   " + "".join(f"{n+' '+k:>14s}" for n in R for k in BODY))
for s, t in J["sounds"].items():
    row = []
    for n in R:
        for k in BODY: z = np.log(J["sizes"][k]); f = hz*J["sizes"][k]; row.append(off((10*np.log10(middle(R[n], s, k, f))-(np.array(t["A"])+z*np.array(t["B"])))[K]))
    print(f"{s:6s}  "+"".join(f"{x:14.1f}" for x in row))
