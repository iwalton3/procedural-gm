"""python3 -I experiments/consonants/twincheck.py <folder of twins.py> <out folder>   cuts every clip into its two lines and keeps the lines that say their text: <name>-<person>-a.wav (what was sung) and -b.wav (what was heard), 24 kHz, .txt, and .json with every sound: [[word, sound, from, to], ...], word -1 = silence, seconds (the aligner of tools/typical/phones.py, steps of 10 ms). kept.json: { clip: { what, person, text, word, words wrong beside it, odds of its own word against the other one } }. What is there already is left alone. LIST=map.json: that list. CPUS=8"""
import sys, os, json, glob, re; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.path.join(HERE, "../../tools"), os.path.join(HERE, "../../tools/typical")]
import numpy as np, concurrent.futures as cf, multiprocessing as mp
def start(): os.environ["CUDA_VISIBLE_DEVICES"] = ""; import phones; global LAY, MODEL; LAY = phones.lay; MODEL = phones.Model()
def path(S, W):
    try: return LAY(MODEL, S.astype(np.float32), W)[1]
    except Exception as e: return repr(e)
def main():
    import torch, soundfile as sf; from scipy.signal import resample_poly; ARG = sys.argv[1:]; sys.argv = [""]; SRC, OUT = ARG[:2]; os.makedirs(OUT, exist_ok=True)
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 8)), mp_context=mp.get_context("spawn"), initializer=start) as EX:
        EX.submit(int, 0).result(); from phones import Model, dev; from hear import net, SYM, C, decode, ed; net.to(dev); M = Model(); D = {}
        MORE = {"pucks": "P AH K S", "pikes": "P AY K S", "vores": "V AO R Z", "nove": "N OW V", "stook": "S T UH K", "dough": "D OW", "we're": "W IH R", "row": "R OW", "used": "Y UW Z D", "use": "Y UW Z", "your": "Y AO R", "for": "F AO R", "frosk": "F R AO S K", "jote": "JH OW T", "tain": "T EY N", "trapdoor": "T R AE P D AO R", "tradoor": "T R AE D AO R", "stepdad": "S T EH P D AE D", "stedad": "S T EH D AE D", "upbeat": "AH P B IY T", "ubeat": "AH B IY T", "latop": "L AE T AA P", "snapshot": "S N AE P SH AA T", "snashot": "S N AE SH AA T", "shiment": "SH IH M AH N T", "topmost": "T AA P M OW S T", "tomost": "T AA M OW S T"}
        for l in open(os.path.join(HERE, "../../refs/cmudict/cmudict.dict")): w, *ph = l.split("#")[0].split(); D.setdefault(re.sub(r"\(\d\)", "", w), [re.sub(r"\d", "", q) for q in ph])
        D.update({k: v.split() for k, v in MORE.items()}); TW = {t[1]: t for t in json.load(open(os.path.join(HERE, os.environ.get("LIST", "twins.json"))))}; words = lambda t: re.sub("[^a-z' ]", " ", t.lower()).split(); R = {}
        for f in glob.glob(OUT+"/kept*.json"): R.update(json.load(open(f)))
        def heard(x):
            z = np.pad(x, 3200).astype(np.float32); z = (z-z.mean())/(z.std()+1e-7)
            with torch.no_grad(): return net(torch.tensor(z)[None].float().to(dev)).logits.float().log_softmax(-1)
        def like(lp, t): t = [SYM.index(c) for c in t]; return -float(torch.nn.functional.ctc_loss(lp.transpose(0, 1), torch.tensor([t]).to(dev), torch.tensor([lp.shape[1]]), torch.tensor([len(t)]), blank=C.pad_token_id, reduction="sum"))
        def scores(x):
            e = np.array([np.sqrt((x[i:i+160]**2).mean()) for i in range(0, len(x)-159, 160)]); s = M.scores(x*.5/abs(x).max(), e > .03*e.max()); n = min(len(s), len(e)); s = s[:n].copy(); s[np.ix_(np.where(e[:n] > .12*np.percentile(e, 95))[0], list(set(M.seq[M.ph["ss"][M.sil]])))] -= 12; return s.astype(np.float16)
        J = []
        for f in sorted(glob.glob(SRC+"/*.wav")):
            name, person, order = os.path.basename(f)[:-4].split("-"); t = TW[name]
            if f"{name}-{person}-a" in R and f"{name}-{person}-b" in R: continue
            x, sr = sf.read(f); x = x.astype(float); assert sr == 24000
            if len(x) > 24000*14: print("left out, too long", os.path.basename(f), len(x)/sr); continue
            x16 = resample_poly(x, 2, 3); two = [t[2], t[3]] if order == "ab" else [t[3], t[2]]; J.append((name, person, t, x, x16, two, EX.submit(path, scores(x16), [D[w] for q in two for w in words(q)])))
        K = []; print(len(J), "clips", flush=True)
        for name, person, t, x, x16, two, job in J:
            P = job.result(); W = [words(q) for q in two]
            if isinstance(P, str): print("left out", name, person, P); continue
            end = max(q[3] for q in P if q[0] == len(W[0])-1); begin = min(q[2] for q in P if q[0] == len(W[0])); e = np.array([np.sqrt((x16[i:i+160]**2).mean()) for i in range(0, len(x16)-159, 160)]); a, b = max(0, end-6), min(len(e)-1, begin+6); cut = a+int(np.convolve(e, np.ones(5)/5, "same")[a:b].argmin()) if b > a else end
            for half, (i, j) in enumerate(((0, cut), (cut, len(e)))):
                text = two[half]; is_a = text == t[2]; own, other, swap = (t[4], t[5], t[3]) if is_a else (t[5], t[4], t[2]); s16 = x16[i*160:j*160]
                if len(s16) < 4000: continue
                lp = heard(s16); got = words(decode(lp[0].argmax(-1).tolist())); want = words(text); rest = [w for w in want if w not in (own, other)]; wrong = ed(rest, [w for w in got if w in rest]); odds = like(lp, text)-like(lp, swap); key = f"{name}-{person}-{'a' if is_a else 'b'}"
                ok = wrong <= max(1, len(rest)//5) and odds > 0 if t[0] != "?" or name in ("sleep", "used", "slow", "fish") else wrong <= 1; R[key] = {"what": t[0], "person": person, "text": text, "word": own, "heard": " ".join(got), "wrong": wrong, "odds": round(odds, 1), "kept": bool(ok), "first": half == 0}
                if ok: K.append((key, text, x[i*240:j*240], EX.submit(path, scores(s16), [D[w] for w in want])))
        for key, text, x, job in K:
            P = job.result()
            if isinstance(P, str): R[key]["kept"] = False; continue
            sf.write(f"{OUT}/{key}.wav", x, 24000); open(f"{OUT}/{key}.txt", "w").write(text); json.dump([[int(w), str(q), round(u*.01, 3), round(v*.01, 3)] for w, q, u, v in P], open(f"{OUT}/{key}.json", "w"))
        [os.remove(f) for f in glob.glob(OUT+"/kept*.json")]; json.dump(R, open(OUT+"/kept.json", "w"), indent=0); print(len(R), "lines,", sum(r["kept"] for r in R.values()), "kept")
if __name__ == "__main__": main()
