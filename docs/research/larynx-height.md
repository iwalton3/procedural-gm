# What a lifted larynx changes in a voice, and what the light register changes

Measured on 2026-12-28 on an open corpus: one performer sang the same syllables with a neutral, a high and a low larynx. Nobody has listened to anything built from this. Only differences stand here, no absolute value: "×1.05" is 5% higher than in the other posture, for the same vowel, note and register. R1 to R5: resonances. All numbers: `larynx-height.json`.

## In short
1. **At the same note the larynx leaves the first two questions alone.** Where the fundamental is and how far the overtones are apart is the note, nothing else. It changes the third: where in the harmonics the energy goes.
2. **From neutral to high, everything rises by about 5%:** R1 ×1.05, R2 ×1.05, R3 ×1.05, upper resonances ×1.01 to 1.03. That is small. Women against men in published tables: ×1.15 to 1.18. So lifting the larynx took this performer about a third of the way.
3. **From neutral to low is much more:** R1 ×.92, R2 ×.84, R3 ×.92, R4 ×.89, R5 ×.88. Low to high: 1.15, 1.26, 1.15, 1.14, 1.18.
4. **An even shortening fits better than a shorter throat.** One number for the whole tube explains 62 to 85% in chest voice, only the throat 46 to 77%, whatever tube is used. Our `larynx` (SHARES) moves R2 least; here R2 moves most, above all in aa, ao, ah, uh, uw, o when the larynx goes down. No length explains that part: tongue or lips move too.
5. **The larynx hardly changes the folds.** 1st partial against 2nd, 3rd, 4th: within 1.3 dB in chest voice, which is the error of the yardstick. With a high larynx partials 6 to 12 are 1 to 4 dB stronger.
6. **The register changes the folds, and much more:** in head voice the 1st partial gains 4 to 5 dB on the 2nd, 5 to 8 on the 3rd, 9 to 12 on the 4th, 8 to 11 on the 8th (A3 against C#4).
7. **The two add up, they do not replace each other.** From low to high the larynx does nearly the same to R1, R2 and R4 in both registers, and less to R3 and R5 in head voice. A falsetto with a high larynx is still a falsetto: its resonances rise by 6 to 21%, its strong 1st partial stays.
8. **What is seen in a spectrogram:** the group of resonances between 2.5 and 4.5 kHz ends 3% higher with a high larynx and 8% lower with a low one. Between low and high two places change a lot: 1.5 to 2.1 kHz, where R2 moves in (6 to 17 dB), and 3.6 to 4.4 kHz, where the low group has ended (up to 21 dB). Below 700 Hz it is 5 dB at most.

**What this says about "something is still missing" [guess]:** in this performer the larynx is the smaller half. A voice that stays a man in falsetto keeps the folds of head voice (point 6), and no larynx setting touches them. The best setting so far (larynx 1.454) already raises R1 to R3 by about 18, 15 and 20%, which is the whole way from low to high here, three to four times the way from neutral to high. Two things to try: let R1 to R3 rise together (`size`), not by SHARES; and give a falsetto back its partials 3 to 8.

## 1. Resonances
Median of pairs: the same take, place, vowel and note in two postures. "all": the median over 16 vowels. iy to ax: English; a i u e o: Japanese syllables.

**Full register, A2 to A3** (160 to 675 pairs for each vowel)

| | high / neutral: R1 R2 R3 R4 R5 | low / neutral | high / low |
|---|---|---|---|
| iy | .98 1.07 1.04 1.01 1.02 | 1.01 .84 .90 .91 .83 | .97 1.27 1.15 1.11 1.22 |
| ih | 1.10 1.02 1.05 1.02 1.02 | .95 .85 .90 .90 .86 | 1.15 1.20 1.15 1.14 1.18 |
| eh | 1.06 1.04 1.06 .99 1.05 | .96 .87 .92 .89 .89 | 1.10 1.19 1.15 1.10 1.17 |
| ae | 1.02 1.06 1.04 .98 1.07 | .93 .91 .92 .90 .91 | 1.10 1.17 1.13 1.09 1.17 |
| aa | 1.03 1.05 1.07 1.01 1.05 | .89 .80 .96 .89 .92 | 1.16 1.31 1.12 1.15 1.13 |
| ao | 1.05 1.07 1.04 1.04 1.02 | .81 .78 .94 .86 .89 | 1.28 1.37 1.11 1.20 1.15 |
| ah | 1.03 1.04 1.07 1.01 1.04 | .91 .81 .96 .89 .92 | 1.13 1.27 1.12 1.14 1.14 |
| uh | 1.09 1.04 1.05 1.05 1.05 | .87 .82 .91 .87 .88 | 1.24 1.25 1.15 1.20 1.19 |
| uw | 1.07 1.10 1.02 1.02 1.04 | .92 .85 .87 .88 .87 | 1.17 1.29 1.18 1.15 1.19 |
| er | 1.08 1.04 1.06 1.02 1.03 | .87 .86 .89 .89 .87 | 1.22 1.21 1.18 1.16 1.18 |
| ax | 1.08 1.04 1.07 1.01 1.02 | .92 .83 .93 .87 .90 | 1.18 1.26 1.16 1.15 1.14 |
| a | 1.04 1.04 1.04 .98 1.02 | .94 .80 .97 .92 .91 | 1.11 1.31 1.08 1.05 1.12 |
| i | .98 1.11 1.04 .99 1.02 | .98 .84 .92 .93 .82 | 1.01 1.32 1.14 1.08 1.24 |
| u | 1.08 1.07 1.03 .99 1.07 | .90 .87 .86 .88 .85 | 1.20 1.22 1.18 1.13 1.25 |
| e | 1.05 1.06 1.04 1.02 1.02 | .96 .88 .91 .92 .85 | 1.09 1.20 1.14 1.11 1.20 |
| o | 1.04 .98 1.08 1.03 1.01 | .81 .77 .93 .87 .86 | 1.28 1.27 1.16 1.19 1.17 |
| **all** | **1.05 1.05 1.05 1.01 1.03** | **.92 .84 .92 .89 .88** | **1.15 1.26 1.15 1.14 1.18** |

**Light register, E4 and F#4** (50 to 261 pairs), all vowels: high / neutral 1.06 1.02 1.05 1.07 1.05; low / neutral .88 .85 .98 .95 .98; high / low 1.21 1.21 1.06 1.12 1.07.

- Half of the takes of one vowel lie within ±.05 (R1), ±.035 (R2), ±.025 (R3), ±.04 (R4), ±.05 (R5) of its median.
- Lower notes (A2 to E3) and higher ones (F#3 to A3) give the same within .03, only R5 with a high larynx does not (1.05 and 1.01).
- **R1 of iy and i does not move with the larynx.** R2 of o does not rise with a high one.
- R6 cannot be trusted.

**One number for the length** (R1 to R4; how much of the distance from "no change" is explained)

| | even | only the throat, SHARES | only the throat, published shapes | throat and mouth apart |
|---|---|---|---|---|
| high / neutral, full | length ×.96, 62% | throat ×.92, 52% | ×.94, 46% | throat ×.98, mouth ×.94, 65% |
| low / neutral, full | ×1.12, 81% | ×1.28, 75% | ×1.22, 70% | 1.14 and 1.12, 80% |
| high / low, full | ×.86, 85% | ×.72, 77% | ×.72, 77% | .86 and .85, 84% |
| high / low, light | ×.88, 76% | ×.76, 68% | ×.78, 67% | .86 and .88, 75% |

- A larynx tube that keeps its length changes nothing. With R1 to R3 alone the order is the same.
- Left over with the throat alone, low against neutral, %: R2 of aa ao ah ax uh uw a u o -11 to -19, front vowels -5 to +3; R1 of ao and o -9 and -12, of iy, i and a +7 to +10.
- Which vowels move more in R2 and R3 is partly as in SHARES (correlation .3 to .7 for low against high). For R1 it is not.

**Against published numbers** (two men, X-ray, `female-voice.md` [16])

| | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| high / neutral: theirs, ours | 1.06 and 1.13, **1.05** | 1.07 and 1.11, **1.05** | 1.02 and 1.14, **1.05** | 1.03, **1.01** |
| high / low: theirs, ours | 1.24 and 1.29, **1.15** | 1.27 and 1.29, **1.26** | 1.11 and 1.12, **1.15** | 1.17, **1.14** |

Three people now show the same: about 5 to 10% up from neutral, R2 most over the whole way. Different here: R1 moves less.

## 2. The folds: partials with the resonances taken out
dB, partial against the 1st, median over 16 vowels. In brackets how far the middle half of the vowels spreads.

| | 2nd | 3rd | 4th | 5th | 6th | 7th | 8th | 9th | 10th | 11th | 12th |
|---|---|---|---|---|---|---|---|---|---|---|---|
| high - neutral, full, A2 to A3 | +.2 (.9) | -.1 (.7) | +.2 (.9) | +1.1 | +1.3 | +2.3 | +1.9 (.6) | +3.2 | +3.1 | +3.6 | +3.7 |
| low - neutral, full | +.6 (.4) | +1.1 (.6) | +.5 (.6) | +.8 | +.6 | +1.6 | +.9 (1.5) | +1.5 | +1.0 | +1.2 | +1.8 |
| high - low, full | -.2 | -1.3 | -.6 | +.6 | +.6 | +.8 | +1.2 | +1.7 | +2.2 | +2.0 | +2.0 |
| high - neutral, light, E4 F#4 | +.9 | +1.5 | +1.0 | +2.1 | +3.1 | +4.6 | +4.6 | ? | ? | ? | ? |
| low - neutral, light | -3.9 | +2.0 | +.1 | +1.6 | +2.2 | +4.1 | +5.1 | ? | ? | ? | ? |

- No pressing with the high larynx: the 1st partial keeps its place.
- The -3.9 is doubtful. As heard, the 2nd partial does not differ; it comes out of the sum because R1 lies nearer to it.

**Light against full register**, 1st partial against the others. The corpus has **no note in both registers** (full: A2 to A3, light: C#4 to F#4, neutral E4 to A4), so these are the two nearest notes, four semitones apart. In brackets: one slope over all notes for both, the most it can be.

| | 2nd | 3rd | 4th | 8th |
|---|---|---|---|---|
| high larynx, C#4 against A3 | -4.5 (-6.7) | -8.3 (-16) | -12.3 (-16) | -10.6 (-18) |
| low larynx, C#4 against A3 | -5.3 (-6.2) | -5.0 (-9) | -8.9 (-9) | -8.2 (-12) |
| neutral, E4 against A3 | -3.5 | -15 | -11 | -14 |

As heard: 0 to .5 kHz +4 to +6 dB, 1 to 2 kHz -1 to -2 dB.

## 3. As seen in a spectrogram
dB against all of the voice, median over 16 vowels, same note.

| kHz | 0-.5 | .5-1 | 1-2 | 2-3 | 3-4.5 | 4.5-7 | 7-10 |
|---|---|---|---|---|---|---|---|
| high - neutral, full | -1.0 | 0 | +1.4 | +1.8 | **+4.0** | +1.5 | +1.5 |
| low - neutral, full | -.1 | +.5 | +.8 | +2.3 | +.6 | -.3 | -1.5 |
| high - low, full | -.5 | -.6 | +.9 | +.5 | **+2.8** | +1.6 | +2.7 |
| high - neutral, light | -1.2 | -.2 | +1.6 | -.4 | +1.5 | -1.7 | +.1 |
| low - neutral, light | 0 | +.1 | 0 | +1.1 | **-4.8** | +.7 | +3.6 |
| high - low, light | -1.2 | -.8 | +1.4 | -1.5 | **+6.9** | -2.8 | -3.5 |

Single partials, high - neutral: at A2 the first five lose 1 to 2 dB, the 6th to the 23rd gain 2 to 5; at A3 the first three lose 1 to 2, from the 8th on +2 to +6. High - low, two places: 1.5 to 2.1 kHz (A2: 14th to 16th partial, E3: 10th to 12th, A3: 8th to 10th, E4: 5th and 6th) gains 4 to 15 dB, because R2 rises into it; 3.6 to 4.4 kHz (E3: 22nd to 24th, A3: 17th to 20th, E4: 11th and 12th) gains 7 to 16 dB, because the low group has ended there. The first four partials change by 5 dB at most.

## 4. Do resonances 3, 4 and 5 bunch with a low larynx?
Yes, in the full register. R3 to R5 are ×.82 as far apart as with a neutral larynx, while all resonances together fall to ×.88 to .92. With a high larynx they do not spread: ×.99, R4 comes nearer to R3 (.89) and goes away from R5 (1.13). In the light register: low ×.97, high ×1.04. R4 is the least certain of the three.

Without any fit: the upper end of the group, 15 dB below its top, lies ×1.03 (high), ×.92 (low), ×1.11 (high against low); light register ×1.03, .95, 1.08.

## 5. Widths and noise
- Width of R1 and R2, full register: high ×.92 and 1.13, low ×.74 and .82. A low larynx makes them narrower. R3 cannot be told: the yardstick is wrong by up to 2 times there. In the light register no width can be told.
- Partials over the noise between them, full register, dB: high -1.3 (0 to 1 kHz), 0, +.9, +.5, +.5, +.8 (7 to 10 kHz). Low: +1.1, +2.1, +1.7, +2.6, +.4, 0. So the low larynx is a little cleaner. No breathiness comes or goes with the larynx.

## 6. Consonants
How far the noise has to be stretched to lie on the other one, full / light register. The spread over random halves of the takes is ±.01.

| | high / neutral, below 4 kHz | above 4 kHz | low / neutral, below 4 kHz | above 4 kHz |
|---|---|---|---|---|
| S | 1.02 / 1.01 | 1.07 / 1.03 | .94 / .93 | 1.01 / .99 |
| SH | 1.04 / 1.04 | 1.06 / 1.04 | .92 / .92 | 1.00 / 1.00 |
| T | 1.02 / 1.00 | 1.01 / 1.00 | .93 / .93 | 1.00 / 1.00 |
| K | 1.04 / 1.01 | 1.01 / 1.01 | .97 / .89 | 1.00 / 1.00 |
| H | 1.05 / 1.11 | - | .91 / ? | - |

**The hiss above 4 kHz belongs to the mouth and stays.** What lies below 4 kHz moves with the throat, as the vowels do. H is a whispered vowel and moves with it. Only S and SH shine 3 to 7% higher with a high larynx.

## 7. From a falsetto with a low larynx to one with a high larynx
E4 and F#4: R1 ×1.21, R2 ×1.21 (back vowels 1.26), R3 ×1.06 (back 1.10, front 1.03), R4 ×1.12, R5 ×1.07; 3 to 4.5 kHz +7 dB, 4.5 to 10 kHz -3 dB; 1st partial -1 dB against the whole; folds otherwise as they were. The same in the full register: 1.15 1.26 1.15 1.14 1.18, 3 to 4.5 kHz +3 dB.

## How far to trust it
**The method.** Partials are read at 256 points for each cycle. All vowels, notes, postures and registers are fitted at once: five resonances for each vowel, one source for each posture and register, one room for everything. Then every single vowel again, 37 000 of them, and pairs of the same take.

**The yardstick on our own singer** (`clear`, size 1.1, `ring` and `hollow` off), where the truth is in the source. Error of ratios in %, middle vowel:

| setting | notes | R1 | R2 | R3 | R4 | R5 | source, partials 2 to 8, dB |
|---|---|---|---|---|---|---|---|
| larynx 1.2 | A2-E3 | .4 | .4 | 2.5 | 3.7 | 2.7 | 0 to -.4 |
| | F#3-A3 | .5 | .6 | 2.4 | 4.0 | 1.9 | -.1 to -1.2 |
| | C#4-F#4 | .8 | .7 | 1.3 | .7 | 4.5 | -.2 to -2.2 |
| | A4 | .6 | .4 | 1.3 | 2.4 | 5.9 | -.2 to -2.7 |
| larynx .85 | A2-E3 | .3 | .3 | 2.0 | 1.0 | .5 | 0 to .2 |
| | C#4-F#4 | 1.0 | .4 | 1.1 | 2.5 | 2.1 | -.4 to 1.3 |
| | A4 | 2 (worst 11) | 1.2 | 3 (worst 17) | 5.8 | 1.3 | -1.7 to 1.3 |
| light 2.6 to 5.6 | A2-A3 | .5 | .2 | .1 | .2 | .1 | -2.1 to .7 |
| root 5 | all | .7 | .2 | .1 | .1 | .2 | -2.1 to .9 |
| crown even | A2-A3 | .2 | .1 | .1 | **9** | **16** | 0 to -1.1 |
| size ×1.15 | A2-A3 | 1.2 | 1.1 | **9** | **27** | **14** | .5 to -3.1 |

- R1 and R2: good to 1% up to F#4. From A4 on do not trust R1 and R3 of single vowels.
- **R4 and R5 can change places** when everything moves by 15%. In the recordings the end of the group without a fit agrees with the direction of R4 and R5, but their second digit means nothing.
- Source: partials 2 to 4 to about 1.5 dB, 5 to 8 to about 2 dB, above that and in the light register up to 4 dB.
- Repeated from four beginnings: full register the same within 1%. Light register: two of four ended with an R1 that is wrong by its looks (the 2nd partial 10 dB stronger than the 1st) and fitted worse. The best one is used. With ten random halves of the takes the ratios move by .2 to 1.1%.
- In the light register R1 rose and fell with the note as the 2nd partial does. Our own singer does not show that, so it is probably the singer, but it may be the method.

**One performer.** Another person may lift the larynx further or hold the tongue differently. Neutral, high and low are the performer's words; nobody measured the larynx. Pauses show the same noise in all three, so the same room and microphone.

**Open:** a note sung in both registers; slides; whether the ear notices 5%; men and women side by side (branch `measure-women`).

## Source
wik_wav, singing corpus, 2026, v1.1.0, https://huggingface.co/datasets/wik-wav/lem-singing-corpus, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed: only measured, nothing else; no recording and no absolute value of it is in this project. Read: `utau/train-00000-of-00001.parquet`, 9065 takes, original recordings. The synthetic part of the corpus was not used. The method is built on nothing from the repository.

Scripts: `tools/typical/larynx_read.py`, `larynx_ours.mjs`, `larynx_fit.py`, `larynx_sure.py`, `larynx_tables.py`, `larynx_tube.mjs`. Published throat shapes: Story 2008, https://pmc.ncbi.nlm.nih.gov/articles/PMC2377017.
