"""python3 -I tools/typical/fetch.py musdb|n20em|ursing|ravdess: recordings of voices alone, from Zenodo, one request after the other, into refs/typical-singing/<collection>/ (ignored by git).
Only the opening minutes of a song are kept. Who sings goes into CREDITS.txt beside the audio and nowhere else. MUSDB18: only the tracks its own list marks as Creative Commons, no rap, none named in skip.txt."""
import sys, io, csv, json, time, zipfile, subprocess, pathlib, tempfile, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); from zenodo import Remote, AGENT
OUT = pathlib.Path(__file__).resolve().parents[2]/"refs/typical-singing"; ff = lambda *a, i=None: subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, a)], input=i, check=True)
def head(z, name, mb):                      # the first megabytes of a member: a zip is read from the front, so the rest need not be fetched
    i = z.getinfo(name)
    with z.open(i) as f: return f.read(int(mb*1e6)) if mb else f.read()
def wav_head(b): return b[:40]+(0xffffffff).to_bytes(4, "little")+b[44:] if b[36:40] == b"data" else b
def go(rec, name, ahead=1 << 21): R = Remote(rec, name); z = zipfile.ZipFile(R); R.ahead = ahead; return z
def credit(d, lines): (d/"CREDITS.txt").write_text("\n".join(lines)+"\n")
def musdb():
    d = OUT/"musdb-cc"; d.mkdir(parents=True, exist_ok=True); req = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": AGENT}), timeout=60).read().decode()
    T = [r for r in csv.DictReader(io.StringIO(req("https://raw.githubusercontent.com/sigsep/website/master/content/datasets/assets/tracklist.csv"))) if "BY-NC-SA" in r["License"] and r["Genre"] != "Rap"]
    skip = (d/"skip.txt").read_text().split("\n") if (d/"skip.txt").exists() else []; T = [r for r in T if not any(s and r["Track Name"].startswith(s) for s in skip)]
    z = go(1117372, "musdb18.zip", 1 << 23); names = {pathlib.PurePosixPath(n).name[:-9]: n for n in z.namelist() if n.endswith(".stem.mp4")}; C = ["MUSDB18, https://doi.org/10.5281/zenodo.1117372, tracks from MedleyDB and the c't remix competition, Creative Commons BY-NC-SA. Used here: the voice track and the sum of the others."]; J = {}
    for k, r in enumerate(T):
        n = r["Track Name"]; t = f"m{k:02d}"; J[t] = dict(genre=r["Genre"], artist=n.split(" - ")[0]); C.append(f"{t}: {n} ({r['License']})")
        if n not in names: print("missing", t); continue
        if (d/f"{t}_voice.m4a").exists(): continue
        with tempfile.TemporaryDirectory() as q: p = pathlib.Path(q)/"a.mp4"; p.write_bytes(head(z, names[n], 0)); ff("-i", p, "-map", "0:4", "-c", "copy", d/f"{t}_voice.m4a", "-filter_complex", "[0:1][0:2][0:3]amix=inputs=3:normalize=0[b]", "-map", "[b]", "-c:a", "aac", "-b:a", "128k", d/f"{t}_band.m4a")
        print(t, r["Genre"], flush=True)
    credit(d, C); (d/"index.json").write_text(json.dumps(J))
def n20em():
    d = OUT/"n20em"; d.mkdir(parents=True, exist_ok=True); n = {}
    for s in range(1, 11):
        z = go(10814703, f"data_sub{s}.zip")
        for m in sorted(x for x in z.namelist() if x.endswith("vocals.wav") and "__MACOSX" not in x):
            who, song = m.split("/")[-2].split("-"); n[who] = n.get(who, 0)+1; f = d/f"{who}-{song}.flac"
            if n[who] > 3 or f.exists(): continue
            ff("-i", "-", "-ac", "1", "-t", "80", f, i=wav_head(head(z, m, 7.6))); print(who, song, flush=True)
    credit(d, ["N20EMv2, https://doi.org/10.5281/zenodo.10814703, Gu, Ou, Zeng, Zhang, Wong & Wang 2024, CC BY-SA 4.0. The first 80 s of up to three songs per singer, turned into flac."])
def ursing():
    d = OUT/"ursing"; d.mkdir(parents=True, exist_ok=True); z = go(6404999, "data.zip")
    for m in sorted(x for x in z.namelist() if x.endswith("Vocal.wav") and "__MACOSX" not in x):
        f = d/(m.split("/")[-2]+".flac")
        if f.exists(): continue
        ff("-i", "-", "-ac", "1", "-t", "80", f, i=wav_head(head(z, m, 14.2))); print(f.stem, flush=True)
    credit(d, ["URSing, https://doi.org/10.5281/zenodo.6404999, Li, Wang & Duan 2021, CC BY 4.0. The first 80 s of every voice, turned into flac."])
def ravdess():
    d = OUT/"ravdess-song"; d.mkdir(parents=True, exist_ok=True); z = go(1188976, "Audio_Song_Actors_01-24.zip", 1 << 24)
    for m in z.namelist():
        f = d/(pathlib.PurePosixPath(m).stem+".flac")
        if m.endswith(".wav") and not f.exists(): ff("-i", "-", f, i=z.read(m))
    credit(d, ["RAVDESS, https://doi.org/10.5281/zenodo.1188976, Livingstone & Russo 2018, CC BY-NC-SA 4.0. The sung files."])
globals()[sys.argv[1]]()
