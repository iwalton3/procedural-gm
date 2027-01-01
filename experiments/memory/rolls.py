"""python3 experiments/memory/rolls.py a.wav ...   how even a roll is: per band (300-800, -2000, -5000, -9000, -16000 Hz) how far the level swings between strokes, in dB, 5th to 95th percentile of the 5 ms envelope without the slow swell"""
import sys, pathlib; sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent.parent.parent/"tools")); from common import *; from scipy.signal import butter, sosfiltfilt, find_peaks
for p in sys.argv[1:]:
    x=load(p).mean(1); a=int(len(x)*.15); x=x[a:int(len(x)*.6)]; o=[]
    for lo,hi in ((300,800),(800,2000),(2000,5000),(5000,9000),(9000,16000)):
        y=sosfiltfilt(butter(3,[lo,hi],"band",fs=SR,output="sos"),x); h=221; n=len(y)//h; e=10*np.log10((y[:n*h]**2).reshape(n,h).mean(1)+1e-12); e=np.convolve(e,np.ones(2)/2,"same"); s=np.convolve(e,np.ones(81)/81,"same"); d=(e-s)[60:-60]; o.append(f"{np.percentile(d,95)-np.percentile(d,5):5.1f}")
        if lo==2000: k,_=find_peaks(d,height=1.0,distance=8); rate=len(k)/(len(d)*h/SR)
    print(p.split('/')[-1], "swing by band", " ".join(o), f" strokes/s about {rate:.1f}")
