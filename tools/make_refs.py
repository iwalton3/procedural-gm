"""Render reference notes from sampled soundfonts via FluidSynth (dry). One MIDI + wav per instrument. python3 tools/make_refs.py [name...]"""
import struct, subprocess, sys, pathlib, concurrent.futures as cf
OUT = pathlib.Path(__file__).resolve().parent.parent / "refs/sf2"
FONTS = {"fluid": "/usr/share/sounds/sf2/FluidR3_GM.sf2", "sgm": str(pathlib.Path.home() / "Documents/SGM-V2.01.sf2")}
INST = {"piano": 0, "epiano": 4, "marimba": 12, "organ": 16, "guitar": 24, "strings": 48, "choir": 52,
        "violin": 40, "cello": 42, "flute": 73, "oboe": 68, "clarinet": 71, "trumpet": 56, "horn": 60, "harp": 46, "timpani": 47, "pizz": 45, "glock": 9,
        "viola": 41, "bass": 43, "bassoon": 70, "trombone": 57, "upright": 32, "vibes": 11}
KEYS = [36, 48, 60, 72, 84]; VELS = [50, 100]
DRUMS = [35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,59]
ON, SLOT = 3.0, 5.0          # seconds held, seconds per note
def vlq(n):
    b = [n & 127]
    while n := n >> 7: b.append(n & 127 | 128)
    return bytes(reversed(b))
def midi(path, prog, notes, ch):
    tpq = 500; ev = vlq(0) + b"\xff\x51\x03" + (500000).to_bytes(3, "big")   # 1 tick = 1 ms
    if prog is not None: ev += vlq(0) + bytes([0xC0 | ch, prog])
    wait = 0
    for k, v in notes:
        ev += vlq(wait) + bytes([0x90 | ch, k, v]) + vlq(int(ON*1000)) + bytes([0x80 | ch, k, 0]); wait = int((SLOT-ON)*1000)
    ev += vlq(wait) + b"\xff\x2f\x00"
    path.write_bytes(b"MThd" + struct.pack(">IHHH", 6, 0, 1, tpq) + b"MTrk" + struct.pack(">I", len(ev)) + ev)
def job(a):
    font, name = a; p = OUT / f"{font}_{name}"
    if name == "drums": midi(p.with_suffix(".mid"), None, [(k, 100) for k in DRUMS], 9)
    else: midi(p.with_suffix(".mid"), INST[name], [(k, v) for v in VELS for k in KEYS], 0)
    r = subprocess.run(["fluidsynth","-ni","-q","-R","0","-C","0","-g","0.5","-r","44100","-F",str(p)+".wav",FONTS[font],str(p)+".mid"],capture_output=True,text=True)
    return p.name, r.returncode, r.stderr[-200:]
if __name__ == "__main__":
    with cf.ThreadPoolExecutor(8) as ex:
        bad = 0
        for n, rc, err in ex.map(job, [(f, i) for f in FONTS for i in sys.argv[1:] or [*INST, "drums"]]): print(n, rc, err.strip()); bad |= rc
    sys.exit(bad)
