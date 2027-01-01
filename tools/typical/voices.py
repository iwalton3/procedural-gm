"""python3 -I tools/typical/voices.py [all|<words>]: everything that the scripts about hearing measured, in one row a number: people (three groups of women, men), ours dry and in a made-up room, and how many spreads ours lie outside. all: every number, sorted by how clearly ours differ from all three groups; words: only numbers whose name has them. between: where ours lie between women and men. json: writes docs/research/hearing-voices.json, pooled, nothing for fewer than five singers."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hear import *; from picture import CF, NB, RATES; import effort, moves; import collections
GROUPS_ = ("pop", "covox", "trained", "pop men", "trained men", "radio", "found", "radio room", "found room", "radio men"); WORDS = "song"
def picture_votes():
    L = []
    for g, w, how, r in pickle.load(open(EAR/"picture.pkl", "rb")):
        if g.startswith("trained") and how != "song": continue
        for x in r:
            d = {}
            for q, v in x["s"].items():
                if v.shape == (NB,): d.update({f"{q} | {CF[b]:.0f} Hz": float(v[b]) for b in range(NB)})
                elif v.ndim == 2: d.update({f"rate x scale | {RATES[2+i]:g} a second, {('whole', 'halves', 'fifths', 'fine')[j]}": float(v[i, j]) for i in range(5) for j in range(4)})
                else: d[q] = float(v)
            L.append((g, w, x["key"], d))
    return votes(L)
def everything():
    """{part: {name: {group: {singer: number}}}}"""
    A = {"ear": picture_votes()}; N = pickle.load(open(EAR/"notes.pkl", "rb")); A["note"] = votes([(g, w, k, {q: v for q, v in d.items() if not isinstance(v, complex)}) for g, w, how, k, lev, ab, d in N if how in ("song", "middle") and 55 <= k <= 72]); S = pickle.load(open(EAR/"slopes.pkl", "rb"))
    for i, nm in enumerate(("effort", "height")): A[nm] = {q: {g: {str(j): a[i] for j, a in enumerate(S[g].get(q, []))} for g in S} for q in S["pop"]}
    A["high against low"] = effort.climb(N)
    if (EAR/"moves.pkl").exists():
        M = pickle.load(open(EAR/"moves.pkl", "rb")); A["held"] = M["held"]; A["borders"] = M["borders"]
        for nm, pts, part in (("s", moves.AT, "syllable"), ("ph", [f"{i+1}" for i in range(moves.PB)], "phrase")):
            for what, z in (("course", 0), ("differs", 1)): A[f"{part}, {what}"] = {f"{t} | {p}": {g: {w: float(v[z][i, j]) for w, v in S_.items()} for g, S_ in M["courses"][nm].items()} for i, t in enumerate(moves.TRACKS) for j, p in enumerate(pts)}
    if (EAR/"rest.pkl").exists():
        import rest; A["rest"] = rest.pooled(pickle.load(open(EAR/"rest.pkl", "rb")))
    return A
def row(v, dry=False):
    """dry: ours in a room do not count, for loudness, which was only changed on purpose in the dry ones"""
    q = {g: (quart(list(v.get(g, {}).values())), int(np.isfinite(list(v.get(g, {}).values())).sum()) if v.get(g) else 0) for g in GROUPS_}; d = {o: against(v, o) for o in ("radio", "found", "radio room", "found room")}; r = {o: rank(e) for o, e in d.items()}; sex = [effect(list(v.get(a, {}).values()), list(v.get(b, {}).values())) for a, b in (("pop", "pop men"), ("trained", "trained men"))]
    both = lambda a: float(np.sign(r[a])*min(abs(r[a]), abs(r[a+" room"]))) if r[a]*r[a+" room"] > 0 else 0.
    return dict(q=q, d=d, r=r, sure={o: r[o] if dry else both(o) for o in OUR}, sex=sex)
def show(part, nm, o):
    f = lambda z: "%8.2f [%7.2f,%7.2f]" % tuple(z) if z else " "*26
    print(f"{part}: {nm}"[:64].ljust(65)+" ".join(f(o["q"][g][0]) for g in ("pop", "covox", "trained", "radio", "found", "radio room", "found room"))+"  | radio %+.1f found %+.1f | w-m %+.1f %+.1f" % (o["sure"]["radio"], o["sure"]["found"], o["sex"][0][0], o["sex"][1][0]))
def save(T):
    """docs/research/hearing-voices.json: every number pooled, and the twelve of ear.py with what ear.py needs"""
    import hear, ear; sig = lambda x: float(f"{x:.3g}"); N, Z = {}, []
    for p, q, o in T:
        g = {k: [*map(sig, v[0]), v[1]] for k, v in o["q"].items() if v[0]}
        if len(g) > 1: N.setdefault(p, {})[q] = dict(g, outside=[round(o["sure"][x], 1) for x in OUR])
        if any((p, q) == t[:2] for t in ear.TWELVE): b = hear.SLOPE.get(q, (0, 64)) if p in ("note", "ear", "held", "borders") else (0, 64); Z.append(dict(part=p, name=q, says=next(t[2] for t in ear.TWELVE if t[:2] == (p, q)), per_semitone=b[0], base=b[1], people={k: g[k] for k in PEOPLE}, ours={k: g.get(k) for k in GROUPS_[5:9]}, outside={x: round(o["sure"][x], 2) for x in OUR}, men={k: g.get(k) for k in MEN}))
    Z.sort(key=lambda t: [k[:2] for k in ear.TWELVE].index((t["part"], t["name"]))); n = {g: max(o["q"][g][1] for *_, o in T) for g in GROUPS_}
    ear.FILE.write_text("{\n"+f'"what": {json.dumps("docs/research/hearing-voices.md says what this is. numbers: part, name, group: [middle, lower quartile, upper quartile, singers], one vote each singer, nothing for fewer than five; outside: spreads that the radio voice and the found voice lie outside of all three groups of women, dry and in a made-up room, 0 if inside")},\n"singers": {json.dumps(n)},\n"ten": [\n'+",\n".join(map(json.dumps, Z))+'],\n"numbers": {\n'+",\n".join(f'{json.dumps(p)}: {{\n'+",\n".join(f"{json.dumps(q)}: {json.dumps(v)}" for q, v in V.items())+"}" for p, V in N.items())+"}}\n"); print(len(Z), "of the twelve,", sum(map(len, N.values())), "numbers,", round(ear.FILE.stat().st_size/1000), "kB")
def between(T, least=1.2):
    """where ours lie between women (0) and men (1), on the numbers that separate the sexes by at least 1.2 spreads in the same direction in pop and among trained singers"""
    Q = []; pairs = (("pop", "pop men"), ("trained", "trained men"))
    for p, q, o in T:
        a, b = o["sex"][0][0], o["sex"][1][0]; g = lambda k: o["q"][k][0][0] if o["q"][k][0] else np.nan
        if np.isfinite(a*b) and a*b > 0 and min(abs(a), abs(b)) >= least: Q.append((min(abs(a), abs(b)), f"{p}: {q}", [float(np.mean([(g(x)-g(w))/(g(m)-g(w)) for w, m in pairs])) for x in ("covox", "radio", "found", "radio room", "found room")], [g(k) for z in pairs for k in z]+[g("radio"), g("found")]))
    A = np.array([z[2] for z in Q]); print(len(Q), "numbers separate women from men; middle place of CoVox women, radio, found, both in a room:", np.nanmedian(A, 0).round(2), " share of them beyond the half way to men:", np.nanmean(np.where(np.isfinite(A), A > .5, np.nan), 0).round(2)); print("number".ljust(62)+"spreads  women, men (pop)  women, men (trained)  radio  found")
    for s, q, z, v in sorted(Q, key=lambda z: -z[0]): print(q[:60].ljust(62)+f"{s:.1f}   "+"  ".join(f"{x:.2f}" for x in v)+f"   place {z[1]:+.2f} {z[2]:+.2f}")
if __name__ == "__main__":
    want = " ".join(sys.argv[1:]) or "all"; A = everything(); T = [(p, q, row(v, p == "effort")) for p, V in A.items() for q, v in V.items()]
    if want in ("json", "between"): (save if want == "json" else between)(T); sys.exit()
    print(len(T), "numbers"); print(" "*65+" ".join(f"{g:>26s}" for g in ("pop", "covox", "trained", "radio", "found", "radio room", "found room")))
    if want == "all": T.sort(key=lambda t: -max(abs(t[2]["sure"]["radio"]), abs(t[2]["sure"]["found"]))); T = T[:120]
    else: T = [t for t in T if re.search(want, f"{t[0]}: {t[1]}")]
    for t in T: show(*t)
