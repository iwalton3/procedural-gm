# The hisses: S SH F TH H, Z ZH V DH, CH JH

31 December 2026, branch `consonants-how`. Part `hissed` of `globalThis.SPELT`, `[3, 'lasts', 'runs', 'paced', 'puff', 'hissed']`. **On since 31 December, but for a Z at the end of a syllable.** Heard blind: 12 of 12 words in lines nobody can guess, 8 of 12 without; pairs two to two: V better twice, six last Zs worse ("S's sound like Z's"), so those keep what they had. The question: where is the narrow place, what lies in front of it, and do ours do the same? One table entry per sound and kind of voice is all ours have.

[M] measured here. People: 1,753 clips of single made-up adults (7,055 hisses). Ours: 80 clips of hiss lines (532), at the height of talk. Clips end at 12 kHz.

## The map (`hissmap.py`, `hissgap.py`, weighted: `hissweigh.py`) [M]
How often in 70 of our songs, per 1,000 sounds: S 46, DH 35, F 16, Z 15, H 13, V 11, SH 5, TH 3, CH 3, JH 2, ZH 0.

| | people | ours | |
|---|---|---|---|
| S, SH, CH: middle of the noise, level | S 6.1 (men), 8.6, 8.9 kHz; SH 4.1, 4.9, 5.5 | within 0.4 kHz and 4 dB | fine |
| S before "ee" and before "oo" | 8.2 and 7.8 kHz | one picture | small: rounded lips do little to it |
| Z that begins a word: voice, dB against the vowel | -11 -17 -21 -21 -16 | -20 -29 -31 -29 -24 | **"zoo" was "soo"** |
| V that begins a word | -8 -11 -14 -13 -7 | -11 -14 -17 -19 -17 | too little voice at both ends |
| Z V DH: length | 96, 86, 46 ms | 144, 122, 64 | too long; shorter ones did not help, see below |
| V: hiss against the vowel | -28 dB | -21 | too loud; 5 dB softer changed nothing |
| TH after a vowel: the voice stops | up to 57 ms after the hiss has begun | 20 ms before it | **TH was F** |
| S after a vowel: the voice stops | when the hiss is there | 20 ms before it | moving it cost words |
| H | -20 dB | -26 | heard 96 % of the time: left |
| CH, JH: colour from beginning to end | falls by 1 kHz | flat | rare: left |
| JH: voice in the hiss | almost none | -13 to -18 | rare: left |

**How voice and hiss share the pressure.** In people, one after the other: a Z begins with the voice, and within a third of its time the hiss has taken over. Before a pause the voice does not come back; before a vowel it returns in the last fifth. Ours had the middle of 2,304 made-up voices (`COURSE`), and a middle of voices that change over at different moments is one in which nothing changes over.

## `hissed`: two rules
1. Z, ZH and V take their voice from single people (`HISSED.voice` in `src/plan.js`).
2. The voice runs on into a TH (`HISSED.TH`: that share of the 60 ms in which the folds let go lies in the hiss).

| the recogniser [M] | radio | `hissed` |
|---|---|---|
| first letter Z ("zoo", "zip"), of 96 | 5 | 46 |
| first letter TH, of 288 on six fresh seeds | 169, as F 82 | 188, as F 43 |
| first letters S SH F V H CH JH, of 672 | 549 | 547 |
| 40 lines, ten breaths each, words right | 49.6 % | 48.9 (-0.7 ± 0.5) |
| 41 whole songs, five dice, words wrong | 33.8 ± 0.6 % | 33.8 ± 0.8 (+0.0 ± 0.3) |
| last Z before a rest ("knees", not "niece"), five breaths | 74 ± 2 % | 88 ± 2 |
| last Z inside a line, five breaths | 67 ± 3 % | 88 ± 1 |
| loudest hiss under the voice, 41 songs | -7.8 dB | -7.8 dB, none more than 0.3 louder |

So it mends two letters, Z at the end of a word as well (`twinheard.py`; an earlier count of "eyes" against "ice" in another line, 67 and 66 of 96, had not seen it), and in whole songs there is no difference larger than about half a point. The first version of this note said "35.4 % both ways" from a single run; one run moves by 3 points from other breath alone, so that said only "no large difference".

## Tried and left out [M]
- Z ZH V DH at people's length (0.7): Z a little better alone, +0.04 ± 0.02 nats worse in the 40 lines.
- The voice up to the edge of every hiss: first letters 602 to 588.
- A shorter TH: 48 to 35 of 96 at half its length.
- V and DH 5 dB softer: no difference.

## Open
- A last S is written as Z in half the cases ("niece": "knees"), with or without the part. In talk the vowel before it is shorter, but shortening ours did not mend it ([the vowel before a last consonant](vowel-before-the-end.md)).
- Above 12 kHz nothing is known here; the S of bright women has its peak at 10 kHz.
