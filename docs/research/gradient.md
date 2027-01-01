# Stops whose pressure runs out: last ones, and a T inside a word

30 and 31 December 2026, branch `consonants-how`. Part `gradient` of `globalThis.SPELT`, `[3, 'lasts', 'runs', 'paced', 'puff', 'gradient']`. **On since 31 December:** heard blind it won four pairs of four, and 8 of 9 words against 3 in lines nobody can guess. A listener about the radio with `paced` and [`puff`](puff.md): "The Ts sound like generic noise bursts, the "pressure gradient" is not there", and "Potting is missing the middle t".

## Last stops (`gradients.py`; 18 made-up adults, half singers) [M]
From the moment the mouth opens, dB over 700 Hz against the vowel, and the middle of the noise in kHz:

| | 0 | 5 | 10 | 20 | 30 | 40 | 50 | 60 | 75 ms |
|---|---|---|---|---|---|---|---|---|---|
| T, people (473) | -18, 3.3 | -15, 5.9 | -15, 6.2 | -16, 5.8 | -18, 5.1 | -21, 4.2 | -25, 3.5 | -27, 2.8 | -33, 2.1 |
| T, ours | -26, 4.1 | -26, 4.4 | -26, 5.4 | -26, 5.9 | -27, 5.6 | -29, 5.0 | -31, 4.5 | -33, 3.9 | -37, 3.5 |
| T, `gradient` | -19, 6.1 | -18, 7.1 | -18, 7.2 | -20, 6.9 | -20, 5.9 | -23, 4.9 | -25, 3.9 | -30, 3.7 | -36, 3.4 |
| K, people (165) | -12, 2.0 | -18, 2.1 | -23, 2.3 | -23, 2.4 | -24, 2.5 | -25, 2.4 | -26, 2.2 | -29, 2.0 | -32, 1.9 |
| P, people (129) | -23, 1.6 | -30, 1.7 | -32, 1.7 | -30, 1.6 | -31, 1.5 | -35, 1.4 | -39, 1.3 | -43, 1.3 | -50, 1.4 |

- That is the gradient: a spike with everything in it, hiss that stands for 15 to 20 ms, then falls faster and faster, 19 dB within 75 ms, and **its colour sinks from 6 to 2 kHz**. Ours fell by 6 dB in 50 ms and kept its colour: a generic burst.
- The hiss itself does not get darker. It dies, and the breath through the mouth behind it is what remains. The loudest moment of a T lies 5 to 20 ms after the spike, seldom later. After S it is darker (4 to 5 kHz) and gone in 50 ms.
- K has its strongest moment in the spike, then a level hiss for 50 ms. P has hardly anything after it.

## A T inside a word, or before a vowel (`middles.py`; 1,004 in ten lines, quick to slow) [M]

| | a burst | the voice falls | shut | voice back |
|---|---|---|---|---|
| before a heavy vowel ("guitar", "hotel") | **79 to 96 %** | 36 to 46 dB | 47 to 72 ms | 44 to 93 ms |
| before a light one ("potting", "water") | 25 to 36 % | 8 to 11 | 10 | |
| at the end, before a light word ("left it") quick / slow | 21 / 58 % | 7 / 30 | 13 / 21 | 4 / 14 |

- **Ours made a tap of all of them inside a word, "guitar" and "hotel" too:** a fault. The voice fell by 5 to 10 dB, there was no burst at any speed.
- In light ones a tap is right for people who talk. Over a band nothing is left of it, so with `gradient` ours are what a third of them do: shut for 30 ms, a small burst, the voice back after 10. In quick lines (under 140 ms from vowel to vowel) it stays a tap.

## What was built
`LET_GO` in `src/hiss.js`: the places of `puff` once more for a last P T K, with a spike, hiss that sags with the square of the time, breath that grows as the mouth opens and dies when the lungs let go. 2 dB softer than people's in T, for our note sinks before its end; tied to the vowel by `finish` as before. Last B D G stay as they were. `inside()` in `src/plan.js`: whole stops before heavy vowels, short ones before light ones. T before a word with a vowel ("left it"): 3 dB softer (ours -11 dB over 3 kHz, people -19). A P before a vowel gets 6 dB more spike: in "pear", heard as "hair", spike and breath lay no higher than the band.

## What the recogniser says

| last letter of shop shot shock (48 each) | P | T | K |
|---|---|---|---|
| radio | 52 % | 73 | 96 |
| `gradient` | 56 | **83** | 92 |

Fourteen lines full of middle Ts: 12 → 20 of 64 of those words ("hotels" 0 → 4 of 4; "potting" stays 0 of 4, an odd word for it), other words 93 → 96 of 156. Forty lines, ten breaths each, 49.6 → 50.7 % (+1.1 ± 0.5 over breaths, ± 1.3 over lines). 41 songs, five dice, 33.8 → 33.4 % wrong (-0.4 ± 0.5): no difference that can be told from chance. ("35.4 → 34.7" stood here from a single run, and one run moves by 3 points.) The numbers of the last T were chosen on the shop/shot/shock words.

**On other words** ("wrote" or "rode", "back" or "bag", `twinheard.py`, five breaths), before a rest: last T 30 ± 2 → 51 ± 4 % (+21 ± 4), **last K 78 ± 2 → 61 ± 4 (-17 ± 3)**, P 100 both; inside a line T +5 ± 2, K +0 ± 2. The loss of K was only 96 → 92 on "shock", and passed over.

**What decided it:** breath that is there at once made T a K or D (65 %); breath that grows with the opening is what sinks the colour as in people, and is heard best.

## Must not
Loudest hiss of a song: -7.8 dB as before, no song of 41 louder by over 1 dB. Without the switch bit for bit the same.
Open: last B D G; `other()` of the listening lines sang "water" as two words until now, so earlier pages had whole Ts there; songs never had.

## Last T and D under the drums (`underhits.mjs`, 31 December 2026) [M]
The question: "the shaker in the background masks the subtle Ts". 835 last Ts and 658 last Ds in 70 songs, at 4 to 10 kHz, the loudest 10 ms of the sound against the band at that moment.

- Half have some hit within 40 ms before to 25 ms after. **Hats and shakers hardly cover any**: 1 of 70 measured Ts, and the middle one stands 11 dB over the band.
- Snares and claps can: near one (130 ms before to 25 after) 26 of 138 Ts lie under the band, 7 by more than 6 dB, and 28 and 14 of 100 Ds. The Ts are mostly "it" and "at" (19 of 26; the others "night", "start", "don't"), whose T is weak anyway; the Ds are in full words (25 of 28: "end", "good", "bread").
- 20 ms earlier: 26 stay 26. 6 dB louder: 7 left. With `gradient`: 27.
- The recogniser gains nothing from 6 dB more (the letter likelier than none in 16 of 25 covered Ts and 14 of 24 Ds, before and after) and loses nothing when those Ts are taken away, so no part was built. It hears badly through a band, and the louder T was made in the voice stem.
- The line that the remark was about has not changed: "wrote" 10 dB under the band, "late" 3 (`masked.mjs note`). If it is heard again, a T or D that is louder in full words only, where a snare covers it, would touch 7 Ts and 25 Ds in 70 songs.
