"""python3 -I experiments/made-up/space.py <folder with man, warm, high.npz of mouths.py> <start: a mouths.json> <out.npz> [R] [steps] [mode]   the space of the made-up people: one set of rules for every sound (what it wants, where its neighbours pull it, for how long it lasts, how high and how loud the voice is at every moment against what is usual for this person and this sound, where in the phrase, stressed or not) and R directions in which people differ, each of them moving all resonances, widths and what is left over of every sound at once. A person is R numbers. Beside the mouth, which stays where it is in Hz, seven numbers for the folds, which go with the number of the partial and so move with the note (Izzie; withpitch.py). Fitted straight to the spectra of all people, no track in between.
Tried on ten texts, and so on 240 people, that it has never seen: the R numbers are guessed from every other word, the rest is foretold.
ALSO=<folder with man, warm, high.npz>: more people for the trial only, with other texts.
mode: joint (default), global (a person shifts all sounds alike), none (no persons: the mean)."""
import sys, os, json; import numpy as np, torch
D, START, OUT = sys.argv[1:4]; R = int(sys.argv[4]) if len(sys.argv) > 4 else 12; STEPS = int(sys.argv[5]) if len(sys.argv) > 5 else 2500; MODE = sys.argv[6] if len(sys.argv) > 6 else "joint"; KIND = ["man", "warm", "high"]; dev = "cuda"; torch.manual_seed(1); J = json.load(open(START)); names = J["names"]
if "AX" not in names:                                                       # the uh of "the" is another vowel than that of "one": 1,810 against 1,640 Hz in warm women; the dictionary writes both as AH
    q = names.index("AH"); names.append("AX"); [J[k].append(J[k][q]) for k in ("vowel", "cls")]; [k_.append(k_[q]) for k in ("want", "pull") for k_ in J[k]]
ix = {p: i for i, p in enumerate(names)}; ix["NG"] = ix.get("NG", ix["N"]); N = len(names); VOI = [w is not None for w in J["want"][1]]
Y, F0, NUM, PH, BF, AF, KD, PE, WD, TX, who = [], [], [], [], [], [], [], [], [], [], []; MORE = []
ALSO = os.environ.get("ALSO")
for k, kind, F in [(k, q, D) for k, q in enumerate(KIND)]+([(k, q, ALSO) for k, q in enumerate(KIND)] if ALSO else []):
    Z = np.load(f"{F}/{kind}.npz"); w = Z["what"]; HZ = Z["hz"]; ids = {p: i+len(who) for i, p in enumerate(dict.fromkeys(w[:, 0]))}; who += [(kind, p) for p in ids]; seen = np.array([p in ix and VOI[ix[p]] for p in w[:, 1]]); w = w.copy(); w[(w[:, 1] == "AH") & (Z["more"][:, 12] == 0), 1] = "AX"
    pe = np.array([ids[p] for p in w[:, 0]]); start = np.r_[0, np.where(np.diff(pe))[0]+1]; pos = np.arange(len(w))-start[np.searchsorted(start, np.arange(len(w)), "right")-1]
    Y.append(Z["S"][seen]); NUM.append(Z["num"][seen]); MORE.append(Z["more"][seen]); PH += [ix[p] for p in w[seen, 1]]; BF += [ix.get(p, ix["SIL"]) for p in w[seen, 2]]; AF += [ix.get(p, ix["SIL"]) for p in w[seen, 3]]; KD += [k]*seen.sum(); PE.append(pe[seen]); WD.append(pos[seen]//4); TX += [int(p.split("-t")[1].split("-")[0]) if F == D else 1007 for p in w[seen, 0]]
Y, NUM, PE, WD, MORE = map(np.concatenate, (Y, NUM, PE, WD, MORE)); PH, BF, AF, KD, TX = map(np.array, (PH, BF, AF, KD, TX)); NP = len(who); T = lambda a: torch.tensor(np.asarray(a, np.float32), device=dev); L = lambda a: torch.tensor(np.asarray(a), device=dev).long()
usual = np.array([np.exp(np.median(np.log(NUM[PE == p, 1]))) for p in range(NP)]); isv = np.array(J["vowel"])[PH] == 1; loud = np.array([np.median(MORE[(PE == p) & isv, 7]) for p in range(NP)]); X3 = np.clip(np.log2(NUM[:, 0]/.09), -1.3, 2)
# at every moment: pitch in octaves over the usual one of the person; loudness in 10 dB over the usual one of the person and of the sound; then the end and the beginning of a phrase, and stress
X1 = np.clip(np.log2(MORE[:, :5]/usual[PE, None]), -1, 1); X2 = (MORE[:, 5:10]-loud[PE, None])/10; LOUD = np.array([np.median(X2[PH == p], 0) if (PH == p).sum() > 20 else np.zeros(5) for p in range(N)]); X2 = np.clip(X2-LOUD[PH], -2, 1.5); X4 = np.stack([np.exp(-MORE[:, 11]/.25), np.exp(-MORE[:, 10]/.25), np.where(MORE[:, 12] < 0, .4, MORE[:, 12])-.4], 1); F0 = MORE[:, :5]
hz = T(HZ); f0t = T(F0); wt = torch.sigmoid((hz-.75*f0t[..., None])/(.08*f0t[..., None]))*(hz < 9000); lev = lambda y: y-10*torch.log10((10**(y/10)*(hz < 9000)*hz).sum(-1, keepdim=True)+1e-9); Yt = lev(T(Y)); ph, bf, af, kd, pe = map(L, (PH, BF, AF, KD, PE)); x1, x2, x3, x4 = map(T, (X1, X2, X3, X4)); slope = lambda x: torch.stack([x[:, min(4, m+1)]-x[:, max(0, m-1)] for m in range(5)], 1).clamp(-1, 1); d1, d2 = slope(x1), slope(x2)      # rising or falling, swelling or fading
test = TX % 10 == 7; even = WD % 2 == 0; FINE = np.geomspace(120, 10000, 16); C16 = T(np.array([np.interp(np.log(HZ), np.log(FINE), np.eye(16)[i]) for i in range(16)])); base = T(-9*np.log2(np.maximum(HZ, 200)/200)); GR = L(J["group"]+[5]*7); cls, vow = L(J["cls"]), L(J["vowel"])
KN = [0, 1, np.log2(3), 2, np.log2(6), np.log2(9), np.log2(14)]                # the folds: partials 1, 2, 3, 4, 6, 9, 14
def folds(x, i):
    """dB at every frequency of the grid, from seven numbers at the partials KN"""
    o = torch.log2(hz/f0t[i][..., None]).clamp(0, KN[-1]-1e-4); y = torch.zeros_like(o)
    for k in range(6): u = (o-KN[k])/(KN[k+1]-KN[k]); on = (o >= KN[k]) & (o < KN[k+1]); y = y+torch.where(on, x[..., 32+k:33+k]*(1-u)+x[..., 33+k:34+k]*u, torch.zeros((), device=dev))
    return y
def draw(x, i):                                                                # what strength() in src/mouths.js draws, dB
    f, b = 2**(x[..., :7]/12), 2**(x[..., 7:14]/4); z = (hz/f[..., None])**2; y = -10*torch.log10((1-z)**2+z*(b/f)[..., None]**2+1e-9).sum(-2)+base+x[..., 14:30]@C16+folds(x, i); return lev(y-torch.nn.functional.softplus(x[..., 31:32], beta=2)*torch.exp(-((torch.log2(hz/2**(x[..., 30:31]/6))/.22)**2)))
SC = T(np.array([1, .7, .7, 1, 1, 1, 1]+[.5]*7+[1.1]*6+[.7]*3+[.5]*7+[.3, .5]+[.4]*7, np.float32)); DM = 39; lg = lambda p: torch.logit(T(p).clamp(.01, .97))
CODA = L([1 if p == "R" else 2 if p == "L" else 3 if p in ("M", "N", "NG") else 0 for p in names])
HARM = torch.arange(1, 11, device=dev).float()
def partials(y, i):
    """how strong each of the ten lowest partials is against all of the voice, dB"""
    f = (f0t[i][..., None]*HARM).clamp(HZ[0]+.01, HZ[-1]-.01); q = torch.log(f/HZ[0])/np.log(HZ[-1]/HZ[0])*119; k = q.long().clamp(max=118); u = q-k; l = y.gather(-1, k)*(1-u)+y.gather(-1, k+1)*u; return l-10*torch.log10((10**(y/10)*(hz < 9000)*hz).sum(-1, keepdim=True)*np.log(HZ[1]/HZ[0])/f0t[i][..., None]+1e-9)
class Space(torch.nn.Module):
    def __init__(s, R):
        super().__init__(); P = lambda a: torch.nn.Parameter(a.clone()); z = lambda *a: torch.zeros(*a, device=dev); more = lambda a: torch.nn.functional.pad(a, (0, DM-a.shape[-1])); W = more(T([[w if w is not None else np.zeros((5, 32)) for w in k] for k in J["want"]])); PU = more(T(J["pull"])); s.mid = P(more(T(J["mid"]))); s.want, s.own, s.pull, s.pown = P(W.mean(0)), P(W-W.mean(0)), P(PU.mean(0)), P(PU-PU.mean(0)); s.wb, s.wa = P(lg(J["before"])), P(lg(J["after"])); s.db, s.da = P(z(2, 6)), P(z(2, 6)); s.hi, s.lo, s.du, s.po = P(z(2, DM)), P(z(2, DM)), P(z(2, DM)), P(z(2, 3, DM)); s.nb, s.na, s.rb, s.ra = P(z(N, 6)), P(z(N, 6)), P(z(N, 6)), P(z(N, 6)); s.co = P(z(3, N, 5, DM)); s.hd, s.ld, s.ls = P(z(2, DM)), P(z(2, DM)), P(z(N, DM)); s.lz, s.hz = P(z(R, DM)), P(z(R, DM)); s.G, s.UW, s.UP = P(torch.randn(R, DM, device=dev)*.3), P(z(R, N, DM)), P(z(R, N, DM)); s.z = P(z(NP, R))
    def x(s, i, z):
        p, b, a, k, v = ph[i], bf[i], af[i], kd[i], vow[ph[i]]; B = torch.sigmoid(s.wb[v, cls[b]]+(s.nb[b]+s.rb[p]-s.db[v]*x3[i, None])[:, None])[..., GR]; A = torch.sigmoid(s.wa[v, cls[a]]+(s.na[a]+s.ra[p]-s.da[v]*x3[i, None])[:, None])[..., GR]; n = (A+B).clamp(min=1); A, B = A/n, B/n
        c = CODA[a]*v; w = s.want[p]+s.own[k, p]+torch.where(c[:, None, None] > 0, s.co[(c-1).clamp(min=0), p], torch.zeros((), device=dev)); q, r = s.pull[b]+s.pown[k, b], s.pull[a]+s.pown[k, a]; g = (z@s.G+s.mid[k]+x3[i, None]*s.du[v]+torch.einsum("ic,icd->id", x4[i], s.po[v]))[:, None]+x1[i][..., None]*s.hi[v][:, None]+x2[i][..., None]*(s.lo[v]+s.ls[p]+z@s.lz)[:, None]+(x1[i][..., None]*(z@s.hz)[:, None])+d1[i][..., None]*s.hd[v][:, None]+d2[i][..., None]*s.ld[v][:, None]
        if MODE == "joint": w = w+torch.einsum("ir,ird->id", z, s.UW[:, p].transpose(0, 1))[:, None]; q = q+torch.einsum("ir,ird->id", z, s.UP[:, b].transpose(0, 1)); r = r+torch.einsum("ir,ird->id", z, s.UP[:, a].transpose(0, 1))
        return (1-A-B)*w+A*r[:, None]+B*q[:, None]+g
    def prior(s): e = lambda t: ((t*SC)**2).mean(-1).sum(); return .6*e(s.own)/5+.04*e(s.want)/5+.08*e(s.pull)+.6*e(s.pown)+20*(e(s.UW)+e(s.UP))+2*e(s.G)+5*(e(s.hi)+e(s.lo)+e(s.du)+e(s.po)+e(s.hd)+e(s.ld)+e(s.ls)+e(s.lz)+e(s.hz))+.3*e(s.co)/5+4*sum((q**2).sum() for q in (s.nb, s.na, s.rb, s.ra))
lin = np.arange(150, 9000, 50); at_ = np.searchsorted(HZ, lin).clip(1, 119); u_ = T((lin-HZ[at_-1])/(HZ[at_]-HZ[at_-1])); at_ = L(at_); near_ = T(np.exp(-((lin[:, None]-lin[None])/700.)**2)); near_ = near_/near_.sum(1, keepdim=True)
def stand(y): y = y[..., at_-1]*(1-u_)+y[..., at_]*u_; return y-y@near_.T           # how peaks and valleys stand out of their surroundings
def cost(x, i, ripple=2., low=2.):
    """a miss in dB squared, and more for peaks that are not where they are in the person"""
    y = draw(x, i); d = (y-Yt[i]).clamp(-30, 30); w = wt[i]; h = lambda d, w: (torch.nn.functional.huber_loss(d, torch.zeros_like(d), delta=8., reduction="none")*2*w).sum((1, 2))/w.sum((1, 2)); c = h(d, w)+ripple*h(stand(y)-stand(Yt[i]), w[..., at_])
    if not low: return c
    a, b = partials(y, i), partials(Yt[i], i); return c+low*h(a-b, torch.sigmoid((b+26)/4))
def miss(x, i): return cost(x, i, 0., 0.)
SDEV = T([2.2, 2.2, 1.8, 1.4, 1.4, 1.4, 1.4]+[2.]*7+[1.]*6+[1.5]*3+[2.]*7+[3, 3]+[2.5]*7); USUAL = T(4*np.log2([90, 110, 150, 210, 280, 380, 500])); NEFF = 100/16/2
own = lambda d: .3*(d**2).sum((1, 2))+.7*((d[:, 1:]-d[:, :-1])**2).sum((1, 2))          # d: what a sound does of its own, in units of SDEV; most of it lasts through the sound
def tidy(x): F = x[..., :7]; return .02*x[..., 32:].square().sum((1, 2))+2.*torch.nn.functional.relu(1.6-(F[..., 1:]-F[..., :-1])).square().sum((1, 2))+.15*((x[..., 7:14]-USUAL)/3).square().sum((1, 2))
class Rows:
    """Adam for a table of which every step sees only some rows"""
    def __init__(s, shape, lr): s.x, s.m, s.v, s.n, s.lr = torch.zeros(shape, device=dev), torch.zeros(shape, device=dev), torch.zeros(shape, device=dev), torch.zeros(shape[0], device=dev), lr
    def get(s, j): s.j = j; s.p = s.x[j].requires_grad_(True); return s.p
    def step(s, k=1.):
        g, j = s.p.grad, s.j; s.n[j] += 1; c = s.n[j].view(-1, *[1]*(g.dim()-1)); s.m[j] = .8*s.m[j]+.2*g; s.v[j] = .95*s.v[j]+.05*g*g; s.x[j] = s.p.detach()-k*s.lr*(s.m[j]/(1-.8**c))/((s.v[j]/(1-.95**c)).sqrt()+1e-6)
def train(sel, steps, R):
    """first the places with the widths of old, then every sound gets a mouth of its own, fitted sharply to its person, and the rules and persons learn from those mouths alone"""
    s = Space(R); much = (T(NUM[:, 0])/.08).sqrt().clamp(.6, 1.8); skip = ("z", "G", "UW", "UP", "lz", "hz"); o = torch.optim.Adam([dict(params=[p for n, p in s.named_parameters() if n not in skip]), dict(params=[s.G, s.UW, s.UP, s.lz, s.hz]), dict(params=[s.z])], lr=.02); sch = torch.optim.lr_scheduler.OneCycleLR(o, [.03, .03, .06], total_steps=steps, pct_start=.2); sel = L(sel); n = len(sel); npe = len(torch.unique(pe[sel])); D_ = Rows((len(Y), 5, DM), .06); A = int(.15*steps)
    for t in range(steps):
        j = sel[torch.randperm(n, device=dev)[:6000]]; z = s.z[pe[j]]*(MODE != "none"); x = s.x(j, z); o.zero_grad()
        if t < A: x = torch.cat([x[..., :7], x[..., 7:14].detach()*0+USUAL, x[..., 14:]], -1); d = None; l = (cost(x, j, .5)*NEFF*.3+tidy(x)).mean()
        else: d = D_.get(j); y = x.detach()+d*SDEV; e = (y-x)/SDEV; l = (cost(y, j)*NEFF+tidy(y)).mean()+(own(e)*much[j]).mean()      # long sounds teach the rules more: songs are made of them
        l = l+.5*(z**2).sum(1).mean()*npe/n+s.prior()/n; l.backward(); torch.nn.utils.clip_grad_norm_(s.parameters(), 20.); o.step(); sch.step()
        if d is not None: xn = s.x(j, s.z[pe[j]]*(MODE != "none")).detach(); D_.p.grad.mul_(len(j)); D_.step(min(1, 3*(1-t/steps)+.05)); D_.x[j] += (x.detach()-xn)/SDEV
        if t % 500 == 499 and t >= A: print(f"   step {t+1}: own mouths {miss(y, j).mean().sqrt():.2f} dB, rules {miss(x, j).mean().sqrt():.2f} dB, a sound differs by {e.pow(2).mean().sqrt():.2f}", flush=True)
    s.own_ = D_.x; return s
def guess(s, i, people=None, it=300):
    """the R numbers of people from some of their sounds, and a mouth of its own for each of those"""
    i = L(i); D_ = Rows((len(Y), 5, DM), .08); z = torch.zeros(NP, s.z.shape[1], device=dev, requires_grad=True); o = torch.optim.Adam([z], lr=.08); k = max(1, len(i)//9000+1)
    for t in range(it*k):
        j = i if k == 1 else i[torch.randperm(len(i), device=dev)[:9000]]; o.zero_grad(); x = s.x(j, z[pe[j]])
        if t < .25*it*k: l = (cost(x, j, .5)*NEFF*.3).sum()*len(i)/len(j)
        else: d = D_.get(j); y = x.detach()+d*SDEV; l = ((cost(y, j)*NEFF+tidy(y)).sum()+own((y-x)/SDEV).sum())*len(i)/len(j)
        (l+.5*(z**2).sum()).backward(); o.step()
        if t >= .25*it*k: D_.p.grad.div_(len(i)/len(j)); D_.step(min(1, 3*(1-t/it/k)+.05)); D_.x[j] += (x.detach()-s.x(j, z[pe[j]]).detach())/SDEV
    s.guess_own = D_.x; return z.detach()
def agree(s, i, z):
    """dB off, how far peaks stand out against those of the people, and how well they lie where the people have them (1 = exactly)"""
    a = b = c = m = w = 0.; H1 = []
    for j in L(i).split(4096):
        y = draw(s.x(j, z[pe[j]]).detach(), j); ok = vow[ph[j]] > 0; H1.append((partials(y, j)[ok].flatten(0, 1)[:, :5], partials(Yt[j], j)[ok].flatten(0, 1)[:, :5], pe[j][ok].repeat_interleave(5))); p, q = stand(y), stand(Yt[j]); v = wt[j][..., at_]; a, b, c = a+(p*p*v).sum(), b+(q*q*v).sum(), c+(p*q*v).sum(); d = (y-Yt[j]); v = wt[j]; m, w = m+(d*d*v).sum(), w+v.sum()
    A_, B_, W_ = (torch.cat([h[k] for h in H1]) for k in range(3)); mean = lambda v: torch.zeros(NP, 5, device=dev).index_add_(0, W_, v)/torch.bincount(W_, minlength=NP)[:, None].clamp(min=1); ma, mb = mean(A_), mean(B_); da, db = A_-ma[W_], B_-mb[W_]; ppl = torch.unique(W_); f = lambda v: " ".join(f"{float(q):.2f}" for q in v)
    low_ = f"partials 1-5 in vowels: colour of a person off {f((ma-mb)[ppl].std(0))} dB, move {f(da.std(0)/db.std(0))} as far, with the person {f((da*db).mean(0)/(da.std(0)*db.std(0)))}"
    return low_+f"; {float((m/w).sqrt()):.2f} dB off, peaks {float((a/b).sqrt()):.2f} as strong, in place {float(c/(a*b).sqrt()):.2f}"
def loaded(Q):
    """a space that was saved, also when other people than then stand behind the first 2,304"""
    st = dict(Q["state"]); n = sum(1 for w in who if "-t" in w[1] and w[1].endswith("-40.wav")); n = min(n, len(st["z"])); z = torch.zeros(NP, st["z"].shape[1]); z[:n] = st["z"][:n].cpu(); st["z"] = z; s = Space(z.shape[1]); s.load_state_dict(st); return s
if __name__ == "__main__":
    print(NP, "people,", len(Y), "sounds; left out:", len(set(PE[test])), "people,", test.sum(), "sounds", flush=True); s = train(np.where(~test)[0], STEPS, R); te = np.where(test & ~even)[0]; m = torch.stack([s.z.detach()[torch.unique(pe[L(np.where(~test & (KD == k))[0])])].mean(0) for k in range(3)]); mean = m[torch.tensor([KIND.index(w[0]) for w in who], device=dev)]; z = guess(s, np.where(test & even)[0]) if MODE != "none" else mean
    print(f"{MODE} R={R}: people never seen, the other words. As the mean of all: {agree(s, te, mean)}. As themselves: {agree(s, te, z)}", flush=True); x = s.x(L(te), z[pe[L(te)]]).detach(); print("widths of the rules, Hz:", *(2**(x[..., 7:14].mean((0, 1))/4)).cpu().numpy().round(0))
    torch.save(dict(state=s.state_dict(), z=z.cpu(), own=s.own_.cpu(), who=who, names=names), OUT.replace(".npz", ".pt"))
