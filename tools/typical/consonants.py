"""python3 tools/typical/consonants.py [collection]: K, T and S before front vowels, CH and SH before any vowel (too few otherwise): closing, burst, hiss, when the voice comes in, and where the sound lies. Recordings: words the recognizer read; ours: ours-words.mjs."""
from voice import *
WORDS = {"K": "KEEP KEY KEYS KISS KISSED KISSES KID KIDS KILL KILLED KILLING KING CAME CAKE CASE CARE CARES CAN CAN'T CARRY CATCH CAT CAMERA KEPT", "T": "TELL TELLS TEARS TEAR TEN TEACH TAKE TAKES TAKEN TAKING TILL TEAM TEASE TEND TENDER TASTE TAPE TIN", "CH": "CHEAP CHANGE CHANGED CHANGES CHANCE CHANCES CHEEK CHASE CHASING CHAIN CHAINS CHEST CHERRY CHECK CHEATED CHEER", "SH": "SHE SHE'S SHE'LL SHIP SHAKE SHAME SHALL SHAPE SHED SHEET", "S": "SEE SEES SEEN SEEM SEEMS SAY SAYS SAYING SEA SING SINGING SINGS SIT SITTING SIX SEVEN SAID SAIL SAME SAVE SAVED SAVING SAFE SINCE SAD SAT SET SEND SENSE SECRET SILLY SEND SIDEWAYS SIGNAL SILENT SILENCE"}
FRONT = {w: c for c, ws in WORDS.items() for w in ws.split() if w not in ("SIDEWAYS", "SILENT", "SILENCE")}; BANDS = [500, 1000, 2000, 3000, 4500, 7000, 10000, 15000]; H2 = 110
def places(p):
    p = pathlib.Path(p)
    if "ours-words" in str(p): return [(c, t-.05) for c, t in json.loads(p.with_suffix(".json").read_text())]
    if not english(p): return []
    how, S = sounds(p); out = []; i = 0
    if how != "letters": return []
    while i < len(S):
        j = i
        while j < len(S) and (S[j][1].isalpha() or S[j][1] == "'"): j += 1
        w = "".join(s[1] for s in S[i:j])
        if w in FRONT and FRONT[w] not in ("CH", "SH") and S[i][2] > .5: out.append((FRONT[w], S[i][0]))
        if not re.match("CHRIST|CHOR|CHOIR|CHAR|CHEM|CHAO|.*(SCHOOL|ACHE|ECHO)", w): out += [(w[q:q+2], (S[i+q][0]+S[i+q+1][0])/2) for q in range(len(w)-2) if w[q:q+2] in ("CH", "SH") and w[q+2] in "AEIOU" and S[i+q][2] > .5]
        i = max(j, i+1)
    return out
def job(p):
    P = places(p)
    if not P: return None
    x = load(p); f, q = pitch(x); E = level(x, 80, 15000)[:len(f)]; n = len(f); v = f > 0; ref = np.percentile(E[v], 75) if v.any() else 0; v = v & (E > ref-30); R = []
    fine = lambda lo, hi: (lambda y: db(np.convolve(y, np.ones(H2*2)/H2/2, "same")[::H2]))(sosfiltfilt(butter(4, [lo, min(hi, SR*.49)], "band", fs=SR, output="sos"), x)**2)       # every 2.5 ms, over 5 ms
    hf = fine(1500, 10000); full = fine(80, 15000); B = [fine(a, b) for a, b in zip(BANDS, BANDS[1:])]; M = lambda i: int(round(i*HOP/H2))
    for c, t in P:
        i = int(t*FR)
        if i < 60 or i > n-60: continue
        k = [a for a, b in runs(v[i-8:i+50]) if b-a > 7 and a > 0]           # where the voice comes back
        if not k: continue
        vb = i-8+k[0]; back = np.flatnonzero(v[max(0, vb-90):vb]); va = max(0, vb-90)+back[-1]+1 if len(back) else None; lo = va if va is not None and vb-va < 80 else vb-60
        if vb-lo < 5: continue
        vowel = np.median(full[M(vb+10):M(min(n, vb+30))]); y = hf[M(lo):M(vb)+1]; m = len(y)
        if m < 8 or vowel < db(np.mean(x**2))-20: continue
        d = dict(c=c, gapless=bool(va is not None and vb-va < 80))
        if d["gapless"]: d["voiceless"] = float((vb-va)/FR*1000)
        if c in ("K", "T", "CH"):
            z = y[6:] if m > 20 else y[2:]; o = m-len(z); w = 4; rise = z[w:]-np.minimum.accumulate(z)[:-w] if len(z) > w+2 else np.zeros(1); jump = z[w:]-z[:-w] if len(z) > w+2 else np.zeros(1); top = z.max(); quiet = np.flatnonzero(z < top-15); s = int(np.argmax(jump*(z[w:] > top-18))) if len(z) > w+2 else 0
            if jump[s] < 6: continue
            b = o+s+w//2; d["vot"] = float((m-1-b)*H2/SR*1000); pre = y[:b]; d["closed"] = float(sum(1 for u in pre[::-1][:200] if u < top-15)*H2/SR*1000) if d["gapless"] else None; d["floor"] = float(np.min(pre)-vowel) if len(pre) else None; d["burst"] = float(jump[s]); a, e = b, min(m-1, b+10); g0 = M(lo)
        else:
            top = y.max(); on = y > top-12; k = int(np.argmax(y)); a = e = k
            while a > 0 and on[a-1]: a -= 1
            while e < m-1 and on[e+1]: e += 1
            d["hiss"] = float((e-a+1)*H2/SR*1000); s = e-a; a, e = a+s//5, e-s//5; g0 = M(lo)
        if e-a < 2: e = a+2
        d["peak"] = float(full[g0:g0+m][max(0, a-1):e+3].max()-vowel); d["hf"] = float(hf[g0+a:g0+e+1].mean()-np.median(hf[M(vb+10):M(min(n, vb+30))])); Z = [10*np.log10(np.mean(10**(b_[g0+a:g0+e+1]/10))) for b_ in B]; s = 10*np.log10(sum(10**(z/10) for z in Z)); d["bands"] = [float(z-s) for z in Z]
        if c in ("K", "T", "CH"):                       # the rest of the noise until the voice comes in
            a2, e2 = b+12, m-2
            if e2-a2 > 4: Z = [10*np.log10(np.mean(10**(b_[g0+a2:g0+e2]/10))) for b_ in B]; s = 10*np.log10(sum(10**(z/10) for z in Z)); d["after"] = [float(z-s) for z in Z]; d["afterlevel"] = float(np.median(full[g0+a2:g0+e2])-vowel)
        R.append(d)
    return R or None
if __name__ == "__main__":
    W = [(f"{p.stem.split('-')[0]} {p.stem.split('-')[1]}", p.stem, p) for p in sorted((WORK/"ours-words").glob("*.flac"))]; each(job, "consonants", [f for f in files() if f[0] not in OURS]+spoken_lines()+W)
