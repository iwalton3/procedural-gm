"""python3 -I experiments/consonants/trours.py <folder of guess.mjs or stems.mjs> <id,id> <name,name>   every T + R of ours with the measures of trish.py, and whether the vowel is on the beat (onbeat.py: ms after the beat at which the voice has half its loudness)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from trish import look, KEYS; from onbeat import word; from moment import Clip
D, ids, names = sys.argv[1], sys.argv[2].split(","), sys.argv[3].split(","); print(f"{'':26s}"+"".join(f"{k:>8s}" for k in KEYS)+"   beat")
for n in names:
    for id in ids:
        c = Clip(f"{D}/{id}-{n}.wav")
        for i, q in enumerate(c.T):
            if q[1] == "T" and i+1 < len(c.T) and c.T[i+1][1] == "R" and c.T[i+1][0] == q[0] and (i == 0 or c.T[i-1][1] != "S"): r = look(c, i) or {}; print(f"{n:7s}{id:7s}{c.words[q[0]]:12.12s}"+"".join(f"{r.get(k, float('nan')):8.2f}" if k[:2] == "F3" else f"{r.get(k, float('nan')):8.1f}" for k in KEYS)+f"   {word(c, i)['voice'][0]:4d}")
