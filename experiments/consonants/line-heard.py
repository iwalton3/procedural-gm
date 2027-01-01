"""python3 experiments/consonants/line-heard.py <out.json> <part/of> <folder of line-readings.py> <out folder of line-steps.mjs> name ...   what a real consonant is worth in every kind of line, nats (as pieces-lent.py: from its closing to 80 ms behind the voice, out of the same line of another person of the same kind), and the uncut line: nats between the pair, words written down, and whether the word with the consonant is"""
import sys, os, json, collections, warnings; warnings.filterwarnings("ignore"); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE+"/../../tools", HERE]; OUT, part, IN, W, *NAMES = sys.argv[1:]; sys.argv = ["", ""]; import importlib.util, difflib, numpy as np, torch; from scipy.signal import resample_poly; from hear import net, SYM, C, decode; import pieces as P; from moment import SR
L_ = importlib.util.spec_from_file_location("lent", HERE+"/pieces-lent.py"); L = importlib.util.module_from_spec(L_); L_.loader.exec_module(L); dev = "cuda" if torch.cuda.is_available() else "cpu"; net.to(dev); torch.set_num_threads(2); p, of = map(int, part.split("/")); J = [q for i, q in enumerate(json.load(open(IN+"/jobs.json"))) if i % of == p]; R = json.load(open(OUT)) if os.path.exists(OUT) else {}
def hear(x, t):
    x = np.pad(resample_poly(x, 2, 3), 1600).astype(np.float32); x = (x-x.mean())/(x.std()+1e-7)
    with torch.no_grad(): lp = net(torch.tensor(x)[None].to(dev)).logits.float().log_softmax(-1).cpu().transpose(0, 1)
    a, b = [-float(torch.nn.functional.ctc_loss(lp, torch.tensor([[SYM.index(c) for c in P.norm(s)]]), torch.tensor([lp.shape[0]]), torch.tensor([len(P.norm(s))]), blank=C.pad_token_id, reduction="sum")) for s in t[2:4]]; return a-b, P.norm(decode(lp[:, 0].argmax(-1).tolist())).split()
for q in J:
    t = L.T[q["id"]]; s = t[0].split(); last = s[0] == "co"; lender = [L.load((f"{q['lender']}-{ab}.wav", w, c, last)) for ab, w, c in (("a", t[4], s[1]), ("b", t[5], s[2]))]
    if not all(lender): continue
    for n in NAMES:
        r = R.setdefault(n, {})
        if q["line"] in r: continue
        o = {}
        for i, (ab, w, c) in enumerate((("a", t[4], s[1]), ("b", t[5], s[2]))):
            f = f"{W}/{n}/{q['line']}-{ab}.wav"
            if not os.path.exists(f): break
            own = L.load((f, w, c, last))
            if not own: break
            sign = 1-2*i; d, _ = hear(L.lend(own, lender[i]), t); e, got = hear(own[0], t); want = P.norm(t[2+i]).split(); ok = sum(m.size for m in difflib.SequenceMatcher(None, want, got, autojunk=False).get_matching_blocks()); o[ab] = [sign*d, sign*e, ok, len(want), int(w in got)]
        if len(o) == 2: r[q["line"]] = o
json.dump(R, open(OUT, "w")); print(part, {n: len(R[n]) for n in NAMES}, flush=True)
