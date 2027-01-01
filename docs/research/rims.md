# The edges of a phrase

1 January 2027. In a blind test of our mended mouth (`beside.md`) every losing clip had "excessive fade in and out at the beginning and ends of vocal activity", once the mended one too. What do people do where a voice begins, stops and goes on, and what does ours do?

**In short.** Ours went silent where people only get softer. Three holes: a mouth that shuts (P T K B D G, in the middle of a phrase as well as at its end), the end of an open last vowel, and the first 40 ms of a phrase. They are filled by one law for all voices. The judge of speech likes it better by .07, four times as much as anything in `beside.md`; a recogniser hears about as many words. `utter(.., { beside: { rims: true } })`.

**Heard on 1 January 2027, blind:** against the mouth of the network 4 : 0 (Deep twice, Bright, Soft), which had "something strange going on with phasing" and "an almost strange frequency waver". Against our mouth without it 0 : 1 and two draws: Deep lost one text ("understandable but something strange is going on with it", cause not known yet), Warm and Bright were "effectively identical". So Bright, Soft and Deep have it, Warm stays as it was, and **the last network is gone from the pages**.

## Where the holes were
People: 3,697 clips of made-up readers, 11,438 edges; ours and the network: 180 clips, the same reading. Median dB against the vowels of the phrase (`experiments/reader/rims.py`, `shuts.py`).

| | people | mended | with `rims` | network |
|---|---|---|---|---|
| last T, 20 / 40 ms after the vowel | -37 / -44 | -58 / -63 | -33 / -38 | -39 / -49 |
| last P, 20 / 40 | -37 / -48 | -58 / -67 | -35 / -41 | -43 / -52 |
| last K, 20 / 40 | -44 / -49 | -58 / -66 | -32 / -39 | -45 / -54 |
| last B D G, 20 / 40 / 60 / 80 | -21 / -19 / -19 / -21 | -37 / -33 / -36 / -35 | -17 / -16 / -19 / -23 | -29 / -22 / -25 / -28 |
| open last vowel, 20 / 40 / 60 / 80 | -36 / -43 / -49 / -55 | -65 / -93 / -98 / -98 | -45 / -49 / -52 / -56 | -60 / -91 / -97 / -97 |
| first T, 60 / 40 / 20 before the vowel | -14 / -12 / -11 | -25 / -21 / -26 | -15 / -13 / -17 | -14 / -9 / -13 |
| first vowel, 0 / 20 after it begins | -15 / 0 | -23 / -5 | -20 / 0 | -20 / -1 |

Inside a phrase, between two vowels, everything under 900 Hz, 10 / 30 / 50 ms after the mouth shut (other texts, 300 clips):

| | people | mended | with `rims` |
|---|---|---|---|
| B D G, man | -8 / -13 / -16 | -21 / -32 / -38 | -9 / -11 / -16 |
| B D G, warm | -9 / -17 / -31 | -23 / -32 / -42 | -10 / -15 / -27 |
| B D G, high | -11 / -24 / -38 | -22 / -32 / -42 | -10 / -17 / -30 |
| P T K, man | -16 / -30 / -38 | -31 / -53 / -42 | -21 / -32 / -36 |
| P T K, warm | -24 / -41 / -45 | -36 / -57 / -54 | -26 / -36 / -37 |
| P T K, high | -26 / -42 / -48 | -39 / -57 / -55 | -28 / -37 / -39 |

- **It is the voice, not breath:** over 900 Hz people are at -55 to -68 dB as soon as the mouth is shut. The folds go on swinging until the pressure behind the closure stops them, in a man longest.
- **It is not the mark of the codec** through which those readers went: our clips once through the same codec kept their holes (-53, -63 behind a T).

## Which code made them
- **`stepped()`** (and `louder()` before it): the reading asks -13 to -25 dB of a stop, and that was taken off the voice behind shut lips too, which the plan makes soft already. 30 ms after the mouth shut a man's B D G lie at -20 dB without the reading's loudness and at -29 with it, his P T K at -35 and -50 (people -13 and -30); women the same.
- **The plan itself** for the rest, 2 to 7 dB: its voice in a closed mouth sinks sooner than people's. `holds` and `cut` are innocent: they work before the mouth shuts.
- **The end of the last phone ends the sound:** nothing was left in the room.
- **A singer's attack:** a phrase grew for up to 90 ms (`firm`), heard most in the bright voice: -7.1 dB at 5 ms, people -2.5.
- **P T K of `beside` are 7 dB softer than people's.** Right inside a phrase, where nobody liked them louder; the first one of a phrase lacked 10 to 14 dB.

## The law (`RIMS` in `src/speak.js`)
t: 10 ms since the mouth shut. `fades`: what the plan has for the size of a throat already (2.4 for a man, 7 and 8 for women), so there is no number for a kind of voice.

- **B D G:** -7 - .13 · fades · t² dB: slowly at first, then faster, as the pressure rises.
- **P T K:** -10 - (4 + 1.2 · fades) · t dB, down to -38 - 1.2 · fades.
- **Air:** every sound leaves a tail of 31 dB less, which loses 2 dB in 10 ms under 2 kHz and 5 over it.
- **Edges:** a phrase is at its full strength at once; its first P T K are 11 dB louder than inside; the last B D G open as loudly as the plan makes them.

## Counts
Same reading in all ways. The numbers of the law came from people and were looked at on 120 texts; the 100 and the 30 below were not used for it.

| | clips | words wrong: mended | `rims` | network | surprise: mended | `rims` | network |
|---|---|---|---|---|---|---|---|
| 100 texts never used | 300 | 9.5 % | **8.7** | 4.9 | 1.593 | **1.525** (-.068 ± .010) | 1.308 |
| the 30 texts of `small-reader.md` | 90 | 3.5 | 3.7 | 1.5 | 1.547 | 1.510 (-.037 ± .018) | 1.259 |
| 60 texts it was looked at on | 180 | 8.5 | 8.7 | 4.2 | 1.659 | 1.591 (-.069 ± .013) | 1.311 |

- **Words:** in the first row 57 mended, 35 broken (counted one step before the last: gain at most 24 instead of 36 dB, 8.8 %); the other two rows lose 2 and 4 words. So: no harm, and a gain that is not certain. The last two rows are of that earlier step too.
- **Surprise by part** (third row): air alone -.046 ± .010, the shut mouth -.009 ± .011, the edges -.007 ± .008. The judge hardly cares for the shut mouth, although that is where ours was furthest from people.
- The network is still ahead by .22. What it has is the colour of sounds beside each other (`beside.md`), not their edges.

## Songs
`experiments/reader/rims-sung.mjs`, the radio's singers as they are, behind the last vowel of a line: no reading is laid on them, so the largest part of the hole cannot be there. B D G are right (-21 to -31, -22, -15 after 20, 40, 60 ms), open vowels of women die away over 200 ms. **Two small ones are left:** P T K are 8 to 10 dB too deep while the mouth is shut (-47 after 20 ms, people who talk -37 to -44), and a man's open vowel stops dead after 80 ms (-59, -83, -125). The echo of a song lies over both. Nothing built.

## Open
- P T K of women are 6 to 9 dB too loud late in the closure: that is the air, which fills everything alike.
- Behind an open last vowel ours is still 9 dB too soft after 20 ms.
- A first DH of the bright voice ("the") comes in 15 dB too softly. The loudness of the DH is not the reason.
- First P and K, and a first F, were too rare in 60 texts to be compared.
