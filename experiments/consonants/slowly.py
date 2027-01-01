"""python3 -I experiments/consonants/slowly.py <folder with said/ and picks.json of ceiling-say.py, ceiling-heard.py>   lines of light and heavy syllables in turn, said by made-up people who talk, and by those who half sing slowly: from vowel to vowel, how long is a light syllable against a heavy one (1 = as notes of the same length would have them), and how much of it is its vowel?"""
import sys, os, json, re, numpy as np, concurrent.futures as cf, multiprocessing as mp; HERE = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1]; V = re.compile("^(AA|AE|AH|AO|AW|AY|EH|ER|EY|IH|IY|OW|OY|UH|UW)$")
def start():
    os.environ["CUDA_VISIBLE_DEVICES"] = ""; sys.path[:0] = [os.path.join(HERE, "../../tools"), os.path.join(HERE, "../../tools/typical")]; global phones, M, W, sf, rp; import torch, phones, soundfile as sf; from scipy.signal import resample_poly as rp; torch.set_num_threads(1); M = phones.Model(); W = {}
    for l in open(os.path.join(HERE, "../../refs/cmudict/cmudict.dict")): w, *ph = l.split("#")[0].split(); W.setdefault(re.sub(r"\(\d\)", "", w), [re.sub(r"\d", "", q) for q in ph])
def one(a):
    f, text = a; x, sr = sf.read(D+"/"+f); x = rp(x, 2, 3); e = np.array([np.sqrt((x[i:i+160]**2).mean()) for i in range(0, len(x)-159, 160)]); s = M.scores((x*.5/abs(x).max()).astype(np.float32), e > .03*e.max())
    try: P = phones.lay(M, s.astype(np.float32), [W[w] for w in re.sub("[^a-z ]", "", text.lower()).split()])[1]
    except Exception: return None
    v = [(q[2]/100, q[3]/100) for q in P if V.match(q[1])]; return v if len(v) == 8 else None
if __name__ == "__main__":
    T = json.load(open(D+"/said/lines.json")); R = [r for r in json.load(open(D+"/picks.json")) if r["wrong"] <= (r["id"] == "m1")]; S = [r for r in R if "slow" in r["who"]]; Q = [r for r in R if "slow" not in r["who"]][::2]
    with cf.ProcessPoolExecutor(3, mp_context=mp.get_context("spawn"), initializer=start) as EX:
        for name, L in (("talk", Q), ("half sing, slowly", S)):
            X = [(r, v) for r, v in zip(L, EX.map(one, [(r["f"], T[r["id"]]) for r in L], chunksize=4)) if v]; A = []
            for r, v in X:
                on = np.array([a for a, _ in v]); d = np.diff(on); light, heavy = d[[0, 2, 4, 6]], d[[1, 3, 5]]; A.append((on[-1]-on[0], np.median(light), np.median(heavy), light.mean()/heavy.mean(), np.median([v[i][1]-v[i][0] for i in (0, 2, 4, 6)]), np.median([v[i][1]-v[i][0] for i in (1, 3, 5)])))
            A = np.array(A); long = A[:, 0] > np.percentile(A[:, 0], 75); f = lambda B: "first to last vowel %.2f s, light %.0f ms, heavy %.0f, light/heavy %.2f; light vowel itself %.0f ms, heavy %.0f" % (np.median(B[:, 0]), *(1000*np.median(B[:, 1:3], 0)), np.median(B[:, 3]), *(1000*np.median(B[:, 4:], 0))); print(f"{name:18s} {len(A):3d}: {f(A)}\n{'  slowest quarter':18s} {long.sum():3d}: {f(A[long])}")
