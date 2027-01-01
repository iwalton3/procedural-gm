"""KIND=high|warm|man TEXTS=<lines.json> python3 -I experiments/consonants/times.py <folder of made-up voices> <out.json> [part/of] [every]   when they say every sound (heard() of alike.py), steps of 10 ms: { clip: [[word, sound, from, to], ...] }, word -1 = silence. For parts.py"""
import sys, os, glob, json; HERE = os.path.dirname(os.path.abspath(__file__)); ARG = sys.argv[1:]; sys.argv = [""]; sys.path[:0] = [os.path.join(HERE, "../made-up"), os.path.join(HERE, "../../tools/typical")]; import alike as A; from phones import Model
folder, out = ARG[:2]; p, of = map(int, ARG[2].split("/")) if len(ARG) > 2 else (0, 1); every = int(ARG[3]) if len(ARG) > 3 else 1; M = Model(); R = {}; num = lambda f, c: int(f.split(c)[1].split("-")[0])
F = sorted(glob.glob(folder+"/v*.wav")); F = [f for f in F if (num(os.path.basename(f), "v")+num(os.path.basename(f), "-t")) % every == 0][p::of]
for f in F:
    try: _, path, words, syl = A.heard(f, M)
    except Exception as e: print("left out", os.path.basename(f), type(e).__name__); continue
    said = A.TEXT[num(os.path.basename(f), "-t")].lower(); said = [w for w in "".join(c if c.isalpha() or c in "' " else " " for c in said).split()]
    ng = lambda i: path[i][1] == "N" and len(said) == len(words) and "ng" in said[path[i][0]] and (i+1 == len(path) or path[i+1][0] != path[i][0])
    R[os.path.basename(f)] = [[int(w), "NG" if w >= 0 and ng(i) else str(s), int(a), int(b)] for i, (w, s, a, b) in enumerate(path)]
json.dump(R, open(out, "w")); print(len(R), "clips")
