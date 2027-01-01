"""python3 -I experiments/speaking/context.py <out.npz> <readings>=<our clips of them>=<folder of the made-up people: warm|man>[=<number added to the texts>] ...   for every sound of many single readings: how the shape of the reading differs from that of ours at six moments (41 bands, dB, our usual difference to this person taken off), and everything about where the sound stands. For learned.py."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); OUT, *JOBS = sys.argv[1:]; sys.argv = ["", "", "", ""]; import numpy as np; from beside_one import load, SR; import halves as V; import concurrent.futures as cf
M = 6; H = V.H; VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()); SMALL = set("a an the of to in on at and or but is are was were it it's i you he she we they my your his her our me him them us for from with by as so if than that there there's be been am i'm you're he's she's we're do does did can will would have has had not some".split())
def one(a):
    r, us, d, add = a; R = json.load(open(r)); b = os.path.basename(r)[:-5]; k, c = b.split("-", 1); u = f"{us}/{b}.wav"
    if not os.path.exists(u): return
    x, y = load(f"{d}/{c}.wav"), load(u); n = min(len(x), len(y)); x, y = x[:n], y[:n]; y = y*np.sqrt((x**2).mean()/(y**2).mean()); Ex, Ey = V.env(V.stft(x)), V.env(V.stft(y)); loud = Ex.max(1) > Ex.max()-45; D = Ex-Ey; D = np.clip(D-D[loud].mean(0), -30, 30); lx = 10*np.log10((10**(Ex/10)).sum(1)); lx -= np.median(lx[loud]); P = R["phones"]
    words = R["text"].lower().replace(".", "").replace(",", "").replace("!", "").replace("?", "").split(); w = -1; W, ST, SY, POS = [], [], [], []
    for q in R["notes"]:
        if not q["inner"]: w += 1; s_ = 0
        else: s_ += 1
        v = next((i for i, p in enumerate(q["phones"]) if p[0] in VOW), 0)
        for i, p in enumerate(q["phones"]): W.append(words[w] if w < len(words) else "?"); ST.append(q["heavy"]); SY.append(s_); POS.append(0 if i < v else 1 if i == v else 2)
    key = np.array(R["key5"])-R["median"]; rows = []
    for i, (p, s, z) in enumerate(P):
        a_, b_ = int(s*SR/H), max(int(s*SR/H)+1, int(z*SR/H)); q = np.clip(np.linspace(a_, b_-1, M).round().astype(int), 0, len(D)-1); near = lambda j: P[j][0] if 0 <= j < len(P) and (abs(P[j][2]-P[j+1][1]) < .06 if j < i else abs(P[j-1][2]-P[j][1]) < .06) else "SIL"
        end = next((j for j in range(i, len(P)) if j+1 == len(P) or P[j+1][1]-P[j][2] > .06), i); beg = next((j for j in range(i, -1, -1) if j == 0 or P[j][1]-P[j-1][2] > .06), i); prev2 = P[i-2][0] if i-2 >= beg else "SIL"; next2 = P[i+2][0] if i+2 <= end else "SIL"
        rows.append((p, near(i-1) if i > beg else "SIL", near(i+1) if i < end else "SIL", prev2, next2, W[i], ST[i], SY[i], POS[i], int(i == 0 or W[i-1] != W[i] or i > 0 and SY[i] == 0 and SY[i-1] > 0), int(i+1 == len(P) or W[i+1] != W[i]), z-s, P[end][2]-z, s-P[beg][1], float(key[min(len(key)-1, int((s+z)/2/.005))]), float(np.interp((s+z)/2*SR/H, np.arange(len(lx)), lx)), D[q].astype(np.float32), i))
    t = c.split("-"); return f"{k}-{t[0]}-t{int(t[1][1:])+add}", rows
if __name__ == "__main__":
    J = []
    for a in JOBS:
        rd, us, d, *add = a.split("="); kind = "man" if d.rstrip("/").endswith("men") else "warm"; J += [(r, us, d, int(add[0]) if add else 0) for r in sorted(glob.glob(rd+"/*.json")) if os.path.basename(r).startswith(kind)]
    with cf.ProcessPoolExecutor(4) as ex: R = [q for q in ex.map(one, J) if q]
    cols = "p before after before2 after2 word heavy syl place first last secs left gone key loud".split(); rows = [(b, *q) for b, L in R for q in L]; np.savez_compressed(OUT, clip=np.array([q[0] for q in rows]), num=np.array([q[18] for q in rows]), D=np.array([q[17] for q in rows]), **{c: np.array([q[1+i] for q in rows]) for i, c in enumerate(cols)}); print(len(R), "readings,", len(rows), "sounds")
