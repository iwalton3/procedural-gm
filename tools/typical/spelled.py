"""python3 -I tools/typical/spelled.py: which of the notes of same.py are an ee, eh, ah, oh or oo, from words that the recognizer read (letters.py) and whose vowel nobody doubts. Prints how many; writes work/women-men/vowels.json."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from same import *
W = {"i": "ME BE WE SEE HE SHE NEED FEEL FEELS FEELING KEEP DREAM DREAMS DREAMING FREE LEAVE PLEASE SLEEP DEEP EACH EVEN SEEMS SEEM MEAN SWEET FEET STREET STREETS BLEED BREATHE TREE SEA GREEN BEEN KNEES",
     "e": "LET THEN WHEN THEM BEST REST FRIEND FRIENDS HEAD YES LEFT YET TELL WELL HELP DEAD BED RED END SENT HELD TEN LETS LET'S NEXT SAID NEVER EVER BETTER EVERY FOREVER BREATH",
     "a": "HEART HEARTS ARE STAR STARS FAR GOT NOT STOP LOT DARK PART ARM ARMS GOD HARD START CAR ROCK APART",
     "o": "NO SO GO KNOW OH HOME LOW SOUL HOLD COLD OLD CLOSE SHOW SLOW ROAD HOPE ONLY OVER GOES KNOWS BONES STONE PHONE GOLD TOLD",
     "u": "YOU TO TOO DO THROUGH TRUE BLUE MOON SOON TWO WHO KNEW NEW MOVE FOOL ROOM LOSE YOU'RE_ TRUTH"}
HOW = {w: v for v, ws in W.items() for w in ws.split()}; AT = {"FOREVER": 3, "APART": 2, "HEART": 1}
def job(a):
    c, p = a; q = NOTES/f"{key(p)}.npz"; how, S = sounds(p)
    if not q.exists() or how != "letters" or c != "ravdess" and not english(p): return None
    z = np.load(q); V = []; i = 0
    while i < len(S):
        j = i
        while j < len(S) and (S[j][1].isalpha() or S[j][1] == "'"): j += 1
        w = "".join(s[1] for s in S[i:j])
        if w in HOW and min((s[2] for s in S[i:j]), default=0) > .4: k = i+AT.get(w, next(n for n, l in enumerate(w) if l in "AEIOU" or l == "Y" and n)); V.append((S[k][0], HOW[w]))
        V += [(s[0], None) for n, s in enumerate(S[i:j]) if s[1] in "AEIOUY" and w not in HOW]; i = max(j, i+1)
    out = {}
    for k in range(int(z["n"])):
        i = z[f"i{k}"]; a, b = i[0]-.08, i[0]+i[3]; v = [x for t, x in V if a <= t < b]
        if v and v[0] and len(set(v)) == 1: out[str(k)] = v[0]
    return out
if __name__ == "__main__":
    F = [f for f in everybody() if f[0] in ("n20em", "vocadito", "musdb-cc", "lm-ssd")]
    with cf.ProcessPoolExecutor(12) as ex: R = list(ex.map(job, [(f[0], f[2]) for f in F]))
    import collections; (HERE/"vowels.json").write_text(json.dumps({key(f[2]): r for f, r in zip(F, R) if r})); C = collections.Counter((f[0], v) for f, r in zip(F, R) if r for v in r.values()); print(C)
