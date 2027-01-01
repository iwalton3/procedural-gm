"""python3 -I experiments/consonants/puffit.py <puffs.json of puffs.py> <table.json: { kind: { sound: rows of 13 } }, the hisses of the space>   the puff in three steps, fitted to 15 made-up people, 3 kept aside: a spike with all regions in it, gone in a few ms; hiss with the colour of what lies in front of the cut; breath through the whole mouth, with the colour of H, that grows as the opening does. A few numbers for a PLACE (lips, tip, back before front and other vowels), the same with and without voice; the middle of the hump for man, warm, bright. dB for every region against the vowel. Against it: the table that src/hiss.js uses now, and the middles of the 15 themselves"""
import sys, json, numpy as np; from scipy.optimize import least_squares
R = json.load(open(sys.argv[1])); TAB = json.load(open(sys.argv[2])); REG = np.array([173, 424, 775, 1225, 1775, 2425, 3175, 4025, 5020, 6261, 7714, 9220, 10863.]); AT = np.array([1.5, 4, 8, 12, 18, 25, 35, 50, 65]); KIND = ["man", "warm", "high"]; ASIDE = {"man2", "warm3", "high1"}; OCT = lambda c: np.log2(REG/c)
PLACE = {"P": "lips", "B": "lips", "T": "tip", "D": "tip"}; place = lambda r: PLACE.get(r["p"]) or ("front" if r["front"] else "back"); P4 = ["lips", "tip", "front", "back"]
def middles(L, least=6):
    O = {}
    for k in KIND:
        for p in P4:
            for v in (0, 1):
                Q = [r for r in L if r["who"].startswith(k) and place(r) == p and (r["p"] in "BDG") == bool(v)]
                for i, t in enumerate(AT):
                    S = [r["S"][i] for r in Q if r["S"][i]]
                    if len(S) >= least and not (v and t > 14): O[k, p, v, i] = np.median(S, 0)
    return O
#        shared: spike dB at 1 kHz, its slope dB/octave, its fall dB/ms at 1 kHz, and how much faster it falls an octave higher
S0 = [-30, -1.0, 1.0, .35]
#        a place: hump in the spike dB, how fast it falls dB/ms, hump of the hiss dB, its fall dB/ms, ms until it is there, octaves below, above, floor under it dB, breath against H dB, ms in which it grows
G0 = {"lips": [-40, 1, -42, .2, 1, 1, 1, -4, -2, 15], "tip": [-26, 1, -19, .25, 3, .9, .8, -14, -8, 25], "front": [-13, 1.5, -24, .1, .5, .4, .3, -7, -5, 20], "back": [-13, 1.5, -26, .1, .5, .4, .3, -7, -5, 20]}; C0 = {"lips": [500, 500, 500], "tip": [6000, 6600, 7700], "front": [2600, 3000, 3300], "back": [1600, 1950, 2200]}; NG = 10; NS = len(S0)
def unpack(x): return x[:NS], {p: (x[NS+NG*i:NS+NG*(i+1)], [C0[p][j]*2**x[NS+4*NG+3*i+j] for j in range(3)]) for i, p in enumerate(P4)}
X0 = np.r_[S0, np.concatenate([G0[p] for p in P4]), np.zeros(12)]
def puff(x, k, p, t):
    s, G = unpack(x); (one, quick, L, fall, there, lo, hi, floor, br, grows), C = G[p]; o = OCT(C[KIND.index(k)]); w = np.where(o < 0, max(.15, abs(lo)), max(.15, abs(hi))); hh = np.array(TAB[k]["HH"] if not isinstance(TAB[k]["HH"][0], list) else TAB[k]["HH"][0], float); hh[0] = -40; hh[1] = min(hh[1], hh[2]-4); q = np.log2(REG/1000); bell = -4.343*(o/w)**2
    spike = s[0]+s[1]*q-np.maximum(.1, s[2]+s[3]*q)*t; first = one-abs(quick)*t+bell; hump = L-abs(fall)*t+20*np.log10(1-np.exp(-(t+.3)/max(.1, abs(there)))); breath = hh+br+20*np.log10(1-np.exp(-t/max(3, abs(grows))))
    return 10*np.log10(sum(10**(v/10) for v in (spike, first, hump+bell, hump+floor, breath)))
def off(f, O): D = {}; [D.setdefault((p, v), []).append((f(k, p, v, i)-y)**2) for (k, p, v, i), y in O.items()]; return {q: np.sqrt(np.mean(z)) for q, z in D.items()}, np.sqrt(np.mean([np.mean(z) for z in D.values()]))
if __name__ == "__main__":
    A = middles([r for r in R if r["who"] not in ASIDE]); B = middles([r for r in R if r["who"] in ASIDE], 3); keep = np.r_[.02*np.ones(NS+4*NG)/np.maximum(.3, abs(X0[:NS+4*NG])), np.ones(12)*.5]
    z = least_squares(lambda x: np.concatenate([(puff(x, k, p, AT[i])-y)/3 for (k, p, v, i), y in A.items()]+[keep*(x-X0)]), X0, loss="soft_l1", x_scale=np.maximum(.3, abs(X0)*.3), max_nfev=400); x = z.x
    snd = {("lips", 0): "P", ("lips", 1): "B", ("tip", 0): "T", ("tip", 1): "D", ("front", 0): "K front", ("front", 1): "G front", ("back", 0): "K", ("back", 1): "G"}
    def table(k, p, v, i): M = TAB[k].get(snd[p, v]) or TAB[k][snd[p, v].split()[0]]; f = [4, 14, 27, 45, 67]; return np.array([np.interp(AT[i], f, [m[j] for m in M]) for j in range(13)])
    fit = lambda k, p, v, i: puff(x, k, p, AT[i]); mid = lambda k, p, v, i: A.get((k, p, v, i), np.full(13, np.nan)); B = {q: y for q, y in B.items() if q in A}
    print("dB off, all regions and times:   fitted people | kept aside | table now, kept aside | middles of the fitted, kept aside"); E = [off(f, O) for f, O in ((fit, A), (fit, B), (table, B), (mid, B))]
    for q in E[0][0]: print(f"  {snd[q]:8s} {E[0][0][q]:18.1f} {E[1][0].get(q, np.nan):15.1f} {E[2][0].get(q, np.nan):18.1f} {E[3][0].get(q, np.nan):18.1f}")
    print(f"  {'all':8s} {E[0][1]:18.1f} {E[1][1]:15.1f} {E[2][1]:18.1f} {E[3][1]:18.1f}"); s, G = unpack(x); print("shared", np.round(s, 2)); [print(p, np.round(G[p][0], 2), "Hz", np.round(G[p][1])) for p in P4]; print(len(X0), "numbers")
    if len(sys.argv) > 3:
        for (k, p, v, i), y in A.items():
            if k == sys.argv[3]: print(snd[p, v], AT[i], "\n   people", " ".join("%4.0f" % q for q in y), "\n   model ", " ".join("%4.0f" % q for q in fit(k, p, v, i)))
