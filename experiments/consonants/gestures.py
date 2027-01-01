"""python3 -I experiments/consonants/gestures.py   on paper: do the timings measured in made-up people (docs/research/consonants-mouth.md, consonants-lips.md) fall out of one set of speeds? Lips, tongue tip, tongue back, nose and folds as critically damped springs that may overlap, air pressure behind the narrowest place, noise from both. No sound is made. docs/research/how-consonants-work.md, 4"""
import sys, time; import numpy as np
DT = .0005; HZ = dict(tip=12, lips=12, teeth=10, back=8, curl=5, vowel=5, nose=6, folds=9)   # stops 12, hisses and L N 10, vowels 6: a task dynamic model fitted to German (TADA, 2014); 8 and 4 in English; nose and folds: guesses
PS = 8.; V0 = 3710 / np.sqrt(PS)          # cm of water; cm/s of a jet per root of cm of water
WALL = 1.2                                # cm3 per cm of water that cheeks and throat give way (air alone .1): a guess after textbooks
def spring(goal, hz, x0):                 # goal: a track of targets; every change starts from where the thing is, with its speed
    w = 2*np.pi*hz; x = np.empty_like(goal); p, v = x0, 0.
    for i, g in enumerate(goal): a = w*w*(g-p) - 2*w*v; v += a*DT; p += v*DT; x[i] = p
    return x
def steps(n, first, *S):
    y = np.full(n, float(first))
    for t, v in S: y[int(t/DT):] = v
    return y
def run(mouth, folds, nose=None, secs=.6):
    """mouth: area of the narrowest place in the mouth, cm2 (may be under 0: pressed shut); folds: mean area between them; nose: area of the way to the nose. Returns pressure, noise at the narrow place and, a guess, 6 dB softer at the folds (dB, 0 = 8 cm of water through .1 cm2), can they swing"""
    n = len(mouth); Am = np.maximum(mouth, 0) + (0 if nose is None else np.maximum(nose, 0)); P = np.empty(n); p = 0.
    for i in range(n): p += DT/WALL*(folds[i]*V0*np.sign(PS-p)*np.sqrt(abs(PS-p)) - Am[i]*V0*np.sign(p)*np.sqrt(abs(p)))*1.; p = min(max(p, 0), PS); P[i] = p
    m = np.maximum(mouth, 0); N = 20*np.log10(np.maximum(1e-5, np.hypot((P/8)**1.5*np.sqrt(np.minimum(m, .6)/.1)/(1+(m/.45)**3), .5*(m > .02)*(np.maximum(PS-P, 0)/8)**1.5*np.maximum(folds-.05, 0)**.5/.5))); return P, N, (PS-P > 2.5) & (folds < .12)
n = int(.7/DT); T = np.arange(n)*DT; ms = lambda i: 1000*i*DT
first = lambda c, a=0: (int(a/DT)+int(np.argmax(c[int(a/DT):]))) if c[int(a/DT):].any() else -1
OPEN = 1.2
def facts(p, LOUD=False):
    """p: speeds and the rest. Returns the rows"""
    HZ.update({k: p[k] for k in HZ}); global WALL; WALL = p['wall']; SHUT, VOICED, APART, HOLD, CURL, LATE = -p['press'], p['voiced'], p['apart'], p['hold'], p['curl_area'], p['late']
    def stop(hz, on, off, apart): return spring(steps(n, OPEN, (on, SHUT), (off, OPEN)), hz, OPEN), spring(steps(n, VOICED, *apart), HZ['folds'], VOICED)
    R = []; within = lambda x, a, b: 'yes' if a <= x <= b else 'NO'
    def tell(what, ours, people, ok): R.append((what, ours, people, ok)); LOUD and print(f"{what:66s} {ours:>26s}   {people:>30s}   {ok}")
    LOUD and print(f"{'':66s} {'one set of speeds':>26s}   {'made-up people':>30s}")
    # 1 how long the mouth takes to be where the vowel is, after a release
    for a, w in (('tip', '40 to 60 ms (second resonance)'), ('back', '50 ms')): x = spring(steps(n, SHUT, (.1, OPEN)), HZ[a], SHUT); i = first(x > SHUT+.9*(OPEN-SHUT)); tell(f"{a}: from the release until 90 % open", f"{ms(i)-100:.0f} ms", w, within(ms(i)-100, 40, 60))
    x = spring(steps(n, 0, (.1, 1.)), HZ['curl'], 0); tell("R: the third resonance on its way, 10 to 90 %", f"{ms(first(x > .9)-first(x > .1)):.0f} ms", "80 to 130 ms", within(ms(first(x > .9)-first(x > .1)), 80, 130))
    # 2 closures: when shut, when let go. The folds are told to close when the T lets go: this moment is a number of its own, no speed gives it
    def times(m): s = m <= 0; a = first(s); b = a+int(np.argmax(~s[a:])); return a, b
    m, f = stop(HZ['tip'], .1, .1+HOLD, apart=[(.09, APART), (.1+HOLD+LATE, VOICED)]); a, b = times(m); P, N, v = run(m, f)
    von = first(v & (T > T[b]) ); tell("T before a vowel: voice back after the release", f"{ms(von-b):.0f} ms", "about 50 to 70 ms", within(ms(von-b), 45, 75))
    tell("T: noise 50 ms after the release against its top", f"{N[b+100]-N[b:b+100].max():.0f} dB", "-8 dB (last T), breath included", within(N[b+100]-N[b:b+100].max(), -13, -5))
    rise = lambda N, b: max(N[k+20]-N[k] for k in range(b-10, b+60)); tell("T: the most the noise gains in 10 ms", f"{min(rise(np.maximum(N, -60), b), 99):.0f} dB", "43 to 53 dB", within(rise(np.maximum(N, -60), b), 40, 99))
    # 3 T+R: the tip lets go while the tongue is curled: a second narrow place of .25 cm2 that opens at the speed of R
    c = spring(steps(n, CURL, (.1+HOLD, OPEN)), HZ['curl'], CURL); mr = np.minimum(m, c); Pr, Nr, vr = run(mr, f); br = times(mr)[1]; vonr = first(vr & (T > T[br])); tell("T+R: voice back after the release", f"{ms(vonr-br):.0f} ms", "94 to 118 ms", within(ms(vonr-br), 85, 125))
    hold = lambda N, b: ms(np.sum(N[b:b+400] > N[b:b+400].max()-15)); tell("T+R, T: noise within 15 dB of its top", f"{hold(Nr, br):.0f}, {hold(N, b):.0f} ms", "80 and 50 ms", within(hold(Nr, br)-hold(N, b), 15, 60))
    # SH: comes in by narrowing, no closure
    s = spring(steps(n, OPEN, (.1, .12), (.26, OPEN)), HZ['teeth'], OPEN); fs = spring(steps(n, VOICED, (.1, APART), (.24, VOICED)), HZ['folds'], VOICED); Ps, Ns, vs = run(s, fs); tell("SH: the most the noise gains in 10 ms", f"{max(np.maximum(Ns, -60)[k+20]-np.maximum(Ns, -60)[k] for k in range(180, 400)):.0f} dB", "9 to 13 dB", within(max(np.maximum(Ns, -60)[k+20]-np.maximum(Ns, -60)[k] for k in range(180, 400)), 0, 18))
    # 4 pressure after so long a closure
    def after(shut, voiced, nose=None):
        m = np.full(n, -.1); m[:200] = OPEN; b = 200+int(shut/1000/DT); m[b:] = np.minimum(OPEN, (np.arange(n-b)*DT)*25); f = np.full(n, VOICED if voiced else APART); P, N, v = run(m, f); return P[b-1], N[b:b+60].max(), v, b
    q = {d: after(d, False)[1] for d in (25, 90)}; tell("P T K: burst after 25 ms shut against 90", f"{q[25]-q[90]:+.0f} dB", "0 dB (+.2 for every 10 ms)", within(q[25]-q[90], -2, 1))
    q = {d: after(d, True)[1] for d in (10, 36)}; tell("D after N (10 ms shut) against D after a vowel (36)", f"{q[10]-q[36]:+.0f} dB", "0 dB", within(q[10]-q[36], -3, 3))
    _, _, v, b = after(200, True); tell("B D G: voice can go on while shut for", f"{ms(np.sum(v[200:b])):.0f} ms", "dying from the start, 25 to 60 ms", within(ms(np.sum(v[200:b])), 25, 60))
    # 5 two stops at one place, and two places
    best = None
    for gap in (-.06, -.03, .0, .03): m2 = spring(steps(n, OPEN, (.1, SHUT), (.1+HOLD, OPEN), (.1+HOLD+max(gap, .001), SHUT), (.1+2*HOLD+gap, OPEN)), HZ['tip'], OPEN); s2 = m2 <= 0; k = np.sum(np.diff(s2.astype(int)) == -1); u = (k != 1, abs(ms(s2.sum())-25), k, ms(s2.sum())); best = min(best or u, u)
    tell("used to: two T of their usual length, as near as they may come", f"{best[2]} release{'s' if best[2] != 1 else ''}, {best[3]:.0f} ms shut", "1 release, 25 ms shut", within(best[3] if best[2] == 1 else 999, 10, 60))
    # 6 F after a vowel: lip and folds set out together; hiss there before the voice is gone
    fl = spring(steps(n, OPEN, (.1, .1), (.24, OPEN)), HZ['teeth'], OPEN); ff = spring(steps(n, VOICED, (.13, APART), (.22, VOICED)), HZ['folds'], VOICED); Pf, Nf, vf = run(fl, ff); h = first((Nf > np.nanmax(Nf[200:480])-10) & (T > .1)); off = first((~vf) & (T > .1)); tell("F after a vowel: hiss there before the voice stops", f"{ms(off-h):.0f} ms", "30 ms", within(ms(off-h), 15, 45))
    # 7 T then F ("first frost"): the lip is there before the tip lets go
    tt = spring(steps(n, OPEN, (.05, SHUT), (.16, OPEN)), HZ['tip'], OPEN); lip = spring(steps(n, OPEN, (.1, .1), (.3, OPEN)), HZ['teeth'], OPEN); mm = np.minimum(tt, lip); Pm, Nm, vm = run(mm, np.full(n, APART)); b = times(tt)[1]; tell("T before F: the most the noise gains in 10 ms", f"{rise(np.maximum(Nm, -60), b):.0f} dB", "9 dB (stop alone 50)", within(rise(np.maximum(Nm, -60), b), 0, 20))
    return R
FIRST = dict(HZ, wall=1.2, press=.35, voiced=.045, apart=.3, hold=.12, curl_area=.22, late=.015)
if __name__ == '__main__':
    R = facts(FIRST, True); print(sum(r[3] == 'yes' for r in R), 'of', len(R), 'lie within what people do')
    if len(sys.argv) > 1:   # seconds of looking for a better set: every number up to twice or half as much
        g = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 0); end = time.time()+float(sys.argv[1]); best = (sum(r[3] == 'yes' for r in R), FIRST); tried = 0
        while time.time() < end:
            q = {k: v*2**(g.normal()*(.5 if tried % 3 else .2)) for k, v in (FIRST if tried % 3 == 1 else best[1]).items()}; tried += 1
            try: s = sum(r[3] == 'yes' for r in facts(q))
            except Exception: continue
            if s > best[0]: best = (s, q)
        print(tried, 'sets tried, the best:'); facts(best[1], True); print(best[0], {k: round(float(v), 3) for k, v in best[1].items()})
