"""KIND=.. python3 -I experiments/made-up/bursts.py <folder with <clip>.wav.json> <folder of the made-up people> <folder of the same clips of ours> [@N]   P T K B D G from the moment they are let go: what is not harmonic in 13 regions (airs.py), dB against the vowels, 0-8, 8-20, 20-35, 35-55, 55-80 ms after it, people and ours; and how long after it the voice begins. One mean over silence, burst and puff (airs.py) makes them all alike. And one over all K, too: before IY IH EY EH AE Y it sounds at 2.8 to 3.6 kHz, before the others at 1 to 1.5 ("K front", "G front"), and before a sound without voice or a pause everything is softer ("K end", "T end", "P end")."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = [a for a in sys.argv[1:] if a[0] != "@"]; MANY = int(([a[1:] for a in sys.argv[1:] if a[0] == "@"]+[48])[0]); MINE = ARG[:3]; sys.argv = ["", "x", "y", "z"]
LOTS = MANY; from airs import *
MANY = LOTS; SAID, FOLK, OURS = MINE
CUT = [(0, 8), (8, 20), (20, 35), (35, 55), (55, 80)]; VOICED = set(A.VOW) | set("L R W Y M N".split()); FRONT = set("IY IH EY EH AE Y".split())
def goes(x, S_):
    m, r, ph, on = split(x); V = [q for q in S_ if q[0] in A.VOW]; ref = np.median([(x[int((a+.25*(b-a))*SR):int((a+.75*(b-a))*SR)+1]**2).mean() for _, a, b in V]); P = power(r); hi = P[4:].sum(0); out = []
    for i, (q, a, b) in enumerate(S_[:-1]):
        if q not in "PTKBDG": continue
        t0, t1 = int(a*1000)+5, int((b+.02)*1000); w = 10*np.log10(hi[t0-4:t1+12]/ref+1e-7); d = np.array([w[j+4:j+10].mean()-w[j-4:j].mean() if j >= 4 else 0 for j in range(len(w)-10)])
        if not len(d) or d.max() < 6: continue                                # never really let go
        j = t0-4+int(np.argmax(d))+1; v = on[int(j*SR/1000):int(j*SR/1000)+int(.15*SR)]; vot = np.argmax(v > .5)/SR*1000 if (v > .5).any() else 150
        n = S_[i+1][0] if S_[i+1][1]-b < .02 else "SIL"; q = q+(" end" if q in "PTK" and n not in VOICED else " front" if q in "KG" and n in FRONT else "")
        if q[0] in "BDG" and n not in VOICED: continue
        out.append((q, (S_[i-1][0] if i else "SIL"), S_[i+1][0], vot, [10*np.log10(P[:, j+p:j+z].mean(1)/ref+1e-9) for p, z in CUT]))
    return out
def job2(n):
    T = json.load(open(f"{SAID}/{n}.json")); S_ = [(q.replace("AX", "AH"), a, b) for m in T["notes"] for q, a, b in m["phones"]]; L = int(max(b for _, _, b in S_)*SR)+SR//2; pad = lambda s: np.pad(s, (0, max(0, L-len(s)))); return goes(pad(B.load(f"{FOLK}/{n}")), S_), goes(pad(B.load(f"{OURS}/{n}")), S_)
if __name__ == "__main__":
    F = sorted(n[:-5] for n in os.listdir(SAID) if n.endswith(".wav.json") and os.path.exists(f"{FOLK}/{n[:-5]}") and os.path.exists(f"{OURS}/{n[:-5]}"))[:MANY]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 10))) as ex: R = list(ex.map(job2, F))
    print(A.KIND, len(F), "clips; regions up to", " ".join(f"{b/1000:g}" for b in ED[1:]), "kHz; people | ours minus people"); T = {}
    for q in "P,P end,T,T end,K,K front,K end,B,D,G,G front".split(","):
        p, o = ([r for z in R for r in z[i] if r[0] == q and (r[1] != "S" or q.endswith("end"))] for i in (0, 1))
        if len(p) < 8 or len(o) < 6: print(q, "too few", len(p), len(o)); continue
        print(f"{q}: {len(p)} and {len(o)}, voice after {np.median([r[3] for r in p]):.0f} / {np.median([r[3] for r in o]):.0f} ms"); a, b = (np.median([r[4] for r in s], 0) for s in (p, o)); T[q] = a.round(1).tolist()
        for (x, y), u, v in zip(CUT, a, b): print(f"  {x:3d}-{y:3d}", " ".join(f"{k:4.0f}" for k in u), " |", " ".join(f"{k:+4.0f}" for k in v-u))
    if os.environ.get("LEAVE"): json.dump(T, open(os.environ["LEAVE"], "w"))
