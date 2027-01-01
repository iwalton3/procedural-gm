"""python3 -I experiments/made-up/sungtreble.py <people> <ours> [<table.json> ...]   do our singers have the treble of people who say the very same words? people: folder with <kind>-<line>/*.wav, made-up people speaking the lines of a song (voices.py with TEXTS); ours: folder with <kind>-<line>-<seed>.wav, dice singers of sung.mjs singing them. Six regions as in rasp.py, dB against the whole voice, people and ours, mean and spread between singers. With tables: people[].treble.want is moved by what is missing (levelled() in src/mouths.js); render again and repeat until it stays."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE]; PEO, OUR, TB = sys.argv[1], sys.argv[2], sys.argv[3:]; sys.argv = ["", "", ""]; import numpy as np, concurrent.futures as cf, subprocess
f_ = lambda v: " ".join(f"{q:6.1f}" for q in v)
def one(a):
    kind, f = a; os.environ["KIND"] = kind; import rasp; rasp.A.KIND = kind; r = np.array(rasp.one(f)[1]); return np.median(r[:, 1::3], 0) if len(r) > 5 else np.full(6, np.nan)
if __name__ == "__main__":
    G = {}
    for d in sorted(glob.glob(PEO+"/*-*/")): g = os.path.basename(d[:-1]); k = g.split("-")[0]; G[g] = ([(k, f) for f in sorted(glob.glob(d+"*.wav"))], [(k, f) for f in sorted(glob.glob(f"{OUR}/{g}-*.wav"))])
    os.environ["KIND"] = "warm"
    with cf.ProcessPoolExecutor(12, max_tasks_per_child=1, mp_context=__import__("multiprocessing").get_context("spawn")) as ex:
        L = [j for a, b in G.values() for j in a+b]; R = dict(zip(L, ex.map(one, L)))
    miss = {}; print(f"{'':16s}", "  0.1-0.5  -1.2   -2.5   -4     -6     -9 kHz")
    for g, (a, b) in G.items():
        P, O = np.array([R[j] for j in a]), np.array([R[j] for j in b]); miss.setdefault(g.split("-")[0], []).append(np.nanmean(P, 0)-np.nanmean(O, 0)); print(f"{g:8s} people ", f_(np.nanmean(P, 0)), " spread", f_(np.nanstd(P, 0)), f"\n{'':8s} ours   ", f_(np.nanmean(O, 0)), " spread", f_(np.nanstd(O, 0)))
    for t in TB:
        J = json.load(open(t))
        for k, m in miss.items(): w = J["people"][J["kinds"].index(k)]["treble"]; w["want"] = [round(x+y, 2) for x, y in zip(w["want"], np.mean(m, 0)[2:])]; print(k, "want", w["want"])
        json.dump(J, open(t, "w"), separators=(",", ":"))
