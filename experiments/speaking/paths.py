"""KIND=warm|man TEXTS=experiments/speaking/q.json python3 -I experiments/speaking/paths.py <folder of clips> <out folder> <part> <of>   where every sound of a clip is and its pitch every 5 ms, for resay.py"""
import sys, os, glob, json; HERE = os.path.dirname(os.path.abspath(__file__)); D, OUT, p, of = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); sys.path[:0] = [HERE+"/../made-up", HERE+"/../../tools/typical"]; sys.argv = ["", "", ""]; import alike as A, beside as B; from phones import Model; M = Model(); os.makedirs(OUT, exist_ok=True)
for f in sorted(glob.glob(D+"/v*.wav"))[p::of]:
    o = f"{OUT}/{os.path.basename(f)[:-4]}.json"
    if os.path.exists(o): continue
    s, path, _, _ = A.heard(f, M); json.dump(dict(path=[(int(w), str(q), a*A.STEP, b*A.STEP) for w, q, a, b in path], f0=[round(float(x), 1) for x in A.follow(B.load(f), *A.RANGE[A.KIND])]), open(o, "w"))
