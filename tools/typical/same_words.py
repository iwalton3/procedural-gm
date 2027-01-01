"""The words of real singers, sung again by ours: python3 -I tools/typical/same_words.py <step> [ways]: lay (when every known sound is sung, in the recordings of N20EMv2), pieces (what experiments/singing/same-words.mjs then sings into the folder of a way, "now"), hear people now, when people now, and after that step, count, lost, differ, shares, cross, songs, pool. What came out: docs/research/same-words.md.
Everything about single singers, and every word, stays in refs/typical-singing/work/same-words/ (ignored by git)."""
import sys, os, json, re, zlib, pathlib, subprocess, collections, concurrent.futures as cf; HERE_ = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE_, os.path.join(HERE_, "..")]
import numpy as np; from scipy.signal import resample_poly
from voice import Take, load, notes as steps, runs, HOME, FR
from phones import AM
WORK = HOME/"work/same-words"; D = HOME/"work/n20em-notes"; clean = lambda t: re.sub(r"[^A-Z' ]", "", t.upper().replace("-", " ").replace("’", "'")); secs = lambda t: sum(float(x)*60**i for i, x in enumerate(reversed(t.split(":"))))
VOW = "AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()
# which letters a sound is written with, the likeliest first
SPELT = {k: v.split() for k, v in {"AA": "O A AU AW E", "AE": "A AI AU", "AH": "U A O E I OU OE EA IO IA AI OO", "AO": "O A AU AW OU OA OO AUGH OUGH", "AW": "OU OW OUGH", "AY": "I Y IE IGH EYE EIGH UY AI YE", "EH": "E EA A AI IE AY EI UE", "ER": "ER IR UR OR AR R RE EAR ERE OUR EUR", "EY": "A AI AY EY EA EIGH EI E", "IH": "I E Y A U UI EE EA IE EI O AI", "IY": "E EE EA Y I IE EY EI EO", "OW": "O OW OA OE OUGH EW OH", "OY": "OI OY", "UH": "U OO OU O", "UW": "U OO O OU UE EW WO OUGH UI IEU OE",
  "B": "B BB", "CH": "CH TCH T C", "D": "D DD LD ED", "DH": "TH", "F": "F FF PH GH LF", "G": "G GG GU GH X", "HH": "H WH", "JH": "J G DG DGE GE D", "K": "K C CK CH CC Q X LK QU", "L": "L LL", "M": "M MM MB LM MN", "N": "N NN KN GN", "NG": "NG N", "P": "P PP", "R": "R RR WR RH", "S": "S SS C SC X ST CE SE PS", "SH": "SH S T C SS CH TI CI", "T": "T TT ED TH BT GHT", "TH": "TH", "V": "V F VE", "W": "W WH U O", "Y": "Y I U E", "Z": "Z S ZZ X SE ZE", "ZH": "S G Z"}.items()}
def spell(word, ph):
    """for every sound the letters (from, to) it is written with"""
    w, n, m = word, len(word), len(ph); I = 1e9; A = np.full((m+1, n+1), I); A[0, 0] = 0; B = {}
    for i in range(m+1):
        for j in range(n+1):
            if A[i, j] >= I: continue
            def to(a, b, c, how):
                if A[i, j]+c < A[a, b]-1e-9: A[a, b] = A[i, j]+c; B[a, b] = (i, j, how)
            if j < n: to(i, j+1, .3 if w[j] == "'" else 1 if w[j] in "EHWGK" else 1.4, "mute")
            if i < m:
                to(i+1, j, 2.2, "none")
                for q, s in enumerate(SPELT[ph[i]]):
                    if w.startswith(s, j): to(i+1, j+len(s), .02*q-.05*(len(s)-1), "said")
                if j < n: to(i+1, j+1, 3, "said")
    out = [None]*m; i, j = m, n
    while (i, j) != (0, 0):
        a, b, how = B[i, j]
        if how != "mute": out[a] = (b, j) if how == "said" else (max(0, b-1), b) if b else (0, 1)
        i, j = a, b
    return out
def book():
    d = collections.defaultdict(list)
    for l in open(AM/"cmudict-en-us.dict"): w, *p = l.split(); d[re.sub(r"\(\d+\)$", "", w).upper()].append(p)
    return d
FOLD = {"AX": "AH", "IX": "IH"}; ESP = [("aI@", ["AY", "ER"]), ("aU@", ["AW", "ER"]), ("tS", ["CH"]), ("dZ", ["JH"]), ("eI", ["EY"]), ("aI", ["AY"]), ("aU", ["AW"]), ("oU", ["OW"]), ("OI", ["OY"]), ("i@", ["IH", "R"]), ("e@", ["EH", "R"]), ("A@", ["AA", "R"]), ("O@", ["AO", "R"]), ("o@", ["AO", "R"]), ("U@", ["UH", "R"]), ("3:", ["ER"]), ("i:", ["IY"]), ("u:", ["UW"]), ("A:", ["AA"]), ("O:", ["AO"]), ("@L", ["AH", "L"]), ("I2", ["IH"]), ("I#", ["IH"]), ("a#", ["AH"]), ("I", ["IH"]), ("E", ["EH"]), ("a", ["AE"]), ("V", ["AH"]), ("0", ["AA"]), ("U", ["UH"]), ("@", ["AH"]), ("3", ["ER"]), ("i", ["IY"]), ("u", ["UW"]), ("N", ["NG"]), ("T", ["TH"]), ("D", ["DH"]), ("S", ["SH"]), ("Z", ["ZH"]), ("j", ["Y"]), ("t#", ["T"]), ("*", ["T"])]+[(c.lower(), [c]) for c in "BDFGKLMNPRSTVWZ"]+[("h", ["HH"])]
def espeak(words):
    """[(sounds, which vowels are stressed)]: for words that the dictionary lacks, and for the stress of all"""
    out = subprocess.run(["espeak", "-q", "-x", "-v", "en-us"], input="\n".join(w.lower() for w in words), capture_output=True, text=True).stdout.strip("\n").split("\n"); R = []
    for l in out:
        s = l.strip(); ph, st, hit = [], [], 0; i = 0
        while i < len(s):
            if s[i] in "',": hit = max(hit, 2 if s[i] == "'" else 1); i += 1; continue
            m = next((e for e in ESP if s.startswith(e[0], i)), None)
            if not m: i += 1; continue
            for p in m[1]:
                ph.append(p)
                if p in VOW: st.append(hit); hit = 0
            i += len(m[0])
        R.append((ph, st))
    return R
def trace(P, lines, SYM, BLANK):
    """for every letter of the known lines the time (s) at which the recognizer sees it, and how surely; [line][letter of clean(line)]. None where the recording ends before"""
    at = {c: [i for i, y in enumerate(SYM) if y.upper() == c and i < P.shape[1] and i != BLANK] for c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ' "}; text = [(c, i, j) for i, l in enumerate(lines) for j, c in enumerate(l+" ")]; S = np.stack([np.logaddexp.reduce(P[:, at[c]], 1) for c, *_ in text], 1); n = len(text); T = len(P); E = np.empty((T, 2*n+1), np.float32); E[:, 0::2] = P[:, BLANK][:, None]; E[:, 1::2] = S
    same = np.array([i > 0 and text[i][0] == text[i-1][0] for i in range(n)]); V = np.full(2*n+1, -1e9, np.float32); V[0], V[1] = E[0, 0], E[0, 1]; W = np.zeros((T, 2*n+1), np.int8); ok = np.zeros(2*n+1, bool); ok[3::2] = ~same[1:]
    for t in range(1, T): c = np.stack([V, np.r_[-1e9, V[:-1]], np.where(ok, np.r_[-1e9, -1e9, V[:-2]], -1e9)]); W[t] = c.argmax(0); V = c.max(0)+E[t]
    s = int(np.argmax(V)); out = [[None]*(len(l)+1) for l in lines]; best = {}
    for t in range(T-1, -1, -1):
        if s % 2: c, i, j = text[s//2]; q = E[t, s]; b = best.setdefault((i, j), [t, q]); b[:] = [t, q] if q >= b[1] else b
        s -= int(W[t, s])
    for (i, j), (t, q) in best.items(): out[i][j] = (round(t*.02+.0125, 3), round(float(q), 2))
    return out
def ears():
    """tools/hear.py, whose name is taken in this folder"""
    import importlib.util as u; s = u.spec_from_file_location("hear_", os.path.join(HERE_, "..", "hear.py")); m = u.module_from_spec(s); s.loader.exec_module(m); return m.net, m.C, m.SYM, m.decode, m.ed
def seen(net, x, dev):
    """log chances of all letters every 20 ms, 16 s at a time with 2 s of company"""
    import torch; P = []; step, pad = 16000*16, 16000*2
    for a in range(0, len(x), step):
        s = x[max(0, a-pad):a+step+pad]
        if len(s) < 4000: continue
        with torch.no_grad(): L = net(torch.tensor((s-s.mean())/(s.std()+1e-7))[None].float().to(dev)).logits[0].log_softmax(-1).cpu().numpy()
        t = max(0, a-pad)+np.arange(len(L))*320+200; P.append(L[(t >= a) & (t < a+step)])
    return np.concatenate(P)
def fit(M, Sc, L, cut, words, tries, letters):
    """the best pronunciation of every word and the times of its sounds in one line. letters: times for each letter of each word; cut: the frames of this line"""
    a, b = cut
    def go(ph):
        flat = [(w, k) for w in range(len(ph)) for k in range(len(ph[w]))]; mid = []
        for w, p in enumerate(ph):
            sp = spell(words[w], p)
            for f, t in sp: q = [letters[w][i] for i in range(f, max(t, f+1)) if i < len(letters[w]) and letters[w][i]]; mid.append(np.mean([z[0] for z in q]) if q else np.nan)
        mid = np.array(mid); ok = np.isfinite(mid); mid = np.interp(np.arange(len(mid)), np.flatnonzero(ok), mid[ok]) if ok.any() else np.linspace(a/100, b/100, len(mid)); n = len(mid); m = mid*100-a
        lo = [0 if k == 0 else m[k-1]-10 for k in range(n)]; hi = [b-a if k == n-1 else m[k+1]+10 for k in range(n)]; lo = [min(l, m[k]-8) for k, l in enumerate(lo)]; hi = [max(h, m[k]+10) for k, h in enumerate(hi)]
        return L(M, Sc[a:b], ph, lo, hi)
    ph = [t[0] for t in tries]; best = go(ph)
    for w, t in enumerate(tries):
        for v in t[1:4]:
            q = ph[:w]+[v]+ph[w+1:]; r = go(q)
            if r[0] > best[0]+1e-9 and r[0] > -1e4: best, ph = r, q
    return best, ph
LEGAL = {tuple(x.split()) for x in "S T|S P|S K|S W|S L|S N|S M|T R|D R|P R|B R|K R|G R|F R|TH R|SH R|P L|B L|K L|G L|F L|T W|K W|S T R|S P R|S K R|S P L|S K W|K Y|F Y|M Y|B Y|P Y|HH Y|V Y".split("|")}
def syllables(ph):
    """sounds of a word -> [(from, vowel, to)]: as many consonants as a word can begin with go to the vowel after them"""
    V = [i for i, p in enumerate(ph) if p in VOW]; out = []; at = 0
    for q, v in enumerate(V):
        if q == len(V)-1: out.append((at, v, len(ph))); break
        nx = V[q+1]; c = nx-v-1; k = c
        while k > 1 and tuple(ph[nx-k:nx]) not in LEGAL: k -= 1
        if k == 1 and ph[nx-1] == "NG": k = 0
        out.append((at, v, nx-k)); at = nx-k
    return out
def lay():
    import torch; net, C, SYM = ears()[:3]; from phones import Model, lay as path; dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev); M = Model(); B = book(); J = json.loads((D/"metadata_split_by_song.json").read_text()); songs = collections.defaultdict(list); [songs[k.rsplit("-", 1)[0]].append(k) for k in sorted(J)]; F = [p for p in sorted((HOME/"n20em").glob("*.flac")) if p.stem in songs]
    W = sorted({w for p in F for k in songs[p.stem] for w in clean(J[k]["lyrics"]).split()}); E = dict(zip(W, espeak(W))); (WORK/"people").mkdir(parents=True, exist_ok=True); tot = collections.Counter()
    for p in F:
        x = resample_poly(load(p), 160, 441).astype(np.float32); ks = songs[p.stem]; text = [clean(J[k]["lyrics"]).strip() for k in ks]; T = trace(seen(net, x, dev), text, SYM, C.pad_token_id); r = np.sqrt(np.convolve(x**2, np.ones(400)/400, "same")[::160]); Sc = M.scores(x, r[:len(x)//160] > .05*np.percentile(r, 95)); lines = []
        for i, l in enumerate(text):
            tm = [t for t in T[i][:-1] if t]
            if not l or len(tm) < len(l) or i+1 < len(text) and T[i+1][0] is None and tm[-1][0] > len(x)/16000-1.5: tot["not reached"] += not tm; continue
            a = int(max(0, tm[0][0]-.35)*100); b = int(min(len(x)/16000, tm[-1][0]+.9)*100); z = T[i+1][0] if i+1 < len(T) else None; b = min(b, int(z[0]*100-3)) if z else b; b = min(b, len(Sc)); o = max((q[0] for q in T[i-1] if q), default=0) if i else 0; a = max(a, int(o*100+3)); words = l.split(); at = np.cumsum([0]+[len(w)+1 for w in words]); lt = [T[i][at[w]:at[w]+len(words[w])] for w in range(len(words))]
            tries = [B[w] or [E[w][0]] for w in words]
            if not all(any(q in VOW for q in t[0]) for t in tries) or b-a < 20: tot["no sounds"] += 1; continue
            (sc, seg), ph = fit(M, Sc, path, (a, b), words, tries, lt); own = secs(J[ks[i]]["duration"]); tot["lines"] += 1
            if sc < -1e4: tot["did not fit"] += 1; continue
            stress = []
            for w, q in zip(words, ph): s = E[w][1]; n = sum(z in VOW for z in q); s = s if len(s) == n else [2]+[0]*(n-1); stress.append(s)
            lines.append(dict(i=i, words=words, ph=ph, stress=stress, seg=[(w, q, round((a+f)/100, 2), round((a+t)/100, 2)) for w, q, f, t in seg], letters=lt, fit=round(float(sc), 2), own=own))
        (WORK/"people"/f"{p.stem}.json").write_text(json.dumps(dict(singer=p.stem.rsplit("-", 1)[0], lines=lines))); tot["recordings"] += 1
    print(dict(tot))
LIGHT = set("A AN THE OF IN ON AT TO BY FOR FROM WITH AND BUT OR IS ARE WAS BE IT ITS AS IF THAT THAN MY YOUR HIS HER OUR THEIR I YOU HE SHE WE THEY ME HIM THEM US WILL WOULD CAN HAVE HAS HAD NOT SO INTO LIKE UNDER OVER BETWEEN BEFORE AFTER WITHOUT INSIDE ABOVE BEHIND UNTIL".split()); OURS = {"NG": "N", "AW": "AA W", "OY": "AO Y"}
def sexes():
    import pickle; T = pickle.load(open(HOME/"work/women-men/traits.pkl", "rb")); low = {k[1]: np.percentile([n["key"] for n in g], 10) for k, g in T.items() if k[0] == "n20em"}; return {w: "men" if v < 50 else "women" for w, v in low.items() if v < 50 or v > 52}
def good(L): S = [s for s in L["seg"] if s[0] >= 0]; d = S[-1][3]-S[0][2]; return abs(d-L["own"]) < .2+.2*L["own"] and d > .5
STOPS = {"P", "T", "K", "B", "D", "G", "CH", "JH"}
def rest(T, end, to, more, last, first):
    """(where a syllable really ends, does it go on into the next one). The aligner puts silence into soft sounds, so a pause is only where nobody sounds: neither voice nor anything within 15 dB of it, for 70 ms, or 160 where a stop is closed"""
    a, b = int(end*FR), int(to*FR); on = T.v[a:b] | (T.E[a:b] > T.ref-15); off = max(runs(~on), key=lambda r: r[1]-r[0], default=(0, 0)); least = .16 if last in STOPS or first in STOPS else .07
    if more and (off[1]-off[0])/FR < least: return end, True
    return (a+off[0])/FR if off[1] > off[0] and off[0] < .5*FR else end, False
def tune(p):
    """one recording -> its pieces: 8 to 24 s of lines that follow each other, every syllable with its notes"""
    J = json.loads((WORK/"people"/f"{p.stem}.json").read_text()); T = Take(p); lines = [L for L in J["lines"] if good(L)]; out, now = [], []; ends = lambda L: ([s for s in L["seg"] if s[0] >= 0][0][2], [s for s in L["seg"] if s[0] >= 0][-1][3])
    groups = []
    for L in lines:
        a, b = ends(L)
        if groups and L["i"] == groups[-1][-1]["i"]+1 and b-ends(groups[-1][0])[0] < 24 and a-ends(groups[-1][-1])[1] < 3 and a >= ends(groups[-1][-1])[1]-.02: groups[-1].append(L)
        else: groups.append([L])
    for G in groups:
        a0, b0 = ends(G[0])[0]-.3, ends(G[-1])[1]+.3
        if b0-a0 < 3.5: continue
        S = []; W = []
        for L in G:
            seg = [s for s in L["seg"] if s[0] >= 0]; at = 0
            for w, ph in enumerate(L["ph"]):
                Y = syllables(ph)
                for k, (i, v, j) in enumerate(Y):
                    q = seg[at+i:at+j]; heavy = 0 if len(Y) == 1 and L["words"][w] in LIGHT else int(L["stress"][w][k] == 2); S.append(dict(w=len(W), ph=[s[1] for s in q], v=v-i, t=[(s[2], s[3]) for s in q], heavy=heavy, first=k == 0, line=L["i"]))
                W.append(L["words"][w]); at += len(ph)
        N = []; med = float(np.nanmedian(T.c)); last = None
        for k, s in enumerate(S):
            on = s["t"][s["v"]][0]; end = s["t"][-1][1]; nx = S[k+1] if k+1 < len(S) else None; end, joined = rest(T, end, nx["t"][0][0] if nx else min(end+.6, T.n/FR), nx is not None, s["ph"][-1], nx and nx["ph"][0]); s["end"] = end; s["joined"] = joined; stop = nx["t"][nx["v"]][0] if joined else end; hi = max(s["t"][s["v"]][1], min(stop, end)); fa, fb = int(on*FR), max(int(on*FR)+2, int(hi*FR)); q = [(max(n[0], fa), min(n[1], fb), n[2]) for n in T.N if min(n[1], fb)-max(n[0], fa) > .1*FR]; c = T.c[fa:fb]
            if not q: m = float(np.nanmedian(c)) if np.isfinite(c).sum() > 3 else None; q = [(fa, fb, m)]
            r = [q[0]]
            for z in q[1:]:
                if z[2] is not None and abs(z[2]-r[-1][2]) > 70 and z[0]/FR-(r[-1][0]/FR if len(r) > 1 else on) > .1 and stop-z[0]/FR > .1: r.append(z)
            ph = [OURS.get(x, x) for x in s["ph"]]; v = s["v"]; ts = [on]+[z[0]/FR for z in r[1:]]+[stop]
            for i, z in enumerate(r):
                key = None if z[2] is None else 69+z[2]/100; N.append(dict(ph=" ".join((ph[:v] if i == 0 else [])+[ph[v]]+(ph[v+1:] if i == len(r)-1 else [])), t=round(ts[i]-a0, 4), d=round(ts[i+1]-ts[i], 4), key=key, heavy=s["heavy"], syl=k, line=s["line"], end=not nx or nx["w"] != s["w"], **({"held": True} if i else {}), **({"inner": True} if not s["first"] and not s["heavy"] and not i else {})))
        keys = [n["key"] for n in N if n["key"] is not None]
        if not keys: continue
        for i, n in enumerate(N):
            if n["key"] is None: n["key"] = next((N[j]["key"] for d in range(1, len(N)) for j in (i-d, i+d) if 0 <= j < len(N) and N[j]["key"] is not None))
            n["key"] = round(n["key"], 2)
        out.append(dict(id=f"{p.stem}_{G[0]['i']:02d}", rec=p.stem, singer=J["singer"], a=round(a0, 3), b=round(b0, 3), words=W, lines=[L["i"] for L in G], syl=S, notes=N, sounds=[(sum(len(l["words"]) for l in G[:g])+w, q, round(f-a0, 3), round(t-a0, 3)) for g, L in enumerate(G) for w, q, f, t in L["seg"] if w >= 0]))
    return out
def pieces():
    X = sexes(); F = [p for p in sorted((HOME/"n20em").glob("*.flac")) if (WORK/"people"/f"{p.stem}.json").exists() and p.stem.rsplit("-", 1)[0] in X]
    with cf.ProcessPoolExecutor(12) as ex: R = [dict(z, sex=X[z["singer"]]) for r in ex.map(tune, F) for z in r]
    who = sorted(X); [z.update(who=who.index(z["singer"])) for z in R]; (WORK/"pieces.json").write_text(json.dumps(R)); L = [z["b"]-z["a"] for z in R]
    for g in ("women", "men"): Q = [z for z in R if z["sex"] == g]; print(g, len({z["singer"] for z in Q}), "singers", len(Q), "pieces", sum(len(z["lines"]) for z in Q), "lines", sum(len(z["words"]) for z in Q), "words", sum(len(z["notes"]) for z in Q), "notes", round(sum(z["b"]-z["a"] for z in Q)/60, 1), "minutes")
    print("lengths", np.percentile(L, [5, 25, 50, 75, 95]).round(1))
def pieces_of(way=""): f = WORK/way/"pieces.json"; return json.loads((f if f.exists() else WORK/"pieces.json").read_text())
def cross():
    """is it the text or the tune that a recognizer finds hard? Words of the radio on real notes, real words on notes of the radio, and the radio as it is, all by the same singers. Lines are exchanged for lines with as many syllables, stresses where stresses were"""
    P = json.loads((WORK/"pool.json").read_text()); L = pieces_of(); back = {"AA W": "AW", "AO Y": "OY"}; V = set(VOW); real = collections.defaultdict(list); radio = collections.defaultdict(list); used = collections.Counter()
    def sounds(ph): return [z for z in re.sub("AO Y", "OY", re.sub("AA W(?! [A-Z]*[A-Z])", "AW", " ".join(ph))).split()] if " ".join(ph) not in back else [back[" ".join(ph)]]
    for p in L:
        for i in p["lines"]:
            S = [s for s in p["syl"] if s["line"] == i]; w0 = S[0]["w"]; real[p["sex"], len(S)].append(dict(words=p["words"][w0:S[-1]["w"]+1], syl=[dict(ph=s["ph"], v=s["v"], heavy=s["heavy"], first=s["first"], w=s["w"]-w0) for s in S], key=f"{p['rec'].rsplit('-', 1)[1]}|{i}"))
    P = [l for l in P if all(any(x in V for x in s["ph"]) for s in l["syl"])]
    for l in P:
        S = []
        for s in l["syl"]:
            ph = list(s["ph"]); v = next(k for k, x in enumerate(ph) if x in V)
            if ph[v:v+2] in (["AA", "W"], ["AO", "Y"]): ph[v:v+2] = ["AW" if ph[v] == "AA" else "OY"]
            S.append(dict(ph=ph, v=v, heavy=s["heavy"], first=s["first"], w=s["word"]))
        l["S"] = S; radio[l["sex"], len(S)].append(dict(words=l["words"], syl=S, key="|".join(l["words"])))
    def other(pool, S, sex):
        C = pool[sex, len(S)]
        if not C: return None
        c = min(C, key=lambda c: (sum(a["heavy"] != b["heavy"] for a, b in zip(c["syl"], S))+1.5*used[c["key"]], zlib.crc32(c["key"].encode())/2**32)); used[c["key"]] += 1; return c
    def make(id, sex, who, singer, slots):
        """slots: [(line of words, notes [(t, d, key, which syllable, held)])], times in the piece"""
        W, Y, N, Z = [], [], [], []
        for n, (c, notes) in enumerate(slots):
            w0, y0 = len(W), len(Y); W += c["words"]
            for k, s in enumerate(c["syl"]):
                M = [m for m in notes if m[3] == k]; ph = [OURS.get(x, x) for x in s["ph"]]; v = s["v"]; Y.append(dict(w=w0+s["w"], ph=s["ph"], v=v, heavy=s["heavy"], first=s["first"], line=n))
                for q, m in enumerate(M): N.append(dict(ph=" ".join((ph[:v] if not q else [])+[ph[v]]+(ph[v+1:] if q == len(M)-1 else [])), t=round(m[0], 4), d=round(m[1], 4), key=m[2], heavy=s["heavy"], syl=y0+k, line=n, **({"held": True} if q else {}), **({"inner": True} if not s["first"] and not s["heavy"] and not q else {})))
                a, b = M[0][0], M[-1][0]+M[-1][1]; e = len(ph)-v-1; c_ = min(.07, (b-a)*.5/max(1, e)); Z += [(w0+s["w"], x, a-.07*(v-i), a-.07*(v-i-1)) for i, x in enumerate(s["ph"][:v])]+[(w0+s["w"], s["ph"][v], a, b-e*c_)]+[(w0+s["w"], x, b-(e-i)*c_, b-(e-i-1)*c_) for i, x in enumerate(s["ph"][v+1:])]
        return dict(id=id, sex=sex, who=who, singer=singer, a=0, b=N[-1]["t"]+N[-1]["d"]+.3, words=W, lines=list(range(len(slots))), syl=Y, notes=N, sounds=Z)
    A, left = [], 0
    for p in L:
        slots = []
        for i in p["lines"]:
            y = [k for k, s in enumerate(p["syl"]) if s["line"] == i]; c = other(radio, [p["syl"][k] for k in y], p["sex"]); left += not c
            if c: slots.append((c, [(n["t"], n["d"], n["key"], n["syl"]-y[0]) for n in p["notes"] if n["line"] == i]))
        if slots: A.append(make(p["id"], p["sex"], p["who"], p["singer"], slots))
    B, C = [], []; X = {}; [X.setdefault((p["sex"], p["who"]), p["singer"]) for p in L]; songs = collections.defaultdict(list); [songs[l["sex"], l["song"]].append(l) for l in P]; turn = collections.Counter()
    for (sex, song), G in sorted(songs.items()):
        T = [k for k in sorted(X) if k[0] == sex]; _, who = T[turn[sex] % len(T)]; turn[sex] += 1; one, two, at = [], [], .5
        for l in G:
            c = other(real, l["S"], sex); end = l["notes"][-1]["t"]+l["notes"][-1]["d"]
            if not c or at+end > 24: continue
            M = [(at+n["t"], n["d"], n["key"], n["syl"]) for n in l["notes"]]; one.append((dict(words=l["words"], syl=l["S"]), M)); two.append((c, M)); at += end+.6
        if one: id = song.replace(" ", ""); B.append(make(id, sex, who, X[sex, who], one)); C.append(make(id, sex, who, X[sex, who], two))
    for way, R in (("radio-on-real", A), ("radio", B), ("real-on-radio", C)): (WORK/way).mkdir(exist_ok=True); (WORK/way/"pieces.json").write_text(json.dumps(R)); print(way, len(R), "pieces", sum(len(p["words"]) for p in R), "words", f"{np.median([n['d'] for p in R for n in p['notes']]):.2f} s a note", f"{sum(len(p['syl']) for p in R)/sum(n['d'] for p in R for n in p['notes']):.2f} syllables a second,", "key", np.median([n["key"] for p in R if p["sex"] == "women" for n in p["notes"]]))
    print(left, "lines had nothing as long")
def sound(way, p, cache={}):
    """16 kHz of one piece: way "people", or a folder of same-words.mjs"""
    if way != "people": return load16(WORK/way/f"{p['id']}.flac")
    if p["rec"] not in cache: cache.clear(); cache[p["rec"]] = load16(HOME/"n20em"/f"{p['rec']}.flac")
    return cache[p["rec"]][int(p["a"]*16000) if p["a"] > 0 else 0:int(p["b"]*16000)]
def load16(p): x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-t", "80", "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout, np.float32); return x/(np.abs(x).max()+1e-9)
def written(P, SYM, BLANK):
    """what the recognizer writes: [(letter, seconds)]"""
    out, was = [], -1
    for t, k in enumerate(P.argmax(1)):
        if k != was and k != BLANK and k < len(SYM): out.append((SYM[k].upper(), round(t*.02+.0125, 3)))
        was = k
    return out
def tidy(H): H = [(c, t) for c, t in H if re.match("[A-Z' ]", c)]; return [h for i, h in enumerate(H) if h[0] != " " or i and H[i-1][0] != " "]
def pairs(a, b, cost):
    """the cheapest way to lay two lists along each other: [(i or None, j or None)]"""
    n, m = len(a), len(b); A = np.zeros((n+1, m+1)); A[:, 0] = np.arange(n+1); A[0] = np.arange(m+1); C = np.array([[cost(x, y) for y in b] for x in a]).reshape(n, m)
    for i in range(1, n+1):
        for j in range(1, m+1): A[i, j] = min(A[i-1, j]+1, A[i, j-1]+1, A[i-1, j-1]+C[i-1, j-1])
    i, j, out = n, m, []
    while i or j:
        if i and j and abs(A[i, j]-A[i-1, j-1]-C[i-1, j-1]) < 1e-9: i -= 1; j -= 1; out.append((i, j))
        elif i and abs(A[i, j]-A[i-1, j]-1) < 1e-9: i -= 1; out.append((i, None))
        else: j -= 1; out.append((None, j))
    return out[::-1]
def hear(*ways):
    """keeps what the recognizer writes, and how likely it finds every known letter, in <way>/heard.json"""
    import torch; net, C, SYM, decode, ed = ears(); dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev); L = pieces_of(); BLANK = C.pad_token_id
    for way in ways:
        R = {}; (WORK/way).mkdir(exist_ok=True); L = pieces_of(way)
        for p in L:
            if way != "people" and not (WORK/way/f"{p['id']}.flac").exists(): continue
            x = sound(way, p); z = (x-x.mean())/(x.std()+1e-7)
            with torch.no_grad(): P = net(torch.tensor(np.pad(z, (1600, 1600)))[None].float().to(dev)).logits[0].log_softmax(-1).cpu().numpy()
            P = P[5:]; H = tidy(written(P, SYM, BLANK)); K = trace(P, [" ".join(p["words"])], SYM, BLANK)[0]; old = "".join(decode(net_(net, x[i:i+128000], dev)) + " " for i in range(0, len(x), 128000) if len(x)-i > 2000); R[p["id"]] = dict(heard=H, known=K, old=re.sub(r"[^A-Z' ]", "", old))
        (WORK/way/"heard.json").write_text(json.dumps(R)); print(way, len(R), "pieces heard")
def net_(net, x, dev):
    import torch
    with torch.no_grad(): return net(torch.tensor((x-x.mean())/(x.std()+1e-7))[None].float().to(dev)).logits[0].argmax(-1).tolist()
short = lambda w: re.sub(r"(.)\1+", r"\1", w.replace("'", ""))
class Alike:
    """is what was written this word? "whiiite" is, a note was long, and so is "too" for "two": what sounds alike cannot be told apart"""
    def __init__(s): s.B = book()
    def __call__(s, a, b): return a == b or short(a) == short(b) or bool({tuple(p) for p in s.B.get(a, ())} & {tuple(p) for p in s.B.get(b, ())})
def judged(way, only=None, alike=None):
    """[(piece, [did the word arrive], {word: what was written instead}, yardstick of understood.py)]"""
    H = json.loads((WORK/way/"heard.json").read_text()); return judged_from(H, [p for p in pieces_of(way) if not only or p["singer"] in only], alike or Alike())
def judged_from(H, L, alike):
    L = [p for p in L if p["id"] in H]; out = []
    for p in L:
        h = H[p["id"]]; got, now = [], None
        for c, t in h["heard"]:
            if c == " ": now = None; continue
            if now is None: now = ["", t, t]; got.append(now)
            now[0] += c; now[2] = t
        W = p["words"]; at = {}; [at.setdefault(w, []).append((a, b)) for w, _, a, b in p["sounds"]]; T = [(at[w][0][0], at[w][-1][1]) for w in range(len(W))]
        def cost(i, g): a, b = T[i]; far = max(0, a-.4-g[2], g[1]-b-.4); return 2 if far else 0 if alike(W[i], g[0]) else .7+.6*(1-same(W[i], g[0]))
        Q = pairs(list(range(len(W))), got, cost); ok = np.zeros(len(W), bool); inst = {}
        for i, j in Q:
            if i is not None and j is not None and alike(W[i], got[j][0]): ok[i] = True
            elif i is not None: inst[i] = got[j][0] if j is not None else ""
        for i in range(len(W)-1):                           # "goodbye", "good bye", "sing a", "singa": where a word ends is not a sound
            if not ok[i] and not ok[i+1]:
                g = [z[0] for z in got if z[1] < T[i+1][1]+.3 and z[2] > T[i][0]-.3]
                if short(W[i]+W[i+1]) in [short(z) for z in g]+[short(a+b) for a, b in zip(g, g[1:])]: ok[i] = ok[i+1] = True
        o = h["old"].split(); out.append((p, ok, inst, 100*np.mean([w in o for w in W]), h))
    return out
def same(a, b): import difflib; return difflib.SequenceMatcher(None, a, b).ratio()
def per(J, key):
    """{singer: value}: all pieces of one singer together"""
    G = collections.defaultdict(list); [G[(j[0]["sex"], j[0]["singer"])].append(j) for j in J]; return {k: key(v) for k, v in G.items()}
def quart(v): return "[too few]" if len(v) < 5 else "{0:.0f} [{1:.0f}, {2:.0f}]".format(*np.percentile(v, [50, 25, 75]))
def count(*ways):
    B = {}; first = None
    for way in ways:
        J = judged(way); Z = score(tokens(way, J)); first = first or Z; A = per(J, lambda v: (100*np.concatenate([j[1] for j in v]).mean(), np.average([j[3] for j in v], weights=[len(j[1]) for j in v]), np.mean([z[1] for j in v for z in j[4]["known"] if z]))); B[way] = A
        print(way.ljust(14), "  ".join(f"{g}: words {quart([v[0] for k, v in A.items() if k[0] == g])}, as in understood.py {quart([v[1] for k, v in A.items() if k[0] == g])}, sure {np.median([v[2] for k, v in A.items() if k[0] == g]):.2f}" for g in ("women", "men")))
        print(" "*16+"  ".join(f"{g}: words whose sounds arrive {quart([v for k, v in Z.items() if k[0] == g])}, against {ways[0]}, singer by singer {quart([v-first[k] for k, v in Z.items() if k[0] == g])}" for g in ("women", "men")))
    return B
def when(*ways):
    """where every known sound lies, found in the same way in people and in ours: <way>/when.json, for each piece [(word, sound, from, to)]"""
    from phones import Model, lay as path; M = Model(); L = pieces_of()
    for way in ways:
        H = json.loads((WORK/way/"heard.json").read_text()); R = {}; off = []
        for p in L:
            if p["id"] not in H: continue
            x = sound(way, p); r = np.sqrt(np.convolve(x**2, np.ones(400)/400, "same")[::160]); Sc = M.scores(x, r[:len(x)//160] > .05*np.percentile(r, 95)); K = H[p["id"]]["known"]; at = np.cumsum([0]+[len(w)+1 for w in p["words"]]); out = []; w = 0; ph = collections.defaultdict(list); [ph[a].append(b) for a, b, *_ in p["sounds"]]; ends = {}
            line = [None]*len(p["words"])
            for s in p["syl"]: line[s["w"]] = s["line"]
            for i in p["lines"]:
                W = [k for k, l in enumerate(line) if l == i]; T = [q[2:] for q in p["sounds"] if q[0] in W]; a = max(0, int(T[0][0]*100)-25); b = min(len(Sc), int(T[-1][1]*100)+25); nx = [q[2] for q in p["sounds"] if q[0] == W[-1]+1]; b = min(b, int(nx[0]*100)+5) if nx else b; a = max(a, out[-1][3] and int(out[-1][3]*100)) if out else a
                lt = [[K[j] if K[j] and T[0][0]-.5 < K[j][0] < T[-1][1]+.5 else None for j in range(at[k], at[k]+len(p["words"][k]))] for k in W]
                (sc, seg), _ = fit(M, Sc, path, (a, b), [p["words"][k] for k in W], [[ph[k]] for k in W], lt)
                if sc < -1e4: (sc, seg), _ = fit(M, Sc, path, (a, b), [p["words"][k] for k in W], [[ph[k]] for k in W], [[None]*len(z) for z in lt])
                out += [(W[k], q, round((a+f)/100, 2), round((a+t)/100, 2)) for k, q, f, t in seg if k >= 0]
            R[p["id"]] = out
        (WORK/way/"when.json").write_text(json.dumps(R)); print(way, len(R), "pieces laid")
def truth(way, p):
    """the same from the engine itself: [(word, sound, from, to)], pieces of one sound (closure, burst, breath) together, and the pieces"""
    S = json.loads((WORK/way/f"{p['id']}.json").read_text()); out = []; k = 0
    for i, s in enumerate(p["syl"]):
        mine = [z for z in S if z[0] == i]; v = next(q for q, z in enumerate(mine) if z[4] == "V"); names = [OURS.get(x, x) for x in s["ph"]]
        def group(L, names):
            G = [];
            for z in L:
                if len(G) < len(names) and (not G or z[1] != names[len(G)-1] or len(G) < len(names) and z[4] == "-" and names[len(G)] == z[1]): G.append([])
                G[-1].append(z)
            return G
        a, b = group(mine[:v], names[:s["v"]]), group(mine[v+1:], names[s["v"]+1:]); L = a+[[mine[v]]]+b
        if len(L) != len(names): return None
        out += [(s["w"], n, L[q][0][2], L[q][-1][3], [z[2:] for z in L[q]]) for q, n in enumerate(s["ph"])]
    return out
def step(way="now"):
    """do they run in step, and does the aligner find ours where the engine has put them?"""
    L = pieces_of(); A, B = [json.loads((WORK/w/"when.json").read_text()) for w in ("people", way)]; V, Z, X, E, by = [], [], [], [], collections.defaultdict(list); lost = 0
    for p in L:
        T = truth(way, p)
        if not T or len(T) != len(p["sounds"]): lost += 1; continue
        a, b = A[p["id"]], B[p["id"]]
        if not len(a) == len(b) == len(T): lost += 1; continue
        for x, y, z, w in zip(a, b, T, p["sounds"]):
            if z[1] in VOW: V.append(z[2]-w[2]); Z.append(y[2]-x[2]); X.append(y[2]-z[2]); E.append(x[2]-w[2])
            by[z[1]].append((y[3]-y[2], z[3]-z[2]))
    f = lambda v: "{:+.0f} ms, half within {:.0f}, nine in ten within {:.0f}".format(1000*np.median(v), 1000*np.median(np.abs(v)), 1000*np.percentile(np.abs(v), 90)); print(lost, "pieces left out;", len(V), "vowels"); print("ours begin after the note that was measured:", f(V)); print("ours against people, both by the aligner:", f(Z)); print("the aligner against the engine:", f(X)); print("the aligner in people, line by line against piece by piece:", f(E))
    print("length of a sound, aligner / engine, ms, correlation"); [print(k.ljust(3), len(v), "{:.0f} / {:.0f}  {:.2f}".format(*1000*np.median(v, 0), np.corrcoef(np.array(v).T)[0, 1])) for k, v in sorted(by.items())]
PAIR = {"S": "Z", "Z": "S", "TH": "DH", "DH": "TH", "SH": "ZH"}
def arrived(S, H):
    """S: [(sound, from, to)] of a piece, H: [(letter, time)] that were written. For every sound (did it arrive, the letters that stand in its place). A letter is never far from its sound; one written twice is one"""
    G = [];
    for c, t in H:
        if G and G[-1][0] == c and c != " ": G[-1][2] = t
        else: G.append([c, t, t])
    n, m = len(S), len(G); w = "".join(g[0] for g in G); I = 1e9; A = np.full((n+1, m+1), I); A[0, 0] = 0; B = {}; low = [bisect(G, s[1]-.35) for s in S]; high = [bisect(G, s[2]+.35) for s in S]
    for i in range(n+1):
        a, b = (0, high[0]) if i == 0 else (low[i-1], high[min(i, n-1)] if i < n else m)
        for j in range(max(0, a-2), min(m, b+2)+1):
            v = A[i, j]
            if v >= I: continue
            if j < m:
                c = .02 if w[j] == " " else .25 if w[j] in "EHGW'" else 1
                if v+c < A[i, j+1]: A[i, j+1] = v+c; B[i, j+1] = (i, j, 0)
            if i < n:
                k = S[i][0]; mid = (S[i][1]+S[i][2])/2
                if v+1.1 < A[i+1, j]: A[i+1, j] = v+1.1; B[i+1, j] = (i, j, 1)
                if j < m and low[i] <= j < high[i]:
                    late = .3*max(0, max(S[i][1]-G[j][2], G[j][1]-S[i][2])-.05)
                    for q, s in enumerate(ONE[k]):
                        if w.startswith(s, j) and v+.02*q-.05*(len(s)-1)+late < A[i+1, j+len(s)]: A[i+1, j+len(s)] = v+.02*q-.05*(len(s)-1)+late; B[i+1, j+len(s)] = (i, j, 2)
                    if w[j] != " ":
                        c = (.7 if (w[j] in "AEIOUY") == (k in VOW) else 1.4)+late
                        if v+c < A[i+1, j+1]: A[i+1, j+1] = v+c; B[i+1, j+1] = (i, j, 3)
    out = [None]*n; i = n; j = m if A[n, m] < I else int(np.argmin(A[n]))
    while i or j:
        a, b, how = B[i, j]
        if how: out[a] = (how == 2, w[b:j])
        i, j = a, b
    return out
def bisect(G, t): import bisect as q; return q.bisect_left([g[1] for g in G], t)
ONE = {k: list(dict.fromkeys(re.sub(r"(.)\1+", r"\1", s) for s in v)) for k, v in SPELT.items()}; ONE["K"] += ["X"]; ONE["S"] += ["Z"]; ONE["Z"] += ["C"]; ONE["OW"] = ["O", "OW", "OA", "OE", "OUGH", "EW", "OH"]
def place(p):
    """for every sound of a piece where it stands: [(word, sound, place, before, after, heavy, k in word)]"""
    out = []
    for s in p["syl"]:
        n = len(s["ph"]); v = s["v"]
        for i, q in enumerate(s["ph"]): out.append([s["w"], q, None, None, None, s["heavy"], i, v, n, s["first"]])
    for k, o in enumerate(out):
        w, q, *_, h, i, v, n, first = o; a = out[k-1] if k and out[k-1][0] == w else None; z = out[k+1] if k+1 < len(out) and out[k+1][0] == w else None; o[3] = a[1] if a else "#"; o[4] = z[1] if z else "#"; C = lambda x: x is not None and x[1] not in VOW
        o[2] = "vowel" if q in VOW else "cluster" if C(a) or C(z) else "between" if a and z else "begin" if z else "end"
    return [tuple(o[:7]) for o in out]
def tokens(way, J=None):
    """every sound of all pieces: dicts with where it stands and whether it arrived"""
    J = J or judged(way); R = []
    with cf.ProcessPoolExecutor(12) as ex: Q = list(ex.map(arrived, [[s[1:] for s in j[0]["sounds"]] for j in J], [[tuple(h) for h in j[4]["heard"]] for j in J], chunksize=4))
    for (p, ok, inst, _, h), q in zip(J, Q):
        for k, (pl, a) in enumerate(zip(place(p), q)): R.append(dict(id=p["id"], who=p["singer"], sex=p["sex"], k=k, w=pl[0], ph=pl[1], at=pl[2], before=pl[3], after=pl[4], heavy=pl[5], word=bool(ok[pl[0]]), ok=bool(ok[pl[0]] or a[0]), instead=a[1].strip(), len=len(p["words"][pl[0]])))
    return R
def lost(way="now", base="people"):
    """which sounds arrive in people and not in ours, and how many words are lost with them"""
    A, B = tokens(base), tokens(way); show(A, B)
def whole(T):
    """{(piece, word): [sounds]}; a word has arrived when it was written, or all of its sounds were"""
    G = collections.defaultdict(list); [G[a["id"], a["w"]].append(a) for a in T]; return G
fine = lambda q: q[0]["word"] or all(a["ok"] for a in q)
def show(A, B, top=36, least=5):
    """people (A) against ours (B). A word that arrives in one and not in the other is shared out among its sounds that did not; net: lost in ours minus lost in people"""
    N = collections.defaultdict(lambda: collections.defaultdict(list)); W = collections.defaultdict(lambda: collections.defaultdict(float)); I = collections.defaultdict(collections.Counter); GA, GB = whole(A), whole(B); n = collections.Counter(); size = collections.Counter(); text = {p["id"]: p["words"] for p in pieces_of()}; own = collections.defaultdict(lambda: collections.defaultdict(float))
    for a, b in zip(A, B): N[a["ph"], a["at"]][a["who"]].append((a["ok"], b["ok"]))
    for k, qa in GA.items():
        qb = GB[k]; fa, fb = fine(qa), fine(qb); n[fa, fb] += 1; who = qa[0]["who"]; size[who] += 1
        if fa != fb:
            q = qb if fa else qa; bad = [z for z in q if not z["ok"]]
            for z in bad: W[z["ph"], z["at"]][who] += (1 if fa else -1)/len(bad); own[z["ph"], z["at"]][text[k[0]][k[1]]] += (1 if fa else -1)/len(bad); fa and I[z["ph"], z["at"]].update([z["instead"] or "-"])
    net = {k: sum(v.values()) for k, v in W.items()}; tot = sum(net.values()); print(f"words: arrive in both {n[True, True]}, only in people {n[True, False]}, only in ours {n[False, True]}, in neither {n[False, False]}")
    dice = np.random.default_rng(1).integers(0, len(size), (2000, len(size))); order = sorted(size); sure = {k: np.percentile(np.array([v.get(w, 0) for w in order])[dice].sum(1), [5, 95]) for k, v in W.items()}
    print("sound place        n who   people [quarters]    ours [quarters]   net words lost  of all  singers with a loss  5 to 95% if other singers had been asked; words that carry it, without the commonest; taken for")
    for k in sorted(net, key=net.get, reverse=True)[:top]:
        v = N[k]; r = [[100*np.mean([z[i] for z in q]) for q in v.values() if len(q) >= 2] for i in (0, 1)]; al = [100*np.mean([z[i] for q in v.values() for z in q]) for i in (0, 1)]; f = lambda x: "[{:.0f}, {:.0f}]".format(*np.percentile(x, [25, 75])) if len(x) >= least else "-"
        print(f"{k[0]:4} {k[1]:8} {sum(map(len, v.values())):5} {len(v):3}   {al[0]:4.0f} {f(r[0]):12} {al[1]:4.0f} {f(r[1]):12} {net[k]:7.1f} {100*net[k]/tot:6.1f}%   {sum(x > 0 for x in W[k].values()):3} up {sum(x < 0 for x in W[k].values()):3} down   [{sure[k][0]:.0f}, {sure[k][1]:.0f}]; {sum(x > 0 for x in own[k].values())}, {net[k]-max(own[k].values()):.1f};   "+", ".join(f"{a} {b}" for a, b in I[k].most_common(5)))
    P = collections.defaultdict(float); [P.__setitem__(k[1], P[k[1]]+v) for k, v in net.items()]; print({k: round(100*v/tot) for k, v in P.items()}); return net
def score(T):
    """{(sex, singer): percent of words that arrive}"""
    G = collections.defaultdict(list); [G[q[0]["sex"], q[0]["who"]].append(fine(q)) for q in whole(T).values()]; return {k: 100*np.mean(v) for k, v in G.items()}
EDGES = np.array([80, 300, 500, 800, 1200, 1700, 2400, 3400, 4800, 7600]); FAST = 400
def tracks(x, win=20):
    """dB in nine bands every 2.5 ms, seen through `win` ms"""
    n = int(16*win); y = np.pad(x, (n//2, n)); F = np.lib.stride_tricks.sliding_window_view(y, n)[::40][:len(x)//40]*np.hanning(n); P = np.abs(np.fft.rfft(F, 512))**2/(n/320); f = np.arange(257)*16000/512; return np.stack([P[:, (f >= a) & (f < b)].sum(1) for a, b in zip(EDGES, EDGES[1:])], 1)
D10 = lambda e: 10*np.log10(e+1e-12)
def folds(x, f):
    """how strong the lowest partial is every 2.5 ms: the note itself, f Hz, through 20 ms. A band would take the breath after a K for voice"""
    w = np.hanning(320)*np.exp(-2j*np.pi*f*np.arange(320)/16000); y = np.pad(x, (160, 320)); return np.abs(np.lib.stride_tricks.sliding_window_view(y, 320)[::40][:len(x)//40]@w)**2
EAR = 10**(np.array([-3, 0, 0, 0, 1, 2, 4, 4, 1])/10)          # about what an ear makes of the bands
def measure(a):
    """one piece -> [(sound, place, before, after, {what: number})]"""
    way, p, S = a; x = sound(way, p); E = tracks(x); Q = tracks(x, 7); PL = place(p); out = []; n = len(E); I = lambda t: int(np.clip(t*FAST, 0, n-1)); floor = lambda v: np.maximum(v, -50); joined = {}
    vow = lambda s: (I(s[2]+.2*min(s[3]-s[2], .4)), I(s[2]+.8*min(s[3]-s[2], .4))+1); V = [np.median(D10(E[slice(*vow(s))].sum(1))) for s in S if s[1] in VOW]; line = np.median(V); loud = np.median([np.median(D10(E[slice(*vow(s))]@EAR)) for s in S if s[1] in VOW]); at = [k for k, s in enumerate(p["syl"]) for _ in s["ph"]]; note = {}; [note.setdefault(m["syl"], m["key"]) for m in p["notes"]]
    for k, (s, pl) in enumerate(zip(S, PL)):
        _, q, f, t = s; d = {"length": 1000*(t-f)}; b = S[k-1] if k else None; z = S[k+1] if k+1 < len(S) else None; joinb = b is not None and f-b[3] < .05; joinz = z is not None and z[2]-t < .05
        d["loudest"] = float(D10((E[I(f):I(t)+1]@EAR).max())-loud)       # its loudest 20 ms against the middle vowel of the piece, by ear: does it stick out?
        if q in VOW:
            i, j = vow(s); m = D10(E[i:j].sum(1)); d["level"] = np.median(m)-line; e = E[i:j].mean(0); r = D10(e)-D10(e.sum()); d.update({f"{EDGES[c]}": r[c] for c in range(9)}); u = f+.75*(t-f); e = E[I(u)-4:I(u)+5].mean(0); r = D10(e)-D10(e.sum()); d.update({f"late {EDGES[c]}": r[c] for c in range(9)}); out.append((q, pl[2], pl[3], pl[4], pl[5], k, d)); continue
        ahead = z is not None and z[1] in VOW and joinz; ref = z if ahead else b if joinb and b[1] in VOW else next((S[j] for j in range(k+1, min(k+3, len(S))) if S[j][1] in VOW), None) or next((S[j] for j in range(k-1, max(k-3, -1), -1) if S[j][1] in VOW), None)
        if ref is None: continue
        i, j = vow(ref); R = E[i:j].mean(0); R0 = D10(R.sum()); on = z[2] if ahead else None
        if q in STOPS:
            d.pop("length")                                 # the aligner takes the silence of a stop for a pause
            w = Q[:, 2:].sum(1); lo = max(I(f)-60, I((b[2]+b[3])/2) if b else 0, 0); hi = I(min((z[2] if z else t)+.02, t+.06)); y = floor(D10(w[lo:hi])-D10(R[2:].sum())); m = len(y)
            if m < 24: continue
            g = 3; jump = y[2*g:]-y[:-2*g]; s_ = np.arange(len(jump)); ok = np.array([y[max(0, i-10):i+g].min() < y[i+2*g:i+2*g+6].max()-6 if i+2*g < m else False for i in s_])
            if not ok.any(): d["no burst"] = 100.
            else:
                c = int(np.argmax(np.where(ok, jump-.02*np.abs(s_+g-(m-24)), -99)))+g; d["no burst"] = 0.; pre = y[:c]; top = y[c:c+8].max(); shut = 0
                while shut < c and y[c-1-shut] < -15: shut += 1
                d["closed"] = shut*2.5; d["floor"] = float(np.median(np.sort(pre[max(0, c-max(shut, 6)):c])[:max(3, shut//2)])); d["burst"] = float(top); f0 = 440*2**((note[at[k]]-69)/12); s0 = max(0, 40*(min(lo, i)-8)); v = D10(folds(x[s0:40*(max(j, hi)+100)], f0)); v = v-np.median(v[i-s0//40:j-s0//40]); v = v[lo-s0//40:]; o = c+2
                while o < len(v) and v[o] < -10 and o-c < 80: o += 1
                d["breath"] = (o-c)*2.5; a_ = lo+c; e = Q[a_:a_+6].mean(0); d["burst under 1.7k"] = float(D10(e[2:5].sum())-D10(e[2:].sum())); d["burst over 3.4k"] = float(D10(e[7:].sum())-D10(e[2:].sum())); h = v[max(0, c-shut//2-2):c-shut//2+3]; d["voice while closed"] = float(max(-50, np.median(h))) if shut > 4 and len(h) else np.nan; d["closed and breath"] = d["closed"]+d["breath"]
        else:
            i, j = I(f+.25*(t-f)), I(f+.75*(t-f))+1; e = E[i:j].mean(0); r = floor(D10(e)-R0); d["level"] = floor(D10(e.sum())-R0)
            for c in range(9): d[f"{EDGES[c]}"] = r[c]
            d["treble"] = floor(D10(e[6:8].sum())-R0); d["treble of the vowel"] = floor(D10(R[6:8].sum())-R0)
            w = E[:, 2:8].sum(1)
            if ahead:
                a_, z_ = I(f), I(on+.08); y = floor(D10(w[a_:z_])-R0)
                if len(y) > 12: d["step"] = float(y[-12:].max()-np.percentile(y[:max(4, len(y)-32)], 20)); d["speed"] = float((y[4:]-y[:-4]).max())
                if joinb: y = floor(D10(E[I(f-.12):I(f-.02)+1].sum(1))-R0); d["voice before it"] = float(np.median(y)); d["gone before it"] = 100.*float(y.min() < -30)
                y = floor(D10(w[max(0, I(on)-160):I(on+.05)])-D10(R[2:8].sum())); c = int(np.argmin(y[:-8] if len(y) > 40 else y)); lo = c
                while lo > 0 and y[lo] < -8: lo -= 1
                hi = c
                while hi < len(y)-1 and y[hi] < -8: hi += 1
                if y[c] < -8 and lo > 0: d["dip"] = (hi-lo)*2.5
            elif joinb and b[1] in VOW:
                N = lambda e: D10(e)-D10(e.sum()); M = N(E[vow(b)[0]:vow(b)[1]].mean(0)); y = np.array([np.mean(np.abs(N(E[max(0, i-3):i+4].mean(0))-M)[:8]) for i in range(I(b[2]), I(t), 4)]); far = np.median(y[-max(2, len(y)//8):]) if len(y) else np.nan; d["colour moves"] = float(far); half = np.flatnonzero(y > far/2); half = [h for h in half if h > .3*len(y)]; d["half way before its end"] = 1000*(t-b[2])-half[0]*10 if half else np.nan
        out.append((q, pl[2], pl[3], pl[4], pl[5], k, d))
    return out
def measured(way):
    L = pieces_of(); W = json.loads((WORK/way/"when.json").read_text()); L = [p for p in L if p["id"] in W]
    with cf.ProcessPoolExecutor(12) as ex: return {(p["id"], z[5]): (p["singer"], p["sex"], z) for p, r in zip(L, ex.map(measure, [(way, p, W[p["id"]]) for p in L], chunksize=6)) for z in r}
def differ(way="now", base="people"):
    """what differs about the sounds that are lost: the same sounds of the same words, one vote each singer"""
    A, B = measured(base), measured(way); import pickle; pickle.dump((A, B), open(WORK/f"differ-{way}.pkl", "wb")); tables(A, B)
WHAT = [("M begin", lambda z: z[0] == "M" and z[1] == "begin"), ("M before ee", lambda z: z[0] == "M" and z[1] == "begin" and z[3] == "IY"), ("N begin", lambda z: z[0] == "N" and z[1] == "begin"), ("L begin", lambda z: z[0] == "L" and z[1] == "begin"), ("W begin", lambda z: z[0] == "W" and z[1] == "begin"), ("Y begin", lambda z: z[0] == "Y" and z[1] == "begin"), ("R after a consonant", lambda z: z[0] == "R" and z[1] == "cluster" and z[3] in VOW), ("R end", lambda z: z[0] == "R" and z[1] == "end"), ("M end", lambda z: z[0] == "M" and z[1] == "end"), ("N end", lambda z: z[0] == "N" and z[1] == "end"), ("L end", lambda z: z[0] == "L" and z[1] == "end"),
        ("K begin", lambda z: z[0] == "K" and z[1] == "begin"), ("K between", lambda z: z[0] == "K" and z[1] == "between"), ("K before R L W", lambda z: z[0] == "K" and z[1] == "cluster" and z[3] in ("R", "L", "W")), ("G all", lambda z: z[0] == "G"), ("T between", lambda z: z[0] == "T" and z[1] == "between"), ("T begin", lambda z: z[0] == "T" and z[1] == "begin"), ("B begin", lambda z: z[0] == "B" and z[1] == "begin"), ("D begin", lambda z: z[0] == "D" and z[1] == "begin"), ("HH", lambda z: z[0] == "HH"), ("OW", lambda z: z[0] == "OW"), ("AH", lambda z: z[0] == "AH"), ("IY", lambda z: z[0] == "IY")]
def tables(A, B, only=None):
    for name, test in WHAT:
        if only and name not in only: continue
        G = collections.defaultdict(lambda: collections.defaultdict(lambda: ([], [])))
        S = {}
        for k, (who, sex, z) in A.items():
            S[who] = sex
            if test(z) and k in B:
                y = B[k][2][6]
                for m in set(z[6]) | set(y):
                    for i, o in enumerate((z[6], y)):
                        if m in o and np.isfinite(o[m]): G[m][who][i].append(o[m])
        print(f"\n{name}, {len(set(w for m in G.values() for w in m))} singers"); 
        for m, W in G.items():
            r = np.array([(np.mean(a), np.mean(b)) if m in ("no burst", "gone before it") else (np.median(a), np.median(b)) for a, b in W.values() if len(a) and len(b)]); g = [S[w] for w, (a, b) in W.items() if len(a) and len(b)]
            if len(r) < 5: continue
            q = np.percentile(r, [50, 25, 75], 0); d = r[:, 1]-r[:, 0]; up = (d > 0).sum(); print(f"  {m:24} people {q[0, 0]:6.1f} [{q[1, 0]:.0f}, {q[2, 0]:.0f}]".ljust(56)+f"ours {q[0, 1]:6.1f} [{q[1, 1]:.0f}, {q[2, 1]:.0f}]".ljust(28)+f"by {np.median(d):+6.1f}   {up} of {len(d)} up"+("  *" if max(up, len(d)-up) > .8*len(d) else "   ")+"  "+", ".join(f"{s} {np.median([x for x, y in zip(r[:, 0], g) if y == s]):.0f} / {np.median([x for x, y in zip(r[:, 1], g) if y == s]):.0f}" for s in ("women", "men") if g.count(s) >= 5))
def sticks(way="best", base="now", sex=None):
    """does anything stick out after a change? Length, level against the vowel beside it, and the loudest 20 ms against the middle vowel of the piece, by ear: people [quartiles], before, after. ! = farther outside the quartiles of people than it was before"""
    M = {w: measured(w) for w in ("people", base, way)}
    for name, test in [("M begin", lambda z: z[0] == "M" and z[1] in ("begin", "between")), ("M end", lambda z: z[0] == "M" and z[1] == "end"), ("N begin", lambda z: z[0] == "N" and z[1] in ("begin", "between")), ("N end", lambda z: z[0] == "N" and z[1] == "end"), ("R end", lambda z: z[0] == "R" and z[1] == "end"), ("R before a last one", lambda z: z[0] == "R" and z[1] == "cluster" and z[2] in VOW), ("R after a consonant", lambda z: z[0] == "R" and z[1] == "cluster" and z[3] in VOW), ("L begin", lambda z: z[0] == "L" and z[1] in ("begin", "between")), ("L end", lambda z: z[0] == "L" and z[1] == "end"), ("K all", lambda z: z[0] == "K"), ("G all", lambda z: z[0] == "G"), ("S SH", lambda z: z[0] in ("S", "SH")), ("all consonants", lambda z: z[0] not in VOW), ("EH", lambda z: z[0] == "EH"), ("AE", lambda z: z[0] == "AE"), ("EY", lambda z: z[0] == "EY")]:
        for m in ("length", "level", "loudest", "closed", "breath", "burst", "burst under 1.7k", "300", "500", "800", "1200", "1700", "2400"):
            G = {w: collections.defaultdict(list) for w in M}
            for w in M: [G[w][who].append(z[6][m]) for who, sx, z in M[w].values() if test(z) and (not sex or sx == sex) and m in z[6] and np.isfinite(z[6][m])]
            V = {w: [np.median(v) for v in g.values()] for w, g in G.items()}
            if min(map(len, V.values())) < 5: continue
            q = np.percentile(V["people"], [25, 75]); out = lambda x: max(0, q[0]-x, x-q[1]); a, b = np.median(V[base]), np.median(V[way]); flag = "  !" if out(b) > out(a)+.5 else ""
            if abs(b-a) >= .5 or m == "loudest": print(f"{name:20} {m:17} people {np.median(V['people']):6.1f} [{q[0]:.0f}, {q[1]:.0f}]".ljust(66)+f"{base} {a:6.1f}   {way} {b:6.1f}   {b-a:+.1f}{flag}")
    for w in M: v = [z[6]["loudest"] for _, sx, z in M[w].values() if z[0] not in VOW and (not sex or sx == sex)]; print(f"{w:8} consonants, loudest 20 ms against the middle vowel: middle {np.median(v):.1f}, 90% {np.percentile(v, 90):.1f}, 99% {np.percentile(v, 99):.1f} dB; louder than it {100*np.mean(np.array(v) > 0):.0f}%; by more than 3 dB {100*np.mean(np.array(v) > 3):.1f}%")
def shares(way="now"):
    """how much of the time belongs to consonants, and how long a vowel is before a voiced and before a voiceless end. Ours by the aligner as well, and as the engine has it"""
    L = pieces_of(); W = {w: json.loads((WORK/w/"when.json").read_text()) for w in ("people", way)}; G = collections.defaultdict(lambda: collections.defaultdict(list))
    for p in L:
        T = truth(way, p); PL = place(p); n = [len(s["ph"]) for s in p["syl"]]; at = np.cumsum([0]+n)
        for name, S in (("people", W["people"][p["id"]]), ("ours", W[way][p["id"]]), ("ours, engine", [t[:4] for t in T])):
            who = p["singer"]; V = sum(s[3]-s[2] for s in S if s[1] in VOW); K = sum(s[3]-s[2] for s in S if s[1] not in VOW); G[name, "share of consonants, %"][who].append((K, V+K))
            for i, s in enumerate(p["syl"]):
                Q = S[at[i]:at[i+1]]; v = Q[s["v"]]; co = s["ph"][s["v"]+1:]; on = Q[:s["v"]]; full = Q[-1][3]-Q[0][2]
                if len(co) == 1 and co[0] in "D B G Z V".split(): G[name, "vowel before D B G Z V, ms"][who].append(1000*(v[3]-v[2]))
                if len(co) == 1 and co[0] in "T P K S F".split(): G[name, "vowel before T P K S F, ms"][who].append(1000*(v[3]-v[2]))
                if on: G[name, "beginning of a "+("heavy" if s["heavy"] else "light")+" syllable, ms"][who].append(1000*(on[-1][3]-on[0][2]))
                if co: G[name, "end of a syllable, ms"][who].append(1000*(Q[-1][3]-v[3]))
    for (name, what), g in sorted(G.items(), key=lambda x: (x[0][1], x[0][0])):
        v = [100*sum(a for a, _ in q)/sum(b for _, b in q) if "share" in what else np.median(q) for q in g.values()]; print(f"{what:42} {name:14} {quart(v)}, {len(v)} singers")
def songs(way="radio", top=24):
    """which sounds take words with them in the songs of the radio, where nobody real can be asked: the share of lost words, and how often the same sound arrives in people and in ours where both sing the same words"""
    T = tokens(way); A, B = tokens("people"), tokens("now"); W = collections.defaultdict(float); I = collections.defaultdict(collections.Counter); R = [collections.defaultdict(list) for _ in range(3)]; lost_ = all_ = 0
    for r, X in zip(R, (A, B, T)): [r[a["ph"], a["at"]].append(a["ok"]) for a in X]
    for q in whole(T).values():
        all_ += 1
        if fine(q): continue
        lost_ += 1; bad = [a for a in q if not a["ok"]]
        for a in bad: W[a["ph"], a["at"]] += 1/len(bad); I[a["ph"], a["at"]][a["instead"] or "-"] += 1
    print(f"{lost_} of {all_} words lost"); s = lambda r, k: f"{100*np.mean(r[k]):4.0f}" if len(r[k]) >= 15 else "   -"
    for k in sorted(W, key=W.get, reverse=True)[:top]: print(f"{k[0]:4} {k[1]:8} {len(R[2][k]):5}   here {s(R[2], k)}   same words: ours {s(R[1], k)}, people {s(R[0], k)}   {100*W[k]/lost_:5.1f}% of the lost words   "+", ".join(f"{a} {b}" for a, b in I[k].most_common(4)))
def pool(way="now"):
    """docs/research/same-words.json: for every sound and place with at least five singers the middle and the quartiles over singers, people and ours, and how often it arrives"""
    A, B = measured("people"), measured(way); TA, TB = [{(t["id"], t["k"]): t for t in tokens(w)} for w in ("people", way)]; KEEP = ["length", "closed", "breath", "closed and breath", "burst", "burst under 1.7k", "burst over 3.4k", "voice while closed", "level", "step", "speed", "dip", "treble", "treble of the vowel"]+[str(e) for e in EDGES[:-1]]; G = collections.defaultdict(lambda: collections.defaultdict(lambda: collections.defaultdict(list)))
    for name, M, T in (("people", A, TA), ("ours", B, TB)):
        for k, (who, sex, z) in M.items():
            g = G[f"{z[0]} {z[1]}"]; [g[name, m][who].append(z[6][m]) for m in KEEP if m in z[6] and np.isfinite(z[6][m])]; g[name, "arrives, %"][who].append(100*T[k]["ok"])
    out = {}
    for s, g in sorted(G.items()):
        for (name, m), W in g.items():
            if len(W) < 5: continue
            v = [np.mean(x) if "arrives" in m else np.median(x) for x in W.values()]; out.setdefault(s, {"singers": len(W)}).setdefault(m, {})[name] = [round(float(x), 1) for x in np.percentile(v, [50, 25, 75])]
    f = pathlib.Path(__file__).resolve().parents[2]/"docs/research/same-words.json"; old = json.loads(f.read_text()) if f.exists() else {}; f.write_text(json.dumps({**({"settings": old["settings"]} if "settings" in old else {}), "what": "tools/typical/same_words.py pool: middle and quartiles over singers, ms and dB against the vowel beside it; bands by their lower edge in Hz; lengths by the aligner, of a stop from the closing on", "sounds": out}, separators=(",", ":")).replace('},"', '},\n"')); print(len(out), "sounds,", f.stat().st_size, "bytes")
if __name__ == "__main__": dict(sticks=sticks, pool=pool, songs=songs, shares=shares, cross=cross, differ=differ, lost=lost, when=when, step=step, lay=lay, pieces=pieces, hear=hear, count=count)[sys.argv[1]](*sys.argv[2:])
