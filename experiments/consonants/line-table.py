"""python3 -I experiments/consonants/line-table.py <reference> <results of line-heard.py> ...   the table: a real consonant in that line, the uncut line, words; differences to the reference with the same lines"""
import sys, json, numpy as np
ref, *F = sys.argv[1:]; R = {}
for f in F:
    for n, d in json.load(open(f)).items(): R.setdefault(n, {}).update(d)
e = lambda x: x.std(ddof=1)/len(x)**.5; val = lambda n, k: {l: o["a"][k]+o["b"][k] for l, o in R[n].items()}
print(f"{'line':16s}   n   lent consonant (against {ref})   uncut line        words right      the word itself")
for n in R:
    K = [l for l in R[n] if l in R[ref]]; a, b = [np.array([val(m, 0)[l] for l in K]) for m in (n, ref)]; u, v = [np.array([val(m, 1)[l] for l in K]) for m in (n, ref)]; w = np.array([[R[m][l]["a"][2]+R[m][l]["b"][2] for l in K] for m in (n, ref)])/np.array([R[n][l]["a"][3]+R[n][l]["b"][3] for l in K]); h = np.array([[R[m][l]["a"][4]+R[m][l]["b"][4] for l in K] for m in (n, ref)])/2
    print(f"{n:16s} {len(K):3d}   {a.mean():5.1f}  {(a-b).mean():+5.1f} ± {e(a-b):.1f}         {u.mean():5.1f} {(u-v).mean():+5.1f} ± {e(u-v):.1f}   {100*w[0].mean():3.0f} % {100*(w[0]-w[1]).mean():+4.0f} ± {100*e(w[0]-w[1]):.0f}   {100*h[0].mean():3.0f} % {100*(h[0]-h[1]).mean():+4.0f} ± {100*e(h[0]-h[1]):.0f}")
