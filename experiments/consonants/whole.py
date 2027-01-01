"""python3 -I experiments/consonants/whole.py name=<folder or folder/*-voice.wav> ... [who=warm,high,man]   how much treble a whole voice has, pauses left out: power in thirds of an octave from 4 to 10 kHz against all of it, dB, middle of the clips. Published for the same measure (Monson, Lotto and Story 2012, 15 singers, 1 m, third octaves of the mean spectrum): speech soft -17.0, normal -19.8, loud -23.7 at 8 kHz; singing soft -26.2, normal -27.8, loud -28.2. Then how high the ear puts it: the mean sone over 5 kHz, percent of all."""
import sys, glob, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from parts import *
F3 = [2000, 2520, 3175, 4000, 5040, 6350, 8000, 10079]
def one(f): x = load(f); S = spectra(x); e = S.sum(1); on = e > e.max()/1000; S = S[on]*10**6.8/np.percentile(e[on], 70); m = S.mean(0); t = 10*np.log10(m[FR > 50].sum()); so = sones(S); return [10*np.log10(m[(FR >= c*2**(-1/6)) & (FR < c*2**(1/6))].sum())-t for c in F3]+[so[:, HIGH].sum()/so.sum()*100, np.percentile(so[:, HIGH].sum(1), 97)]
if __name__ == "__main__":
    A = dict(a.split("=", 1) for a in sys.argv[1:]); who = A.pop("who", "warm,high,man").split(","); print(" "*22+" ".join(f"{c/1000:6.1f}" for c in F3)+"  sone>5k %, 97th percentile")
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 6))) as ex:
        for n, d in A.items():
            for k in who:
                fs = sorted(glob.glob(d.replace("KIND", {"man": "men"}.get(k, k)) if "*" in d else d.replace("KIND", {"man": "men"}.get(k, k))+"/*.wav")); fs = [f for f in fs if os.path.basename(f)[0] == "v" or os.path.basename(f).startswith(k)]; fs = [f for f in fs if "*" in d or not f.endswith(("-voice.wav", "-mix.wav"))]
                if fs: R = np.array(list(ex.map(one, fs[::max(1, len(fs)//96)]))); print(f"{n+' '+k:20s}{len(R):3d}"+" ".join(f"{v:6.1f}" for v in np.median(R, 0)))
