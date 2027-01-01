"""python3 -I experiments/consonants/ceiling.py <folder> [id,id ...]   of made-up people who said the lines of ceiling.mjs (<folder>/said/<id>-<person>-<take>.wav, picks.json: what the recogniser wrote; "knot" it writes as "not") one take for every line: the text is right, nearly as fast as the tune, and its vowels lie nearest to the notes. It is made faster or slower as a whole by at most 20 % and set in at the best place; words are not moved one by one. chosen.json, <id>.wav"""
import sys, os, json, re, subprocess; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HERE, "../../tools"), os.path.join(HERE, "../../tools/typical")]; os.environ["CUDA_VISIBLE_DEVICES"] = ""; D = sys.argv[1]; ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 else None; sys.argv = [""]
import numpy as np, soundfile as sf, torch; from scipy.signal import resample_poly; import phones; torch.set_num_threads(1); M = phones.Model(); N = json.load(open(D+"/notes.json")); R = json.load(open(D+"/picks.json")); W = {}
for l in open(os.path.join(HERE, "../../refs/cmudict/cmudict.dict")): w, *ph = l.split("#")[0].split(); W.setdefault(re.sub(r"\(\d\)", "", w), [re.sub(r"\d", "", q) for q in ph])
V = re.compile("^(AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW)$"); used, C = set(), {}
def vowels(f, text):
    x, sr = sf.read(f); x = resample_poly(x, 2, 3); e = np.array([np.sqrt((x[i:i+160]**2).mean()) for i in range(0, len(x)-159, 160)]); s = M.scores((x*.5/abs(x).max()).astype(np.float32), e > .03*e.max()); return [q[2]/100 for q in phones.lay(M, s.astype(np.float32), [W[w] for w in text.lower().split()])[1] if V.match(q[1])]
for i, n in N.items():
    if ONLY and i not in ONLY: continue
    t = np.array(n["t"]); best = []; long = n["end"]-t[0]
    for r in [r for r in R if r["id"] == i and r["wrong"] <= (i == "m1") and long/1.4 < r["secs"] < long*1.3]:
        try: v = np.array(vowels(D+"/"+r["f"], n["text"]))
        except Exception as e: print("left out", r["f"], repr(e)[:80]); continue
        if len(v) != len(t): continue
        k = np.clip(np.polyfit(v, t, 1)[0], 1/1.2, 1.2); at = np.mean(t-k*v); err = float(np.sqrt(np.mean((k*v+at-t)**2))); best.append((err, k, at, r, np.round(1000*(k*v+at-t)).astype(int).tolist()))
    best.sort(key=lambda b: b[0]); err, k, at, r, off = next((b for b in best if b[3]["who"] not in used and b[0] < best[0][0]+.05), best[0]); used.add(r["who"])
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", D+"/"+r["f"], "-af", f"atempo={1/k:.4f}", "-ar", "44100", f"{D}/{i}.wav"], check=True); C[i] = dict(file=f"{i}.wav", who=r["who"], starts=round(float(at), 3), slower=round(float(k), 3), off_ms=off, rms_ms=round(1000*err)); print(i, C[i], "of", len(best))
F = D+"/chosen.json"; old = json.load(open(F)) if ONLY and os.path.exists(F) else {}; json.dump({**old, **C}, open(F, "w"), indent=1)
