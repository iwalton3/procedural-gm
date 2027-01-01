"""python3 -I experiments/made-up/dice.py <folder> <start> <space.pt>   are the persons whom the dice draw such as there are? For every kind: how loud the partials 1 to 8 and all over 2.5 kHz are in the vowels, person by person, for the people themselves, for the rules as those people, and for dice; and how unusual somebody is (distance of Mahalanobis in those nine numbers, against the people)."""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE]; D, START, PT = sys.argv[1:4]; import torch, numpy as np; Q = torch.load(PT, weights_only=False); R = Q["state"]["G"].shape[0]; sys.argv = ["", D, START, "/dev/null", str(R), "1", "global"]; from space import *
s = loaded(Q); z = s.z.detach(); torch.manual_seed(5); ok = T(vow[ph].cpu().numpy()) > 0
def nine(y, i): a = partials(y, i)[..., :8]; t = 10*torch.log10((10**(y/10)*(hz < 9000)*(hz > 2500)*hz).sum(-1)/(10**(y/10)*(hz < 9000)*hz).sum(-1)+1e-9); return torch.cat([a, t[..., None]], -1).mean(1)
def drawn(k):
    """16 numbers for somebody of this kind who speaks so high: what goes with the pitch, and dice for the rest"""
    pp = np.unique(PE[~test & (KD == k)]); kz = z[L(pp)]; h = T(np.log2(usual[pp])); mu = kz.mean(0); c = h-h.mean(); by = (c[:, None]*(kz-mu)).sum(0)/(c**2).sum(); rest = kz-mu-c[:, None]*by; return pp, h, mu, by, torch.linalg.cholesky(torch.cov(rest.T)+1e-5*torch.eye(R, device=dev)), rest
if __name__ == "__main__":
    f = lambda v: " ".join(f"{float(q):5.1f}" for q in v)
    for k in range(3):
        pp, h, mu, by, C, rest = drawn(k); real, rule, die = [], [], []; hn = h.mean()
        for q, p in enumerate(pp):
            i = L(np.where((PE == p) & (isv))[0]); real.append(nine(Yt[i], i).mean(0)); rule.append(nine(draw(s.x(i, z[p].expand(len(i), -1)).detach(), i), i).mean(0)); e = torch.randn(R, device=dev).clamp(-1.8, 1.8); die.append(nine(draw(s.x(i, (mu+by*(h[q]-hn)+C@e).expand(len(i), -1)).detach(), i), i).mean(0))
        real, rule, die = map(torch.stack, (real, rule, die)); print(KIND[k], len(pp), "people; partials 1-8, over 2.5 kHz"); [print(f"   {n:8s} mean {f(v.mean(0))}   spread {f(v.std(0))}") for n, v in (("people", real), ("rules", rule), ("dice", die))]
        S_ = torch.linalg.inv(torch.cov(rule.T)+.05*torch.eye(9, device=dev)); far = lambda v: (((v-rule.mean(0))@S_)*(v-rule.mean(0))).sum(1).sqrt(); print("   how unusual, middle, 9 of 10 and 99 of 100: people", f(torch.quantile(far(rule), torch.tensor([.5, .9, .99], device=dev))), "  dice", f(torch.quantile(far(die), torch.tensor([.5, .9, .99], device=dev))))
        co = np.corrcoef(torch.cat([z[L(pp)], h[:, None]], 1).cpu().numpy().T)[-1, :-1]; print("   pitch foretells", f"{100*float((by**2).sum()*h.var()/z[L(pp)].var(0).sum()):.0f}% of a person")
