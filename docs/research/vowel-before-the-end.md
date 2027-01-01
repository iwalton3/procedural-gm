# Does the vowel before a last consonant tell which one it is?

31 December 2026, branch `consonants-how`. "Niece" or "knees", "wrote" or "rode". **Answer: it helps people, ours do about a third of it, and doing more brought no words back. No part was built.**

[M] measured here. People: 21 made-up adults of a speech model, half of them singing or very slow, each saying "I said niece again, I said niece" and the same with "knees", twelve pairs (489 clips; none left out because a machine could not tell them apart). Ours: three singers, notes of 200 to 1,400 ms. No study of sung English was found; in speech the ratio of vowel to consonant is known to stay about the same at every speed, and the difference to be largest before a pause ([Luce and Charles-Luce 1985](https://www.acsu.buffalo.edu/~luce/pdfs/1985-Luce&Charles-Luce.pdf)).

## The vowel (`vowelends.py`, `voweltwins.py`) [M]

| voiceless against voiced | people | ours |
|---|---|---|
| vowel, before a pause | 148 and 216 ms, **times 0.65** | times 0.88 |
| vowel, before a vowel | 116 and 156 ms, times 0.74 | times 0.89 |
| S against Z alone, before a pause | 0.67 | 0.92 |
| the voice falls from -3 to -15 dB in, before a pause | 64 and 115 ms | 61 and 150 |
| voice 40 ms into the consonant | -41 and -25 dB | -51 and -24 |

- **Not only in quick syllables.** Among the slowest (276 and 422 ms) it is still times 0.66. Ours are like people up to 300 ms for vowel and consonant together, and lose it above: times 0.94 and 0.95 where the vowel is over 700 ms.
- **What nobody here can say:** whether it holds in a note of a second. These people never held a vowel longer than half a second. The middle note with such an ending in our songs is 500 ms inside a line, 700 to 800 before a rest.
- The glide of "price" and "prize" lies 45 to 55 ms before the voice stops in both, for men. Only the held part before it is shorter. Ours turn at 60 ms: right. (Women's resonances could not be read at these pitches.)

## What it is worth (`twinheard.py`, `vowelswap.py`, `vowelcross.py`) [M]
Is the true word likelier than its twin, for the recogniser; last word, voiceless and voiced, right in %:

| people | |
|---|---|
| as they are | 99, 91 |
| with the length of the twin's vowel | 95, 75 |
| with the whole vowel of the twin | 86, 71 |
| with the consonant of the twin | **44, 29** |

The consonant decides. The length matters mostly one way: a short "knees" becomes "niece", a long "niece" stays one.

Ours, the same three breaths of every word for every way (2,160 words each), voiceless and voiced:

| | radio | `gradient` | `hissed` | `nosed` | all three |
|---|---|---|---|---|---|
| all of them | 78.5 | 79.5 | 81.0 | 77.9 | 82.0 |
| S, Z inside a line | 64, 66 | 62, 65 | 64, **88** | 65, 64 | 64, 90 |
| S, Z before a rest | 61, 72 | 59, 70 | 61, **86** | 57, 68 | 57, 90 |
| T, D inside a line | 50, 98 | 56, 99 | 50, 98 | 49, 99 | 53, 99 |
| T, D before a rest | 30, 100 | **53**, 100 | 30, 100 | 30, 100 | 50, 100 |
| K, G before a rest | 80, 94 | **62**, 96 | 80, 94 | 82, 96 | 63, 97 |
| P, F before a rest | 100, 99 | 100, 99 | 100, 99 | 100, 97 | 100, 97 |

- The parts that wait do more for these pairs than the vowel does: `hissed` for Z (+14 ± 1 before a rest, +22 ± 2 inside a line, five breaths), `gradient` for a last T (+21 ± 4 before a rest).
- **`gradient` costs the last K before a rest** ("back", "pick": 78 ± 2 to 61 ± 4 % with five breaths, -17 ± 3). Its K could go back to the radio's if the ear hears "bag".
- S and T are the weak ones, P and F are fine. At every note length alike, so it is not the long note.

- The line around the word counts for much: a real person's whole "wrote", put into our line, is taken for "rode" in 8 of 12 cases. So these numbers compare versions of ours; they are no measure of how bad a T is.

## Tried: the vowel ends sooner (`clipped`, not kept) [M]
Before a rest vowel and consonant together end sooner, by 30 % of the vowel and 160 ms at most, and the rest begins earlier; inside a line the time goes to the consonant (S F times 1.3, P T K shut 30 ms longer, 130 at most).

| | radio | `clipped` |
|---|---|---|
| pairs before a rest, five breaths: T | 30 ± 2 % | 37 ± 2 (+7 ± 2) |
| K | 78 ± 2 | 85 ± 3 (+7 ± 4) |
| S | 58 ± 3 | 60 ± 1 (+2 ± 4) |
| pairs inside a line: S | 59 ± 4 | 65 ± 2 (+6 ± 4) |
| 40 lines, ten breaths each, words right | 49.6 % | 49.6 (+0.0 ± 0.5) |
| 41 songs, five dice, words wrong | 33.8 ± 0.6 % | 34.1 ± 0.9 (+0.3 ± 0.7) |
| 41 songs with `nosed`, `gradient`, `hissed` | 34.9 ± 0.8 % | 34.8 ± 0.6 (-0.1 ± 0.6 against those three) |

Cutting by 45 % instead of 30 gave no more. So T and K gain a little where nothing but the last sound can tell, S does not, and where words stand in a line nothing larger than about a point can be there. Every phrase that ends in S T P K F would end up to 160 ms sooner, for no word gained. The listener has taken a last sound for its twin once in 23 rows since 29 December ("said": "set"), and four times in eight lines before `paced` and `puff`.

## Open
Only an ear can say whether a shorter vowel sounds more like a person, words aside.

## How much of a number is chance [M]
- **41 songs, one run: 3 points.** The same radio, five dice for breath and folds: 32.0 to 35.0 % wrong. Use `diced.py`: five dice, the same for every way, the error beside the mean.
- **40 lines, one breath: 47 to 53 %** (ten breaths of the radio; spread 1.7), and the difference between two ways that do not differ went from -3.0 to +1.8. With three or four breaths, as in these notes until now, a difference has an error of about one point, and `heard-well.py` prints it honestly (0.4 to 1.3 over lines, 0.5 over ten breaths): anything under 2 points there was never a finding.
- **All three waiting parts together are heard a little worse than the radio in songs: +1.1 ± 0.6 points.** `hissed` alone +0.0 ± 0.3, `gradient` alone -0.4 ± 0.5. Not certain, less than two errors.
