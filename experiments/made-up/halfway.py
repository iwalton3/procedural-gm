"""KIND=warm ENGINE=<folder with the same clips as our engine says them> SAID=<folder with <clip>.json> python3 -I experiments/made-up/halfway.py <out folder> <clip of voices.py> ...   Izzie, blind: the partials of a made-up person with the phases of our engine are "excellent", the same sentence out of our engine with that person's own measured mouth has "the plugged nose". Where between the two does it get lost? Always our phases; every rung takes one thing more from the engine:
r1 loudness of every partial as in the person, turn by turn. r2 as a smooth shape over the frequencies, turn by turn. r3 that shape only at five moments of every sound, straight lines between. rf (with GIVEN=<folder of given.py> MOUTHS=<table>) that shape as our 39 numbers draw it, before any engine. r4 the shapes of our engine (seven resonances, folds: 39 numbers at five moments), but every turn as loud as in the person. r5 as loud as our engine makes them, too. All five with the breath and the hisses of the person. b1 = r1 with breath and hisses of our engine. b4 = r4 with those. r6 our engine itself. QUIET=1: only the numbers. Printed: how far the partials are from the person, dB, in regions, in vowels, in M N L R W Y, and in the 30 ms beside a border."""
import sys, os, json; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; import phases as F_; from phases import *; import mouths as Q_
K80 = np.arange(80); REG = [(100, 500), (500, 1200), (1200, 2500), (2500, 4500), (4500, 9000)]
DRAW = """import fs from 'node:fs'; import { strength } from '%s/src/mouths.js'; const { F, rows, wide, kind } = JSON.parse(fs.readFileSync(0)), T = JSON.parse(fs.readFileSync(process.env.MOUTHS)), one = Array(7).fill(1), me = { size: 1, each: one, width: one, colour: Array(12).fill(0) }; console.log(JSON.stringify(rows.map(({ x, f0 }) => Array.from(strength(T, kind, F, { x, shut: 0 }, me, f0, { wide })[0], v => Math.log(v + 1e-9)))));""" % os.path.join(HERE, "../..")
def drawn_(rows, wide=(1,)*7): return np.array(json.loads(subprocess.run(["node", "--input-type=module", "-e", DRAW], input=json.dumps(dict(F=list(F), rows=rows, wide=list(wide), kind=A.KIND)), capture_output=True, text=True, check=True).stdout))
def job(f):
    n = os.path.basename(f)[:-4]; T = json.load(open(f"{os.environ['SAID']}/{n}.wav.json")); O = json.load(open(TO+"/ours.json")); x = B.load(f); ph, voiced, _ = track(x); at, C, on, f0 = apart(x, ph, voiced); t = ph.searchsorted(at)/SR; amp = abs(C); rest = x-sound(C, at, ph)
    e = B.load(f"{os.environ['ENGINE']}/{n}.wav"); e = np.pad(e, (0, max(0, len(x)-len(e))))[:len(x)]; pe, ve, _ = track(e); ae, Ce, one, fe = apart(e, pe, ve); te = pe.searchsorted(ae)/SR; reste = e-sound(Ce, ae, pe); reste *= np.sqrt((x**2).mean()/(e**2).mean()); Ce = Ce*np.sqrt((x**2).mean()/(e**2).mean())
    j = np.clip(np.searchsorted(te, t), 0, len(ae)-1); ampe = abs(Ce[j]); ok = one[j] > .5; E = shape(C, f0); p = ours(E, f0, O); fk = f0[:, None]*K80; valid = (K80 > 0) & (fk < 9000)
    p = p+2*np.pi*K80*max(np.arange(0, 1, .01), key=lambda s: (amp**2*np.cos(np.angle(C)-p-2*np.pi*K80*s)).sum()); at_env = lambda E_: np.where(valid, np.exp(np.array([np.interp(k, F, q) for k, q in zip(fk, E_)])), 0); lv = lambda a: np.sqrt((a**2).sum(1))+1e-9; as_loud = lambda a: a*(lv(amp)/lv(a))[:, None]*(on[:, None])
    # a partial is where the note is: ours has the same pitch within a hair, so partial k answers partial k
    S_ = [(q, a, b) for m in T["notes"] for q, a, b in m["phones"]]; kn, val = [], []; good = on > .9; lt = np.log(lv(amp)); En = E-lt[:, None]
    for q, a, b in S_:
        for u in Q_.AT:
            s = a+(b-a)*u; i = int(np.argmin(abs(t-s)))
            if good[i] and abs(t[i]-s) < .012: w = [k for k in (i-1, i, i+1) if 0 <= k < len(t) and good[k]]; kn.append(s); val.append(En[w].mean(0))
    if os.environ.get("GIVEN"):
        gv = json.load(open(f"{os.environ['GIVEN']}/{A.KIND}-{n}.json")); q_ = found = 0; rows, kf = [], []
        for q, a, b in S_:
            hit = next((i for i in range(q_, min(len(gv), q_+3)) if gv[i]["p"].replace("AX", "AH") == q), None)
            if hit is None: continue
            for u, v in zip(Q_.AT, gv[hit]["x"]): s = a+(b-a)*u; rows.append(dict(x=v, f0=float(np.interp(s, t, f0)))); kf.append(s)
            q_ = hit+1; found += 1
        assert found > .85*len(gv), (n, found, len(gv)); Ef = drawn_(rows); Ef = np.array([np.interp(t, kf, v) for v in Ef.T]).T
    kn, val = np.array(kn), np.array(val); E3 = np.array([np.interp(t, kn, v) for v in val.T]).T
    r2, r3 = as_loud(at_env(E)), as_loud(at_env(E3)); r4 = np.where(ok[:, None], as_loud(ampe), r3); r5 = np.where(ok[:, None], ampe*on[:, None], r3); y = lambda a: sound(a*np.exp(1j*p), at, ph); X = {"r1": y(amp)+rest, "r2": y(r2)+rest, "r3": y(r3)+rest, "r4": y(r4)+rest, "r5": y(r5)+rest, "b1": y(amp)+reste, "b4": y(r4)+reste, "r6": e, "own": x}
    rf = as_loud(at_env(Ef)) if os.environ.get("GIVEN") else r3; X["rf"] = y(rf)+rest
    kind = np.zeros(len(t), int); edge = np.zeros(len(t), bool)
    for q, a, b in S_: m = (t >= a) & (t < b); kind[m] = 1 if q in A.VOW else 2 if q in ("M", "N", "NG", "L", "R", "W", "Y") else 3; edge |= (abs(t-a) < .03) | (abs(t-b) < .03)
    if os.environ.get("DUMP"): np.savez(f"{os.environ['DUMP']}/{n}.npz", t=t, f0=f0, on=on, amp=amp, ampe=ampe*ok[:, None], rf=rf, r3=r3, kind=kind, edge=edge, fe=fe[j])
    out = {}
    for nme, a in (("r2", r2), ("r3", r3), ("rf", rf), ("r4", r4), ("r5", r5)):
        d = 20*np.log10((a+1e-7)/(amp+1e-7)); strong = valid & (amp > 1e-4) & good[:, None]*True
        for g, sel in (("vowels", (kind == 1) & ~edge), ("M N L R W Y", (kind == 2) & ~edge), ("borders", edge)): out[nme, g] = [(np.sqrt((d[sel][m]**2).mean()), d[sel][m].mean()) if (m := (strong & (fk >= lo) & (fk < hi))[sel]).sum() > 20 else (np.nan, np.nan) for lo, hi in REG]
    for r_, s in X.items() if not os.environ.get("QUIET") else (): save(f"{TO}/{n}-{r_}", s)
    return n, out
if __name__ == "__main__":
    os.makedirs(TO, exist_ok=True); O = json.loads(subprocess.run(["node", "--input-type=module", "-e", F_.OURS, A.KIND, str(SR)], capture_output=True, text=True, check=True).stdout); json.dump(O, open(TO+"/ours.json", "w"))
    with cf.ProcessPoolExecutor(8) as ex: R = [r for _, r in ex.map(job, CLIPS)]
    print(f"{len(CLIPS)} clips; how far from the person, dB (and by how much louder on average);", " ".join(f"{a/1000:g}-{b/1000:g}" for a, b in REG), "kHz")
    for k in R[0]: m = np.nanmean([r[k] for r in R], 0); print(f"{k[0]} {k[1]:12s}", "  ".join(f"{a:4.1f} ({b:+4.1f})" for a, b in m))
