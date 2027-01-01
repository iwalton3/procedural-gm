# Consonants that arrive

Branch `clear-speech`, 2026-12-27. Listeners heard "keep rate after six" for "cheap rate", and "ate" for "rate". So every consonant of English was tried in rhyming words ("the cheap again"), and those that were broken were repaired one number at a time. Nothing here was measured on a recording. **Nobody has listened yet.**

## In short
1. **Most were too short, for one reason:** before a short note every consonant was cut to as little as 58% of its length ("consonants hurry"). F, L, R, W, SH and all clusters went with it. Now they give way only when the vowel would lose its share.
2. **F, TH and V were also 8 to 10 dB too soft, K and G before AA and O had the wrong colour, and CH needs a longer silence and a shorter noise, not a longer one.**
3. In 64 English songs of the radio, sung alone, a recognizer that does not know the words finds 46% of them, before 40%; letters wrong 31%, before 37%. Better in 49 songs, worse in 9.
4. Syllables that drop out: 11 of 4958 are more than 6 dB under the middle one of their song (before 51), none more than 10 dB (before 5).
5. The price: three consonants before a quick note (`street` within a quarter of a second) are heard less than before, because the vowel before them now keeps its part.

## How it was tried
- `experiments/singing/letters.mjs` and `letters.py`: 163 words with 22 consonants at the beginning, 17 at the end and 41 clusters; six people, `clear` and `natural`; long notes, short ones (.23 s from vowel to vowel, the quick end of the radio's songs) and speaking pace, at three heights; three ways of singing: `radio` (as the voice is, `says: true`), `styled` (with `says: true`) and `typical: true`. The recognizer has to choose among all words that rhyme, as people do in a rhyme test. Chance is 2 to 5%.
- **Is it us or the recognizer?** `yardstick.mjs` sings the same words with another synthesizer: the circuit and the consonant tables printed in Klatt 1980. People named 95% of the consonants that he made with them. His timing rules were not printed, so the timing is mine, and a low number there can also be my fault. A high one shows that the recognizer can hear this sound from a machine at these heights: F, S, L, R, W, ST. What fails in both, TH, DH, Z, KR, KW, says little about us.
- "The snay" is written "thus nay": a first S or T that sticks to the word before counts as heard. Without that S looked much worse than it is (31 instead of 84).

## Before and after
Percent heard as itself, all ways and lengths together. In a band: a song 4 dB under the voice; what it plays at that moment moves these numbers by 5 to 15 (B, tried again at other moments: 35 → 30).

| | Klatt | beginning | in a band | taken for | Klatt | end | in a band | taken for |
|---|---|---|---|---|---|---|---|---|
| CH | 0 | 32 → **59** | 18 → 27 | T 17, S 17 | 17 | 59 → **98** | 35 → 49 |  |
| JH | 22 | 38 → **67** | 6 → 6 | G 17, D 6 | 44 | 31 → **61** | 4 → 7 | CH 13, D 10 |
| SH | 81 | 75 → **81** | 36 → 52 | S 7, CH 5 | 11 | 70 → **62** | 52 → 58 | CH 27, S 11 |
| K | 52 | 28 → **65** | 15 → 18 | T 25 | 83 | 43 → **59** | 21 → 23 | S 33 |
| G | 41 | 30 → **75** | 24 → 23 | D 11, L 6 | 22 | 36 → **44** | 26 → 19 | JH 31, K 13 |
| T | 93 | 97 → **100** | 83 → 94 |  | 100 | 95 → **94** | 51 → 49 |  |
| P | 59 | 69 → **83** | 33 → 49 | HH 9, S 6 | 50 | 84 → **93** | 14 → 22 |  |
| B | 37 | 86 → **92** | 51 → 31 | T 6 | 44 | 68 → **76** | 26 → 14 | V 6, D 6 |
| D | 67 | 86 → **96** | 27 → 34 |  | 33 | 73 → **81** | 31 → 28 | T 14 |
| F | 100 | 23 → **75** | 7 → 57 | T 10, TH 7 | 72 | 70 → **70** | 35 → 46 | V 28 |
| V | 4 | 20 → **62** | 15 → 25 | W 17, T 7 | 44 | 80 → **73** | 28 → 41 | F 14, S 13 |
| TH | 0 | 22 → **35** | 6 → 9 | F 30, S 19 | 0 | 25 → **17** | 4 → 1 | S 61, F 10 |
| DH | 0 | 22 → **23** | 4 → 4 | S 26, V 25 || | | |
| S | 100 | 84 → **96** | 52 → 83 |  | 100 | 76 → **100** | 62 → 81 |  |
| Z | 7 | 13 → **25** | 0 → 0 | S 63, T 8 | 0 | 0 → **0** | 0 → 0 | S 100 |
| HH | 74 | 90 → **99** | 58 → 67 |  || | | |
| L | 100 | 41 → **76** | 23 → 44 | HH 9, T 6 | 100 | 91 → **88** | 69 → 75 |  |
| R | 100 | 51 → **83** | 31 → 41 | L 11 || | | |
| W | 81 | 48 → **73** | 19 → 31 | L 16 || | | |
| Y | 78 | 54 → **59** | 50 → 54 | L 25, T 7 || | | |
| M | 70 | 54 → **57** | 36 → 45 | L 23, N 10 | 78 | 37 → **40** | 20 → 19 | N 49, L 10 |
| N | 52 | 77 → **86** | 48 → 52 | L 12 | 94 | 86 → **93** | 61 → 70 | L 7 |
| all | 55 | 52 → **71** | 29 → 39 |  | 53 | 60 → **68** | 32 → 35 |  |

- **Clusters at the beginning**, all 41 → 50, from the best change to the worst: GL 5 → 52, TR 49 → 82, GR 9 → 41, BL 28 → 56, SKR 6 → 32, SK 68 → 93, SL 67 → 89, KL 18 → 40, FL 19 → 36, PL 41 → 56, THR 35 → 48, SP 51 → 61, FR 23 → 29, ST 85 → 87, BR 69 → 71, PR 42 → 43, KR 2 → 3, TW 99 → 100, SW 56 → 56, KW 2 → 2, SHR 40 → 38, DR 47 → 44, SPR 22 → 19, SN 91 → 84, SM 38 → 26, SPL 29 → 15, STR 74 → 58.
- **At the end**, all 42 → 59: FT 15 → 74, ST 56 → 98, NK 43 → 81, KT 15 → 52, TS 35 → 59, SP 31 → 50, DZ 83 → 96, NT 85 → 94, LT 41 → 50, NZ 91 → 100, ND 9 → 7, MP 9 → 7, KS 17 → 13, PS 59 → 37.
- By length of note, beginnings / clusters, `radio`: long 81 / 59, short 78 / 41, speaking pace 66 / 50 (before 68 / 51, 46 / 30, 39 / 37).

## What was changed, and why
All of it is in `SAYS` (`src/styles.js`) and does nothing for a voice that does not ask (`tools/same-voices.mjs`: 30 lines, 0 differ; 688 more with every phoneme, 0 differ).

| what | why | what it did |
|---|---|---|
| `leave`: a vowel keeps 45% of its note and 80 ms; clusters shrink first, then all alike. No other hurry | the old rule shortened by the speed alone, room or no room | all beginnings 47 -> 62, SH 32 -> 98, P 64 -> 86 (while trying, without the other changes) |
| lengths, `times`: S 152 ms, SH 162, F 144, V 85, Z 105, L W Y 66, M 70 | singers S 152, SH 140, F 140 (`typical-singing.md` 3 and 6); speech: voiceless 171, voiced 102 [2] | F, L, R, W, Y |
| `edge`: a hiss comes in 30 ms and goes in 20, not 55 and 40 | of a short S only the middle was left | V 59 -> 74, S 78 -> 86 |
| F 7 dB louder, V 8, TH DH Z 3.5 | F and V are 17 dB under the vowel, TH 18, S 10 [2]; ours were F 27, TH 29, the noise of V 35, S 14. S was **not** made louder | V 27 -> 59 |
| CH: silence 90 ms instead of 57, noise 102 instead of 132 | an affricate has a longer silence, a shorter noise and a sudden beginning [3] | CH 34 -> 71 |
| K and G: burst near 1.5 kHz before AA, O and R; narrower before E and I | it lies at the second resonance before /a/, at the third before /i/ [4]; ours was at 2.8 kHz everywhere | K 33 -> 50, then 66 -> 79 |
| G burst 22 ms instead of 11 | longest of the three voiced stops (from memory, Klatt 1975) | G 54 -> 69, GL 38 -> 57, GR 32 -> 54 |
| P and B: a flat, faint burst | only the bypass is used in [1]: no resonance. Ours had a peak at 1 kHz, like a K | SPR 6 -> 32, PL 57 -> 69 |
| `air`: longer breath in TR, KL, PL, TW; none in the first of two stops at the end ("six") | the voice begins later before R L W [5]; such a stop has no release of its own | TR, KT, TS up; PS down |
| Z: more voice. JH longer and louder | it was taken for S; as CH | Z 13 -> 23, JH 52 -> 69 |
| the soft start of a phrase is never longer than its syllable | "an", "in" at the start of a phrase were 11 dB down | dropouts over 10 dB 4 -> 0 |

The numbers in the last column come from different steps, with fewer singers and an earlier `leave`, so they do not add up to the big table.

## Does it still sing?
48 songs, 3078 vowels, 2348 noises (`experiments/singing/kept.mjs`):

| | before | now |
|---|---|---|
| vowels begin | on the note | the same, 0.0 ms apart |
| pitch inside them | | within 1 cent in 95% |
| shortest 2% / 10% / middle vowel, ms | 74 / 136 / 327 | 95 / 114 / 321 |
| vowels under 60 ms; stressed ones under 90 ms | 0.7%; 2.8% | 0.0%; 0.3% |
| the voice sounds, of a phrase (people 80%) | 80% | 80% |
| hisses and bursts against the middle vowel, loudest 20 ms: middle / 90% / 99%, dB | -5.7 / 0.2 / 3.2 | -5.6 / 0.4 / 3.1 |

## Still bad
- **Three consonants in a hurry.** STR 74 -> 58, SPL 29 -> 15, and in the band 33 -> 13. With 38% and 60 ms for the vowel STR was at 82, but then about 45 syllables dropped out instead of 11. In whole songs the two did equally well.
- **M** (57, at the end 40) is taken for L and N. Tried without success: quicker opening, longer nose, other resonances, longer.
- **SH at the end** (70 -> 62, taken for CH), **P S** (59 -> 37), **S N, S M** a little lower. K at the end of quick words passes for S.
- **G at the end**, **D R** (44) and **-ND, -MP**: the last consonant is heard, the voice in it or the lips are not.
- CH at speaking pace (.18 s from vowel to vowel) is lost: 6%. In 60 songs of the radio 2% of the steps are quicker than .21 s.

## Where the recognizer disagrees
- **With phonetics.** Lips leave the tongue free, so M, B, P, F should lean on the vowel (a review asked for it): M fell from 56 to 24. A vowel after M should be nasal for longer: 56 to 37. A slow beginning should make a hiss SH and not CH: at the end of words 65 to 38, because it leaves a gap before the noise. None of these was taken over.
- **With the singers.** Their silence before CH is 38 ms [22, 44] (39 cases), the recognizer wants 90. Their L hardly cuts a hole (10 ms), the recognizer likes it 80 ms long. L got 66.
- **With itself.** -TS and TR rose when the breath went by phonetics, PS fell. Phonetics decided.

## Sources
[1] Klatt 1980, *Software for a cascade/parallel formant synthesizer*, tables II, III and p. 990: https://www.fon.hum.uva.nl/david/ba_shs/2009/klatt-1980.pdf. [2] Jongman, Wayland, Wong 1998, *Acoustic characteristics of English fricatives: I. Static cues*, tables 1 to 3: https://zenodo.org/records/3733338. [3] van Heuven 1987, *Reversal of the rise time cue in the affricate fricative contrast*, only an excerpt read: https://hdl.handle.net/1887/2559. [4] Stevens and Blumstein 1978, as told by others, not opened. [5] Klatt 1975, abstract only: https://pubmed.ncbi.nlm.nih.gov/1207100/.

`TYPICAL` itself is unchanged, because `listening/voice4` is made from it (31 dry clips of voice2 to voice4 are bit for bit what `main` renders with the same fix to the fades in `manners()`). `typical: true` now means `CLEARLY`, which is `TYPICAL` with these consonants.
