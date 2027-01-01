"""python3 -I tools/typical/ourtop.py w|m sung|spoken <our wav> ...   our own singers through the code of top.py, every file as one person, against people (docs/research/top.json): vowels in bands of 500 Hz, breath against pulses, how deeply it beats once and twice a turn. Ours only: of people it reads nothing but the pooled table."""
import sys; ARGS = sys.argv[1:]; sys.argv = ["", "none"]
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from top import *
import warnings; warnings.filterwarnings("ignore")
def job(a):
    f, sex, sung = a; N = good(notes(load(f), sex, sung)); return (f, len(N), spectrum(N)[0], breath(N, "a", 3)) if len(N) > 2 else (f, len(N), None, None)
if __name__ == "__main__":
    sex, sung = ARGS[0], int(ARGS[1] == "sung"); T = json.load(open(ROOT+"/docs/research/top.json"))["tables"][f"{'women' if sex == 'w' else 'men'}, {'sung' if sung else 'spoken'}"]
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 10))) as ex: X = [x for x in ex.map(job, [(f, sex, sung) for f in ARGS[2:]]) if x[2] is not None]
    S = np.array([x[2] for x in X]); print(len(X), "of ours,", sum(x[1] for x in X), "stretches; dB in 500 Hz bands from", FC[6]/1000-.25, "kHz"); mid = lambda v: np.array([np.nan if q is None else q[0] for q in v]); lohi = lambda v, j: np.array([np.nan if q is None else q[j] for q in v]); row = lambda n, v, f="5.0f": print(f"{n:24s}", " ".join(f"{q:{f}}" for q in v))
    P = T["spectrum"]; k = slice(6, 32); row("kHz", FC[k]/1000-.25, "5.1f"); row("people", mid(P)[k]); row(" lower quarter", lohi(P, 1)[k]); row(" upper quarter", lohi(P, 2)[k]); row("ours", np.median(S, 0)[k]); row(" ours minus people", (np.median(S, 0)-mid(P))[k], "+5.0f")
    if os.environ.get("LEAVE"): json.dump([[float(v) for v in FC], [float(v) for v in np.median(S, 0)-mid(P)]], open(os.environ["LEAVE"], "w"))
    print("regions from Hz".ljust(24), " ".join(f"{e:5d}" for e in ED[:NR])); g = lambda q: [np.nanmedian([np.nan if x[3][i] is None else q(x[3][i]) for x in X] or [np.nan]) for i in range(NR)]
    row("rest over pulses, people", mid(T["level of the rest against the partials, dB"])); row(" ours", g(lambda b: b["level"])); row("once a turn, people", mid(T["depth once a turn"]), "5.2f"); row(" ours", g(lambda b: abs(b["e"][0])), "5.2f"); row("twice, people", mid(T["depth twice a turn"]), "5.2f"); row(" ours", g(lambda b: abs(b["e"][1])), "5.2f")
