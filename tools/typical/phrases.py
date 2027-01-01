"""python3 tools/typical/phrases.py [collection]: how phrases begin and end, and the breaths between them."""
from voice import *
def job(p):
    T = Take(p)
    if len(T.J) < 2: return None
    B = level(T.x, 1000, 8000)[:T.n]; vb = float(np.percentile(B[T.v], 75)); floor = np.percentile(B, 8); r = dict(starts=[], ends=[], breaths=[], chances=0, len=[], rest=[]); W = json.loads(pathlib.Path(p).with_suffix(".json").read_text()) if "ours-" in str(p) else None
    for i, (a, b) in enumerate(T.J):
        r["len"].append((b-a)/FR); v = np.flatnonzero(T.v[a:b])+a
        if len(v) < 30: continue
        s, e = v[0], v[-1]; prev = T.J[i-1][1] if i else 0; r["rest"] += [(a-prev)/FR] if i else []; n1 = [n for n in T.N if n[0] < s+int(.3*FR) and n[1] > s+int(.12*FR)][:1]; first = T.E[s:min(b, s+int(.45*FR))]
        if len(first) > 40:
            m = np.median(first[20:]); k = np.flatnonzero(T.E[max(0, s-60):s+80] > m-3); x = max(0, s-60)+(k[0] if len(k) else 0); lo = np.flatnonzero(T.E[max(0, x-80):x] < m-20); d = dict(soft=float((x-(max(0, x-80)+lo[-1]))/FR*1000) if len(lo) else None, voiced=bool((s-a) < .02*FR), above=float(first[:16].max()-m))
            if n1: q = np.nanmedian(T.c[n1[0][0]+int(.1*FR):n1[0][1]]) if n1[0][1]-n1[0][0] > .15*FR else np.nan; d["pitch"] = float(np.nanmedian(T.c[s+1:s+7])-q) if np.isfinite(q) else None; d["until"] = float(np.argmax(np.abs(T.c[s:s+60]-q) < 30)/FR*1000) if np.isfinite(q) else None
            r["starts"].append(d)
        last = T.E[max(a, e-int(.5*FR)):min(T.n, e+int(.5*FR))]; o = max(a, e-int(.5*FR)); m = np.median(T.E[max(a, e-int(.5*FR)):e-10]) if e-a > 40 else None
        if m is not None:
            k = np.flatnonzero(last > m-3); x = k[-1] if len(k) else 0; f = lambda dbs: next((q for q in range(x, len(last)) if last[q] < m-dbs), None); q10, q20 = f(10), f(20); z = [n for n in T.N if n[1] >= e-4]; d = dict(to10=float((q10-x)/FR*1000) if q10 else None, to20=float((q20-x)/FR*1000) if q20 else None, voiced=bool((b-e) < .03*FR))
            if z and z[-1][1]-z[-1][0] > .2*FR: n = z[-1]; d["fall"] = float(np.nanmedian(T.c[n[1]-6:n[1]])-np.nanmedian(T.c[n[0]:n[1]])); q = T.E[n[0]:n[1]]; t = np.linspace(0, 1, len(q)); d["decline"] = float(np.polyfit(t, q, 1)[0]); d["lastlen"] = (n[1]-n[0])/FR
            r["ends"].append(d)
        if not i or a-prev < .25*FR: continue
        r["chances"] += 1; g0, g1 = prev, s; y = B[g0:g1]; q = np.array([y[max(0, j-3):j+4].mean() for j in range(len(y))]); on = (q > max(floor+8, vb-48)) & ~T.v[g0:g1] & (T.E[g0:g1] < T.ref-9); G = []
        for x0, x1 in runs(on):                     # a breath: noise of its own in the gap. What runs on into the first sound by itself is a consonant
            if G and x0-G[-1][1] < 6: G[-1][1] = x1
            else: G.append([x0, x1])
        G = [(x0, x1) for x0, x1 in G if x1-x0 > .12*FR and x0 > 4]
        if not G: continue
        x0, x1 = max(G, key=lambda j: j[1]-j[0]); z = T.x[(g0+x0)*HOP:(g0+x1)*HOP]; S = np.abs(np.fft.rfft(z*np.hanning(len(z))))**2; fr = np.fft.rfftfreq(len(z), 1/SR); tot = S[(fr > 150) & (fr < 8000)].sum()
        r["breaths"].append(dict(len=(x1-x0)/FR, peak=float(q[x0:x1].max()-vb), all=float(np.percentile(T.E[g0+x0:g0+x1], 90)-T.ref), before=(g1-g0-x1)/FR, gap=(g1-g0)/FR, bands=[float(db(S[(fr >= lo) & (fr < hi)].sum()/tot)) for lo, hi in ((150, 1000), (1000, 2000), (2000, 4000), (4000, 8000))]))
    r["share"] = len(r["breaths"])/r["chances"] if r["chances"] > 2 else None; return r
if __name__ == "__main__": each(job, "phrases")
