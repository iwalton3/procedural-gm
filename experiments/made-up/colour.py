"""KIND=.. TEXTS=<lines.json> python3 -I experiments/made-up/colour.py <table.json with who, see table.py> <folder with the clips> <scratch> [rounds]   what our pulses, breath and folds add to the shapes of the table, on average over all people in `who` of this kind and all vowels: measured, and taken off in <table.json>.<kind>. merge=<table.json> puts the kinds together."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]
if sys.argv[1].startswith("merge="):
    f = sys.argv[1][6:]; R = json.load(open(f)); [R["people"][i].__setitem__("colour", json.load(open(f"{f}.{k}"))["people"][i]["colour"]) for i, k in enumerate(R["kinds"])]; json.dump(R, open(f, "w"), separators=(",", ":")); print("merged"); sys.exit()
TB, CL, TMP = (sys.argv+["", "", ""])[1:4]; rounds = int(sys.argv[4]) if len(sys.argv) > 4 else 2; sys.argv = ["", "", ""]; import numpy as np, contextlib, io, alike as A, beside as B, swap; import concurrent.futures as cf, multiprocessing as mp
fr = swap.fr; VOI = set("AA AE AH AO AY EH ER EY IH IY OW UH UW R L W Y".split()); lev = lambda Z: 10*np.log10((10**(Z[:, fr < 9000]/10)).sum(1)+1e-9)[:, None]
def off(j):
    clip, said, ours = j; T = json.load(open(said)); a, b = B.load(clip), B.load(ours); n = min(len(a), len(b)); K = n//swap.HOP; at = np.arange(K)*swap.HOP/B.SR; f0 = np.clip(440*2**((np.interp(at, np.arange(len(T["pitch"]))*T["step"], T["pitch"])-69)/12), 70, 700); on = np.zeros(K, bool); [on.__setitem__(slice(int(x*250), int(y*250)), True) for q in T["notes"] for p, x, y in q["phones"] if p in VOI]
    X, Y = swap.shape(a[:n], f0)*4.343, swap.shape(b[:n], f0)*4.343; d = ((Y-lev(Y))-(X-lev(X)))[on]; return d.mean(0), np.sqrt((d[:, (fr > 150) & (fr < 8000)]**2).mean())
if __name__ == "__main__":
    R = json.load(open(TB)); names = [n for n in R["who"] if n.startswith(A.KIND+"/") and os.path.exists(f"{CL}/{n.split('/')[1]}")]; os.makedirs(TMP, exist_ok=True); from phones import Model; M = Model(); mine = f"{TB}.{A.KIND}"; k = R["kinds"].index(A.KIND); kn = np.array(R["knots"])
    for n in names:
        with contextlib.redirect_stdout(io.StringIO()): T = A.read(f"{CL}/{n.split('/')[1]}", M)
        json.dump(T, open(f"{TMP}/{n.split('/')[1]}.json", "w"))
    with cf.ProcessPoolExecutor(7, mp_context=mp.get_context("spawn")) as ex:
        for r in range(rounds+1):
            json.dump(R, open(mine, "w"), separators=(",", ":")); s = A.node("serve", A.KIND, stderr=-3, env={**os.environ, "MOUTHS": mine}); s.stdout.readline(); jobs = []
            for n in names: c = n.split("/")[1]; s.stdin.write(json.dumps({"from": f"{TMP}/{c}.json", "out": f"{TMP}/{c}", "as": {"mouths": {"who": n}, "tune": {"murmur": {}, "much": {"K": .6}}}})+"\n"); s.stdin.flush(); q = s.stdout.readline().strip(); assert q == "done", q; jobs.append((f"{CL}/{c}", f"{TMP}/{c}.json", f"{TMP}/{c}"))
            s.stdin.close(); O = list(ex.map(off, jobs)); d = np.mean([o[0] for o in O], 0); g = (fr > 150) & (fr < 9000); d = d-d[(fr > 150) & (fr < 5000)].mean(); e = np.array([np.average(d[fr > 0], weights=np.exp(-(np.log2(fr[fr > 0]/f)/.3)**2)/fr[fr > 0]) for f in kn]); print(f"{A.KIND} round {r}: {len(names)} people, {np.mean([o[1] for o in O]):.2f} dB from each; tint {np.sqrt((d[g]**2).mean()):.2f} dB:", *e.round(1), flush=True)
            if r < rounds: R["people"][k]["colour"] = (np.array(R["people"][k]["colour"])-.85*np.where(kn < 150, 0, e)).round(2).tolist()
