"""KIND=.. MOUTHS=<table with who> python3 -I experiments/made-up/say.py <scratch of colour.py> <folder> name='{settings}' ...   our engine says what the people in `who` said, once for every group of settings: <folder>/<name>/<clip>. For turns.py, swish.py and others that compare folders."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; TMP, OUT = sys.argv[1:3]; W = [a.split("=", 1) for a in sys.argv[3:]]; sys.argv = ["", "", ""]; import alike as A; import concurrent.futures as cf
def go(w):
    n, as_ = w[0], json.loads(w[1]); os.makedirs(f"{OUT}/{n}", exist_ok=True); s = A.node("serve", A.KIND, stderr=-3); s.stdout.readline()
    for t in sorted(glob.glob(TMP+"/v*-t*.wav.json")):
        c = os.path.basename(t)[:-5]; s.stdin.write(json.dumps({"from": t, "out": f"{OUT}/{n}/{c}", "as": {**as_, "mouths": {"who": f"{A.KIND}/{c}", **as_.get("mouths", {})}}})+"\n"); s.stdin.flush(); q = s.stdout.readline().strip(); assert q == "done", (n, c, q)
    s.stdin.close()
with cf.ThreadPoolExecutor(8) as ex: list(ex.map(go, W))
