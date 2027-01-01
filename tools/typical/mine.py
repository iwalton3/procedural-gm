"""python3 tools/typical/mine.py <folder ours-...> [more folders]: only our own voices (made by ours.mjs and ours-words.mjs), on the yardstick of the scripts beside this one, next to the pooled medians of docs/research/typical-singing.md.
For whoever builds voices: it opens no recording and nothing about single singers. A folder whose name has "words" in it is measured for consonants, the others for everything else."""
import sys; ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]
from voice import *; import colour, joins, phrases, consonants
m = lambda a: float(np.median(a)) if len(a) else float("nan"); f = lambda v, d=1: "-" if v != v else f"{v:.{d}f}"
def song(p): return colour.job(p), joins.job(p), phrases.job(p)
def rows(R):
    C, J, P = [[r[i] for r in R if r[i]] for i in range(3)]; per = lambda A, g: m([v for r in A if (v := g(r)) == v and v is not None]); held = lambda k: per(C, lambda r: m([h[k] for h in r["held"] if h.get(k) is not None])); notes = lambda g, lo=0, hi=200: per(C, lambda r: m([g(n) for n in r["notes"] if lo-.5 <= n[0] < hi-.5]))
    j = lambda kind, k, cls: per(J, lambda r: m([float(h[k]) for h in r[kind] if h.get(k) is not None and h["cls"] == cls])); size = lambda lo, hi: per(J, lambda r: m([h["slide"] for q in ("held", "new") for h in r[q] if h.get("slide") is not None and h["cls"] in (None, "soft") and lo <= abs(h["step"]) < hi])); con = lambda q, i: per(J, lambda r: m([c[i] for c in r["cons"] if c[0] in q and c[i] is not None]))
    pct = lambda r: float(np.subtract(*np.percentile([n[1] for n in r["notes"]], [90, 10]))); spread = lambda r: (lambda v: float(np.percentile(v, 75)/max(5, np.percentile(v, 25))) if len(v) > 5 else float("nan"))([h["slide"] for q in ("held", "new") for h in r[q] if h.get("slide") is not None and h["cls"] in (None, "soft")]); ph = lambda k, w: per(P, lambda r: m([h[k] for h in r[w] if h.get(k) is not None]))
    yield from (("2nd partial, B3-D4", "-4.9", notes(lambda n: n[4]-n[3], 59, 63), 1), ("  D#4-F#4", "-3.7", notes(lambda n: n[4]-n[3], 63, 67), 1), ("  G4-A#4", "-4.2", notes(lambda n: n[4]-n[3], 67, 71), 1), ("  B4-D5", "-9.1", notes(lambda n: n[4]-n[3], 71, 75), 1), ("3rd partial, B3-D4", "-13", notes(lambda n: n[5]-n[3], 59, 63), 1))
    for i, (n, w) in enumerate((("0.25-0.5 kHz", "-4"), ("0.5-1", "-6"), ("1-2", "-15 (studio -10)"), ("2-3", "-24 (-20)"), ("3-4.5", "-25 (-20)"), ("4.5-7", "-33 (-29)"), ("7-10", "-41 (-32)"))): yield n, w, notes(lambda x, i=i: x[8+i], 55, 67), 0
    yield from (("loudest over quietest tenth", "7.5", per(C, pct), 1), ("step 1-2 semitones, ms", "50", size(.9, 2.5), 0), ("  3-4", "75", size(2.5, 4.5), 0), ("  5-9", "102", size(4.5, 9), 0), ("  upper over lower quartile", "1.95", per(J, spread), 2), ("past the note, held, cents", "36", j("held", "over", None), 0), ("  new, soft", "37", j("new", "over", "soft"), 0), ("dip held, dB", "1.4", j("held", "dip", None), 1), ("dip new M N L R W", "2.7", j("new", "dip", "soft"), 1),
        ("L depth, dB", "6-8", con("L", 3), 0), ("R", "3-4", con("R", 3), 0), ("M N", "7-13", con(("M", "N"), 3), 0), ("W", "10-14", con("W", 3), 0), ("S gap, ms", "150", con("S", 2), 0), ("voiced share", ".80", per(J, lambda r: r["voiced"]), 2), ("within 6 dB, syllables over .5 s", ".73", per(J, lambda r: m([s[2] for s in r["syl"] if s[0] > .5])), 2),
        ("neighbours 5-10 in step", ".16-.27", held("pair_mid"), 2), ("partials wander 2-4", "1.3-1.9", held("wander_low"), 1), ("  5-10", "2.6-3.8", held("wander_mid"), 1), ("  11-20", "4.0-4.8", held("wander_top"), 1), ("voice over noise 0-1 kHz", "39", held("hnr0"), 0), ("  1-2", "21-25", held("hnr1000"), 0), ("  2-4", "17-19", held("hnr2000"), 0), ("  4-7.5", "12-13", held("hnr4000"), 0), ("jitter, %", ".13", held("jitter"), 3), ("shimmer, dB", ".12", held("shimmer"), 2), ("pitch moves, cents", "13", held("pitchmove"), 0), ("vowel begin to end, dB", "2.7", held("vowelmove"), 1),
        ("spacing, Hz", "1159", per(C, lambda r: r.get("spacing", float("nan"))), 0), ("voice over breath 1.5-5k", "7.2", per(C, lambda r: r["breath"] or float("nan")), 1), ("slope 0.5-6k", "-10.8", per(C, lambda r: r["slope"]), 1),
        ("start 50 cents low", ".59", per(P, lambda r: float(np.mean([h["pitch"] < -50 for h in r["starts"] if h.get("pitch") is not None])) if any(h.get("pitch") is not None for h in r["starts"]) else float("nan")), 2), ("start -20 to -3 dB, ms", "25", ph("soft", "starts"), 0), ("end, ms", "85-127", ph("to20", "ends"), 0), ("last note loses, dB", "-7", ph("decline", "ends"), 1), ("rests with a breath", ".75", per(P, lambda r: r["share"] if r["share"] is not None else float("nan")), 2), ("breath, s", ".43", ph("len", "breaths"), 2), ("breath, dB", "-27", ph("all", "breaths"), 0))
def cons(R):
    D = [h for r in R if r for h in r]; W = {"K": ("59", "-8"), "T": ("70", "-9"), "CH": ("101", "-6"), "SH": ("140", "-4"), "S": ("152", "-7")}
    for c, (t, p) in W.items():
        k = "vot" if c in ("K", "T", "CH") else "hiss"; g = lambda q: m([h[q] for h in D if h["c"] == c and h.get(q) is not None]); yield f"{c} {'burst to voice' if k == 'vot' else 'hiss'}, ms", t, g(k), 0; yield "  loudest against the vowel", p, g("peak"), 0
        if c in ("K", "T", "CH"): yield "  noise after the burst", {"K": "-15", "T": "-16", "CH": "-7"}[c], g("afterlevel"), 0
    b = [h["bands"] for h in D if h["c"] == "CH"]; yield "CH burst at 2-3 kHz", "8 under what it was", m([x[2] for x in b]), 0
if __name__ == "__main__":
    out = {}
    with cf.ProcessPoolExecutor(12) as ex:
        for d in ARGS: d = pathlib.Path(d); F = [str(p) for p in sorted(d.glob("*.wav"))]; w = "words" in d.name; out[d.name.replace("ours-", "")] = list((cons if w else rows)(list(ex.map(consonants.job if w else song, F))))
    for kind in (False, True):
        T = {k: v for k, v in out.items() if ("words" in k) == kind}
        if not T: continue
        print(f"\n{'':34s}{'people':>18s}"+"".join(f"{k[:11]:>12s}" for k in T))
        for i, (n, who, _, d) in enumerate(next(iter(T.values()))): print(f"{n:34s}{who:>18s}"+"".join(f"{f(v[i][2], d):>12s}" for v in T.values()))
