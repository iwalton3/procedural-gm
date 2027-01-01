"""python3 -I experiments/singing/pulse-shape.py: the partials of the folds when one number says how round their pulse is (Rd; Fant 1995, equations 2 to 4 for the model of 1985). Where the law of `tied` in src/pulse-voice.js comes from, see docs/research/movement.md.
A pulse 10 dB weaker has 1.62 times the Rd (his Fig. 24), so the last column is what a man (Rd 1) and a woman with a strong first partial (Rd 1.8) gain in first over second partial for each dB they lose."""
import numpy as np; from scipy.optimize import brentq
def partials(Rd, N=4096):
    """dB of partials 1 to 32 of the flow's derivative, for a closing of strength 1"""
    Ra, Rk = (4.8*Rd-1)/100, (22.4+11.8*Rd)/100; Rg = Rk/(4*(.11*Rd/(.5+1.2*Rk)-Ra)); Tp = 1/(2*Rg); Te = Tp*(1+Rk); w = np.pi/Tp; t = np.arange(N)/N; e = brentq(lambda e: e*Ra-1+np.exp(-e*(1-Te)), .01/Ra, 1.5/Ra+50)
    wave = lambda a: np.where(t <= Te, -np.exp(a*(t-Te))*np.sin(w*t)/np.sin(w*Te), -(np.exp(-e*(t-Te))-np.exp(-e*(1-Te)))/(e*Ra)); A = np.linspace(-60, 200, 600); v = [wave(a).sum() for a in A]; i = next(i for i in range(599) if v[i]*v[i+1] < 0)
    return 20*np.log10(np.abs(np.fft.rfft(wave(brentq(lambda a: wave(a).sum(), A[i], A[i+1])))[1:33])/N*2), Te
print("  Rd  open  first over 2nd (Fant)   3rd   4th   8th  16th   first, closing 1   dB for each dB weaker")
for Rd in (.7, 1, 1.3, 1.6, 1.8, 2, 2.2, 2.5, 2.7):
    L, open_ = partials(Rd); w = partials(min(2.7, Rd*10**(.42*2/20)))[0]; print(f"{Rd:4.1f}  {open_:.2f}  {L[0]-L[1]:8.1f} {11.1*Rd-7.6:11.1f} " + "".join(f"{L[0]-L[k-1]:6.1f}" for k in (3, 4, 8, 16)) + f"{L[0]:15.1f}" + (f"{((w[0]-w[1])-(L[0]-L[1]))/2:18.2f}" if Rd*10**(.042) < 2.7 else ""))
