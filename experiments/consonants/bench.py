"""python3 experiments/consonants/bench.py <folder> [a|b]   how many of the content words of bench.json a recogniser that knows no text writes down, for every way in <folder>/<way>-<id>-<seed>.wav: all, by speed of the line, by kind of singer; a word counts when something with the same sounds is written. Half a is for tuning, b is kept aside. SAY=1: what it wrote."""
import os, sys, glob, re, json, collections; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE+'/../../tools'); D = sys.argv[1]; half = sys.argv[2] if len(sys.argv) > 2 else None; sys.argv = ['']; import numpy as np, torch; from scipy.io import wavfile; from scipy.signal import resample_poly; from hear import net, decode, ed; dev = os.environ.get('DEV', 'cuda' if torch.cuda.is_available() else 'cpu'); net.to(dev)
PH = collections.defaultdict(set)
for l in open(HERE+'/../../refs/cmudict/cmudict.dict'): w, *ph = l.split('#')[0].split(); PH[re.sub(r'\(\d\)', '', w)].add(re.sub(r'\d', '', ' '.join(ph)))
SMALL = set('the a can will may could should would might must did my her with to and at in for'.split()); L = {l['id']: l for l in json.load(open(os.environ.get('LINES', HERE+'/bench.json')))}; R = collections.defaultdict(lambda: collections.defaultdict(lambda: [0, 0])); E = collections.defaultdict(lambda: [0, 0]); say = {}
def heard(f):
    sr, x = wavfile.read(f); x = x.astype(float); x = x.mean(1) if x.ndim > 1 else x; x = resample_poly(x, 160, sr//100).astype(np.float32); x = np.pad(x, 3200); x = (x-x.mean())/(x.std()+1e-6)
    with torch.no_grad(): return re.sub('[^a-z ]', '', decode(net(torch.tensor(x)[None].to(dev)).logits[0].argmax(-1).tolist()).lower()).split()
for f in sorted(glob.glob(D+'/*.wav')):
    m = re.match(r'(.+)-(\w+)-(\d)\.wav', os.path.basename(f)); way, i, seed = m.groups(); l = L[i]
    if half and l['half'] != half: continue
    got = heard(f); sounds = set().union(*(PH.get(g, {g}) for g in got)) if got else set(); con = [w for w in l['text'].lower().split() if w not in SMALL]
    for w in con: ok = w in got or bool(PH[w] & sounds); [R[way][k].__setitem__(slice(None), [R[way][k][0]+ok, R[way][k][1]+1]) for k in ('all', l['speed'], l['kind'])]
    a, b = l['text'].lower().replace(' ', ''), ''.join(got); E[way][0] += ed(list(a), list(b)); E[way][1] += len(a); say[way, i, seed] = ' '.join(got)
K = ('all', 'quick', 'middle', 'slow', 'man', 'warm', 'high'); print(f"{'':16s}"+''.join(f'{k:>8s}' for k in K)+' letters wrong')
for w in sorted(R, key=lambda w: -R[w]['all'][0]/R[w]['all'][1]): print(f'{w:16.16s}'+''.join(f'{100*R[w][k][0]/max(1, R[w][k][1]):7.0f}%' for k in K)+f"   {100*E[w][0]/E[w][1]:.0f}%   ({R[w]['all'][1]} words)")
if os.environ.get('SAY'): [print(k[0], k[1], k[2], '|', L[k[1]]['text'], '|', v) for k, v in sorted(say.items(), key=lambda q: (q[0][1], q[0][2], q[0][0]))]
