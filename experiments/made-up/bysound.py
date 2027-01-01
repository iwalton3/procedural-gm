"""KIND=.. TEXTS=<lines.json> MOUTHS=<table with who> python3 -I experiments/made-up/bysound.py <folder with the clips> <scratch of colour.py> [settings.json]   our engine says what the people in `who` said; sound by sound, how far ours is from them in seven regions, dB, voice against the whole voice of that moment: which sounds are wrong in the same way in everybody? Then the loudness of M, N, L, R ... against the vowels, theirs and ours without the loudness being copied."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = (sys.argv+["", "", "", ""])[1:4]; sys.argv = ["", "", ""]; import numpy as np, alike as A, beside as B, swap; import concurrent.futures as cf, multiprocessing as mp
fr = swap.fr; BD = [(150, 350), (350, 700), (700, 1200), (1200, 2000), (2000, 3000), (3000, 4500), (4500, 8000)]
def one(j):
    clip, said, ours, flat = j; T = json.load(open(said)); a, b, c = B.load(clip), B.load(ours), B.load(flat); n = min(len(a), len(b), len(c)); K = n//swap.HOP; at = np.arange(K)*swap.HOP/B.SR; f0 = np.clip(440*2**((np.interp(at, np.arange(len(T["pitch"]))*T["step"], T["pitch"])-69)/12), 70, 700); X, Y, Z = (swap.shape(v[:n], f0)*4.343 for v in (a, b, c)); band = lambda E: np.array([10*np.log10((10**(E[:, (fr >= p) & (fr < q)]/10)).sum(1)) for p, q in BD]).T; tot = lambda E: 10*np.log10((10**(E[:, fr < 9000]/10)).sum(1)); L = [p for q in T["notes"] for p in q["phones"]]; out = []; v = [(x, y) for p, x, y in L if p in A.VOW]
    ref = [np.median([t[int((x+y)/2*250)] for x, y in v if int((x+y)/2*250) < K]) for t in map(tot, (X, Z))]; bx, by, tx, ty, tz = band(X), band(Y), tot(X), tot(Y), tot(Z)
    for i, (p, x, y) in enumerate(L):
        s = slice(int((x+.25*(y-x))*250), max(int((x+.25*(y-x))*250)+1, int((x+.75*(y-x))*250)))
        if s.stop >= K: continue
        nose = any(L[k][0] in ("M", "N", "NG") for k in (i-1, i+1) if 0 <= k < len(L)); out.append((p, nose and p in A.VOW, *((by[s]-ty[s, None])-(bx[s]-tx[s, None])).mean(0), tx[s].mean()-ref[0], tz[s].mean()-ref[1]))
    return out
if __name__ == "__main__":
    CL, TMP, AS = ARG; as_ = json.load(open(AS)) if AS else {}; R = json.load(open(os.environ["MOUTHS"])); names = [n for n in R["who"] if n.startswith(A.KIND+"/") and os.path.exists(f"{TMP}/{n.split('/')[1]}.json")]; s = A.node("serve", A.KIND, stderr=-3); s.stdout.readline(); jobs = []
    for n in names:
        c = n.split("/")[1]; T = json.load(open(f"{TMP}/{c}.json")); T["flat"] = True; json.dump(T, open(f"{TMP}/{c}.flat.json", "w"))
        for src, o in ((f"{TMP}/{c}.json", f"{TMP}/b-{c}"), (f"{TMP}/{c}.flat.json", f"{TMP}/f-{c}")): s.stdin.write(json.dumps({"from": src, "out": o, "as": {**as_, "mouths": {"who": n, **as_.get("mouths", {})}}})+"\n"); s.stdin.flush(); q = s.stdout.readline().strip(); assert q == "done", q
        jobs.append((f"{CL}/{c}", f"{TMP}/{c}.json", f"{TMP}/b-{c}", f"{TMP}/f-{c}"))
    s.stdin.close()
    with cf.ProcessPoolExecutor(7, mp_context=mp.get_context("spawn")) as ex: O = [r for R_ in ex.map(one, jobs) for r in R_]
    print(A.KIND, len(names), "people. ours - theirs, dB, at", *[f"{p}-{q}" for p, q in BD], "| loudness against the vowels: theirs, ours")
    for g, f in [("vowels", lambda r: r[0] in A.VOW and not r[1]), ("beside M N", lambda r: r[1])]+[(p, lambda r, p=p: r[0] == p) for p in "M N L R W Y V DH Z IY IH EH AE AH AA AO UW EY AY OW ER".split()]:
        r = np.array([q[2:] for q in O if f(q)], float)
        if len(r) > 3: m = np.median(r, 0); print(f"  {g:10s} {len(r):4d} ", " ".join(f"{v:6.1f}" for v in m[:7]), f" | {m[7]:6.1f} {m[8]:6.1f}")
