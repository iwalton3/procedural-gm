"""python3 experiments/breath/register.py   harmonics of a note against the real one (Iowa, ff), as realsolo.py counts it, dB: alone, and as one end of a phrase whose average is six semitones away. Files from register.mjs"""
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../../tools")); from realsolo import *
D = ROOT/"out/breath-reg"
def off(a, b): n = min(len(a["L"]), len(b["L"]), 20); u = (a["L"][:n] > -45) | (b["L"][:n] > -45); return float(np.abs(a["L"][:n]-b["L"][:n])[u].mean())
if __name__ == "__main__":
    real = {(i, key(p.name.split(".")[-3])): p for i in ("violin", "cello", "flute", "oboe", "clarinet", "trumpet", "horn") for p in (ROOT/"refs/iowa/orch").glob(PRE[i]+".*stereo.aif")}; J = [(p, *p.stem.split("_")) for p in sorted(D.glob("*.wav"))]; J = [j for j in J if (j[1], int(j[2])) in real]; R = sorted({(j[1], int(j[2])) for j in J})
    with ProcessPoolExecutor(4) as ex: ref = dict(zip(R, ex.map(analyse, [(real[r], r[1], None) for r in R]))); ours = list(ex.map(analyse, [(j[0], int(j[2]), None) for j in J]))
    G = {}; 
    for j, r in zip(J, ours): G.setdefault(j[1], {}).setdefault((j[3], j[4]), []).append((int(j[2]), off(ref[j[1], int(j[2])], r)))
    print(f"{'':10s}  alone | low end: today, own | high end: today, own")
    for i, g in G.items(): m = lambda *k: np.mean([v for _, v in g.get(k, [(0, np.nan)])]); print(f"{i:10s}  {m('alone','today'):5.1f} |        {m('low','today'):5.1f}  {m('low','own'):5.1f}  |        {m('high','today'):5.1f}  {m('high','own'):5.1f}")
