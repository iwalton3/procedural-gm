"""python3 -I experiments/reader/mouth-pairs.py <data.npz> <out.json> [least, 6]   what the mouth of made-up people does on the average round the border between two sounds: for every kind of voice and pair (or the pair alone, where there are fewer than `least`), 40 bands from 70 ms before to 70 ms after. Texts that split() of prep.py keeps aside stay out. For PAIRS= of mouth-swap.mjs"""
import sys, json, numpy as np; AT = np.arange(-7, 8)
Z = np.load(sys.argv[1]); N = [str(x) for x in Z["sounds"]]; least = int(sys.argv[3]) if len(sys.argv) > 3 else 6; n = np.cumsum([0, *Z["n"]]); ne = np.cumsum([0, *Z["ne"]]); X, A, D, EE = Z["X"], Z["a"], Z["d"], Z["E"]; P = len(N); S = np.zeros((3*P*P, 15, 40)); C = np.zeros(3*P*P)
for c in range(len(Z["n"])):
    if Z["i"][c] % 10 == 3: continue
    q = slice(n[c], n[c+1]); E = EE[ne[c]:ne[c+1]].astype(np.float32); a, b, x = A[q], A[q]+D[q], X[q, 0]; ok = a[1:]-b[:-1] < .012; t = b[:-1][ok]*100; k = (int(Z["kind"][c])*P+x[:-1][ok])*P+x[1:][ok]; w = t[:, None]+AT; i = np.floor(w).astype(int); good = (i[:, 0] >= 0) & (i[:, -1]+1 < len(E)); i, w, k = i[good], w[good], k[good]; u = (w-i)[..., None]; np.add.at(S, k, E[i]*(1-u)+E[i+1]*u); np.add.at(C, k, 1)
out = {}; al = S.reshape(3, P*P, 15, 40).sum(0); cl = C.reshape(3, P*P).sum(0)
for j in range(P*P):
    if cl[j] >= 3: out[f"{N[j//P]} {N[j%P]}"] = (al[j]/cl[j]).round(1).tolist()
    for k in range(3):
        if C[k*P*P+j] >= least: out[f"{k} {N[j//P]} {N[j%P]}"] = (S[k*P*P+j]/C[k*P*P+j]).round(1).tolist()
json.dump(out, open(sys.argv[2], "w")); print(len(out), "rows out of", int(C.sum()), "borders")
