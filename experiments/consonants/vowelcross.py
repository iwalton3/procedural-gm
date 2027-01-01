"""python3 -I experiments/consonants/vowelcross.py <people folder> <their vowelends.json> <ours folder> <ours vowelends.json> <out folder>   the last word of ours (notes of 350 and 500 ms) with the consonant of a made-up person of the same kind behind our vowel (theirs/), the person's whole line up to the consonant with ours behind it (ours/), ours glued together again (same/); our line with only the vowel of the last word theirs (vowel/), or vowel and consonant (rhyme/), and their line with only the vowel ours (ourvowel/) or vowel and consonant (ourrhyme/); for twinheard.py"""
import sys, os, json, numpy as np, soundfile as sf; from scipy.signal import resample_poly
PD, PJ, OD, OJ, OUT = sys.argv[1:6]; P, O = [[r for r in json.load(open(j)) if r["nth"] == 2 and r["next"] == "end"] for j in (PJ, OJ)]; kd = lambda r: next(k for k in ("man", "warm", "high") if r["who"].startswith(k)); lev = lambda y: np.sqrt((y**2).mean()+1e-12)
def cut(D, r):
    x, sr = sf.read(f"{D}/{r['f']}.wav"); x = x if x.ndim == 1 else x[:, 0]; T = json.load(open(f"{D}/{r['f']}.json"))
    if sr != 24000: x = resample_poly(x, 80, 147); sr = 24000
    W = max(q[0] for q in T); V = [q for q in T if q[0] == W and q[1][:2] in ("AA", "AE", "AH", "AO", "AW", "AY", "EH", "ER", "EY", "IH", "IY", "OW", "OY", "UH", "UW")]; a = int(V[0][2]*sr); e = a+int(r["vowel"]/1000*sr); return x[:e], x[e:], lev(x[a:e]), x[:a], x[a:e]
def glue(a, b, f=96): u = np.linspace(0, 1, f); return np.r_[a[:-f], a[-f:]*(1-u)+b[:f]*u, b[f:]]
n = 0
for i, o in enumerate(O):
    if o["who"][-3:] not in ("350", "500"): continue
    Q = [p for p in P if p["word"] == o["word"] and kd(p) == kd(o)]
    for p in [Q[(i+k) % len(Q)] for k in (0, 3)] if Q else []:
        (oa, oc, ol, ob, ov), (pa, pc, pl, pb, pv) = cut(OD, o), cut(PD, p)
        if min(map(len, (oc, pc, ov, pv, ob, pb))) < 800: continue
        n += 1
        for kind, y in (("same", glue(oa, oc)), ("theirs", glue(oa, pc*ol/pl)), ("ours", glue(pa, oc*pl/ol)), ("person", glue(pa, pc)), ("vowel", glue(glue(ob, pv*ol/pl), oc)), ("rhyme", glue(glue(ob, pv*ol/pl), pc*ol/pl)), ("ourvowel", glue(glue(pb, ov*pl/ol), pc)), ("ourrhyme", glue(glue(pb, ov*pl/ol), oc*pl/ol))):
            os.makedirs(f"{OUT}/{kind}", exist_ok=True); f = f"{OUT}/{kind}/{o['word']}-{n}"; sf.write(f+".wav", np.clip(y/max(1, abs(y).max()), -1, 1), 24000); open(f+".txt", "w").write(open(f"{(OD if kind in ('same', 'theirs', 'vowel', 'rhyme') else PD)}/{(o if kind in ('same', 'theirs', 'vowel', 'rhyme') else p)['f']}.txt").read())
print(n, "clips each")
