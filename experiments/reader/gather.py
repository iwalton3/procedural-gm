"""python3 -I experiments/reader/gather.py <scratch folder> <part> <of> [seeds, 20]   many readings of ordinary texts by the small network and by the older rules, for fit.py: <scratch>/set-<part>.pkl. ARCHIVE=<refs/archive-2026-12/networks> for the texts: 1,000 of those the network learned from (900 of them as they are, 300 made out of two or three), 300 it never saw (every tenth was held back), and ordinary.json, which is of another kind. About ten minutes for each of five parts"""
import sys, os, json, pickle, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, lab
OUT, part, of = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); seeds = int((sys.argv+[20])[4]) if len(sys.argv) > 4 else 20
def sets():
    """[(which, text, its number in the archive)]"""
    T = json.load(open(lab.ARCHIVE+"/texts.json")); r = np.random.default_rng(7); a = [i for i in range(len(T)) if i % 10 != 3]; b = [i for i in range(len(T)) if i % 10 == 3]; r.shuffle(a); r.shuffle(b); L = [("learn", T[i], int(i)) for i in a[:900]]; q = a[900:1700]
    for k in range(300): n = 2+k % 2; g, q = q[:n], q[n:]; L.append(("learn", " ".join(T[i]+("" if T[i][-1] in ".!?…\"" else ".") for i in g), -1))
    return L+[("held", T[i], int(i)) for i in b[:300]]+[("own", t, -1) for t in json.load(open(HERE+"/ordinary.json"))]
if __name__ == "__main__":
    S = [s for k, s in enumerate(sets()) if k % of == part]; T = lab.texts([t for _, t, _ in S]); Y, who = [], []
    for a in range(0, len(T), 40): y, w = lab.read(T[a:a+40], seeds=seeds, seed=1000*part+a); Y += [v.astype(np.float16) for v in y]; who += list(w)
    f = f"{OUT}/older-{part}"; json.dump([t for _, t, _ in S], open(f+".json", "w")); subprocess.run(["node", HERE+"/older.mjs", f+".json", f+".out", "20"], check=True); O = [np.array(o, np.float32) for o in json.load(open(f+".out"))]; os.remove(f+".json"); os.remove(f+".out")
    pickle.dump(dict(S=S, W=[t.W for t in T], Y=Y, who=who, old=O), open(f"{OUT}/set-{part}.pkl", "wb")); print(part, len(S), "texts")
