"""python3 -I experiments/made-up/prosody.py <texts.json> <npz of mouths.py> ...   how made-up people time a sentence and where its tune goes, as a few numbers for src/speak.js: how long every sound lasts and what stress, the end of a word or a phrase, a cluster and the sound behind it do to that; how high every syllable lies (half steps over the middle of the person), and how much people scatter around the rule. texts.json: for every text its sentences { end, words: [{ syl: [{ ph, heavy }] }] } (scratch script; read() of src/read.js gives the same). Pool only."""
import sys, json, re, collections; import numpy as np
T = json.load(open(sys.argv[1])); V = set("IY IH EH AE AA AO AH UH UW ER EY AY OW".split()); STOP, HISS, NOSE = set("P B T D K G CH JH".split()), set("F V TH DH S Z SH ZH HH".split()), set("M N NG L R W Y".split()); MUTE = set("P T K CH F TH S SH HH".split()); SMALL = set("a an the of to in on at and or but is are was were it its it's i you he she we they my your his her our me him them us for from with by as so if than that there there's be been am i'm you're he's she's we're do does did can will would have has had not some".split())
def plan(t):
    """the sounds of a text with what is known about their place"""
    out = []
    for q, l in enumerate(T[t]):
        W = [w for w in l["words"] if w["syl"]]; S = [(w, i, s) for w in W for i, s in enumerate(w["syl"])]; n = len(S); small = lambda w: w["w"].lower() in SMALL; strong = [k for k, (w, i, s) in enumerate(S) if (s["heavy"] != 0 if len(w["syl"]) == 1 else s["heavy"] == 1) and not small(w)] or [n-1]
        for k, (w, i, s) in enumerate(S):
            ph = s["ph"]; nuc = next((j for j, p in enumerate(ph) if p in V), 0)
            for j, p in enumerate(ph): out.append(dict(p=p, syl=(q, k), j=j-nuc, vow=j == nuc, coda=j > nuc, on=j < nuc, pair=(j+1 < nuc or 0 < j < nuc) if j < nuc else (j > nuc and len(ph)-nuc > 2), strong=k in strong, small=small(w), last=i == len(w["syl"])-1, first=i == 0, many=len(w["syl"]), end=k == n-1, pen=k == n-2, nucleus=k == strong[-1], head=k == strong[0], k=k, n=n, u=k/max(1, n-1), after=ph[j+1] if j+1 < len(ph) else None, stop=l["end"], word=w["w"], since=k-max([x for x in strong if x <= k], default=-1), to=min([x for x in strong if x > k], default=n)-k, lines=len(T[t]), q=q))
    return out
P = {t: plan(t) for t in range(len(T))}; R = []; CL = collections.defaultdict(list); kinds = []
for f in sys.argv[2:]:
    D = np.load(f, allow_pickle=True); W, N, M = D["what"], D["num"], D["more"]; b = np.flatnonzero(np.r_[True, W[1:, 0] != W[:-1, 0], True])
    for a, z in zip(b, b[1:]):
        t = int(W[a, 0].split("-t")[1].split("-")[0]); pl = P[t]
        if [x.replace("NG", "N") for x in W[a:z, 1]] != [x["p"].replace("NG", "N") for x in pl]: continue
        CL[f].append((t, N[a:z, 0].astype(float), M[a:z].astype(float), pl))
C = [c for f in CL for c in CL[f]]; print(len(C), "clips")
def feat(x):
    v = x["vow"]; e = x["end"] and x["stop"] != ""; return dict(strong=v and x["strong"], small=v and x["small"], end=v and e, endstrong=v and e and x["strong"], pen=v and x["pen"], voiced=v and x["after"] is not None and x["after"] not in MUTE and x["after"] not in NOSE, mute=v and x["after"] in MUTE, nose=v and x["after"] in NOSE, open=v and x["after"] is None and x["last"], many=v*max(0, min(x["many"], 4)-1), wordend=v and x["last"], onstrong=x["on"] and x["strong"], pair=(not v) and x["pair"], coda=x["coda"], codaend=x["coda"] and e, smallc=(not v) and x["small"], onfirst=x["on"] and x["first"] and x["j"] == -1, nucleus=v and x["nucleus"])
names = sorted({x["p"] for p in P.values() for x in p}); F0 = list(feat(P[0][0])); X, Y, G = [], [], []
for c, (t, d, m, pl) in enumerate(C):
    for x, s in zip(pl, d):
        f = feat(x); X.append([*(x["p"] == n for n in names), *(float(f[k]) for k in F0)]); Y.append(np.log(max(s, .02))); G.append(c)
X, Y, G = np.array(X, float), np.array(Y), np.array(G); rate = np.zeros(len(C))
for _ in range(6): B = np.linalg.solve(X.T@X+3*np.eye(X.shape[1]), X.T@(Y-rate[G])); r = Y-X@B; rate = np.bincount(G, r)/np.bincount(G); rate -= rate.mean()
r = Y-X@B-rate[G]; print("lengths: spread of all", Y.std().round(3), "left", r.std().round(3), "rate of people", rate.std().round(3)); base = dict(zip(names, np.exp(B[:len(names)]).round(3).tolist())); more = dict(zip(F0, B[len(names):].round(3).tolist())); print({k: round(v*1000) for k, v in base.items()}); print(more)
# the tune: at 10 50 90% of every vowel, half steps over the middle of the person
rows, Z, who = [], [], []
for c, (t, d, m, pl) in enumerate(C):
    p = 12*np.log2(np.maximum(m[:, :5], 40)); v = [i for i, x in enumerate(pl) if x["vow"]]; md = np.median(p[v, 2]); g = m[:, 7]; gm = np.median(g[v]); 
    for i in v: rows.append(pl[i]); Z.append(np.r_[p[i, [0, 2, 4]]-md, g[i]-gm]); who.append(c)
Z, who = np.array(Z), np.array(who); big = np.array([Z[who == c, 1].std() for c in range(len(C))]); print("spread of the tune in one person", np.median(big).round(2), "loudness", np.median([Z[who == c, 3].std() for c in range(len(C))]).round(2))
def tune(x):
    s, e = x["strong"], x["end"]; return dict(one=1, u=x["u"]-.5, uu=(x["u"]-.5)**2, q=x["q"]/max(1, x["lines"]-1)-.5 if x["lines"] > 1 else 0, strong=s, head=x["head"], nucleus=x["nucleus"], after=x["since"] >= 1 and not s, after2=x["since"] >= 2 and not s, before=x["to"] == 1 and not s, small=x["small"], end=e, endstrong=e and s, tail=x["k"] > 0 and x["nucleus"] is False and x["to"]+x["k"] >= x["n"] and not s, begin=x["k"] == 0)
K = list(tune(rows[0])); A = np.array([[float(tune(x)[k]) for k in K] for x in rows]); out = {}
for j, n in enumerate(("early", "middle", "late", "loud")):
    b = np.linalg.solve(A.T@A+3*np.eye(len(K)), A.T@Z[:, j]); e = Z[:, j]-A@b; out[n] = dict(zip(K, b.round(2).tolist())); print(n, "spread", Z[:, j].std().round(2), "left", e.std().round(2), "of the rule", (A@b).std().round(2), out[n])
json.dump(dict(base=base, more=more, tune=out, rate=round(float(rate.std()), 3), left=round(float(r.std()), 3)), open("/dev/stdout" if len(sys.argv) < 2 else sys.argv[1]+".fit", "w"))
