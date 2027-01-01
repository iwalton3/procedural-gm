"""KIND=high|warm|man MOUTHS=<table> python3 -I experiments/made-up/airs.py <folder with <clip>.wav.json of mouths.py ours=> <folder of the made-up people> <scratch> ['{"mouths": {...}, "tune": {...}}'] [@N]   the breath and the hisses of a voice, which the mouths of space.py leave out: what is left of each sound when its harmonics are taken out (up to 11.5 kHz), in 13 regions and ten steps from its beginning to its end, dB against the vowels of the same voice. People, and our singer with somebody of the dice, who says the same sounds at the same times. For the pool only.
Prints ours minus people for every group of sounds, and how deeply that breath pulses once a turn. With ROUNDS=<n>: sets the hisses (not the stops: silence, burst and puff in one mean made them all alike, 5% more words were misheard) of <table>.<KIND> (the switch mouths.hiss) until ours are as loud as those of the people in every region; the regions of voiced sounds under 1 kHz only down to what our own harmonics leave there.
Leaves <scratch>/<KIND>.npz: people, ours (sound, step, region), hum (the harmonics in the same regions, people), what (clip, sound, before, after, seconds), pulse."""
import sys, os, json, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, "../../tools/typical")]; ARG = [a for a in sys.argv[1:] if a[0] != "@"]; SAID, FOLK, TMP = ARG[:3]; AS = json.loads(ARG[3]) if len(ARG) > 3 else {}; MANY = int(([a[1:] for a in sys.argv[1:] if a[0] == "@"]+[48])[0]); sys.argv = ["", "x"]
from phases import *
ED = [100, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500, 5600, 7000, 8500, 10000, 11800]; NB = len(ED)-1; ST = 10; GROUPS = {"vowels": A.VOW, "M N NG": ["M", "N", "NG"], "L": ["L"], "R W Y": ["R", "W", "Y"], "V DH": ["V", "DH"], "Z ZH": ["Z", "ZH"], "S": ["S"], "SH": ["SH"], "F": ["F"], "TH": ["TH"], "HH": ["HH"], "P T K": ["P", "T", "K"], "CH": ["CH"], "B D G": ["B", "D", "G"], "JH": ["JH"]}
OURS_ = "S SH F TH HH Z ZH V DH CH JH".split(); LIKE = {"ZH": ["SH", "Z", "JH"], "TH": ["TH", "F"], "SH": ["SH", "CH"]}
def split(x):
    ph, voiced, _ = track(x); at, C, on, f0 = apart(x, ph, voiced, 11500); m = sound(C, at, ph); return m, x-m, ph, np.interp(np.arange(len(x)), ph.searchsorted(at), on)
def power(s):
    """regions x samples / 24, 5 ms wide"""
    w = np.hanning(121); w /= w.sum(); return np.array([np.convolve(sosfiltfilt(butter(4, (a, b), "band", fs=SR, output="sos"), s)**2, w, "same")[::24] for a, b in zip(ED, ED[1:])])
def look(x, S_):
    m, r, ph, on = split(x); V = [i for i, q in enumerate(S_) if q[0] in A.VOW]; mid = np.zeros(len(x), bool)
    for i in V: a, b = S_[i][1:3]; mid[int((a+.25*(b-a))*SR):int((a+.75*(b-a))*SR)] = True
    ref = np.median([(x[int((a+.25*(b-a))*SR):int((a+.75*(b-a))*SR)+1]**2).mean() for _, a, b in (S_[i] for i in V)]); Pr, Pm = power(r), power(m); out = np.zeros((2, len(S_), ST, NB), np.float32)
    for i, (_, a, b) in enumerate(S_):
        for s in range(ST): j = int((a+(b-a)*s/ST)*1000), max(int((a+(b-a)*s/ST)*1000)+1, int((a+(b-a)*(s+1)/ST)*1000)); out[:, i, s] = [10*np.log10(P_[:, j[0]:j[1]].mean(1)/ref+1e-10) for P_ in (Pr, Pm)]
    ok = mid & (on > .95); w = np.exp(2j*np.pi*ph[ok]); pulse = []
    for a, b in zip(ED, ED[1:]):
        v, h = (abs(hilbert(sosfiltfilt(butter(4, (a, b), "band", fs=SR, output="sos"), s)))[ok]**2 for s in (r, m)); p, q = (v*w).sum()/v.sum()*2, (h*w).sum()/h.sum()*2; pulse.append((abs(p), abs(q), np.angle(p*np.conj(q))/2/np.pi))
    return out, np.array(pulse)
def job(n):
    T = json.load(open(f"{SAID}/{n}.json")); S_ = [(q.replace("AX", "AH"), a, b) for m in T["notes"] for q, a, b in m["phones"]]; x = B.load(f"{FOLK}/{n}"); e = B.load(f"{TMP}/{KIND}/{n}"); L = int(max(b for _, _, b in S_)*SR)+SR//2; pad = lambda s: np.pad(s, (0, max(0, L-len(s)))); c = f"{TMP}/{KIND}/{n}.npz"
    if os.path.exists(c): z = np.load(c); p, pp = z["p"], z["pp"]
    else: p, pp = look(pad(x), S_); np.savez(c, p=p, pp=pp)
    o, po = look(pad(e), S_)
    names = [q for q, _, _ in S_]; return p[0], o[0], p[1], o[1], [(n, q, (["SIL"]+names)[i], (names+["SIL"])[i+1], round(b-a, 3)) for i, (q, a, b) in enumerate(S_)], pp, po
KIND = A.KIND
def render(names):
    os.makedirs(f"{TMP}/{KIND}", exist_ok=True); P = [A.node("serve", KIND, env=dict(os.environ)) for _ in range(12)]
    for i, n in enumerate(names): q = json.loads(json.dumps(AS)); q.setdefault("mouths", {}).setdefault("seed", 100+i); P[i % 12].stdin.write(json.dumps({"from": f"{SAID}/{n}.json", "out": f"{TMP}/{KIND}/{n}", "as": q})+"\n")
    [p.stdin.close() for p in P]; said = "".join(p.stdout.read() for p in P); assert "error" not in said, said
if __name__ == "__main__":
    F = sorted(n[:-5] for n in os.listdir(SAID) if n.endswith(".wav.json") and os.path.exists(f"{FOLK}/{n[:-5]}")); F = F[::max(1, len(F)//MANY)][:MANY]; render(F)
    with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 14))) as ex: R = list(ex.map(job, F))
    for r in range(int(os.environ.get("ROUNDS", 0))):
        q = json.load(open(os.environ["MOUTHS"])); H = q.setdefault("hiss", {}).setdefault(KIND, {}); a, b = (np.concatenate([10*np.log10((10**(z[i]/10)).mean(1)) for z in R]) for i in (0, 1)); w = np.array([w[1] for z in R for w in z[4]]); off = []
        for c in OURS_: k = w == c; k = k if k.sum() > 5 else np.isin(w, LIKE.get(c, [c])); p, o = np.median(a[k], 0), np.median(b[k], 0); off.append(p-o); H[c] = [round(float(v), 1) for v in p] if c not in H else [round(float(np.clip(v+.8*np.clip(d, -10, 10), -90, 0)), 1) for v, d in zip(H[c], p-o)]
        print(f"round {r}: off by {np.sqrt(np.mean(np.square(off))):.1f} dB;", " ".join(f"{c}{np.sqrt(np.mean(np.square(d))):.1f}" for c, d in zip(OURS_, off)), flush=True); json.dump(q, open(os.environ["MOUTHS"], "w"), separators=(",", ":")); render(F)
        with cf.ProcessPoolExecutor(int(os.environ.get("CPUS", 14))) as ex: R = list(ex.map(job, F))
    people, ours, hum, humo = (np.concatenate([r[i] for r in R]) for i in range(4)); what = np.array([w for r in R for w in r[4]]); pp, po = (np.array([r[i] for r in R]) for i in (5, 6)); np.savez(f"{TMP}/{KIND}.npz", people=people, ours=ours, hum=hum, hum_ours=humo, what=what, pulse=pp, pulse_ours=po)
    print(KIND, len(F), "clips; breath and hisses: people, ours minus people, dB, in regions up to", " ".join(f"{b/1000:g}" for b in ED[1:]), "kHz"); lv = lambda a: 10*np.log10((10**(a/10)).mean(1))
    for g, L in GROUPS.items():
        k = np.isin(what[:, 1], L)
        if k.sum() > 4: a, b = np.median(lv(people[k]), 0), np.median(lv(ours[k]), 0); print(f"{g:7s}{k.sum():5d}  ", " ".join(f"{v:4.0f}" for v in a), "  |", " ".join(f"{v:+4.0f}" for v in b-a))
    for name, q in (("people", pp), ("ours", po)): print("pulse", name, " ".join(f"{v:.2f}" for v in np.median(q[:, :, 0], 0)), "  harmonics", " ".join(f"{v:.2f}" for v in np.median(q[:, :, 1], 0)), "  later by turns", " ".join(f"{v:+.2f}" for v in np.median(q[:, :, 2], 0)))
