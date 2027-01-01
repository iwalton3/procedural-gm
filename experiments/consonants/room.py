"""python3 -I experiments/consonants/room.py <folder of lines.mjs> <folder of made-up people>   were the misheard words those whose consonants had no room, or those that the band covered? Every word of the six clips that somebody wrote down (../reviews/misheard.md): its shortest consonant against the middle length of the same consonant in people who speak (beginning and end of a word, alone and beside another apart), and its consonant with the most band over it (singer after the desk minus the band, in the region that carries it, dB)."""
import sys, os, json, glob, random, collections, statistics as st, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from look import load, spec, dB, FR
VOW = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW AX".split()); HIGH, LOW = (FR > 3500) & (FR < 9500), (FR > 300) & (FR < 2500)
CLIPS = {"gate": (.5, 11.75), "map": (.2, 12.8), "skate": (.5, 10.9), "stall": (.6, 11.5), "rent": (1.2, 13.9), "door": (.7, 7.3)}   # the seconds that were written down
MISSED = {"gate": [.78, 4.37, 8.29, 9.39, 10.83, 11.26], "map": [4.94, 8.438, 10.106], "skate": [.56, .94, 1.48, 1.85, 1.88, 2.92, 4.2, 4.74, 5.02, 5.15, 6.36, 8.11, 9.14], "stall": [1.61, 3.76], "rent": [1.23, 1.56, 9.35, 12.52, 12.73], "door": [2.33, 5.28, 5.53, 6.1, 6.32]}   # when the words begin
if __name__ == "__main__":
    ours, made = sys.argv[1:3]; long = collections.defaultdict(list); rows = []
    def parts(T, w): q = [t for t in T if t[0] == w]; v = [i for i, t in enumerate(q) if t[1] in VOW]; return [(t, "before" if i < v[0] else "after" if i > v[-1] else "inside", v[0] > 1 if i < v[0] else False) for i, t in enumerate(q) if t[1] not in VOW and t[1] != "?"] if v else []
    for f in glob.glob(made+"/*-a.json"):
        if "slow" in f: continue
        T = json.load(open(f)); [long[t[1], *where].append((t[3]-t[2])*1000) for w in {t[0] for t in T if t[0] >= 0} for t, *where in parts(T, w)]
    usual = {k: st.median(v) for k, v in long.items() if len(v) > 7}
    for c, (a, b) in CLIPS.items():
        J = json.load(open(f"{ours}/{c}.json")); T = [t for t in J["sounds"] if a <= t[2] < b]; v, m = (load(f"{ours}/{c}-{x}.wav", 0, b+.4) for x in ("voice", "mix")); n = min(len(v), len(m)); V, B = spec(v[:n], 10), spec(m[:n]-v[:n], 10)
        for w in sorted({t[0] for t in T}):
            L, S = [], []
            for t, *where in parts(T, w):
                u = usual.get((t[1], *where)) or usual.get((t[1], where[0], False)) or usual.get((t[1], "before", False)); k0, k1 = int((.8*t[2]+.2*t[3])*1000), int((.2*t[2]+.8*t[3])*1000)+1; r = HIGH if t[1] in "S Z SH CH JH F TH T K P".split() else LOW; S.append(dB(V[k0:k1][:, r].mean(1)).max()-dB(B[k0:k1][:, r].mean()))
                if u: L.append(((t[3]-t[2])*1000/u, t[1]))
            if L: rows.append((c, J["words"][w], any(abs(t[2]-x) < .03 for t in T if t[0] == w for x in MISSED[c]), min(L), min(S)))
    for what, g in (("shortest consonant, share of people's", lambda r: r[3][0]), ("singer over the band, dB", lambda r: r[4])):
        A, B = [g(r) for r in rows if r[2]], [g(r) for r in rows if not r[2]]; d, both, n = st.median(B)-st.median(A), A+B, 0; random.seed(1)
        for _ in range(5000): random.shuffle(both); n += st.median(both[len(A):])-st.median(both[:len(A)]) >= d
        print(f"{what}: {len(A)} misheard words, middle {st.median(A):.2f}; {len(B)} heard right, {st.median(B):.2f}; as far apart by chance: {n/5000:.4f}")
    print("under .4 of people's: misheard", [(r[0], r[1], r[3][1], round(r[3][0], 2)) for r in rows if r[2] and r[3][0] < .4], "right", [(r[0], r[1], r[3][1], round(r[3][0], 2)) for r in rows if not r[2] and r[3][0] < .4])
