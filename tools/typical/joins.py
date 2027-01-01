"""python3 tools/typical/joins.py [collection]: what happens from one note to the next, on one vowel and on a new syllable; how long consonants take; how joined singing is. Which it is comes from the letters (recordings) or the engine (ours), never from loudness."""
from voice import *
SOFT, HARD, STOP = set("MNLRWYV"), set("SFHXPTKCQ"), set("BDGJ")
def said(p):
    """[(time of the middle, class, name)] of consonants, and times of vowels"""
    how, S = sounds(p)
    if how is None or how == "letters" and not english(p): return None, None, None
    if how == "letters": return [(t, "soft" if c in SOFT else "hard" if c in HARD else "stop" if c in STOP or c == "Z" else "break", c) for t, c, q in S if c not in "AEIOU" and q > (.3 if c.isalpha() else .15)], [(t-.11, c) for t, c, q in S if c in "AEIOU" and q > .4], how
    C, V = [], []; i = 0
    while i < len(S["sounds"]):
        a, b, k = S["sounds"][i]; j = i
        if VOWEL.match(k): V.append((a, k)); i += 1; continue
        while j+1 < len(S["sounds"]) and k.endswith("-") and S["sounds"][j+1][2].rstrip("+") == k[:-1] and S["sounds"][j+1][0]-S["sounds"][j][1] < .001: j += 1
        b = S["sounds"][j][1]; n = k.rstrip("-+"); C.append(((a+b)/2, "soft" if n in ("M", "N", "L", "R", "W", "Y", "V", "DH", "NG") else "stop" if n in ("B", "D", "G", "JH", "Z", "ZH", "DX") else "hard", n)); i = j+1
    return C, V, how
def job(p):
    T = Take(p); C, V, how = said(p)
    if C is None or len(T.N) < 5: return None
    A = level(T.x, 1000, 5000)[:T.n]-level(T.x, 80, 1000)[:T.n]; H = level(T.x, 1000, 4000)[:T.n]; r = dict(held=[], new=[], cons=[], syl=[]); ct = np.array([t for t, *_ in C]) if C else np.zeros(0); vt = np.array([t for t, _ in V]); own = json.loads(pathlib.Path(p).with_suffix(".json").read_text())["notes"] if how == "ours" else None
    for (a0, b0, m0, *_), (a, b, m, *_) in zip(T.N, T.N[1:]):
        if a-b0 > .2*FR: continue
        s = m-m0; whole = T.v[b0-1:a+1].all()
        if whole and abs(s) > 60: u = (T.c[a0:b]-m0)/s; k = np.flatnonzero((u[1:] > .5) & (u[:-1] <= .5))+a0; k = k[np.abs(k-(a+b0)/2) < .15*FR]; x = int(k[np.argmin(np.abs(k-(a+b0)/2))]) if len(k) else (a+b0)//2
        else: x = (a+b0)//2
        t = x/FR; c0, c1 = (a0+x)/2/FR, (x+b)/2/FR; near = [(abs(q-t), k) for q, k, _ in C if max(c0, t-.35) < q < min(c1, t+.35)]
        if how == "ours":
            o = min(own, key=lambda n: abs(n["t"]-t)); 
            if abs(o["t"]-t) > .12: continue
            kind = "held" if o["held"] else "new"; cls = min(near)[1] if near and not o["held"] else None
            if kind == "held" and near: continue
        else:
            if near and min(near)[0] < .2 and min(near)[1] != "break": kind, cls = "new", min(near)[1]
            elif not near and not ((vt+.11 > t-.05) & (vt+.11 < c1)).any() and ((vt > t-3) & (vt < t)).any(): kind, cls = "held", None
            else: continue
        w = int(.25*FR); e0, e1 = np.median(T.E[max(a0, x-w):max(a0+3, x-int(.04*FR))]), np.median(T.E[min(b-3, x+int(.06*FR)):min(b, x+w)]); g = slice(max(0, x-int(.08*FR)), x+int(.08*FR)); A0, A1 = np.median(A[max(a0, x-w):max(a0+3, x-int(.04*FR))]), np.median(A[min(b-3, x+int(.06*FR)):min(b, x+w)]); y = T.E[max(0, x-int(.06*FR)):x+int(.12*FR)]
        d = dict(cls=cls, step=float(s/100), dip=float(min(e0, e1)-T.E[g].min()), dark=float(min(A0, A1)-A[g].min()), bright=float(A[g].max()-max(A0, A1)), estep=float(abs(e1-e0)), astep=float(abs(A1-A0)), rise=float((y[4:]-y[:-4]).max()) if len(y) > 8 else None, rough=float(np.median(T.q[a:b])-T.q[g].min()), whole=bool(whole), len=(b-a)/FR)
        if whole and 90 < abs(s) < 900:
            u = (T.c[max(a0, x-40):min(b, x+40)]-m0)/s; i9 = np.argmax(u > .85); i1 = i9-np.argmax(u[:i9][::-1] < .15) if i9 else 0; d["slide"] = float((i9-i1)/FR*1000) if i9 > i1 > 0 else None
            if b-x > .2*FR: z = (T.c[x:x+int(.2*FR)]-np.median(T.c[x+int(.12*FR):b]))*np.sign(s); d["over"] = float(np.nanmax(z))
        r[kind].append(d)
    ref = np.percentile(H[T.v], 75)
    for i, (t, cls, c) in enumerate(C):
        x = int(t*FR)
        if cls == "break" or x < 40 or x > T.n-40 or any(abs(q-t) < .15 for j, (q, k, _) in enumerate(C) if j != i and k != "break"): continue
        if not T.v[x-40:x-8].any() or not T.v[x+8:x+40].any(): continue
        if cls == "hard":
            k = np.flatnonzero(~T.v[x-10:x+11])
            if not len(k): r["cons"].append([c, cls, 0.0, 0.0]); continue
            y = x-10+k[np.argmin(np.abs(k-10))]; a = b = y
            while a > 0 and not T.v[a-1]: a -= 1
            while b < T.n and not T.v[b]: b += 1
            if b-a > .4*FR: continue
            n = np.r_[T.E[max(0, a-20):a-4], T.E[b+4:b+20]]; r["cons"].append([c, cls, float((b-a)/FR*1000), float(np.median(n)-T.E[a:b].min()) if len(n) else None])
        else:
            y = x-12+int(np.argmin(H[x-12:x+13])); top = min(H[max(0, y-40):y].max(), H[y:y+40].max()); a = b = y
            while a > y-40 and H[a-1] < top-6: a -= 1
            while b < y+40 and H[b] < top-6: b += 1
            r["cons"].append([c, cls, float((b-a)/FR*1000) if top-H[y] > 6 else 0.0, float(top-H[y])])
    # syllables by their length: how much of the time from one vowel to the next is voiced, and how much is as loud as the vowel
    vt = np.sort(vt); vt = vt[np.r_[True, np.diff(vt) > .1]] if len(vt) else vt
    for t0, t1 in zip(vt, vt[1:]):
        a, b = int(t0*FR), int(t1*FR); n = b-a
        if not .15 < t1-t0 < 1.5 or a < 0 or b >= T.n or not any(j[0] <= a and b <= j[1] for j in T.J): continue
        e = T.E[a:b]; r["syl"].append([round(t1-t0, 3), float(T.v[a:b].mean()), float((T.v[a:b] & (e > np.percentile(e, 80)-6)).mean()), float((e < np.percentile(e, 80)-15).mean())])
    J = T.J; tot = sum(b-a for a, b in J)/FR
    if J:
        un = [(y-x)/FR*1000 for a, b in J for x, y in runs(~T.v[a:b]) if x > 0 and y < b-a and y-x > 3]; r["voiced"] = float(np.average([T.v[a:b].mean() for a, b in J], weights=[b-a for a, b in J])); r["breaks"] = len(un)/tot; r["breaklen"] = med(un); r["rate"] = float(sum(any(a <= t*FR < b for a, b in J) for t in vt)/tot)
        pairs = [(o, n) for o, n in zip(T.N, T.N[1:]) if n[0]-o[1] < .3*FR]; r["joined"] = float(np.mean([T.v[o[1]-1:n[0]+1].all() for o, n in pairs])) if pairs else None; r["gap"] = med([(n[0]-o[1])/FR*1000 for o, n in pairs if not T.v[o[1]-1:n[0]+1].all()])
    return r
if __name__ == "__main__": each(job, "joins")
