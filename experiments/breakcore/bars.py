"""python3 experiments/breakcore/bars.py <folder with flac>...   how the drums move. Tempo, hits a bar by band, how much a bar resembles any of the 8 before it, rolls, gaps, and the layer under the drums."""
import sys, pathlib, numpy as np, soundfile as sf, concurrent.futures as cf
from scipy.signal import butter, sosfilt, medfilt
from scipy.ndimage import median_filter
def env(x, sr, lo, hi, hop):
    s = butter(4, [lo, hi], 'bandpass', fs=sr, output='sos'); y = sosfilt(s, x); n = len(y)//hop; return np.sqrt((y[:n*hop].reshape(n, hop)**2).mean(1)+1e-12)
def one(p):
    x, sr = sf.read(p); m = x.mean(1); hop = 128; fr = sr/hop
    E = [env(m, sr, *b, hop) for b in [(40,120),(180,1000),(1500,5000),(6000,14000)]]; D = [np.maximum(0, np.diff(20*np.log10(e/np.median(e)+.05), prepend=0)) for e in E]
    # flux in dB, smoothed
    k = np.hanning(7); k/=k.sum(); D = [np.convolve(d, k, 'same') for d in D]; tot = sum(D)
    # tempo between 150 and 215
    best = (0,0,0)
    for bpm in np.arange(150, 216, .25):
        st = 60/bpm/4*fr; idx = np.arange(0, len(tot)-st, st)
        c = [tot[(idx+ph).astype(int)].mean() for ph in np.linspace(0, st, 12, endpoint=False)]; v = max(c)/ (np.mean(c)+1e-9)
        if v > best[0]: best = (v, bpm, int(np.argmax(c))*st/12)
    v, bpm, ph = best; st32 = 60/bpm/8*fr; n = int((len(tot)-ph)/st32)-1
    V = np.array([[d[int(ph+i*st32-st32/2+.5) if i or ph>st32/2 else 0:int(ph+i*st32+st32/2)+1].max() for i in range(n)] for d in D[:]])   # band x 32nds
    # bar phase does not matter for repetition: use lag similarity on 32-step windows, step 32
    B = V[:, :n//32*32].reshape(4, -1, 32); B = np.concatenate([b - b.mean(1, keepdims=True) for b in B[1:]], 1) if 0 else np.concatenate([(B[i]-B[i].mean(1,keepdims=True))/(B[i].std()+1e-9) for i in range(4)],1)
    N = B/np.linalg.norm(B, axis=1, keepdims=True); sim = N@N.T; near = [max(sim[i, max(0,i-8):i]) for i in range(1, len(sim))]
    th = np.percentile(V, 75, axis=1)*.6; H = V > 6
    # peaks picking: onset if local max > 6 dB jump
    per = [(np.sum((V[b]>5))/ (n/32)) for b in range(4)]; odd = [np.sum(V[b][1::2]>5)/max(1,np.sum(V[b]>5)) for b in range(4)]
    loud = 20*np.log10(E[2]); sl = np.convolve(loud, np.ones(int(.03*fr))/int(.03*fr), 'same'); med = np.median(sl); gap = np.mean(sl < med-9)
    # layers: harmonic against percussive above 200 Hz
    n1=2048; w=np.hanning(n1); fr2=[m[i:i+n1]*w for i in range(0,len(m)-n1,512)]; P=np.abs(np.fft.rfft(fr2,axis=1)); f=np.fft.rfftfreq(n1,1/sr); P=P[:, (f>200)&(f<8000)]; P=P[::2] if len(P)>8000 else P
    h=median_filter(P,(17,1)); q=median_filter(P,(1,17)); mk=h**2/(h**2+q**2+1e-12); hl=10*np.log10(((P**2)*mk).sum()/((P**2)*(1-mk)).sum())
    return p.stem[:16], bpm, v, *per, *odd, np.median(near), np.mean(np.array(near)>.8), np.mean(np.array(near)<.5), gap, hl
if __name__=='__main__':
    print(' '*17+'  bpm conf | hits/bar low mid snr hat | share on odd 32nds   | near  >.8  <.5 | gaps  tonal/perc dB')
    for d in sys.argv[1:]:
        with cf.ProcessPoolExecutor(4) as ex: R=list(ex.map(one, sorted(pathlib.Path(d).glob('*.flac'))))
        for r in R: print(r[0].ljust(16), f'{r[1]:6.1f} {r[2]:4.2f} |', ' '.join(f'{x:4.1f}' for x in r[3:7]),'|',' '.join(f'{x:4.2f}' for x in r[7:11]),'|',' '.join(f'{x:4.2f}' for x in r[11:14]),'|',f'{r[14]:.3f} {r[15]:5.1f}')
        A=np.array([r[1:] for r in R],float); m=np.median(A,0); print('MEDIAN'.ljust(16), ' '.join(f'{x:.2f}' for x in m)); print()
