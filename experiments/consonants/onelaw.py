"""python3 -I experiments/consonants/onelaw.py <folder of clips with .json>,<folder> ... [out.json]   (the same name in two folders is two people)   one model of the hisses for everybody: numbers belong to the place in the mouth, a person comes in only by their body (third resonance in the middle of their vowels, B = that / 2800 Hz). Room in front of the narrow place, cm = reach / B - front: reach the same for all places, front: how far forward the tongue is there. It rings at a quarter of a wave, r; width in kHz: loss + opens * r2 (an open end lets out more of a high sound, the same for all); a dip under it, lean above it, what leaks from behind; under the tongue (SH) a second room at `more` times r. The level of every person is free, everything else common. Fitted without one kind of voice: how far off is it for those? Beside it the error of today's table (one row of 13 regions for a kind) and of the mean of that very kind of people. Then a check on sounds made at the same place (Z with the numbers of S, CH JH ZH with those of SH). dB, 1 to 11 kHz, every octave alike"""
import os; [os.environ.setdefault(k, "1") for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS")]; import sys, glob, json, collections, warnings, numpy as np, concurrent.futures as cf; warnings.filterwarnings("ignore"); H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H); os.environ["SOUNDS"] = "S,Z,SH,ZH,CH,JH,F,TH,V,DH"; from hissdetail import look, HZ, db; from moment import Clip, VOW; from scipy.optimize import least_squares
K = (HZ >= 1000) & (HZ <= 11200); F = HZ[K][::2]/1000; W = 1/np.sqrt(F); W = W/np.sqrt((W**2).mean()); REG = np.array([173, 424, 775, 1225, 1775, 2425, 3175, 4025, 5020, 6261, 7714, 9220, 10863]); WID = np.array([200, 300, 400, 500, 600, 700, 800, 900, 1100, 1400, 1500, 1500, 1800])
PLACES = ("S", "SH", "F", "TH"); COMMON = ["reach", "opens"]; OWN = ["front", "loss", "dip", "sharp", "lean", "leaks", "dark"]; UNDER = ["under", "more", "wide"]; SH = ("SH", "ZH", "CH", "JH")
START = dict(reach=(3.1, 1, 6), opens=(.1, .02, .3), S=[(1.6, -1, 4), (.1, 0, 3), (.5, .3, .9), (.6, .03, 1.5), (-1.6, -14, 5), (-17, -35, -5), (-1.7, -8, 8)], SH=[(.45, -1, 4), (1.5, 0, 4), (.42, .2, .9), (.2, .03, 1.5), (-9, -20, 0), (-22, -40, -8), (0, -8, 8), (-8, -20, 6), (1.9, 1.3, 3.2), (.35, .15, .7)], F=[(1.7, 1, 2.2), (3, .5, 12), (.8, .3, .95), (1, .03, 1.5), (2, 0, 9), (-6, -30, 0), (-2, -6, 0)], TH=[(1.7, 1, 2.2), (4, .5, 12), (.6, .3, .95), (.9, .03, 1.5), (2, 0, 9), (-5, -30, 0), (-3, -6, 0)])
KEYS = COMMON+[f"{p} {n}" for p in PLACES for n in OWN+(UNDER if p == "SH" else [])]; ALL = [START[k] for k in COMMON]+[x for p in PLACES for x in START[p]]; AT = {p: [KEYS.index(f"{p} {n}") for n in OWN+(UNDER if p == "SH" else [])] for p in PLACES}
def model(x, B, p):
    """power in dB at F of place p for a body B; x: all numbers"""
    x = np.asarray(x); q = x[AT[p]]; front, loss, dip, sharp, lean, leaks, dark = q[:7]; r = 35/(4*max(.35, x[0]/B-front)); z = dip*r; w = loss+x[1]*r*r; f = F; P = ((f*f-z*z)**2+(f*z*sharp)**2)/((f*f-r*r)**2+(f*w)**2)*10**(lean*np.maximum(0, np.log2(f/r))/10)
    if p == "SH": P = P+10**((q[7]-4.343*(np.log2(f/(q[8]*r))/q[9])**2)/10)
    return 10*np.log10(P+10**((leaks+dark*np.log2(f/2))/10))
def off(m, D): e = (D-m)*W; return e-(e*W).sum()/(W*W).sum()*W
def fit(DATA):
    """DATA: [(place, body, spectrum)]"""
    lo, hi = np.array([a[1] for a in ALL], float), np.array([a[2] for a in ALL], float); n = collections.Counter(p for p, _, _ in DATA); return least_squares(lambda x: np.concatenate([off(model(x, b, p), d)/np.sqrt(n[p]) for p, b, d in DATA]), np.array([a[0] for a in ALL], float), bounds=(lo, hi), loss="soft_l1", f_scale=.4, max_nfev=60).x
def body(f):
    try: c = Clip(f)
    except Exception: return "?", []
    return os.path.basename(f)[:-4].split("-")[1], [X[2] for w, p, a, b, *_ in c.T if p in VOW and b-a > .06 for u in (.35, .5, .65) for X in [c.formants(a+u*(b-a))] if len(X) == 3 and 1900 < X[2] < 4000]
rms = lambda e: float(np.sqrt((e**2).mean()))
if __name__ == "__main__":
    R = collections.defaultdict(list); V = collections.defaultdict(list); T = json.load(open(H+"/../made-up/space.json"))["hiss"]
    for no, d in enumerate(sys.argv[1].split(",")):
        with cf.ProcessPoolExecutor(6) as EX:
            for q in EX.map(look, sorted(glob.glob(d+"/*.wav")), chunksize=8):
                for r in q: R[r[1], f"{r[0]}.{no}"].append(r[2])
            for w, v in EX.map(body, sorted(glob.glob(d+"/*.wav")), chunksize=8): V[f"{w}.{no}"] += v
    BODY = {w: float(np.median(v))/2800 for w, v in V.items() if v}; print(len(BODY), "people; third resonance:", ", ".join(f"{k} {2800*np.median([b for w, b in BODY.items() if w.startswith(k)]):.0f}" for k in ("man", "warm", "high")))
    M = {k: db(np.convolve(np.mean(L, 0), np.ones(3)/3, "same"))[K][::2] for k, L in R.items() if len(L) >= 3}; OUT = {}; kind = lambda w: next(k for k in ("man", "warm", "high") if w.startswith(k)); row = lambda p, k: np.interp(np.log(F*1000), np.log(REG), np.array(T[k][p])-10*np.log10(WID))
    print("error in dB, middle of the people:  one law, kind not seen | one law, all seen | today's table | mean of their own kind"); DATA = [(q, w, D) for (q, w), D in M.items() if q in PLACES]
    with cf.ProcessPoolExecutor(4) as EX: X = dict(zip(("man", "warm", "high", "all"), EX.map(fit, [[(q, BODY[w], D) for q, w, D in DATA if kind(w) != out] for out in ("man", "warm", "high", "all")])))
    for p in PLACES:
        A = {w: D for q, w, D in DATA if q == p}
        for k in ("man", "warm", "high"): G = [w for w in A if kind(w) == k]; print(f"{p:2s} {k:4s} {len(G):2d} "+" | ".join(f"{np.median(v):4.1f}" for v in ([rms(off(model(X[k], BODY[w], p), A[w])) for w in G], [rms(off(model(X["all"], BODY[w], p), A[w])) for w in G], [rms(off(row(p, k), A[w])) for w in G], [rms(off(np.mean([A[v]-A[v].mean() for v in G if v != w], 0), A[w])) for w in G])))
    OUT = dict(zip(KEYS, X["all"].round(3).tolist())); print("reach, opens:", {o: X[o][:2].round(2).tolist() for o in X}, "front of S and SH:", {o: [round(float(X[o][AT[p][0]]), 2) for p in ("S", "SH")] for o in X}); [print(p, {k.split()[1]: v for k, v in OUT.items() if k.startswith(p+" ")}) for p in PLACES]
    for p, q in (("Z", "S"), ("CH", "SH"), ("JH", "SH"), ("ZH", "SH"), ("V", "F"), ("DH", "TH")):
        L = {k: ([rms(off(model(X["all"], BODY[w], q), D)) for (s, w), D in M.items() if s == p and kind(w) == k], [rms(off(row(p, k), D)) for (s, w), D in M.items() if s == p and kind(w) == k]) for k in ("man", "warm", "high")}; print(f"{p} with the numbers of {q}, never fitted | today's own row: "+", ".join(f"{k} {np.median(a):.1f} | {np.median(b):.1f}" for k, (a, b) in L.items() if a))
    if len(sys.argv) > 2: json.dump(OUT, open(sys.argv[2], "w"))
