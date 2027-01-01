"""python3 experiments/consonants/ceiling-heard.py <part 0 to 3>, in the folder of ceiling-say.py   what the recogniser writes for every take: pick<part>.json; put the four together as picks.json for ceiling.py"""
import os, sys, json, glob, re; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../tools')); os.environ['CUDA_VISIBLE_DEVICES'] = ''
A = sys.argv[:]; sys.argv = ['']; import torch, numpy as np, soundfile as sf; from scipy.signal import resample_poly; from hear import net, decode, ed; torch.set_num_threads(3)
L = json.load(open('said/lines.json')); part = int(A[1]); out = []
def level(x, w=240): n = len(x)//w; return 10*np.log10(np.mean(x[:n*w].reshape(n, w)**2, 1)+1e-9)
for f in sorted(glob.glob('said/*.wav'))[part::4]:
    i, who, take = re.match(r'(..)-(\w+)-(\d)', os.path.basename(f)).groups(); x, sr = sf.read(f); x = x.astype(np.float32); e = level(x); on = np.where(e > e.max()-38)[0]; a, b = on[0]*.01, (on[-1]+1)*.01
    y = resample_poly(x, 2, 3); y = (y-y.mean())/(y.std()+1e-6)
    with torch.no_grad(): t = decode(net(torch.tensor(y, dtype=torch.float32)[None]).logits[0].argmax(-1).tolist())
    w = re.sub('[^A-Z ]', '', L[i].upper()).split(); h = re.sub('[^A-Z ]', '', t).split(); out.append(dict(f=f, id=i, who=who, wrong=int(ed(w, h)), secs=round(b-a, 2), a=round(a, 3), b=round(b, 3), heard=' '.join(h)))
json.dump(out, open(f'pick{part}.json', 'w'))
