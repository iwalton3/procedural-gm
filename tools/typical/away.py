"""python3 -I tools/typical/away.py <folder of ours-now.mjs> [--json]: what gives our voices away (docs/research/looking-at-voices.md), one line each: people, CoVox, ours, and by how many spreads ours is off (1 spread: two thirds of the singers are within). Needs docs/research/looking-at-voices.json, never a recording. --json: one line for every voice.
python3 -I tools/typical/away.py people [name=<folder of ours-now.mjs or ours-scales.mjs> ...]: measures the people again (needs refs/) and, for the table of vowels, folders of ours; writes that file: middle, quartiles and number of singers, nothing for fewer than five."""
import sys, os; ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gives_away import *; FILE = ROOT/"docs/research/looking-at-voices.json"; CLASS = dict(IY="ee", i="ee", EH="eh", e="eh", AA="ah", a="ah", OW="oh", o="oh", UW="oo", u="oo"); VOWELS = ["ee", "eh", "ah", "oh", "oo"]; REG = [(55.5, 59.5, "G#3-B3"), (59.5, 63.5, "C4-D#4"), (63.5, 67.5, "E4-G4"), (67.5, 71.5, "G#4-B4"), (71.5, 76.5, "C5-E5")]
LOSS, MUTE = {"T", "K", "P", "S", "SH", "F", "TH", "CH", "HH", "TS"}, {"B", "D", "G", "V", "Z", "DH", "JH", "ZH"}
# (number of the list, what, its name among the numbers, digits)
ITEMS = [(1, "voice over noise 1-2 kHz, dB", "voice over noise 1-2 kHz", 0), (1, "noise 5-7.5 over 1-2 kHz, dB", "noise: 5-7.5 kHz over 1-2 kHz, dB", 0), (1, "5-8 kHz of all, dB", "top of all", 0), (2, "colour, start against end of a note, dB", "colour, start against end of a note, dB", 1), (2, "pitch stands, share of the time", "pitch stands (under 2 semitones/s), share", 2), (3, "share of a phrase within 3 dB of its loudest", "within 3 dB of the loudest, share of a phrase", 2), (3, "loud third over soft third, dB", "loud third over soft third, dB", 1)]
ITEMS += [(3, f"1 dB louder {say}: {b} kHz gains, dB", f"{nm} {k}", 2) for nm, say in (("same vowel", "from note to note"), ("any vowel", "any vowel"), ("inside", "inside a note")) for k, b in (("low", "0-1"), ("mid", "1-2.5"), ("high", "2.5-5"), ("top", "5-8"))]+[(4, "2.5-5 over 1-2.5 kHz, dB", "2.5-5 over 1-2.5 kHz", 1), (4, "2.5-5 kHz of all, dB", "high of all", 1)]
ITEMS += [(5, "voice goes, sound known: before T K P S F .., ms", "fall loss voice", 0), (5, "1-5 kHz goes, sound known: before B D G V Z, ms", "fall mute mouth", 0), (5, "voice goes, by ear: it stops, ms", "voice goes before a consonant, -3 to -15 dB, ms", 0), (5, "1-5 kHz goes, by ear: the voice sounds on, ms", "fall on mouth", 0), (5, "phrase end: loudness lost, dB", "end: loudness lost from .3 to .06 s before the voice stops, dB", 1), (5, "phrase end: pitch moves, cents", "end: pitch in the last 50 ms moves, cents", 0)]
ITEMS += [(6, "treble trembles, all together, dB", "treble trembles, all together, dB", 2), (6, "neighbours in step", "neighbours in step", 2), (6, "loudness trembles at 6-20 Hz, dB", "loudness trembles at 6-20 Hz, dB", 2)]+[(7, f"1st over 3rd partial, {b}, dB", f"1st over 3rd {b}", 0) for *_, b in REG]+[(7, f"1st over 2nd partial, {b}, dB", f"1st over 2nd {b}", 0) for *_, b in REG]+[(8, "1-2.5 kHz in M N against the vowels, dB", "mid in MN against the vowels, dB", 0)]
# the voice's own drop: how long from -3 to -15 dB, against the .1 s before; None if it does not drop that far
def fall(L, m):
    w = L[max(0, m-ms(.25)):m+1]
    if len(w) < ms(.12): return None
    top = smooth(w, .03).max(); e = np.flatnonzero(w > top-15)
    if not len(e) or top-L[m] < 16: return None
    e = e[-1]; base = np.median(w[max(0, e-ms(.15)):max(1, e-ms(.04))]); a = np.flatnonzero(w[:e+1] > base-3)
    if not len(a) or base-L[m] < 16: return None
    b = np.flatnonzero(w[a[-1]:] < base-15); return float(b[0]/FR*1000) if len(b) else None
def ends(T):
    """[(s, loss or mute)]: a consonant right after a vowel, where we know what is sung: ours from the engine, people from letters whose sound nobody doubts"""
    S = T["S"] or []; out = []
    if T["how"] == "ours":
        for u, w in zip(S, S[1:]):
            c = w[4].split()[0] if w[4] else ""
            if u[2] and not w[2] and u[1]-u[0] > .1 and w[0]-u[1] < .03 and c in LOSS | MUTE: out.append((w[0], "loss" if c in LOSS else "mute"))
        return out
    if T["how"] != "letters" or not english(T["path"]): return out
    i = 0
    while i < len(S):
        j = i
        while j < len(S) and (S[j][1].isalpha() or S[j][1] == "'"): j += 1
        w = "".join(s[1] for s in S[i:j])
        for k in range(len(w)):
            c, nx, pv = w[k], w[k+1:k+2], w[k-1:k] or (S[i-2][1] if i > 1 else "")
            if pv not in tuple("AIOUE") or S[i+k][2] < .6 or pv == "E" and (len(w[:k]) > 2 or not k) or w in ("IS", "WAS", "HIS", "AS", "HAS", "THESE", "THOSE", "BECAUSE", "OF", "KNOW", "KNOWS", "KNEW") or i+k and S[i+k][0]-S[i+k-1][0] > .6: continue
            if c in "KPF" or c == "C" and nx not in ("I", "E") or c == "T" and nx not in tuple("HTAEIOUYL") or c == "S" and (not k or nx in tuple("ST")): out.append((S[i+k][0], "loss"))
            elif c in "BVZ" or c in "DG" and nx != "H" and not (c == "G" and nx == "N"): out.append((S[i+k][0], "mute"))
        i = max(j, i+1)
    return out
def vowel(T, a, b, name=""):
    """ee, eh, ah, oh or oo, or None: from the engine, from the file's name (scales) or from words whose vowel nobody doubts"""
    if name: return name
    a, b = a/FR, b/FR
    if T["how"] == "ours":
        o = max(((min(b, s[1])-max(a, s[0]), next((CLASS[x] for x in s[4].split() if x in CLASS), None)) for s in T["S"] if s[2]), key=lambda x: x[0], default=(0, None)); return o[1] if o[0] > .6*(b-a) else None
    v = {q for t, q in T.get("words", []) if a-.1 <= t < b}; return v.pop() if len(v) == 1 else None
def words(S):
    import spelled as W; V = []; i = 0; say = dict(i="ee", e="eh", a="ah", o="oh", u="oo")
    while i < len(S):
        j = i
        while j < len(S) and (S[j][1].isalpha() or S[j][1] == "'"): j += 1
        w = "".join(s[1] for s in S[i:j])
        if w in W.HOW and min((s[2] for s in S[i:j]), default=0) > .4: V.append((S[i+W.AT.get(w, next(n for n, l in enumerate(w) if l in "AEIOU" or l == "Y" and n))][0], say[W.HOW[w]]))
        else: V += [(s[0], None) for s in S[i:j] if s[1] in "AEIOUY"]
        i = max(j, i+1)
    return V
def heard(p, scale=""):
    """one recording, of people or ours: numbers, the notes with their first partials and vowel, the notes with their loudness"""
    import same; T = Take(p); j = pathlib.Path(p).with_suffix(".json") if ".zip/" not in str(p) else None; T = dict(path=str(p), x=T.x, f=T.f, v=T.v, E=T.E, c=T.c, N=T.N, J=T.J, ref=T.ref, how=None, S=None)
    if j and j.exists():
        S = json.loads(j.read_text()).get("sounds")
        if S: T.update(how="ours", S=[(a, b, v, k, s.strip()) for a, b, v, k, _, s in S])
    elif j and "covox" not in str(p): how, S = sounds(p); T.update(how=how, S=S); T["words"] = words(S) if how == "letters" and english(p) else []
    keep = {}; R = numbers(T, keep) if len(T["N"]) else {}; n = len(T["f"]); x = T["x"]; L = {"voice": level(x, 80, 1000, 220)[:n], "mouth": level(x, 1000, 5000, 220)[:n]}
    for t, c in ends(T):
        i = ms(t); w = slice(max(0, i-ms(.05)), min(n, i+ms(.12)))
        for k in L if i > ms(.3) and i+ms(.15) < n else []: m = w.start+int(np.argmin(L[k][w])); d = fall(L[k], m); R.setdefault(f"fall {c} {k}", []).extend([d] if d is not None else [])
    # the voice sounds on and the mouth shuts
    M = L["mouth"]; q = smooth(M, .015); i = ms(.2)
    while i < n-ms(.2):
        if T["v"][i-ms(.15):i+ms(.12)].all() and q[i] == q[i-ms(.06):i+ms(.06)].min() and q[i-ms(.2):i].max()-q[i] > 18 and q[i:i+ms(.2)].max()-q[i] > 14:
            d = fall(M, i); R.setdefault("fall on mouth", []).extend([d] if d is not None else []); i += ms(.1)
        i += 1
    return dict(R=R, tone=[(t[0]+69, vowel(T, t[6], t[7], scale), t[2], t[3]) for t in keep.get("tone", [])], loud=[(*(q-m for q, m in zip(t[:6], np.median(np.array(keep["loud"])[:, :6], axis=0))), vowel(T, t[6], t[7], scale)) for t in keep.get("loud", [])], inside=[z-z.mean(0) for z in keep.get("inside", [])])
def together(P, least=3):
    """one singer from all their recordings: {name: value}, {(which partial, band, vowel): value}. least: how often something has to be seen; once in CoVox, whose women sing 20 s each"""
    R = {}; [R.setdefault(k, []).extend(a) for p in P for k, a in p["R"].items()]; o = {k: float(np.mean(a) if "share" in k else np.median(a)) for k, a in R.items() if len(a) >= (1 if re.search("whole singer|share|third|notes", k) else least)}; fit = lambda Z, A, nm: [o.__setitem__(f"{nm} {b}", float(np.linalg.lstsq(np.c_[Z[:, 1], A], Z[:, 2+i], rcond=None)[0][0])) for i, b in enumerate(BANDS)]
    for nm, Q in (("any vowel", [t for p in P for t in p["loud"]]), ("same vowel", [t for p in P for t in p["loud"] if t[6]])):      # one line through all notes; the note's height, and in the second the vowel, are held equal
        Z = np.array([t[:6] for t in Q]); U = [v for v in VOWELS if sum(t[6] == v for t in Q) >= 3]; k = np.array([t[6] in U for t in Q], bool) if nm[0] == "s" else np.ones(len(Q), bool)
        if k.sum() >= 12: fit(Z[k], np.c_[Z[k, 0], np.array([[t[6] == v for v in U] for t in Q], float)[k] if nm[0] == "s" else np.ones(k.sum())], nm)
    Z = [z for p in P for z in p["inside"]]
    if len(Z) >= 6: Z = np.concatenate(Z); fit(np.c_[Z[:, :1], Z], np.zeros((len(Z), 1)), "inside")
    V = {}; tone = [t for p in P for t in p["tone"]]
    for a, b, nm in REG:
        for h, k in (("2nd", 2), ("3rd", 3)):
            for v in ["", *VOWELS]:
                q = [t[k] for t in tone if a <= t[0] < b and (not v or t[1] == v)]
                if len(q) >= (2 if v else 3): (V if v else o)[(h, nm, v) if v else f"1st over {h} {nm}"] = float(np.median(q))
    return o, V
def pooled_(a, d=3): return [round(float(np.median(a)), d), *[round(float(np.percentile(a, q)), d) for q in (25, 75)], len(a)] if len(a) >= 5 else None
def job_(a):
    try: return heard(*a)
    except Exception as e: return dict(R={}, tone=[], loud=[], inside=[], error=repr(e))
def everyone(F, procs=6):
    """F: [(group, singer, path, vowel)] -> {group: {singer: (numbers, vowels)}}"""
    with cf.ProcessPoolExecutor(procs) as ex: H = list(ex.map(job_, [(str(f[2]), f[3]) for f in F]))
    bad = [h["error"] for h in H if "error" in h]; bad and print(len(bad), "could not be read:", set(bad), file=sys.stderr); G = {}
    for f, h in zip(F, H): G.setdefault(f[0], {}).setdefault(f[1], []).append(h)
    return {g: {w: together(P, 1 if g == "covox" else 3) for w, P in W.items()} for g, W in G.items()}
kind = lambda p: p.stem.rsplit("-", 1)[0]
def table(W): return {h: {b: {v: q for v in VOWELS if (q := pooled_([V[h, b, v] for _, V in W.values() if (h, b, v) in V], 1))} for *_, b in REG} for h in ("2nd", "3rd")}
if __name__ == "__main__" and ARGS and ARGS[0] == "people":
    import same; say = dict(i="ee", e="eh", a="ah", o="oh", u="oo"); F = [("covox" if "covox" in w else "first", w, p, "") for g, w, p in women() if g == "real"]+[("classical", w, p, say[v]) for w, how, v, p in same.vocalset() if w[0] == "f" and v and how in ("straight", "vibrato") and re.search("/(scales|arpeggios)/", str(p))]
    for a in ARGS[1:]: nm, d = a.split("="); F += [(f"{nm}: {kind(pathlib.Path(p.stem.split('_')[0]))}", p.stem.split("_")[0], p, say.get(p.stem.split("_")[1], "") if "_" in p.stem else "") for p in sorted(pathlib.Path(d).glob("*.wav")) if "known" not in p.stem]
    G = everyone(F); J = dict(what="middle, lower and upper quartile over singers, one vote each, and how many singers; nothing for fewer than five. first: women singing pop, amateurs and students. covox: trained women singing pop. classical: trained women singing scales on one vowel (VocalSet). See looking-at-voices.md, tools/typical/away.py", people={g: {n: q for _, n, k, _ in ITEMS if (q := pooled_([o[k] for o, _ in G[g].values() if k in o]))} for g in ("first", "covox")}, vowels={g: table(W) for g, W in G.items() if g != "covox"})
    FILE.write_text(json.dumps(J, indent=0).replace("\n", " ").replace("}, ", "},\n")); print(FILE, {g: len(W) for g, W in G.items()})
elif __name__ == "__main__":
    quiet = "--json" in ARGS; F = [p for a in ARGS if a != "--json" for p in sorted(pathlib.Path(a).glob("*.wav"))]; P = json.loads(FILE.read_text())["people"]; G = everyone([(kind(p), p.stem, p, "") for p in F]); off = lambda v, q: (v-q[0])/max((q[2]-q[1])/1.349, 1e-3) if q else None
    if quiet:
        for g, W in G.items():
            for w, (o, V) in W.items(): print(json.dumps(dict(voice=w, values={n: round(o[k], 3) for _, n, k, _ in ITEMS if k in o}, off={n: [round(off(o[k], P[g][n]), 2) if n in P[g] else None for g in ("first", "covox")] for _, n, k, _ in ITEMS if k in o}, vowels={" ".join(k): round(v, 1) for k, v in V.items()})))
    else:
        s = lambda q, d: f"{q[0]:.{d}f} [{q[1]:.{d}f}, {q[2]:.{d}f}]" if q else "-"; print(" "*61+f"{'people':>21}{'CoVox':>21}"+"".join(f"{g+' ('+str(len(W))+')':>14}{'off':>12}" for g, W in G.items()))
        for i, n, k, d in ITEMS:
            print(f"{i}  {n:58}{s(P['first'].get(n), d):>21}{s(P['covox'].get(n), d):>21}"+"".join(f"{np.median(a):14.{d}f}"+f"{' / '.join(f'{off(np.median(a), q):+.1f}' if (q := P[g].get(n)) else '-' for g in ('first', 'covox')):>12}" if (a := [o[k] for o, _ in W.values() if k in o]) else f"{'-':>14}{'':>12}" for W in G.values()))
        Q = json.loads(FILE.read_text())["vowels"]; T = {g: table(W) for g, W in G.items()}; m = lambda q: f"{q[0]:.0f}" if q else "-"
        print("\n7  by vowel, dB: people / classical / "+" / ".join(T)+f"\n{'':30}"+"".join(f"{v:>{14+6*len(T)}}" for v in VOWELS))
        for h in ("3rd", "2nd"): [print(f"   1st over {h} partial, {b:8}"+"".join(f"{' / '.join(m(D[h][b].get(v)) for D in (Q['first'], Q['classical'], *T.values())):>{14+6*len(T)}}" for v in VOWELS)) for *_, b in REG]
