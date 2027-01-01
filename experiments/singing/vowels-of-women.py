"""python3 -I experiments/singing/vowels-of-women.py [who] [size]: from the pooled resonances of women (or men) who sing (women-and-men.json: ee, eh, ah, oh, oo, medians over 15 to 21 singers) to a row for each of our vowels. The five measured ones are nearly met; the others follow by an even map of the plane of resonances 1 and 2 (three numbers for each resonance, from five vowels, so there is little to overfit). Prints rows for src/plan.js at `size`, and what the map misses. Nobody in particular: a median of medians."""
import json, sys, math, pathlib
import numpy as np
who, size = (sys.argv[1] if len(sys.argv) > 1 else 'pop women'), float(sys.argv[2]) if len(sys.argv) > 2 else 1.3
ROOT = pathlib.Path(__file__).resolve().parents[2]; J = ROOT/'docs/research/women-and-men.json'; J = J if J.exists() else ROOT.parent/'measure-women/docs/research/women-and-men.json'; D = json.load(open(J))
V = dict(IY=[290, 2230, 2950], IH=[400, 1920, 2560], EH=[550, 1770, 2490], AE=[690, 1660, 2430], AA=[740, 1110, 2450], AO=[570, 850, 2430], AH=[620, 1200, 2480], UH=[450, 1050, 2300], UW=[310, 900, 2230], ER=[480, 1290, 1650], a=[740, 1230, 2520], i=[300, 2220, 2980], u=[340, 1230, 2260], e=[490, 1880, 2520], o=[480, 860, 2450], EY1=[500, 1900, 2560], EY2=[310, 2250, 2900], AY1=[730, 1180, 2480], AY2=[350, 2120, 2700], OW1=[540, 930, 2350], OW2=[350, 780, 2280], OUT1=[760, 1250, 2450], OUT2=[470, 960, 2350], OY1=[560, 880, 2420], OY2=[430, 1850, 2550])
SEEN = dict(ee='IY', eh='EH', ah='AA', oh='OW1', oo='UW'); got = lambda w, v: next((x['median'] for x in D if x['part'] == 'mouth' and x['what'] == w and x['who'] == who and x['vowel'] == v), None)
X = np.array([[1, math.log(V[k][0]), math.log(V[k][1])] for k in SEEN.values()]); Y = np.array([[math.log(got(f'R{j}', v)/V[k][j-1]) for j in (1, 2, 3)] for v, k in SEEN.items()]); M = X.mean(0); Z = X-M; Z[:, 0] = 1; B = np.linalg.solve(Z.T@Z+np.diag([0, .02, .02]), Z.T@Y)
f = lambda r: [math.exp(math.log(r[j])+float((np.r_[1, math.log(r[0])-M[1], math.log(r[1])-M[2]])@B[:, j])) for j in range(3)]
for v, k in SEEN.items(): print(v, 'measured', [round(got(f'R{j}', v)) for j in (1, 2, 3)], 'map', [round(x) for x in f(V[k])], 'ours at that size', [round(x*size) for x in V[k]])
print('R4', got('R4', 'all'), 'R5', got('R5', 'all'))
R = {k: [round(x/size/5)*5 for x in f(r)] for k, r in V.items()}; out = {k: [r] for k, r in R.items() if not k[-1].isdigit()}
for k, name in dict(EY='EY', AY='AY', OW='OW', OUT='AA W', OY='AO Y').items(): out[name] = [R[k+'1'], R[k+'2']]
print('ROWS '+json.dumps(out))
