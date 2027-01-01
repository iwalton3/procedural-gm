"""python3 -I experiments/consonants/opens.py name=<folder>[,<folder>] ...   what happens between the opening of a first stop and its vowel, T against D and so on (places.json, firsts.json), single voices, then their middle and quarters: puff, ms from the opening until the voice is within 10 dB of its vowel; rise, ms in which the voice goes from 20 to 5 dB under it; in dB against the loudest 20 ms of the vowel: shut, voice (80 to 900 Hz) in the last 40 ms of the closure; spike, 1.5 to 11 kHz in the first 8 ms; air, 1.5 to 11 kHz 15 ms before the voice comes; first, all of the voice in its first 20 ms; harsh, how much louder 1.5 to 5 kHz is there than 60 ms later; tilt, second harmonic region against the first there; pitch, half steps of the first 25 ms against 80 ms later. CSV=file: every single one"""
import sys, os, glob, json, collections, warnings; warnings.filterwarnings('ignore'); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); A = sys.argv[1:]; sys.argv = ['', '']; import numpy as np, concurrent.futures as cf; import pieces as P; from moment import Clip, SR, VOW, butter, sosfiltfilt
MID = butter(3, (1500, 5000), 'bandpass', fs=SR, output='sos'); T = {t[1]: t for l in ('places.json', 'firsts.json') for t in json.load(open(HERE+'/'+l))}; KEYS = ('puff', 'rise', 'shut', 'spike', 'air', 'first', 'harsh', 'pitch')
def look(a):
    f, w, p = a; r = P.cut(f, w, p, False)
    if not r or not r[2]: return None
    x, (c0, rel, vo, *_), _, _ = r; c = Clip(f); V, H, M = (np.cumsum(np.r_[0, sosfiltfilt(o, c.x)**2]) for o in (P.LOW, P.TOP, MID)); i = next(i for i, q in enumerate(c.T) if q[0] == c.words.index(w) and q[1] in VOW); a, b = c.T[i][2], c.T[i][3]; ts = np.arange(rel, max(b, vo+.05), .001); top = c.lev(V, ts, .02).max(); all_ = c.lev(c.all, ts, .02).max(); lv = c.lev(V, ts, .008)-top; k = int(np.argmax(lv > -5)); j = k
    while j > 0 and lv[j] > -20: j -= 1
    v0, v1 = c.voice(vo+.012), c.voice(vo+.09); l = lambda C, t, w: float(c.lev(C, [t], w)[0])
    return dict(p=p, w=w, who=os.path.basename(f).split('-')[1], puff=1000*(vo-rel), rise=1000*(ts[k]-ts[j]), shut=l(V, rel-.022, .036)-top, spike=l(H, rel+.004, .008)-all_, air=l(H, max(rel+.006, vo-.015), .01)-all_, first=l(c.all, vo+.01, .02)-all_, harsh=l(M, vo+.01, .02)-l(M, vo+.07, .02), pitch=12*np.log2(v0[1]/v1[1]) if min(v0[0], v1[0]) > .6 and .5 < v0[1]/v1[1] < 2 else np.nan)
if __name__ == '__main__':
    R = {}
    with cf.ProcessPoolExecutor(4) as EX:
        for a in A:
            n, D = a.split('=', 1); J = []
            for f in [f for d in D.split(',') for f in sorted(glob.glob(d+'/*-[ab].wav'))]:
                b = os.path.basename(f)[:-4].split('-'); t = T.get(b[0]); 
                if not t or t[0][:2] != 'on': continue
                s = t[0].split(); w = t[4 if b[2] == 'a' else 5]; p = s[1 if b[2] == 'a' else 2]
                if p in P.STOPS: J.append((f, w, p))
            R[n] = [r for r in EX.map(look, J, chunksize=8) if r]
    CL = lambda r: r['p']+('R' if r['w'] in ('train', 'trunk', 'drain', 'drunk') else '')
    print('middle (quarters)      '+' '.join(f'{k:>16s}' for k in KEYS))
    for p in ('T', 'D', 'TR', 'DR', 'P', 'B', 'K', 'G'):
        for n in R:
            Q = [r for r in R[n] if CL(r) == p]
            if len(Q) > 5: print(f'{p:3s} {n:8s} {len(Q):4d}   '+' '.join('%5.0f (%4.0f %4.0f)' % tuple(np.nanpercentile([r[k] for r in Q], (50, 25, 75))) for k in KEYS))
    if os.environ.get('CSV'): json.dump(R, open(os.environ['CSV'], 'w'))
