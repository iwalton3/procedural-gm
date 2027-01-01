"""python3 experiments/consonants/left.py <out.json> name=<folder>[,<folder>] ...   every consonant of every line, by place: is it heard as what it is, how does it sound (docs/research/consonants-left.md). Clips, .txt and .json with times as twincheck.py and humsay.mjs write them.
heard: a recogniser of letters (tools/hear.py) scores the line as it is and with this one consonant left out or put in the place of another that it is taken for; `m`: how much likelier the line is than the best of those, nats, `as`: that one. It knows words, and a made-up person who says the same line has the same help: only the difference between the two counts. TH and DH are one letter, Z written as S cannot be taken for S. BEDS=<folder of MIX=1 sing.mjs>: over the band.
sound: `c`: dB in 8 regions at 9 moments against the loudest 30 ms of the nearest vowel: 30 ms before the sound, at its border, .2 .4 .6 .8 of it, its end, 15 and 35 ms after; stops: -30 -12 2 7 13 22 35 50 70 ms from the opening, if there is one (`go`). `hi`, `mid`: loudest 8 ms over 4 kHz and 1.5 to 4, `jump`: dB within 6 ms over 1.5 kHz
places: first, cluster (before another one at the beginning), inside, lastV lastC (a vowel, a consonant follows), lastX (one of several at the end), pause (nothing for .12 s)"""
import sys, os, glob, json, re, zlib, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, HERE+"/../../tools"]; A = sys.argv[1:]; sys.argv = [""]
import numpy as np, torch, soundfile as sf; from scipy.signal import resample_poly, butter, sosfiltfilt; from hear import net, SYM, C
dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev); V = set("AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()); STOP = set("P B T D K G CH JH".split()); D = {}
for l in open(HERE+"/../../refs/cmudict/cmudict.dict"): w, *p = l.split("#")[0].split(); D.setdefault(re.sub(r"\(\d\)", "", w), [re.sub(r"\d", "", q) for q in p])
AS = dict(P="B T K F", B="P D V M", T="D P K", D="T B G", K="G P T", G="K D B", CH="SH T J", JH="CH D", F="TH P S", V="F B", TH="F T S", DH="D Z", S="SH Z T", Z="Z", SH="S CH", HH="", M="N B", N="M D", NG="N", L="R W", R="L W", W="R L V", Y=""); AS = {k: v.split()+[""] for k, v in AS.items()}
GR = dict(P="P PP", B="B BB", T="T TT ED TH BT GHT TE TTE", D="D DD ED DE LD", K="K C CK CC CH KE Q QU X LK CQU", G="G GG GU GH GUE X", CH="CH TCH T TU C", JH="J G DGE GE DG D GG", F="F FF PH GH FE LF FT", V="V VE F LVE LV", TH="TH THE", DH="TH THE", S="S SS C CE SE ST SC X PS SCE SW", Z="Z S SE ZE ZZ ES X SS", SH="SH S SS TI CI CH C SSI", ZH="S SI G GE Z", HH="H WH", M="M MM ME MB LM MN", N="N NN NE KN GN", NG="NG N NGUE", L="L LL LE", R="R RR RE WR RH", W="W WH U O", Y="Y I U E J"); GR = {k: v.split() for k, v in GR.items()}
def spell(word, P):
    """which letters stand for which sound: [(from, to)] or None"""
    w = word.upper(); n, m = len(w), len(P); B = {(0, 0): (0, None)}
    for j in range(m+1):
        for i in range(n+1):
            if (i, j) not in B: continue
            c = B[i, j][0]; put = lambda i2, j2, x, B=B, i=i, j=j: B.update({(i2, j2): (c+x, (i, j))}) if i2 <= n and ((i2, j2) not in B or B[i2, j2][0] > c+x) else None
            if i < n: put(i+1, j, 3 if w[i] in "'E" else 5)
            if j == m: continue
            p = P[j]
            if p in V:
                for k in range(1, 5):
                    s = w[i:i+k]
                    if len(s) == k and s[0] in "AEIOUYW" and re.fullmatch(r"[AEIOUYWRGHL]+", s): put(i+k, j+1, .1*k+(2 if re.search("[GHL]", s) and not re.search("GH", s) else 0)+(.6 if "R" in s and p not in ("ER",) else 0))
                put(i, j+1, 4)
            else:
                for g in GR.get(p, []):
                    if w.startswith(g, i): put(i+len(g), j+1, .3 if len(g) > 1 else .2)
                put(i, j+1, 6)
    if (n, m) not in B: return None
    o, k = [None]*m, (n, m)
    while B[k][1]:
        q = B[k][1]
        if k[1] > q[1] and k[0] > q[0]: o[q[1]] = (q[0], k[0])
        k = q
    return o
BED = []
for f in sorted(glob.glob(os.environ.get("BEDS", "/none")+"/*-mix.wav")):
    m, sr = sf.read(f, dtype="float32"); v, _ = sf.read(f.replace("-mix.", "-voice."), dtype="float32"); m, v = [q if q.ndim == 1 else q.mean(1) for q in (m, v)]; k = min(len(m), len(v)); loud = lambda x, r: np.sqrt(np.percentile((x[:len(x)//(r//50)*(r//50)].reshape(-1, r//50)**2).mean(1), 90)); BED.append((resample_poly(m[:k]-v[:k], 160, 441), loud(v[:k], sr)))
def over(x, who): r = zlib.crc32(who.encode()); b, v = BED[r % len(BED)]; at = (r >> 8) % max(1, len(b)-len(x)-16000); return x+b[at+8000:at+8000+len(x)]*loud(x, 16000)/v
REG = [(60, 200), (200, 400), (400, 800), (800, 1500), (1500, 2600), (2600, 4000), (4000, 6500), (6500, 11000)]; SOS = [butter(3, r, "bandpass", fs=24000, output="sos") for r in REG]
def laid(ws, T):
    """which row of T is which sound of the dictionary: {(word, sound): row}, whole clip at once"""
    A = [(i, j, p) for i, w in enumerate(ws) for j, p in enumerate(D[w])]; S = [k for k, q in enumerate(T) if q[0] >= 0 and q[1] not in ("SIL", "")]; n, m = len(A), len(S); like = lambda a, b: 0 if a == b else .5 if a in V and b in V or {a, b} in ({"T", "D"}, {"N", "NG"}, {"S", "Z"}, {"TH", "DH"}) else 2.1; G = np.zeros((n+1, m+1)); G[:, 0], G[0] = np.arange(n+1), np.arange(m+1); C_ = np.array([[like(a[2], T[k][1]) for k in S] for a in A]).reshape(n, m)
    for a in range(1, n+1):
        b0 = np.minimum(G[a-1, 1:]+1, G[a-1, :-1]+C_[a-1])
        for b in range(1, m+1): G[a, b] = min(b0[b-1], G[a, b-1]+1)
    a, b, o = n, m, {}
    while a and b:
        if G[a, b] == G[a-1, b-1]+C_[a-1, b-1]:
            if C_[a-1, b-1] < 1: o[A[a-1][:2]] = S[b-1]
            a -= 1; b -= 1
        elif G[a, b] == G[a-1, b]+1: a -= 1
        else: b -= 1
    return o
def cells(ws, T, at):
    ends = [max((T[k][3] for (i, _), k in at.items() if i == w), default=None) for w in range(len(ws))]; starts = [min((T[k][2] for (i, _), k in at.items() if i == w), default=None) for w in range(len(ws))]; o = []; rest = [w+1 == len(ws) or None not in (ends[w], starts[w+1]) and starts[w+1]-ends[w] > .12 for w in range(len(ws))]
    for i, w in enumerate(ws):
        P = D[w]; v = [j for j, q in enumerate(P) if q in V]
        for j, c in enumerate(P):
            if c in V or not v: continue
            o.append((i, j, c, ("cluster" if v[0] > 1 else "first") if j < v[0] else "inside" if j < v[-1] else "lastX" if len(P)-1-v[-1] > 1 else "pause" if rest[i] else "lastV" if D[ws[i+1]][0] in V else "lastC"))
    return o
def scores(x16, ws, tok, who):
    sp = {i: spell(w, D[w]) for i, w in enumerate(ws)}; T = [""]; own = []; up = [w.upper() for w in ws]
    for i, j, c, _ in tok:
        s = sp[i] and sp[i][j]; L = []
        if s and c in AS:
            for a in AS[c]:
                v = up[i][:s[0]]+a+up[i][s[1]:]
                if v != up[i] and v: L.append((a or "-", len(T))); T.append(" ".join(up[:i]+[v]+up[i+1:]))
        own.append(L)
    T[0] = " ".join(up); T = [t.lower() for t in T]; x = np.pad(x16, 1600).astype(np.float32); x = over(x, who) if BED else x; x = (x-x.mean())/(x.std()+1e-7); ids = [[SYM.index(c) for c in t if c in SYM] for t in T]
    with torch.no_grad(): lp = net(torch.tensor(x)[None].float().to(dev)).logits.float().log_softmax(-1).transpose(0, 1); n = lp.shape[0]; q = torch.nn.functional.ctc_loss(lp.expand(n, len(T), -1), torch.tensor([y for t in ids for y in t]).to(dev), torch.full((len(T),), n), torch.tensor([len(t) for t in ids]), blank=C.pad_token_id, reduction="none").cpu().numpy()
    return [min(((float(q[k]-q[0]), a) for a, k in L), default=(None, None)) for L in own]
def sound(x, T, ws, tok, at):
    pad = 4800; x = np.pad(x, pad); E = [np.cumsum(np.r_[0, sosfiltfilt(s, x)**2]) for s in SOS]; A = sum(E); hi, mid = E[6]+E[7], E[4]+E[5]; up = hi+mid; lev = lambda c, t, w: 10*np.log10(np.maximum(c[np.clip(((t+.2+w/2)*24000).astype(int), 0, len(x))]-c[np.clip(((t+.2-w/2)*24000).astype(int), 0, len(x))], 0)/(w*24000)+1e-10); out = []; vow = []
    for q in T:
        if q[1] in V and q[3]-q[2] > .02: vow.append(((q[2]+q[3])/2, lev(A, np.arange(q[2], q[3]+.001, .006), .03).max(), q[3]-q[2]))
    for i, j, c, _ in tok:
        hit = at.get((i, j))
        if hit is None or not vow: out.append(None); continue
        q = T[hit]; t0, t1 = q[2], q[3]; near = sorted(vow, key=lambda v: abs(v[0]-(t0+t1)/2))[:2]; ref = max(v[1] for v in near); r = dict(ms=round(1000*(t1-t0)), v=round(1000*float(np.mean([v[2] for v in near]))))
        if c in STOP:
            u = np.arange(max(0, t0-.01), t1+.045, .002); h = lev(up, u+.005, .006)-lev(up, u-.006, .009); k = int(np.argmax(np.where(lev(up, u+.005, .008)-ref > -58, h, -99))) if len(u) else 0; r["go"] = bool(len(u) and h[k] > 7); o = float(u[k]) if r["go"] else t1-.01; M = o+np.array([-30, -12, 2, 7, 13, 22, 35, 50, 70])/1000; z = np.arange(o-.01, o+.08, .003)
        else: d = t1-t0; M = np.array([t0-.03, t0, t0+.2*d, t0+.4*d, t0+.6*d, t0+.8*d, t1, t1+.015, t1+.035]); z = np.arange(t0, t1, .003) if d > .004 else np.array([t0])
        r["c"] = [[round(float(y), 1) for y in lev(e, M, .012)-ref] for e in E]; r["hi"], r["mid"] = (round(float(lev(e, z, .008).max()-ref), 1) for e in (hi, mid)); r["jump"] = round(float((lev(up, z+.003, .005)-lev(up, z-.004, .006)).max()), 1); out.append(r)
    return out
if __name__ == "__main__":
    OUT = {}
    for a in A[1:]:
        n, d = a.split("=", 1); R = []
        for f in [f for q in d.split(",") for f in sorted(glob.glob(q+"/*.wav"))]:
            ws = re.sub("[^a-z' ]", " ", open(f[:-4]+".txt").read().lower()).split(); T = json.load(open(f[:-4]+".json")); b = os.path.basename(f)[:-4].split("-")
            if any(w not in D for w in ws): continue
            x, sr = sf.read(f, dtype="float32"); x = x if x.ndim == 1 else x[:, 0]; x24 = x if sr == 24000 else resample_poly(x, 80, 147); x16 = resample_poly(x24, 2, 3); at = laid(ws, T); tok = cells(ws, T, at); h = scores(x16, ws, tok, b[0]+b[1]) if not os.environ.get("DEAF") else [(None, None)]*len(tok); s = sound(x24, T, ws, tok, at) if not BED else [None]*len(tok)
            for (i, j, c, pl), (m, as_), q in zip(tok, h, s): R.append([b[0]+b[-1], b[1], i, ws[i], c, pl, None if m is None else round(m, 2), as_, q])
        OUT[n] = R; print(n, len(R), "consonants", flush=True)
    json.dump(OUT, open(A[0], "w"))
