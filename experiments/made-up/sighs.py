"""KIND=high|warm|man MOUTHS=<table> [ROUNDS=n] python3 -I experiments/made-up/sighs.py <folder with <clip>.wav.json> <folder of the made-up people> <scratch> '<{"mouths": {"sigh": 1, ...}, "tune": {...}}>'   H, the short whisper: every clip that has one. Air and harmonics in 13 regions, people and ours, how much one H differs from the next, and whether ours differ in the same way as theirs. ROUNDS: sets <table>.sigh.<KIND>, the air of H against the voice that the same mouth would have. For the pool only."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from airs import *
ROUNDS = int(os.environ.get("ROUNDS", 0)); T0 = [-34, -24, -16, -14, -13, -11, -9, -7, -5, -3, -2, -2, -2]; VOICED = "M N NG L R W Y V DH Z ZH B D G JH".split()+list(A.VOW)
def has(n): return any(q == "HH" for m in json.load(open(f"{SAID}/{n}.json"))["notes"] for q, *_ in m["phones"])
db = lambda a, ax: 10*np.log10((10**(a/10)).mean(ax)); mid = slice(2, 8)
if __name__ == "__main__":
    F = [n for n in sorted(n[:-5] for n in os.listdir(SAID) if n.endswith(".wav.json") and os.path.exists(f"{FOLK}/{n[:-5]}")) if has(n)][:MANY]
    for r in range(ROUNDS+1):
        render(F)
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 9))) as ex: R = list(ex.map(job, F))
        P, O, H, HO = (np.concatenate([z[i] for z in R]) for i in range(4)); w = np.array([w for z in R for w in z[4]]); k = w[:, 1] == "HH"; P, O, H, HO, w = P[k], O[k], H[k], HO[k], w[k]; p, o = db(P[:, mid], 1), db(O[:, mid], 1); off = np.median(p, 0)-np.median(o, 0); print(f"round {r}: {len(F)} clips, {len(p)} H, air off by {np.sqrt((off**2).mean()):.1f} dB", flush=True)
        if r < ROUNDS: q = json.load(open(os.environ["MOUTHS"])); S = q.setdefault("sigh", {}); S[KIND] = [round(float(np.clip(v+.8*np.clip(d, -12, 12), -60, 12)), 1) for v, d in zip(S.get(KIND, T0), off)]; print("   ", *S[KIND], flush=True); json.dump(q, open(os.environ["MOUTHS"], "w"), separators=(",", ":"))
    row = lambda n, v, f="4.0f": print(f"  {n:34s}", " ".join(f"{x:{f}}" for x in v)); row("regions up to, kHz", np.array(ED[1:])/1000, "4.1f"); row("air, people", np.median(p, 0)); row("air, ours", np.median(o, 0)); row("harmonics, people", np.median(db(H[:, mid], 1), 0)); row("harmonics, ours", np.median(db(HO[:, mid], 1), 0))
    on = lambda x: x-x[:, 2:9].mean(1)[:, None]; a, b = on(p), on(o); row("one H from the next, people", a.std(0)); row("one H from the next, ours", b.std(0)); row("the same way? (correlation)", [np.corrcoef(a[:, j], b[:, j])[0, 1] for j in range(NB)], "4.1f")
    v = np.isin(w[:, 2], VOICED); print("  by tenths from its beginning to its end,", v.sum(), "after a voiced sound, dB")
    for n, x, s in (("air 1-5.6 kHz, people", P, slice(3, 9)), ("air 1-5.6 kHz, ours", O, slice(3, 9)), ("harmonics under 600 Hz, people", H, slice(0, 2)), ("harmonics under 600 Hz, ours", HO, slice(0, 2)), ("harmonics 1-4.5 kHz, people", H, slice(3, 8)), ("harmonics 1-4.5 kHz, ours", HO, slice(3, 8))): row(n, np.median(db(x[v][:, :, s], 2), 0))
