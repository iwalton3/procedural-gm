"""python3 -I experiments/made-up/heardwords.py <folder of sung.mjs> ...   the recogniser of sungwords.py on clips that exist (wav with their words beside them, .txt): how many words are wrong in every folder, men and women apart. The same songs and singers in every folder, or the numbers say nothing (noise about 1%). OUT=file: clip by clip."""
import sys, os, re, glob, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "../../tools")); DIRS = sys.argv[1:]; sys.argv = [""]; import numpy as np, torch, hear as H; dev = "cuda"; net = H.net.to(dev)
src = open(os.path.join(HERE, "sungwords.py")).read(); a = src.index("def text(f):"); exec(src[a:src.index("\n", src.index("return re.sub", a))])
def wrong(a, b):
    d = list(range(len(b)+1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j]+1, d[j-1]+1, p+(x != y))
    return d[-1]
EVERY = {}
for D in DIRS:
    n = {}; EVERY[os.path.basename(D.rstrip("/"))] = one = {}
    for f in sorted(glob.glob(D+"/*.wav")):
        w = re.sub("[^A-Z' ]", " ", open(f[:-4]+".txt").read().upper()).split(); h = text(f)
        one[os.path.basename(f)[:-4]] = [wrong(w, h), len(w), " ".join(w), " ".join(h)]
        for k in (os.path.basename(f).split("-")[1], "all"): a, b = n.get(k, (0, 0)); n[k] = (a+wrong(w, h), b+len(w))
    print(os.path.basename(D.rstrip("/")), " ".join(f"{k} {100*a/b:.1f}%" for k, (a, b) in n.items()), "of", n["all"][1], "words", flush=True)
if os.environ.get("OUT"): import json; json.dump(EVERY, open(os.environ["OUT"], "w"))      # clip by clip: wrong, words, what was said, what was written
