import sys; from common import *
hz = lambda k: 440*2**((k-69)/12)
def show(tag, x, key, **kw):
    x = x[onset(x):]; m = x.mean(axis=1); f = f0_near(m, hz(key)); ps = partials(m, f, **kw); B = 0 if kw.get("ratios") else fit_B(ps)
    if B > 1e-5 and not kw.get("ratios"): ps = partials(m, f, B=B, **kw); 
    e = np.sqrt(np.convolve(m[:SR]**2, np.ones(220)/220, "same")); pk = e.max(); at = np.argmax(e > .9*pk)/SR*1000
    late = [20*np.log10(np.sqrt((m[int(t*SR):int((t+.1)*SR)]**2).mean())/pk+1e-6) for t in (.1,.3,.6,1,2) if len(m) > (t+.1)*SR]
    print(f"\n{tag} key{key} f0={f:.2f} ({1200*np.log2(f/hz(key)):+.0f}c) B={B:.2e} attack={at:.0f}ms rms@.1/.3/.6/1/2s="+" ".join(f"{v:.0f}" for v in late))
    print("  "+" ".join(f"{r:.2f}:{d:.0f}/{t:.1f}" for r, d, t in ps))
w = sys.argv[1]; R = ROOT/"refs"
if w == "piano":
    for n, k in [("mf.C2",36),("mf.C3",48),("mf.C4",60),("mf.C5",72),("mf.C6",84),("pp.C4",60),("ff.C4",60)]: show("iowa "+n, load(R/f"iowa/Piano.{n}.aiff"), k, n=26)
if w == "marimba":
    for r, b in [("C3B3",48),("C4B4",60),("C5B5",72)]:
        ns = split_scale(load(R/f"iowa/Marimba.yarn.mf.{r}.aif")); print(r, "notes", len(ns))
        for i in (0, 7):
            if i < len(ns): show("iowa", ns[i], b+i, ratios=[1,2,3,3.9,6,9.2,16], search=.12, t0=.005)
if w == "guitar":
    for r, b in [("sulE.E2B2",40),("sulA.C3B3",48),("sulD.C4Ab4",60)]:
        ns = split_scale(load(R/f"iowa/Guitar.mf.{r}.aif")); print(r, "notes", len(ns)); show("iowa", ns[0], b, n=24); show("iowa", ns[min(4,len(ns)-1)], b+4, n=16)
if w in ("epiano","organ","strings","choir"):
    for font in ("fluid","sgm"):
        x = load(R/f"sf2/{font}_{w}.wav")
        for i, k in enumerate([36,48,60,72,84]*2):
            if i in (0,1,2,3,4) or (w == "epiano" and i in (6,7,8)): show(f"{font} v{50 if i<5 else 100}", sf_note(x, i), k, n=20, t0=.6 if w in("strings","choir","organ") else .03)
