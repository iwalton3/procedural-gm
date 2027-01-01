"""python3 -I tools/typical/height_held.py   what moves inside a long held note of trained singers (VocalSet, long notes sung straight, loud and soft): resonances 1 to 3 in half steps, slope and loudness, by how fast. Partials eight turns at a time; how far each resonance must have moved is read from how the partials beside it rise and fall together, with the mouth that height.py found for this singer, vowel and note. The same notes with a mouth that stands still and the noise that lies between the partials tell how much of it is measuring."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from height import *; import concurrent.futures as cf
SPEED = {"slower than 1 Hz": (.15, 1), "1 to 3 Hz": (1, 3), "3 to 8 Hz": (3, 8)}
def one(a):
    """frames of the longest note of a recording: times, pitch, partials, noise"""
    import same; from scipy.ndimage import spline_filter1d; from scipy.signal import resample_poly; same.voice.load = same.load; t = same.Take(a)
    if not len(t.N): return None
    a0, b0, *_ = max(t.N, key=lambda n: n[1]-n[0]); FR = same.FR; a1, b1 = a0+int(.35*FR), b0-int(.3*FR)
    if b1-a1 < 2*FR: return None
    b1 = min(b1, a1+int(6*FR)); f = np.where(t.f > 0, t.f, np.nan); s = f[a1:b1]; ok = np.isfinite(s); s = np.interp(np.arange(b1-a1), np.flatnonzero(ok), s[ok]); f = np.nan_to_num(f, nan=float(np.median(s))); f[a1:b1] = s; x4 = spline_filter1d(resample_poly(t.x, 2, 1), order=3); g = same.steadied(f, a1, b1-1, x4); g = f if g is None else g; r = same.read(x4, g, a1, b1-1)
    if r is None: return None
    Z, at, i, S = r; Q = np.abs(S)**2; W = same.W; h = np.arange(1, HM+1); P = (Q[:, h*W-1]+Q[:, h*W]+Q[:, h*W+1])/1.5; N = (Q[:, h*W+3]+Q[:, h*W+4]+Q[:, h*W+5])/3*W/1.5; c = at[np.minimum(i+W//2, len(at)-1)]; return c/FR, np.interp(c, np.arange(len(g)), g), same.db(P), same.db(N)
def main():
    import warnings; warnings.filterwarnings("ignore"); import same; D = table(read()); C = Fit(D); C.go((D["t"] < 3)*1.); [p.requires_grad_(False) for p in C.parameters()]; J = [(w, how, v, str(p)) for w, how, v, p in same.vocalset() if how in ("straight", "forte", "pp") and v and "_long_" in str(p) and w in D["who"]]
    with cf.ProcessPoolExecutor(11) as ex: X = list(ex.map(one, [j[3] for j in J]))
    out = {}; R = {k: {} for k in ("people", "still", "moved")}; r = np.random.default_rng(1); sort = {"straight": "straight", "forte": "loud", "pp": "soft"}
    for (w, how, v, _), x in zip(J, X):
        if x is None: continue
        t, f, P, N = x; i = D["who"].index(w); m = VOW.index(v); o = np.log2(np.median(f)/D["low"][i])
        if not -.4 < o < 1.6: continue
        n = len(t); E = dict(D, s=np.full(n+1, i), v=np.full(n+1, m), f=np.r_[f, np.median(f)], o=np.full(n+1, o), l=np.zeros(n+1), L=np.zeros((n+1, HM)), w=np.ones((n+1, HM))); K = Fit(E); K.load_state_dict(C.state_dict()); q = lambda d: num(sum(K.parts(dict(res=T(np.broadcast_to(d, (n+1, 7))))))); y0 = q(np.zeros(7)); G = [(q(np.eye(7)[k]*.5)-q(-np.eye(7)[k]*.5)) for k in range(3)]; ref = y0[-1]
        F = f[:, None]*H; ok = (np.median(P-N, 0) > 8) & (np.median(F, 0) < 5000); wt = ok*np.clip((P-N-3)/10, .05, 1)*np.minimum(1, 6/H)
        flat = y0[:-1]-ref; amp = 10**(np.median(P-flat, 0)[None]/20+flat/20); no = 10**(N/20); hiss = (r.normal(size=(n, HM))+1j*r.normal(size=(n, HM)))/2**.5; hiss = (hiss+np.roll(hiss, 1, 0)+np.roll(hiss, 2, 0))/3**.5; sway = np.zeros((n+1, 7)); sway[:-1, :3] = .3*2**.5*np.sin(2*np.pi*(.6*t[:, None]+np.array([0, .3, .6]))); Y = {"moved": 20*np.log10(np.abs(amp*10**((q(sway)[:-1]-y0[:-1])/20)+no*hiss)+1e-12), "people": P, "still": 20*np.log10(np.abs(amp+no*hiss)+1e-12)}
        for nm, L in Y.items():
            e = L-flat; e = e-np.median(e, 0); A = np.stack([G[0][:-1], G[1][:-1], G[2][:-1], np.ones((n, HM)), np.broadcast_to(np.log2(H), (n, HM))], 2); W2 = np.array([1/1.5, 1/1., 1/.8, 1/20, 1/3])**2*2; u = np.linalg.solve(np.einsum("nhi,nh,nhj->nij", A, wt, A)+np.diag(W2)*2, np.einsum("nhi,nh,nh->ni", A, wt, e)[..., None])[..., 0]
            dt = float(np.median(np.diff(t))); g = np.arange(t[0], t[-1], .02); z = np.stack([np.interp(g, t, u[:, k]) for k in range(5)], 1); z = z-z.mean(0); Zf = np.fft.rfft(z*np.hanning(len(z))[:, None]/np.sqrt((np.hanning(len(z))**2).mean()), axis=0); fr = np.fft.rfftfreq(len(z), .02); pw = 2*np.abs(Zf)**2/len(z)**2; row = [np.sqrt(pw[(fr >= a) & (fr < b)].sum(0)) for a, b in SPEED.values()]+[np.abs(z[-len(z)//3:].mean(0)-z[:len(z)//3].mean(0))]; R[nm].setdefault((sort[how], i), []).append(row)
    for g, sex in two:
        for how in ("straight", "loud", "soft"):
            for k, sp in enumerate([*SPEED, "first third to last"]):
                for j, par in enumerate(("R1, half steps", "R2, half steps", "R3, half steps", "loudness, dB", "slope, dB per doubling")):
                    a = {nm: np.array([np.median([x[k][j] for x in R[nm][(how, i)]]) for i in np.flatnonzero(D["man"] == g) if (how, i) in R[nm]]) for nm in R}; true = np.sqrt(np.maximum(a["people"]**2-a["still"]**2, 0)); out[f"{sex}, {how}: {par}, {sp}"] = dict(measured=pooled(a["people"]), still=pooled(a["still"]), **({"read where .3 is true": pooled(a["moved"])} if k == 0 and j < 3 else {}), left=pooled(true))
    json.dump(out, open(HERE/"height-held.json", "w")); [print(f"{k:70s}", *(None if x is None else f"{x[0]:.2f} [{x[1]:.2f}, {x[2]:.2f}]" for x in v.values()), (v["left"] or [0])[-1]) for k, v in out.items()]
if __name__ == "__main__": main()
