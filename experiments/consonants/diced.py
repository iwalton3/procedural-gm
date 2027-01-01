"""python3 -I experiments/consonants/diced.py <work folder> <out.json> name=<SPELT json, or {"SPELT": [..], "SPEAKS": {..}}: more for globalThis> ...   the 41 English songs heard by the recogniser with DICE=1 to 5 (other breath and folds, the same for every way), % of words wrong: mean over the dice with its error, and the difference to the first way, paired by dice. One run alone moves by up to 3 points. Renders in 5 processes, counts, and deletes the sound of every run before the next one. DICE=1,2,3: these dice"""
import sys, os, re, json, shutil, subprocess, numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../.."); WORK, OUT, *W = sys.argv[1:]; dice = [int(x) for x in os.environ.get("DICE", "1,2,3,4,5").split(",")]; W = [w.split("=", 1) for w in W]; R = json.load(open(OUT)) if os.path.exists(OUT) else {}
for d in dice:
    todo = [(n, s) for n, s in W if str(d) not in R.get(n, {})]
    if not todo: continue
    for n, s in todo:
        f = f"{WORK}/{n}-{d}"; shutil.rmtree(f, ignore_errors=True); P = [subprocess.Popen(["node", "experiments/consonants/sing.mjs", "experiments/consonants/songs.json", f, f"{p}/5"], cwd=ROOT, env={**os.environ, "ENGLISH": "1", "SPARED": "1", "OMP_NUM_THREADS": "1", "DICE": str(d), "ON": json.dumps((lambda j: j if isinstance(j, dict) else {"SPELT": j})(json.loads(s)))}, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE) for p in range(5)]
        for p in P:
            if p.wait(): sys.exit(f"{n}, dice {d}: "+p.stderr.read().decode()[-600:])
        assert len([x for x in os.listdir(f) if x.endswith(".wav")]) == 41, f
    t = subprocess.run([sys.executable, "-I", "experiments/consonants/heard.py"]+[f"{n}={WORK}/{n}-{d}" for n, _ in todo], cwd=ROOT, capture_output=True, text=True).stdout
    for n, _ in todo:
        m = re.search(rf"^{re.escape(n)}\s+(\d+) words, wrong\s+([\d.]+)%\s+high ([\d.]+) man ([\d.]+) warm ([\d.]+)", t, re.M); R.setdefault(n, {})[str(d)] = [float(x) for x in m.groups()]; shutil.rmtree(f"{WORK}/{n}-{d}")
    json.dump(R, open(OUT, "w")); print("dice", d, {n: R[n][str(d)][1] for n, _ in W}, flush=True)
e = lambda x: x.std(ddof=1)/len(x)**.5 if len(x) > 1 else float("nan")
first = np.array([R[W[0][0]][str(d)] for d in dice])
for n, _ in W: x = np.array([R[n][str(d)] for d in dice]); y = x-first; print(f"{n:12s} wrong {x[:, 1].mean():.1f} ± {e(x[:, 1]):.1f} % (runs {x[:, 1].min():.1f} to {x[:, 1].max():.1f})   against {W[0][0]}: {y[:, 1].mean():+.1f} ± {e(y[:, 1]):.1f}   high {y[:, 2].mean():+.1f} man {y[:, 3].mean():+.1f} warm {y[:, 4].mean():+.1f}")
