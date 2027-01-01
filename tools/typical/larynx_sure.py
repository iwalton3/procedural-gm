"""python3 tools/typical/larynx_sure.py   how far the ratios of larynx_fit.py depend on where it began and on which takes it saw: four beginnings, ten random halves of the takes. Prints the spread in percent, middle and worst vowel."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from larynx_fit import *
import zlib
def one(a):
    how, i, p = a; J = groups(False)
    if how == "begin": return how, fit(J, [list(STARTS())[i]])
    half = lambda t: zlib.crc32(f"{i} {t['take']}".encode()) % 2 == 0; return how, fit(J, None, quick=p, pick=half)
if __name__ == "__main__":
    best = pickle.load(open(WORK/"fit.pkl", "rb"))[("neutral", "high", "low")][0]["p"]
    with cf.ProcessPoolExecutor(5) as ex: R_ = list(ex.map(one, [("begin", i, None) for i in range(4)]+[("half", i, best) for i in range(10)]))
    pickle.dump([(h, {k: v for k, v in O.items()}) for h, O in R_], open(WORK/"sure.pkl", "wb"))
    for how in ("begin", "half"):
        L = [O for h, O in R_ if h == how]; print({"begin": "four beginnings", "half": "ten halves of the takes"}[how], "losses", *[f"{O['loss']:.0f}" for O in L])
        for reg in ("M1", "M2"):
            for a, b in (("neutral", "high"), ("neutral", "low"), ("low", "high")): Q = np.array([np.log(O[b, reg]["F"]/O[a, reg]["F"]) for O in L])*100; sd = Q.std(0); m = np.median(Q, 1); print(f"  {b} / {a} {reg}: resonances 1 to 5, spread in %, middle vowel {np.round(np.median(sd, 0), 1)}, worst {np.round(sd.max(0), 1)}; the median over all vowels {np.round(np.median(m, 0), 1)} moves by {np.round(m.std(0), 1)}")
            for a, b in (("neutral", "high"), ("neutral", "low")): Q = np.array([(O[b, reg]["src"][-1]-O[b, reg]["src"][-1][0])-(O[a, reg]["src"][-1]-O[a, reg]["src"][-1][0]) for O in L])[:, 1:12]; print(f"  {b} - {a} {reg}: source, highest note, partials 2 to 12, spread in dB {np.round(Q.std(0), 1)}")
