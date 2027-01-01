"""python3 -I tools/typical/zenodo.py list <record> <file.zip> [regex]: what is inside a zip on Zenodo, without fetching it. As a module: Remote(record, file) for zipfile.ZipFile, one request at a time."""
import sys, io, time, re, zipfile, urllib.request, urllib.parse
AGENT = "audio-research-fetch/1.0"
class Remote(io.RawIOBase):
    def __init__(s, rec, name): s.url = f"https://zenodo.org/api/records/{rec}/files/{urllib.parse.quote(name)}/content"; s.ahead = 1 << 17; s.p = 0; s.buf = (0, b""); s.last = 0; s.n = int(s.req(0, 0)[1].split("/")[1])
    def req(s, a, b):
        for k in range(6):
            time.sleep(max(0, s.last+.7-time.time()))
            try:
                r = urllib.request.urlopen(urllib.request.Request(s.url, headers={"Range": f"bytes={a}-{b}", "User-Agent": AGENT}), timeout=90)
                if r.status != 206: raise SystemExit("server ignored the range request")
                d = r.read(); s.last = time.time(); return d, r.headers["Content-Range"]
            except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError, ConnectionError) as e: print("  waiting:", e, file=sys.stderr); time.sleep(20*(k+1))
        raise SystemExit("gave up")
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = o if w == 0 else s.p+o if w == 1 else s.n+o; return s.p
    def read(s, k=-1):
        k = s.n-s.p if k < 0 else min(k, s.n-s.p); a, d = s.buf
        if k <= 0: return b""
        if not (a <= s.p and s.p+k <= a+len(d)): s.buf = a, d = s.p, s.req(s.p, min(s.n, s.p+max(k, s.ahead))-1)[0]
        o = d[s.p-a:s.p-a+k]; s.p += k; return o
    def readinto(s, b): d = s.read(len(b)); b[:len(d)] = d; return len(d)
if __name__ == "__main__":
    z = zipfile.ZipFile(Remote(sys.argv[2], sys.argv[3])); pat = sys.argv[4] if len(sys.argv) > 4 else "."
    for i in z.infolist():
        if not i.is_dir() and "__MACOSX" not in i.filename and re.search(pat, i.filename): print(f"{i.file_size/1e6:8.1f} {i.compress_size/1e6:8.1f} {i.compress_type} {i.filename}")
