"""python3 experiments/consonants/songdice.py count <results.json> <scratch folder> <dice, comma> name='["lasts",..]' ...   whole songs, the recogniser of heard.py, several times with other dice for breath and folds (DICE of sing.mjs): the 41 English songs heard once are up to 3 points off. For every dice all versions are sung, checked (every sound file as long as its times say), heard, written down word by word and deleted again; what is in the results already is left out. name= and the list behind the 3 of globalThis.SPELT, or an object of such switches: '{"SPELT":[3,..],"NOSED":{..}}'. CPUS=6
python3 experiments/consonants/songdice.py show <results.json> <reference> [names, comma]   percent of words wrong; the difference to the reference with the same dice, with its error over the dice and over the songs, and how many songs got better and worse (all dice together). WORDS=name: the words that are lost and won most with that one, with what was heard instead, and by the sounds they have"""
import sys, os, json, glob, wave, shutil, subprocess, difflib, collections, concurrent.futures as cf; HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../.."); MODE, OUT, *ARG = sys.argv[1:]
R = json.load(open(OUT)) if os.path.exists(OUT) else {}
def whole(f):
    try: w = wave.open(f); T = json.load(open(f[:-4]+".json")); return abs(w.getnframes()/w.getframerate()-max(q[3] for q in T)-.3) < .02 and os.path.getsize(f) >= w.getnframes()*w.getnchannels()*w.getsampwidth() and os.path.getsize(f[:-4]+".txt") > 0
    except Exception: return False
if MODE == "count":
    TMP, dice, *ways = ARG; sys.argv = [""]; sys.path.insert(0, os.path.join(ROOT, "tools")); import re, numpy as np, torch, hear as H; dev = "cuda" if torch.cuda.is_available() else "cpu"; net = H.net.to(dev); src = open(os.path.join(HERE, "../made-up/sungwords.py")).read(); a = src.index("def text(f):"); exec(src[a:src.index("\n", src.index("return re.sub", a))]); norm = lambda s: re.sub("[^A-Z' ]", " ", s.upper()).split()
    songs = sum(bool(s.get("english")) for s in json.load(open(HERE+"/songs.json")))
    for d in dice.split(","):
        for w in ways:
            n, l = w.split("=", 1)
            if f"{n} {d}" in R: continue
            F = f"{TMP}/diced-{n}-{d}"; shutil.rmtree(F, ignore_errors=True); env = {**os.environ, "ENGLISH": "1", "SPARED": "1", "OMP_NUM_THREADS": "1", "DICE": d, "ON": json.dumps(j if isinstance(j := json.loads(l), dict) else {"SPELT": [3, *j]})}
            with cf.ThreadPoolExecutor(int(os.environ.get("CPUS", 6))) as ex: c = [p.returncode for p in ex.map(lambda i: subprocess.run(["node", HERE+"/sing.mjs", HERE+"/songs.json", F, f"{i}/8"], cwd=ROOT, env=env, capture_output=True), range(8))]
            L = sorted(glob.glob(F+"/*.wav"))
            if any(c) or len(L) != songs or not all(map(whole, L)): sys.exit(f"{n} {d}: not whole: {len(L)} of {songs} songs, exit codes {c}, cut: {[os.path.basename(f) for f in L if not whole(f)]}")
            o = {}
            with torch.no_grad():
                for f in L:
                    want, got = norm(open(f[:-4]+".txt").read()), text(f); ok = [""]*len(want)
                    for q, i, j, k, e in difflib.SequenceMatcher(None, want, got, autojunk=False).get_opcodes():
                        for m in range(i, j): ok[m] = "" if q == "equal" else (got[k+m-i] if j-i == e-k else " ".join(got[k:e]) if e > k else "-")
                    o[os.path.basename(f)[:-4]] = [want, ok]
            R[f"{n} {d}"] = o; json.dump(R, open(OUT+".new", "w")); os.replace(OUT+".new", OUT); shutil.rmtree(F); W = [x for v in o.values() for x in v[1]]; print(n, d, f"{100*np.mean([x != '' for x in W]):.1f}% of {len(W)} words", flush=True)
else:
    import numpy as np; ref, *names = ARG; names = names[0].split(",") if names else sorted({k.rsplit(" ", 1)[0] for k in R}-{ref}); dice = sorted({k.rsplit(" ", 1)[1] for k in R}); S = sorted(next(iter(R.values()))); bad = lambda k: np.array([sum(x != "" for x in R[k][s][1]) for s in S]); many = np.array([len(R[f"{ref} {dice[0]}"][s][0]) for s in S])
    print(f"{ref:12s} {np.mean([100*bad(f'{ref} {d}').sum()/many.sum() for d in dice if f'{ref} {d}' in R]):.1f}% wrong ("+" ".join(f"{100*bad(f'{ref} {d}').sum()/many.sum():.1f}" for d in dice if f"{ref} {d}" in R)+")")
    for n in names:
        D = [d for d in dice if f"{n} {d}" in R and f"{ref} {d}" in R]; X = np.array([bad(f"{n} {d}")-bad(f"{ref} {d}") for d in D]); by = 100*X.sum(1)/many.sum(); song = X.sum(0); e = 100*np.sqrt(len(S)*np.var(song/len(D), ddof=1))/many.sum(); K = {k: 100*np.mean([X[i][[s.startswith(k) for s in S]].sum() for i in range(len(D))])/many[[s.startswith(k) for s in S]].sum() for k in ("man", "warm", "high")}
        print(f"{n:12s} {np.mean([100*bad(f'{n} {d}').sum()/many.sum() for d in D]):.1f}%, difference {by.mean():+.2f} (error over {len(D)} dice {by.std(ddof=1)/np.sqrt(len(D)):.2f}, over songs {e:.2f}); by dice "+" ".join(f"{b:+.1f}" for b in by)+f"; songs better {sum(song < 0)}, worse {sum(song > 0)}, equal {sum(song == 0)}; "+", ".join(f"{k} {v:+.1f}" for k, v in K.items()))
    if os.environ.get("WORDS"):
        n = os.environ["WORDS"]; D = [d for d in dice if f"{n} {d}" in R and f"{ref} {d}" in R]; W = []
        for s in S:
            for i, w in enumerate(R[f"{ref} {D[0]}"][s][0]): a = [R[f"{ref} {d}"][s][1][i] for d in D]; b = [R[f"{n} {d}"][s][1][i] for d in D]; W.append((sum(x != "" for x in b)-sum(x != "" for x in a), w, s, i, a, b))
        for t, L in (("lost", sorted(W, key=lambda x: -x[0])[:25]), ("won", sorted(W, key=lambda x: x[0])[:25])): print(t); [print(f"   {x[0]:+d} {x[1]:12s} {x[2]} {' '.join(R[f'{ref} {D[0]}'][x[2]][0][max(0, x[3]-2):x[3]+3]):34s} {ref}: {' '.join(y or '=' for y in x[4])}  |  {n}: {' '.join(y or '=' for y in x[5])}") for x in L if x[0]]
