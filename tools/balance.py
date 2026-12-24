"""Loudness (LUFS) of each part of the demo on its own, through each soundfont, relative to that font's piano."""
import subprocess, re, sys, pathlib, concurrent.futures as cf
R = pathlib.Path(__file__).resolve().parent.parent; F = {"ours": R/"dist/procedural-gm.sf2", "fluid": "/usr/share/sounds/sf2/FluidR3_GM.sf2", "sgm": pathlib.Path.home()/"Documents/SGM-V2.01.sf2"}
CH = dict(piano=0, epiano=1, marimba=2, organ=3, guitar=4, strings=5, choir=6, drums=9); mid = (R/"dist/demo.mid").read_bytes()
def solo(ch):
    d = bytearray(mid); i = 22
    while i < len(d):
        while d[i] & 128: i += 1
        i += 1; s = d[i]
        if s == 255: i += 3+d[i+2]
        elif s >> 4 == 12: i += 2
        else:
            if s >> 4 == 9 and s & 15 != ch: d[i+2] = 0
            i += 3
    return bytes(d)
def job(a):
    f, n = a; p = R/f"out/bal_{f}_{n}"; p.with_suffix(".mid").write_bytes(solo(CH[n])); subprocess.run(["fluidsynth","-ni","-q","-R","0","-C","0","-g","0.5","-F",f"{p}.wav",str(F[f]),f"{p}.mid"],check=True,capture_output=True)
    e = subprocess.run(["ffmpeg","-hide_banner","-i",f"{p}.wav","-af","ebur128","-f","null","-"],capture_output=True,text=True).stderr; return a, float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1])
with cf.ThreadPoolExecutor(12) as ex: v = dict(ex.map(job, [(f, n) for f in F for n in CH]))
for f in F: print(f"{f:6s}", "  ".join(f"{n} {v[f,n]-v[f,'piano']:+.1f}" for n in CH), f"  (piano {v[f,'piano']:.1f})")
