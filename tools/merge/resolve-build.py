# radio/build.mjs after a merge conflict in its long line of names: keep mine, add what only theirs has, group by group
import re, sys
P = 'radio/build.mjs'; t = open(P).read(); K = r"'[^']+'"
def one(m):
    a, b = m.group(1), m.group(2)
    M = re.search(r"MODS = \[([^\]]*)\]", b)
    if M:
        T = re.findall(K, M.group(1)); A = re.search(r"MODS = \[([^\]]*)\]", a).group(1); N = A
        for i, x in enumerate(T):
            if x not in re.findall(K, N): N = N.replace(T[i - 1], T[i - 1] + ', ' + x, 1); print('module', x, 'after', T[i - 1])
        a = a.replace(A, N, 1)
    last = None
    for k, L in re.findall(r"('?[\w/]+'?): \[([^\]]*)\]", b):
        g = re.search(r"(?<![\w/])" + re.escape(k) + r": \[([^\]]*)\]", a)
        if not g:
            if last is None: print('FAIL no place for', k); sys.exit(1)
            h = re.search(r"(?<![\w/])" + re.escape(last) + r": \[[^\]]*\]", a); a = a[:h.end()] + f", {k}: [{L}]" + a[h.end():]; print('group', k)
        else:
            new = [x for x in re.findall(K, L) if x not in re.findall(K, g.group(1))]
            if new: a = a[:g.start(1)] + g.group(1) + ', ' + ', '.join(new) + a[g.end(1):]; print('names', k, new)
        last = k
    return a
t = re.sub(r'<<<<<<< [^\n]*\n(.*?)\n=======\n(.*?)\n>>>>>>> [^\n]*', one, t, flags=re.S); open(P, 'w').write(t); print('left:', t.count('<<<<<<<'))
