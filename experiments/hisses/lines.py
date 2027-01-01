"""OMP_NUM_THREADS=1 python3 -I experiments/hisses/lines.py <out> <ours.json> <clip.wav>=<name> ...   the steps of again.py for a few lines, for a listening page (KEEP="ours rulemix ...": other steps; RULE and DONORS as there): <out>/<name>-<step>.mp3 (and .wav), all equally loud: only hisses differ, at the strength they had, and all steps of a line get one factor"""
import sys, os, json, shutil, subprocess, tempfile; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import numpy as np, soundfile as sf; from again import one
KEEP = os.environ.get("KEEP", "theirs mags finem b40m r13m fine r13 lent ours").split(); OUT, TAB, *C = sys.argv[1:]; os.makedirs(OUT, exist_ok=True); t = tempfile.mkdtemp(); [os.makedirs(f"{t}/{s}") for s in KEEP]; notes = []
for c in C:
    f, name = c.split("="); n, spots = one((f, json.load(open(TAB)), t, KEEP)); X = {s: sf.read(f"{t}/{s}/{n}.wav")[0] for s in KEEP}; g = min(.08/np.sqrt((X["theirs"][np.abs(X["theirs"]) > 1e-3]**2).mean()), .97/max(np.abs(x).max() for x in X.values()))
    for s, x in X.items(): sf.write(f"{OUT}/{name}-{s}.wav", x*g, 24000); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{OUT}/{name}-{s}.wav", "-b:a", "192k", f"{OUT}/{name}-{s}.mp3"], check=True)
    J = json.load(open(f[:-4]+".json")); notes.append(f"{name}: {J['text']}  ({len(spots)} hisses: {' '.join(q[1] for q in spots)})"); print(notes[-1])
open(OUT+"/lines.txt", "w").write("\n".join(notes)+"\n"); shutil.rmtree(t)
