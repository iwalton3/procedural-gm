"""python3 tools/typical/check.py: does the yardstick measure what it says? Made-up tones with a known slide, known noise and known consonant holes."""
from voice import *; import colour, tempfile, wave
def tone(f, amp=None, noise=0, seed=1):
    ph = 2*np.pi*np.cumsum(f)/SR; x = sum(np.cos(h*ph+h*h*.7)/h**1.2*np.minimum(1, np.maximum(0, (SR/2-h*f)/2000)) for h in range(1, 40)); x = x*(amp if amp is not None else 1); return x+np.random.default_rng(seed).normal(0, noise, len(x))
def take(x):
    with tempfile.NamedTemporaryFile(suffix=".wav") as t:
        w = wave.open(t.name, "wb"); w.setparams((1, 2, SR, 0, "NONE", "")); w.writeframes((x/np.abs(x).max()*30000).astype("<i2").tobytes()); w.close(); return Take(t.name)
if __name__ == "__main__":
    for ms in (0, 25, 50, 100, 150):
        out = []
        for st in (2, 4, 7):
            n = int(.8*SR); k = max(1, int(ms/1000*SR)); u = np.r_[np.zeros(n), np.linspace(0, 1, k), np.ones(n)]; T = take(tone(262*2**(st*u/12))); c = T.c; v = (c-np.nanmedian(c[20:100]))/(st*100); i9 = np.argmax(v > .85); i1 = i9-np.argmax(v[:i9][::-1] < .15); out.append((i9-i1)/FR*1000)
        print(f"a slide of {ms} ms (15-85%: {.7*ms:.0f}): read as", [round(o) for o in out], "for 2, 4, 7 semitones")
    for snr in (45, 35, 25, 15):
        f = np.full(int(1.2*SR), 262.); x = tone(f); s = np.sqrt((x**2).mean()); T = take(tone(f, noise=s*10**(-snr/20))); r = colour.held(T, 20, T.n-20); print(f"white noise {snr} dB under the voice: jitter {r['jitter']:.2f} %, partials 2-4 wander {r['wander_low']:.2f}, 5-10 {r['wander_mid']:.2f} dB, neighbours {r['pair_mid'] if 'pair_mid' in r else float('nan'):.2f}, over what lies between at 1-2k {r['hnr1000']:.0f} dB")
