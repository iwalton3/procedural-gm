# The puff of a stop at the beginning of a word

30 December 2026, branch `consonants-how`. Part `puff` of `globalThis.SPELT`, `[3, 'lasts', 'runs', 'puff']`, with or without `paced`. **On since the same evening**, with `paced`: blind, four pairs of songs of four went to the two together; in lines nobody can guess as many words arrived as before (7 and 8 of 12). What a listener found by feeling and looking: a thin spike; noise of the room in front of the cut (P none, "a bassy puff that goes all the way back to the lungs", T and D a tiny bright one, K the open mouth); then breath through the whole mouth, whose stripes run into the vowel; D is a T whose voice is there at once; and the mouth does not wait for the voice.

## People (1,856 stops of 18 made-up adults, `puffs.py`) [M]
dB of a region against the vowel, all voices:

| | 775 Hz | 1.2 kHz | 2.4 | 3.2 | 4 | 5 | 6.3 | 9.2 | voice back |
|---|---|---|---|---|---|---|---|---|---|
| P after 1.5 ms | -29 | -33 | -34 | -36 | -37 | -39 | -39 | -38 | 35 ms |
| 8 ms | -33 | -34 | -40 | -42 | -43 | -46 | -46 | -48 | |
| 35 ms | -29 | **-23** | -33 | -33 | -32 | -34 | -37 | -41 | |
| T after 1.5 | -33 | -32 | -32 | -32 | -31 | -29 | -28 | -32 | 66 |
| 8 | -37 | -38 | -36 | -34 | -31 | -24 | **-20** | -21 | |
| 50 | -35 | -36 | -28 | -30 | -29 | -28 | -29 | -33 | |
| K after 1.5 | -30 | -26 | **-19** | **-19** | -27 | -28 | -31 | -31 | 65 |
| 18 | -30 | -33 | -32 | -28 | -30 | -31 | -31 | -31 | |
| D after 4 | -29 | -31 | -29 | -30 | -27 | -23 | **-21** | -22 | 13 |
| G after 1.5 | -31 | -25 | -22 | -32 | -34 | -32 | -35 | -33 | 17 |

- The three steps are there in all six sounds. D is T, G is K, B is P for as long as there is no voice.
- Stripes (second and third resonance over the valleys beside them): P 9 dB, T 3, K 2, for there the hiss lies over them.
- The breath of P is strongest at 1.2 kHz before every vowel, not at the resonances of the vowel: the windpipe [G].
- **Ours:** no spike, T soft at first (-28 dB at 6.3 kHz after 8 ms), K without a hump, D without hiss (-37 at 6.3), P 5 to 10 dB too loud over 2.4 kHz in its first 12 ms, and the mouth stood still until the voice came.

## What it does
`PUFF` in `src/hiss.js`, by the place and not by the sound: 9 to 11 numbers for lips, tip, back before front and other vowels, and P before L (whose tongue hisses at its side at once), the middle of the room for the three kinds, and 8 shared ones. Three people kept aside, dB off over all regions and times: the first form of these rules 6.0, the table that is used now 9.6, the middles of the other fifteen 5.2 (`puffit.py`; the numbers were then set by hand so that ours come out as theirs).
- Spike and hiss are painted in slices of 6 ms and cut sharp where the mouth opens; the breath is made where H is made, through our real mouth, with resonances half as wide again (stripes 12.7 dB without that, 9.9 with it).
- After P T K the mouth goes from the release on where it goes after B D G (`early` in `mouthIn`): the second resonance of "ta" runs from 2190 to 1650 Hz within 60 ms before the voice, as in "da". Whispered, the two differ in the breath only.
- When the voice comes is as before. T before R is left to `runs`.

## What the recogniser says
**First letters,** five words that differ in nothing else (pan tan can ban dan), sung by 12 singers, right of 48 each (`trunks.mjs`; the last numbers were chosen on these):

| | P | T | K | B | D | all |
|---|---|---|---|---|---|---|
| radio | 81 % | 65 | 92 | 75 | 44 | 71 |
| `puff` | 75 | 65 | 92 | 92 | 50 | 75 |
| `paced` | 81 | 52 | 92 | 88 | 48 | 72 |
| both | 79 | 79 | 83 | 92 | 65 | **80** |

**Other lines:** forty that nobody can guess, as the radio times them, 36 → 37 % of the words, with `paced` 50 → 51 (error 1.5): no large difference. 41 songs, one run each, words wrong 40.2 → 39.7, with `paced` 35.1 → 35.4: no large difference; one run moves by 3 points from other breath alone, so less than that cannot be told. (`paced` itself, 40 to 35, is large enough.)
**Drunk and trunk, flunk and plunk** (48 each):

| written | radio | `puff` | `paced` | both |
|---|---|---|---|---|
| TR as TR / DR | 37 / 3 | 38 / 3 | 34 / 6 | 34 / 6 |
| DR as DR | 28 | 30 | 30 | 35 |
| PL as PL / CL | 26 / 16 | 23 / 20 | 30 / 12 | 33 / 10 |
| FL as FL | 34 | 32 | 36 | 37 |

**`puff` does not mend TR heard as DR.** In people the noise of the two is the same for 65 ms, broad from 2.4 to 9 kHz; what differs is the voice, 116 ms after the release in "trunk" and 44 in "drunk". Ours comes after 58, with `paced` 74. With people's soft noise in that short time TR was written DR 14 times of 48 instead of 3, so ours keeps its harder T. Only time would mend it.

## What did not hold
- Being nearer to people is not being understood better: with their numbers as measured, P and T were a K more often (17 and 18 of 48, radio 5 and 5). What helped: P with its breath at 1.2 kHz, T with a hard beginning and a hiss that dies faster than people's (`sags`), as our time for it is shorter.
- P is still a K 12 times of 48. K gets nothing from it, and with `paced` it is a little less sure.

## Must not
Loudest hiss of a song: -7.7 dB under the voice as before (middle of 41); louder by over 1 dB in one, a very soft one (-15.5 to -9.3). Without the switch everything is bit for bit what it was.
