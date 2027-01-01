"""python3 -I experiments/made-up/rules.py <folder with man, warm, high -tracks.json of tracks.py> <out.json>   from the shared tracks of six sentences to rules for any word: what every sound wants at five moments, where every neighbour pulls it, and how strongly at each moment (as the locus equations of Lindblom 1963, for all resonances, widths and what is left over at once). The three kinds of voices share the pattern and differ by a little of their own for every sound.
Tried on sounds it has not seen: a tenth is left out, ten times."""
import sys, json; import numpy as np, torch
D, OUT = sys.argv[1:3]; KIND = ["man", "warm", "high"]; J = [json.load(open(f"{D}/{k}-tracks.json")) for k in KIND]; dev = "cuda" if torch.cuda.is_available() else "cpu"; torch.manual_seed(1)
Y, ph, bf, af, kd = [], [], [], [], []; names = sorted({p for j in J for u in j["units"] for p in (u["ph"], u["before"], u["after"])}); ix = {p: i for i, p in enumerate(names)}
for k, j in enumerate(J):
    for u in j["units"]: Y.append(np.concatenate([np.log2(u["F"])*12, np.log2(u["B"])*4, np.array(u["left"]), np.log2(np.array(u["hollow"][0]))[:, None]*6, np.array(u["hollow"][1])[:, None]], 1)); ph.append(ix[u["ph"]]); bf.append(ix[u["before"]]); af.append(ix[u["after"]]); kd.append(k)
T = lambda a: torch.tensor(np.asarray(a), device=dev); Y = T(np.array(Y, np.float32)); ph, bf, af, kd = map(T, (ph, bf, af, kd)); mid = torch.stack([Y[kd == k].mean((0, 1)) for k in range(3)]); Yc = Y-mid[kd][:, None]; N = len(names); Dm = Y.shape[-1]
GR = T([0, 1, 2, 3, 3, 3, 3]+[4]*7+[5]*18); CL = {**{p: 0 for p in "AA AE AH AO AW AY EH ER EY IH IY OW OY UH UW".split()}, **{p: 1 for p in "R L W Y".split()}, **{p: 2 for p in "M N NG".split()}, "SIL": 4}; cls = T([CL.get(p, 3) for p in names]); vow = (cls == 0).long()
class Rules(torch.nn.Module):
    def __init__(s): super().__init__(); z = lambda *a: torch.nn.Parameter(torch.zeros(*a, device=dev)); s.want, s.own, s.pull, s.pown = z(N, 5, Dm), z(3, N, 5, Dm), z(N, Dm), z(3, N, Dm); s.wb, s.wa = z(2, 5, 5, 6), z(2, 5, 5, 6); s.wb.data += T(np.array([.6, -.8, -2, -3, -4], np.float32))[None, None, :, None]; s.wa.data += T(np.array([-4, -3, -2, -.8, .6], np.float32))[None, None, :, None]
    def forward(s, ph, bf, af, kd):
        a, b = torch.sigmoid(s.wb[vow[ph], cls[bf]])[..., GR], torch.sigmoid(s.wa[vow[ph], cls[af]])[..., GR]; n = (a+b).clamp(min=1); a, b = a/n, b/n; w = s.want[ph]+s.own[kd, ph]; return (1-a-b)*w+a*(s.pull[bf]+s.pown[kd, bf])[:, None]+b*(s.pull[af]+s.pown[kd, af])[:, None]
SC = T(np.array([1, .7, .7, 1, 1, 1, 1]+[.5]*7+[.5]*16+[.3, .5], np.float32))   # what counts: semitones and dB
def train(sel, steps=700):
    m = Rules(); o = torch.optim.Adam(m.parameters(), lr=.05); sch = torch.optim.lr_scheduler.OneCycleLR(o, .25, total_steps=steps)
    for _ in range(steps): e = (m(ph[sel], bf[sel], af[sel], kd[sel])-Yc[sel])*SC; l = torch.nn.functional.smooth_l1_loss(e, torch.zeros_like(e), beta=2.)+1.0/len(sel)*(((m.own*SC)**2).sum((0, 1, 2)).mean()/5*.6+((m.want*SC)**2).sum((0, 1)).mean()/5*.04+((m.pull*SC)**2).sum(0).mean()*.08+((m.pown*SC)**2).sum((0, 1)).mean()*.6)+.003*((m.want[:, 1:]-m.want[:, :-1])*SC).square().mean(); o.zero_grad(); l.backward(); o.step(); sch.step()
    return m
n = len(Y)//3; order = np.random.default_rng(3).permutation(n); err = lambda P, sel: ((P-Yc[sel])**2).mean((0, 1)).sqrt(); seen = torch.zeros_like(Yc); plain = torch.zeros_like(Yc); mean_ph = torch.zeros(N, 5, Dm, device=dev)
for f in range(10):
    out = np.sort(order[f::10]); test = np.concatenate([out+k*n for k in range(3)]); sel = np.setdiff1d(np.arange(3*n), test); m = train(T(sel)); t = T(test)
    with torch.no_grad(): seen[t] = m(ph[t], bf[t], af[t], kd[t]); c = torch.bincount(ph[T(sel)], minlength=N).clamp(min=1); mean_ph.zero_().index_add_(0, ph[T(sel)], Yc[T(sel)]); plain[t] = (mean_ph/c[:, None, None])[ph[t]]
al = torch.arange(3*n, device=dev); r = lambda P: " ".join(f"{v:.1f}" for v in torch.cat([err(P, al)[:5], err(P, al)[14:30].mean()[None]]).tolist())
print("off on sounds left out, semitones for five resonances and dB for what is left over:\n  every sound the mean of all  ", r(torch.zeros_like(Yc)), "\n  a fixed place for every sound", r(plain), "\n  with the pull of neighbours  ", r(seen)); m = train(al, 1200)
with torch.no_grad():
    print("  the same, seen before        ", r(m(ph, bf, af, kd))); g = lambda x: x.cpu().numpy().astype(float).round(2).tolist(); wb, wa = torch.sigmoid(m.wb), torch.sigmoid(m.wa); np.savez(OUT[:-5]+"-tried.npz", tried=(seen+mid[kd][:, None]).cpu().numpy())
    def puff(k):
        """the air of H and after P T K, mean of all, dB at the 16 frequencies of `fine`"""
        Z = np.load(f"{D}/{k}.npz"); w = Z["what"][:, 1]; X = np.concatenate([Z["S"][w == "HH"][:, 2]]*3+[Z["S"][w == p][:, 4] for p in "PTK"]); X = X.mean(0); return np.interp(np.log(np.geomspace(120, 10000, 16)), np.log(Z["hz"]), X-X.max()).round(1).tolist()
    def people(j):
        p = j["people"]; c = np.array(p["colour"]); u, s, v = np.linalg.svd(c-c.mean(0), full_matrices=False); return {"size": round(float(np.std(p["size"])), 4), "each": np.std(p["each"], 0).round(4).tolist(), "width": np.std(p["width"], 0).round(3).tolist(), "mean": c.mean(0).round(2).tolist(), "colour": (v[:4]*s[:4, None]/np.sqrt(len(c))).round(2).tolist()}
    pit = [float(np.exp(np.median(np.log(np.load(f"{D}/{k}.npz")["num"][:, 1])))) for k in KIND]; voiced = set(ph.tolist())
    json.dump({"kinds": KIND, "names": names, "vowel": vow.tolist(), "cls": cls.tolist(), "group": GR.tolist(), "fine": np.geomspace(120, 10000, 16).round(0).tolist(), "knots": J[0]["knots"], "pitch": [round(p) for p in pit], "higher": [j["higher"] for j in J], "puff": [puff(k) for k in KIND], "people": [people(j) for j in J], "mid": g(mid), "want": [[w if i in voiced else None for i, w in enumerate(k)] for k in g(m.want[None]+m.own)], "pull": g(m.pull[None]+m.pown), "before": g(wb), "after": g(wa)}, open(OUT, "w"), separators=(",", ":"))
    print("how strongly the one before pulls a vowel (F1, F2, F3) at the five moments:"); [print(f"   {q:12s}", " | ".join(" ".join(f"{v:.2f}" for v in wb[1, c, :, d].tolist()) for d in range(3))) for c, q in enumerate(("a vowel", "R L W Y", "M N NG", "other", "silence"))]
