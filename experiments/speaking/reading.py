"""KIND=warm|man|high TEXTS=<list of texts, or experiments/speaking/q.json> python3 -I experiments/speaking/reading.py <out folder> <clip> ...   one single reading of a made-up person as reader.mjs wants it: every sound with its times (alike.py), pitch every 5 ms as it is, with the small dips at consonants, and loudness every 10 ms. No means of several."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE+"/../made-up", HERE+"/../../tools/typical"]; OUT, *F = sys.argv[1:]; sys.argv = ["", "", ""]; import numpy as np, alike as A, beside as B; from phones import Model; M = Model(); os.makedirs(OUT, exist_ok=True)
for f in F:
    o = f"{OUT}/{A.KIND}-{os.path.basename(f)[:-4]}.json"
    if os.path.exists(o): continue
    R = A.read(f, M); x = B.load(f); p = A.follow(x, *A.RANGE[A.KIND]); t = np.arange(len(p))*.005; ok = p > 0; key = 69+12*np.log2(np.maximum(p, 1)/440)
    med = np.median(key[ok])                                                       # octaves of the program, not of the person
    for i in np.flatnonzero(ok):
        near = key[max(0, i-30):i+31][ok[max(0, i-30):i+31]]; d = key[i]-np.median(near)
        if abs(abs(d)-12) < 2.2: key[i] -= 12*np.sign(d)
    y = np.interp(t, t[ok], key[ok]); W = int(.03*B.SR); n = int(len(x)/B.SR/.01); loud = [round(float(20*np.log10(np.sqrt((x[max(0, int(i*.01*B.SR)-W//2):int(i*.01*B.SR)+W//2]**2).mean())+1e-6)), 1) for i in range(n)]
    json.dump(dict(kind=A.KIND, text=A.TEXT[int(os.path.basename(f).split("-t")[1].split("-")[0])], clip=os.path.basename(f), secs=len(x)/B.SR, phones=[q for n_ in R["notes"] for q in n_["phones"]], notes=R["notes"], key5=[round(float(v), 2) for v in y], voiced=[int(v) for v in ok], loud10=loud, median=float(med)), open(o, "w")); print(o, flush=True)
