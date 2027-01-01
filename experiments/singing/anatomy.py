"""python3 experiments/singing/anatomy.py [check|shapes|parts|holes|folds|stops|all], or: rule <file of anatomy.mjs json>   what the throat does to the voice and to the breath, computed with a tube: the published throat shapes of a man (docs/research/throat-shapes, Story 2008) with everything that experiments/singing/larynx.mjs leaves out: losses, soft walls, lips that radiate, the two pockets beside the voice box (piriform sinuses), an open glottis with the windpipe below, and noise that arises some cm above the folds instead of at them.
check: against known cases. shapes: a relaxed tongue against one arched back, parallel to the back of the throat and to the palate. parts: which change does how much. holes: where the pockets put the dip. folds: what opens and shuts with them, and the windpipe. stops: noise at the tongue against noise at the folds. rule: our own singers with a throat's worth of resonances over the third, every band of 500 Hz as loud as before. Only sums, no recording. Plane waves only: over 5 kHz a throat also has cross modes, so nothing here is more than a direction up there. Needs numpy and scipy. Results in docs/research/anatomy.md."""
import json, pathlib, sys
import numpy as np
from scipy.special import j1, struve
C, RHO, MU = 35000., 1.14e-3, 1.86e-4                                                    # cm/s, g/cm3, poise: warm wet air
F = np.arange(50, 10001, 10.); W = 2*np.pi*F
S = json.loads((pathlib.Path(__file__).parents[2]/"docs/research/throat-shapes/area-functions.json").read_text()); MAN, WOMAN = S["man_story2008"], S["female_model"]
FLESH = dict(m=1.8, b=1600., k=3e5)                                                      # soft walls for 1 cm2: mass, damping, stiffness (after Ishizaka, French and Flanagan 1975)

def line(A, l, loss=5., soft=True, flat=1.):
    """chain matrix of one piece. loss: times the friction and heat losses of a smooth dry pipe (5 fits people, Hanna et al. 2016). flat: how much more wall than a round pipe."""
    a = 2*np.sqrt(np.pi*A)*flat; z = 1j*W*RHO/A + loss*a/A**2*np.sqrt(W*RHO*MU/2); y = 1j*W*A/(RHO*C*C) + loss*a*.4/(RHO*C*C)*np.sqrt(5.5e-5*W/(2*.24*RHO))
    if soft: y = y + a/(FLESH["b"] + 1j*W*FLESH["m"] + FLESH["k"]/(1j*W))
    g, z0 = np.sqrt(z*y), np.sqrt(z/y); return np.cosh(g*l), z0*np.sinh(g*l), np.sinh(g*l)/z0, np.cosh(g*l)
def mul(M, N): a, b, c, d = M; e, f, g, h = N; return a*e+b*g, a*f+b*h, c*e+d*g, c*f+d*h
def lips(A):
    r = np.sqrt(A/np.pi); x = 2*W/C*r; return RHO*C/A*(1-2*j1(x)/x + 1j*2*struve(1, x)/x)                  # a piston in a wall
def pocket(depth, area, end=.75, loss=5.):
    """admittance of a blind pocket, a little wider at its mouth; end: Dang and Honda 1997."""
    a, b, c, d = line(area*1.25, depth*.5+end*np.sqrt(area/np.pi), loss); e, f, g, h = line(area*.75, depth*.5, loss); a, b, c, d = mul((a, b, c, d), (e, f, g, h)); return c/a
def below(area, flow=200., thick=.3, trachea=True, short=1.):
    """what the throat sees when it looks down: folds that leave `area` cm2 open, and the windpipe. area 0: shut."""
    if area <= 0: return np.full(len(F), 1e12+0j)
    zg = 12*MU*thick*1.2**2/area**3 + RHO*flow/area**2 + 1j*W*RHO*(thick+.8*np.sqrt(area/np.pi)*2)/area
    if not trachea: return zg
    zl = RHO*C/8.*(1+0j)*np.ones(len(F))*.35                                                # the lungs: wide and lossy
    for A, l in ((6., 6.4*short), (2.6, 13.*short)): a, b, c, d = line(A, l, 5.); zl = (a*zl+b)/(c*zl+d)
    return zg+zl
class Throat:
    """areas from the folds to the lips and what hangs on it. pockets: [(cm above the folds, admittance)]."""
    def __init__(s, A, dx, pockets=(), flat=None, loss=5., soft=True):
        s.A, s.dx, s.loss = np.asarray(A, float), dx, loss; s.fl = np.ones(len(A)) if flat is None else flat; s.at = {}
        for x, y in pockets: k = int(round(x/dx)); s.at[k] = s.at.get(k, 0)+y
        s.M = [line(a, dx, loss, soft, f) for a, f in zip(s.A, s.fl)]; s.zr = lips(s.A[-1])
    def up(s, k):                                                                          # from the bottom of piece k to the lips: chain
        I = np.ones(len(F))+0j, np.zeros(len(F))+0j, np.zeros(len(F))+0j, np.ones(len(F))+0j
        for i in range(k, len(s.A)):
            if i in s.at and i > k: I = mul(I, (1, 0, s.at[i], 1))
            I = mul(I, s.M[i])
        return I
    def voice(s, glottis=None):
        """pressure in front of the mouth for 1 cm3/s of air through the folds"""
        a, b, c, d = s.up(0); zin = (a*s.zr+b)/(c*s.zr+d); g = below(0) if glottis is None else glottis; return np.abs(W*(g/(g+zin))/(c*s.zr+d))
    def noise(s, x, glottis):
        """the same for a jet that hits something x cm above the folds and pushes with 1 dyn/cm2 on the whole section"""
        k = max(1, int(round(x/s.dx))); z = glottis
        for i in range(k):
            if i in s.at: z = 1/(1/z+s.at[i])
            a, b, c, d = s.M[i]; z = (d*z+b)/(c*z+a)                                       # seen from its upper end
        if k in s.at: z = 1/(1/z+s.at[k])
        a, b, c, d = s.up(k); zf = (a*s.zr+b)/(c*s.zr+d); return np.abs(W/(z+zf)/(c*s.zr+d))
def db(x): return 20*np.log10(np.maximum(x, 1e-12))
def peaks(y, lo=150, hi=9500):
    d = db(y); k = np.where((d[1:-1] > d[:-2]) & (d[1:-1] >= d[2:]))[0]+1; return [F[i] for i in k if lo < F[i] < hi]
def dips(y, lo=3000, hi=8000): return [F[i] for i in np.where((db(y)[1:-1] < db(y)[:-2]) & (db(y)[1:-1] <= db(y)[2:]))[0]+1 if lo < F[i] < hi]
def width(y, f):
    d = db(y); i = int(np.argmin(np.abs(F-f))); a = b = i
    while a > 0 and d[a] > d[i]-3: a -= 1
    while b < len(F)-1 and d[b] > d[i]-3: b += 1
    return F[b]-F[a]
def smooth(y, hz=150):
    p = y**2; r = int(hz/10); k = np.hanning(2*r+3)[1:-1]; k /= k.sum(); return np.sqrt(np.convolve(np.pad(p, len(k)//2, mode="edge"), k, "valid"))
def level(y, a, b): m = (F >= a) & (F < b); return 10*np.log10((y[m]**2).mean())
# two unlike pockets, 1.8 cm deep, 1.25 cm3 each, 2.5 cm above the folds (Dang and Honda 1997, four people); a woman's .87 times as deep and 3/4 as wide (her throat against his; a guess that `holes` tries)
def sinuses(k=1., v=1.25, woman=False): return [(2.2 if woman else 2.5, pocket(1.8*k*(.87 if woman else 1)*(1+s), v/1.8*(.75 if woman else 1))) for s in (.035, -.035)]
LOW, HIGH = [(.5, 1.), (1., 1.), (1.6, 1.)], [(3., 1.), (3.7, 1.), (4.4, 1.)]                 # where the jet hits something, cm above the folds: inside the larynx tube, under the mouth of the pockets; or at the tongue side of the epiglottis, over it
JET = 1/np.sqrt(1+(F/6000)**2)                                                         # the noise itself: flat, then falling (after Zhang, Mongeau and Frankel 2004, rounded)
def breath(t, g, where): return JET*np.sqrt(sum(w*t.noise(x, g)**2 for x, w in where))
def bend(A, dx, x0, x1, to, much=.85): x = (np.arange(len(A))+.5)*dx; w = np.clip(x-x0+.5, 0, 1)*np.clip(x1+.5-x, 0, 1)*much; return np.exp(np.log(A)*(1-w)+np.log(to)*w)
def valleys(y, lo=3000, hi=8000):
    """dB by which the valleys between neighbouring peaks lie under the line from peak to peak"""
    d = db(smooth(y)); top = [0]+[i for i in range(1, len(F)-1) if d[i] > d[i-1] and d[i] >= d[i+1]]+[len(F)-1]; o = []
    for a, b in zip(top, top[1:]):
        k = a+int(np.argmin(d[a:b+1]))
        if lo < F[k] < hi and k not in (a, b): o.append(d[a]+(d[b]-d[a])*(k-a)/(b-a)-d[k])
    return float(np.mean(o)) if o else 0.
def contrast(y, lo=3000, hi=8000, r=50): d = db(smooth(y)); return float(np.mean([np.ptp(d[max(0, i-r):i+r+1]) for i in range(len(F)) if lo <= F[i] <= hi]))
def look(y): a = level(y, 3600, 5600); return a-level(y, 100, 9000), a-(level(y, 1500, 3400)+level(y, 5800, 8000))/2, valleys(y), contrast(y)
HEAD = "3.6-5.6 kHz over all / over its neighbours, valleys 3-8 kHz, highest less lowest within 1 kHz, dB"

def check():
    print("1. a pipe of 17.5 cm, 3 cm2, smooth and dry, folds shut: resonances", [round(f) for f in peaks(Throat([3.]*44, 17.5/44, loss=1, soft=False).voice(), hi=5000)], " (by hand, with .8 cm for the lips: 478 1434 2391 3347 4303)")
    print("   with the losses of people: widths", [(round(f), round(width(Throat([3.]*44, 17.5/44).voice(), f))) for f in peaks(Throat([3.]*44, 17.5/44).voice(), hi=8000)], " (men, lips closed off: 50 to 90 Hz up to 4 kHz, Hanna et al. 2016)")
    PUB = dict(zip("i ɪ e ε æ ʌ ɑ ɔ o ʊ u".split(), ((325, 2139, 2976), (413, 2103, 2626), (484, 1887, 2404), (565, 1595, 2200), (810, 1655, 2310), (593, 836, 3099), (694, 942, 2948), (557, 709, 3176), (499, 768, 2421), (477, 789, 2499), (314, 702, 2298))))
    e = np.array([[a/b-1 for a, b in zip(peaks(Throat(MAN[v]["areas_cm2"], MAN[v]["section_cm"], loss=1.).voice())[:3], p)] for v, p in PUB.items()]); print("2. eleven published shapes, resonances 1 to 3 against those that Story 2008 computed: middle", np.round(100*np.median(e, 0), 1), "%, worst", np.round(100*np.abs(e).max(0), 1), "%")
    print("3. pockets, folds shut: deepest dip Hz, dB they take there, resonances 1 to 4 %")
    for v in ("ɑ", "i", "u"): A, dx = MAN[v]["areas_cm2"], MAN[v]["section_cm"]; a, b = Throat(A, dx, loss=1.).voice(), Throat(A, dx, sinuses(), loss=1.).voice(); r = db(b)-db(a); m = (F > 3400) & (F < 6000); print("  ", v, int(F[m][np.argmin(r[m])]), round(float(r[m].min())), np.round([100*(q/p-1) for p, q in zip(peaks(a)[:4], peaks(b)[:4])], 1))
    print("   (casts of half a throat: 4359, 4054, 4160 Hz, over 30 dB, resonances 8 to 13% lower, Dang and Honda 1997; whole throats of three singers: 3946 to 4741 Hz, Delvaux and Howard 2014)")
    for name, k, want in (("man", 1., (554, 1327, 2179)), ("woman", .87, (660, 1513, 2426))): z = below(1., short=k)-below(1., short=k, trachea=False); print("4. windpipe,", name, [round(f) for f in peaks(np.abs(z), hi=3000)], "(measured", want, "Lulich et al. 2012)")
    R = []
    for v in MAN:
        t = Throat(MAN[v]["areas_cm2"], MAN[v]["section_cm"], sinuses()); base = peaks(t.voice())[:4]; q = peaks(t.noise(.8, below(.4, trachea=False)), hi=5200); R.append([min((x for x in q if x > b*.95), key=lambda x: abs(x-b*1.05), default=b)-b for b in base])
    print("5. folds opened to .4 cm2 as in a whisper: resonances 1 to 4 move by", np.round(np.median(R, 0)), "Hz (people 255 +- 90, 115 +- 105, 125 +- 125, 75 +- 120, Swerdlin et al. 2010)")

def shapes():
    dx = .39; x = (np.arange(44)+.5)*dx; tube = lambda P: np.exp(np.interp(x, *zip(*[(a, np.log(b)) for a, b in P]))); larynx = [(0, .4), (1.5, .5), (2.3, .6)]
    wedge, arched = tube(larynx+[(2.7, 2.5), (4, 3.5), (7, 3.5), (10, 2.5), (13, 1.2), (14.5, 1.), (16, 1.8), (17.2, 2.)]), tube(larynx+[(2.9, 1.), (4, .8), (13, .8), (14, 3.), (16, 4.), (17.2, 3.)]); flat = np.where((x > 3) & (x < 13.5), 2., 1.)
    print("two made-up shapes: a wedge that opens to the rear, and a channel of .8 cm2 from the epiglottis to the hard palate with twice the wall\n", HEAD)
    for name, A, fl in (("relaxed", wedge, None), ("arched ", arched, flat)):
        for pn, P in (("with pockets   ", sinuses()), ("without pockets", ())):
            t = Throat(A, dx, P, fl)
            for what, y in (("voice, folds shut         ", t.voice()), ("voice, folds open .1 cm2  ", t.voice(below(.1))), ("breath from the larynx    ", breath(t, below(.3), LOW)), ("breath, also from above it", breath(t, below(.3), LOW+HIGH))): print("  ", name, pn, what, np.round(look(y), 1))

def parts():
    """from a relaxed whisper to a pressed one, change by change: middle [quartiles] over many throats, for one shape alone says little"""
    r = np.random.default_rng(3); q = lambda a, b: np.exp(r.uniform(np.log(a), np.log(b)))
    def relaxed():
        dx = .39*r.uniform(.93, 1.07); x = (np.arange(44)+.5)*dx; P = [(0, q(.25, .6)), (1.5, q(.3, .8)), (2.3, q(.4, 1.)), (2.7, q(1.5, 3.5)), (4, q(1.5, 5)), (7, q(1.5, 5)), (10, q(1, 4)), (13, q(.5, 3)), (14.5, q(.5, 4)), (16, q(.8, 5)), (17.2, q(.7, 5))]; return np.exp(np.interp(x, *zip(*[(a, np.log(b)) for a, b in P]))), dx
    for name, SET in (("eleven published vowels", [(np.array(MAN[v]["areas_cm2"]), MAN[v]["section_cm"]) for v in MAN]), ("200 made-up relaxed throats, wide behind the tongue", [relaxed() for _ in range(200)])):
        R = {}; shut, open_ = below(.1), below(.3)
        for A, dx in SET:
            x = (np.arange(len(A))+.5)*dx; B, fl, s = bend(A, dx, 3, 13.5, .8), np.where((x > 3) & (x < 13.5), 2., 1.), sinuses(r.uniform(.9, 1.1)); t = Throat(A, dx, s); b0, v0 = np.array(look(breath(t, open_, LOW))), np.array(look(t.voice()))
            for n, y in (("tongue: 3 to 13.5 cm at .8 cm2", breath(Throat(B, dx, s), open_, LOW)), ("twice the wall there (parallel)", breath(Throat(A, dx, s, fl), open_, LOW)), ("folds .3 to .1 cm2", breath(t, shut, LOW)), ("pockets at .4 of their volume", breath(Throat(A, dx, sinuses(.9, .5)), open_, LOW)), ("pockets gone", breath(Throat(A, dx), open_, LOW)), ("noise also from above the pockets", breath(t, open_, LOW+HIGH)), ("  only a tenth of it", breath(t, open_, LOW+[(a, .1*b) for a, b in HIGH])), ("ALL, pockets gone", breath(Throat(B, dx, (), fl), shut, LOW+HIGH)), ("ALL, pockets as they were", breath(Throat(B, dx, s, fl), shut, LOW))): R.setdefault(n, []).append(np.array(look(y))-b0)
            for n, y in (("voice: pockets gone", Throat(A, dx).voice()), ("voice: tongue, parallel", Throat(B, dx, s, fl).voice()), ("voice: both", Throat(B, dx, (), fl).voice())): R.setdefault(n, []).append(np.array(look(y))-v0)
        print(name+"\n", HEAD, "\n  (between a listener's two imitations: +5 to 6 in the first, -6 in the valleys)"); [print(f"   {n:36s}", "  ".join(f"{m:+5.1f} [{a:+5.1f},{b:+5.1f}]" for a, m, b in np.percentile(v, [25, 50, 75], axis=0).T)) for n, v in R.items()]

def holes():
    B = np.arange(3000, 8000, 500); print("what the pockets take, dB in bands of 500 Hz from", B, "mean over the vowels, folds shut")
    for woman, SET in ((False, MAN), (True, WOMAN)):
        for k in (.85, .93, 1., 1.07, 1.15):
            D, Z = [], []
            for v in SET: A, dx = SET[v]["areas_cm2"], SET[v]["section_cm"]; a, y = Throat(A, dx).voice(), Throat(A, dx, sinuses(k, woman=woman)).voice(); r = db(smooth(y))-db(smooth(a)); m = (F > 3000) & (F < 8000); Z.append(F[m][np.argmin(r[m])]); D.append([level(y, f, f+500)-level(a, f, f+500) for f in B])
            print("  ", "woman" if woman else "man  ", f"{1.8*k*(.87 if woman else 1):.2f} cm deep, dip at {np.median(Z):.0f} Hz", np.round(np.mean(D, 0), 1))
        R = [peaks(Throat(SET[v]["areas_cm2"], SET[v]["section_cm"], sinuses(woman=woman), loss=2.).voice())[:8] for v in SET]; n = min(map(len, R)); print("   resonances, middle of the vowels:", np.round(np.median([r[:n] for r in R], 0)).astype(int))

def folds():
    B = np.arange(500, 8000, 500); print("folds open against shut, the voice, dB against the mean of 500 to 2500 Hz, bands of 500 Hz from", B)
    for g in (.05, .15, .3): D = np.mean([[level(t.voice(below(g)), f, f+500)-level(t.voice(), f, f+500) for f in B] for t in (Throat(MAN[v]["areas_cm2"], MAN[v]["section_cm"], sinuses()) for v in MAN)], 0); print(f"   {g} cm2", np.round(D-D[:4].mean(), 1))
    H = np.arange(300, 3600, 100); at = [int((h-50)/10) for h in H]
    for name, f in (("voice, .15 cm2 open", lambda t, w: t.voice(below(.15, trachea=w))), ("H, .3 cm2 open", lambda t, w: t.noise(.8, below(.3, trachea=w)))): D = np.mean([db(smooth(f(t, True), 100))-db(smooth(f(t, False), 100)) for t in (Throat(MAN[v]["areas_cm2"], MAN[v]["section_cm"], sinuses()) for v in MAN)], 0); print("windpipe,", name, " ".join(f"{h}:{D[i]:+.1f}" for h, i in zip(H, at)))

def stops():
    print("noise .4 cm in front of a narrow place: energy under 1 kHz against 1 to 8 kHz, dB, and the same mouth blown from the folds")
    for name, v, at in (("T before ah", "ɑ", 2.), ("T before ee", "i", 1.8), ("K before ah", "ɑ", 7.), ("K before ee", "i", 4.5)):
        for area in (.05, .15, .5): A, dx = np.array(MAN[v]["areas_cm2"]), MAN[v]["section_cm"]; x, L = (np.arange(len(A))+.5)*dx, len(A)*dx; A[np.abs(x-L+at) < .5] = area; t = Throat(A, dx, sinuses()); a, b = t.noise(L-at+.9, below(.2)), t.noise(.8, below(.2)); print("  ", name, area, "cm2:", round(level(a, 200, 1000)-level(a, 1000, 8000)), "against", round(level(b, 200, 1000)-level(b, 1000, 8000)), " strongest at", int(F[np.argmax(np.where(F < 7000, smooth(a, 200), 0))]), "Hz")
def rule(path):
    G = np.maximum(np.arange(0, 11001, 10.), 20); B = np.arange(250, 10751, 500); pole = lambda f, b: 1/np.sqrt((1-(G/f)**2)**2+(G/f*b/f)**2+1e-9); bands = lambda y: np.array([10*np.log10((y[(G >= c-250) & (G < c+250)]**2).mean()) for c in B])
    show = lambda name, L: print(f"   {name:44s} valleys {np.mean([valleys(y) for y in L]):4.1f}  highest less lowest {np.mean([contrast(y) for y in L]):4.1f}  peaks from 3 to 8 kHz {np.mean([len(peaks(smooth(y), 3000, 8000)) for y in L]):.1f}")
    for kind, r4, step, SET in (("man", 3500, 870, MAN), ("warm", 4200, 1100, WOMAN), ("high", 4400, 1150, WOMAN)):
        now, new, dip = [], [], []
        for r in json.loads(pathlib.Path(path).read_text())[kind]:
            y = np.array(r["y"]); z = y.copy(); f = max(r4, r["f"][2]*1.12)
            for a, b in zip(r["f"][3:], r["b"][3:]): z /= pole(a, b)
            while f < 14000: k = f/1000; z *= pole(f, 1.2*(55+14*k+6*k*k)); f += step
            for _ in range(3): z *= 10**(np.interp(G, B, bands(y)-bands(z))/20)
            now.append(y); new.append(z); dip.append(z*10**(-13*np.exp(-np.abs(np.log2(G/(1.28*r4))/.14)**1.5)/20))
        print(kind); show("as it is", [np.interp(F, G, y) for y in now]); show(f"4th at {r4} Hz, then one every {step}", [np.interp(F, G, y) for y in new]); show("and a narrow dip at 1.28 times the 4th", [np.interp(F, G, y) for y in dip]); show("a throat with pockets, folds shut", [Throat(SET[v]["areas_cm2"], SET[v]["section_cm"], sinuses(woman=kind != "man")).voice() for v in SET])
if __name__ == "__main__":
    what = sys.argv[1] if len(sys.argv) > 1 else "all"; what == "rule" and rule(sys.argv[2]); [f() for f in (check, shapes, parts, holes, folds, stops) if what in (f.__name__, "all")]
