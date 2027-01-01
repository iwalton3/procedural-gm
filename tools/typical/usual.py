"""python3 -I tools/typical/usual.py <folder or files> [--json]: is a voice of ours usual or unusual among women (and men) who sing? Reads the wavs of ours-now.mjs (any dry solo voice of 20 s or more will do; the .json beside it says which vowel is sung when, without it R1 and R2 are left out), and docs/research/usual.json, never a recording.
For each voice: how many percent of real women lie nearer to the middle, whether it is nearer to women or to men, and what is off, in spreads (1 spread: two thirds of real singers are within). At the end one line of JSON a voice; with --json only those."""
import sys, os; ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vector import *
M = json.loads(USUAL.read_text()); G_, TEMPLATE = np.array(M["template"][0]), np.array(M["template"][1]); assert M["traits"] == TRAITS
BETWEEN = (np.array([t["centre"] for t in M["women"]["traits"]]), np.array([t["centre"] for t in M["men"]["traits"]]), np.array(M["between"]["spread"]), np.array(M["between"]["correlation"]))
MODEL = {g: (np.array([t["centre"] for t in M[g]["traits"]]), np.array([t["spread"] for t in M[g]["traits"]]), np.array(M[g]["correlation"])) for g in ("women", "men")}
def percent(d, g="women"): q = {float(k): v for k, v in M[g]["distance"].items()}; return float(np.interp(d, [0, *q.values(), 2*q[99.0]], [0, *q.keys(), 100])) if d == d else None
def vowels_of(p, z):
    j = pathlib.Path(p).with_suffix(".json")
    if not j.exists(): return {}
    S = [(s[0], s[1], next((CLASS[x] for x in s[5].split() if x in CLASS), None)) for s in json.loads(j.read_text()).get("sounds", []) if s[2]]; out = {}
    for k in range(int(z["n"])):
        i = z[f"i{k}"]; a, b = i[0]+i[2], i[0]+i[3]; o = max(((min(b, t1)-max(a, t0), v) for t0, t1, v in S), key=lambda x: x[0], default=(0, None))
        if o[1] and o[0] > .6*(b-a): out[str(k)] = o[1]
    return out
def measure(p):
    """one voice: {trait: value}, or None if it sings too little"""
    z = notes_of(p)
    if not z: return None
    e = envelope(z); H = hisses.job(("", "", pathlib.Path(p))) or []; j = pathlib.Path(p).with_suffix(".json"); S = [s for s in json.loads(j.read_text()).get("sounds", []) if s[5] in ("S", "Z")] if j.exists() else None
    if S: H = [h for h in H if any(a-.02 < h["t"] < b+.02 for a, b, *_ in S)]                    # where we know what is sung only S and Z, as most of what people hiss like that is
    r = raw([(z, H, vowels_of(p, z), "")], 2**slide(TEMPLATE, e[0])[1] if e else 1.)
    return {g: traits_of(r, {"per octave": {t["trait"]: t["per_octave"] for t in M[g]["traits"]}, "vowels": {v: np.array(x) for v, x in M["vowels"].items()}}) for g in ("women", "men")} if r else None
def judge(p):
    v = measure(p); name = pathlib.Path(p).stem
    if not v: return dict(voice=name, error="too few notes")
    o = dict(voice=name)
    for g in ("women", "men"): x = np.array([v[g][t] for t in TRAITS]); m, s, C = MODEL[g]; d = far(x, m, s, C, CORE); o[g] = dict(distance=round(d, 3), percentile=round(percent(d, g), 1), off={t: round(float((x[j]-m[j])/s[j]), 2) for j, t in enumerate(TRAITS) if np.isfinite(x[j])}) if d == d else None
    o["side"] = round(side(np.array([v["women"][t] for t in TRAITS]), *BETWEEN), 2); o["nearer_to"] = "women" if o["side"] > 0 else "men"; o["values"] = {t: round(float(v["women"][t]), 4) for t in TRAITS if np.isfinite(v["women"][t])}; return o
if __name__ == "__main__":
    quiet = "--json" in ARGS; F = [q for a in ARGS if a != "--json" for q in (sorted(pathlib.Path(a).glob("*.wav")) if pathlib.Path(a).is_dir() else [pathlib.Path(a)])]
    with cf.ProcessPoolExecutor(min(10, max(1, len(F)))) as ex: R = list(ex.map(judge, map(str, F)))
    for o in [] if quiet else R:
        if "error" in o or not o["women"]: print(f"\n{o['voice']}: {o.get('error', 'too little to say')}"); continue
        w = o["women"]; off = sorted(w["off"].items(), key=lambda a: -abs(a[1])); real = lambda t, z: f"{t} {o['values'][t] if 'log' not in t or 'cents' in t else round(float(np.exp(o['values'][t])), 2 if 'against' in t else 0):g} ({z:+.1f})"
        print(f"\n{o['voice']}: distance {w['distance']:.2f}, further out than {w['percentile']:.0f}% of real women{' (UNUSUAL)' if w['percentile'] >= 95 else ''}; as a man {o['men']['percentile']:.0f}%; nearer to {o['nearer_to']} ({o['side']:+.1f})"); print("   off:   "+", ".join(real(t, z) for t, z in off if t not in ASIDE and abs(z) >= 1.5)); print("   aside: "+", ".join(real(t, z) for t, z in off if t in ASIDE and abs(z) >= 1.5))
    if not quiet and len(R) > 4:
        print("\nall voices together, spreads from the middle of the women, by kind (what is before the number in the name)"); K = {}; [K.setdefault(o["voice"].rsplit("-", 1)[0], []).append(o) for o in R if o.get("women")]
        print("trait".ljust(36)+" ".join(f"{k[:9]:>9s}" for k in K)); [print(t.ljust(36)+" ".join(f"{np.median(v):+9.1f}" if (v := [o["women"]["off"][t] for o in a if t in o["women"]["off"]]) else "        -" for a in K.values())+("   aside" if t in ASIDE else "")) for t in TRAITS]; print("percentile".ljust(36)+" ".join(f"{np.median([o['women']['percentile'] for o in a]):9.0f}" for a in K.values())); print(f"side (women {M['side']['women'][2]:+.1f}, men {M['side']['men'][2]:+.1f})".ljust(36)+" ".join(f"{np.median([o['side'] for o in a]):+9.1f}" for a in K.values()))
    print() if not quiet else None; [print(json.dumps(o)) for o in R]
