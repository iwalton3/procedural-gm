"""python3 tools/vocalset.py list|get <regex>: pick single files out of VocalSet 1.1 on Zenodo without downloading all 2 GB.
VocalSet: Wilkins, Seetharaman, Wahl & Pardo, 2018, CC BY 4.0, doi 10.5281/zenodo.1203819. Measured here, never shipped."""
import sys, io, time, re, json, zipfile, pathlib, urllib.request, concurrent.futures as cf
URL = "https://zenodo.org/api/records/1203819/files/VocalSet11.zip/content"; OUT = pathlib.Path(__file__).resolve().parent.parent/"refs/vocalset"
class Remote(io.RawIOBase):
    ahead = 1 << 17      # raised to a whole file when fetching: many small requests get you rate limited
    def __init__(s): s.p = 0; s.buf = (0, b""); s.n = int(s.req(0, 0)[1].split("/")[1])
    def req(s, a, b):
        r = urllib.request.urlopen(urllib.request.Request(URL, headers={"Range": f"bytes={a}-{b}"}), timeout=40)
        if r.status != 206: raise SystemExit("server ignored the range request")
        return r.read(), r.headers["Content-Range"]
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = o if w == 0 else s.p+o if w == 1 else s.n+o; return s.p
    def read(s, k=-1):
        k = s.n-s.p if k < 0 else min(k, s.n-s.p); a, d = s.buf
        if not (a <= s.p and s.p+k <= a+len(d)): s.buf = a, d = s.p, s.req(s.p, min(s.n, s.p+max(k, s.ahead))-1)[0]
        o = d[s.p-a:s.p-a+k]; s.p += k; return o
    def readinto(s, b): d = s.read(len(b)); b[:len(d)] = d; return len(d)
idx = OUT/"index.json"
if not idx.exists(): idx.write_text(json.dumps([[i.filename, i.file_size] for i in zipfile.ZipFile(Remote()).infolist() if not i.is_dir()]))
L = [x for x in json.loads(idx.read_text()) if "__MACOSX" not in x[0] and re.search(sys.argv[2] if len(sys.argv) > 2 else ".", x[0])]
if sys.argv[1] == "list": print(len(L), "files,", round(sum(x[1] for x in L)/1e6, 1), "MB"); [print(" ", n, round(s/1e6, 2)) for n, s in L[:60]]
else:
    def get(names):
        z = zipfile.ZipFile(R := Remote())
        for n in names: R.ahead = z.getinfo(n).compress_size+400; (OUT/pathlib.PurePosixPath(n).name).write_bytes(z.read(n)); time.sleep(1)
        return len(names)
    N = [x[0] for x in L if not (OUT/pathlib.PurePosixPath(x[0]).name).exists()]
    with cf.ThreadPoolExecutor(1) as ex: print("fetched", sum(ex.map(get, [N] if N else [])))
