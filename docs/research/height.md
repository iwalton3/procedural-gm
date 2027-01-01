# What people change when they go up, and when they go from speaking to singing

Measured on 2026-12-29 behind the wall of `typical-singing.md`: whoever wrote this page opened recordings and builds nothing. Numbers are pooled: median [lower quartile, upper quartile] over singers, one vote each, at least five. **[M]** measured on people, **[Y]** our yardstick tested on made-up sound, **[G]** a guess. Nobody has listened to anything built from this. All numbers: `height.json`.

**The question:** our voice is a mouth (seven resonances, fixed in Hz for a vowel) times folds (dB at partials 1 2 3 4 6 9 14, which go with the note), both learned from people who speak. Spoken it sounds natural, moved to the notes of a song "nasally/rubbery", "like a plugged nose". What do people change that this leaves out?

## In short
1. **The mouth does not stay where it is. Resonances 1 and 2 move with the note, 3 and 4 hardly do** [M, 9 women, 11 men]. In women 3/4 octave above their low note R1 of "ee" is at least 3 to 4 half steps higher, of "oo" 3, "eh" and "oh" 1 to 1.5, "ah" 0; R2 of "ee" falls by 2, of "oo" and "oh" rises by 1 to 1.5. Men do about half as much. All five vowels come nearer to each other. Our rules have R1 at -0.1 half steps an octave, for every vowel.
2. **Four numbers say most of what they share:** R1 is held softly over the note, R2 goes towards 1.5 kHz (part 3). That takes away 55% (women) and 66% (men) of the miss that singers have in common (dB squared, measuring taken off). A smaller throat, a steeper or flatter slope, or a band at 2.4 to 3.9 kHz do next to nothing.
3. **Louder is brighter, and ours hardly is** [M, in four sets of recordings: speech, two kinds of song, women and men]. 10 dB more: against partial 1 the 4th gains 3.5 to 5.5 dB, the 9th 5 to 8, and R1 rises by 0.4 to 0.9 half steps. Our rules: 1 to 3 dB, no more for the 9th than for the 4th, R1 -0.1. Singers get 8 (men) to 12 dB (women) louder in an octave, so this is missing most on high notes.
4. **A likely fault of ours: wide resonances on high notes come from our yardstick** [Y]. The shape without partials (`shape()` in `swap.py`) reads a resonance of 80 Hz near 500 Hz correctly up to 200 Hz, but 2.1 times too wide at 250, 2.6 times at 300, 4.3 times at 400. The rules learned from it make R1 1.6 times, R2 1.3 times, R3 1.5 times wider in an octave (`hi` in `space.json`), and the singer obeys. In men R2 does not get wider with the note at all [M]. A wide R1 is what our notes call the mark of a plugged nose, and at speaking pitch the rule is silent. That fits what was heard [G].
5. **Singing is much cleaner than speaking, at the same pitch and loudness** [M, 11 women, 12 men]. How alike one turn of the folds is to the next, men, 2 to 3.5 kHz: spoken .60, sung .87; 3.5 to 5 kHz .35 and .78; 5 to 8 kHz .14 and .51. Women .78 and .95, .58 and .89, .23 and .58. Breath learned from speaking people is too much for a held note.
6. **Singing is not more nasal, and its peaks are not sharper.** Beside R1 (+1 half step in women, +.3 in men) the mouth of the same person in the same sentence is the same.
7. **Most of the change is each singer's own.** The common rule brings the miss of women from 7.3 to 6.4 dB, their own changes, learned from other takes, to 4.8. So it needs dice, not only a mean.

## Who was measured
| Collection | Who | What | Licence |
|---|---|---|---|
| VocalSet | 9 women, 11 men, trained | scales, arpeggios, long notes on ee eh ah oh oo; soft, middle, loud. 14,500 notes read, 11,000 used | CC BY 4.0, https://doi.org/10.5281/zenodo.1203819 |
| RAVDESS | 24 actors, 23 of them also sing | the same two sentences spoken and sung, six moods, 9,061 vowels. The spoken part is new here: 208 MB | CC BY-NC-SA 4.0, https://doi.org/10.5281/zenodo.1188976 |
- "Low note": the tenth lowest of a hundred scale notes of a singer, near C4 in women (266 Hz) and C3 in men (130 Hz). Steps are octaves over it. Belting and breathy takes are left out. VocalSet singers are trained, mostly for the stage: pop singers may do less.

## 1. Resonances with height
Half steps against the low note, at the same loudness. **?**: cannot be known there, because the note is so near to R1 or over it that only one partial is left to tell. No number is better than a wrong one.

| R1 | low, Hz | +1/4 | +1/2 | +3/4 | +1 octave | +1 1/4 |
|---|---|---|---|---|---|---|
| women ee | 359 | 1.1 [.9, 1.3] | 2.0 [1.9, 3.9] | about 4 ? | ? | ? |
| women eh | 582 | .4 [-.1, .9] | .7 [0, 1.5] | 1.4 [.3, 1.6] | 1.8 [.9, 2.9] | 2.9 [2.0, 3.0] |
| women ah | 779 | -.5 [-.9, .5] | -.5 [-.8, .2] | -.3 [-1.5, .5] | -.3 [-1.3, 1.0] | .4 [-2.0, 1.2] |
| women oh | 611 | .8 [-.3, .8] | 1.0 [.1, 1.4] | 1.1 [.8, 2.8] | 1.8 [1.0, 2.7] | 3.1 [2.1, 3.5] |
| women oo | 382 | .9 [.8, 1.0] | 2.3 [1.4, 3.2] | 3.0 [2.5, 4.0] | ? | ? |
| men ee | 312 | -.1 [-.4, -.1] | .6 [.2, .9] | 1.8 [.9, 2.2] | 1.8 [.8, 2.2] | 3.0 [1.3, 4.2] |
| men eh | 494 | 0 [-.3, .4] | .5 [.4, .9] | 1.1 [.3, 1.3] | .7 [.1, 2.1] | 1.8 [.9, 2.4] |
| men ah | 651 | -.1 [-1.0, .2] | -.6 [-1.1, -.2] | -.9 [-1.1, -.3] | -.6 [-1.4, -.1] | -.5 [-1.3, -.1] |
| men oh | 475 | .2 [-.5, .5] | .9 [.4, 1.4] | 1.4 [.4, 1.9] | 1.0 [.3, 2.6] | 1.4 [.6, 2.6] |
| men oo | 353 | .2 [-.1, .9] | .4 [.2, 1.3] | 1.6 [1.1, 1.7] | 1.4 [1.1, 2.0] | 2.0 [1.4, 3.5] |

| R2 | low, Hz | +1/4 | +1/2 | +3/4 | +1 octave | +1 1/4 |
|---|---|---|---|---|---|---|
| women ee | 2328 | -.5 | -1.3 | -2.0 [-2.4, -1.9] | -2.7 [-3.1, -2.2] | -3.8 |
| women eh | 1824 | -.4 | 0 | -.3 [-.5, 0] | -.5 [-1.2, -.3] | -.4 |
| women ah | 1172 | -.5 | -.3 | .4 [.3, .8] | .5 [.3, .8] | 1.1 |
| women oh | 962 | .9 | 1.3 | 1.2 [1.1, 2.1] | 1.9 [1.4, 2.8] | 3.6 |
| women oo | 950 | .1 | .9 | 1.5 [1.4, 2.1] | 2.6 [2.2, 3.1] | 4.2 |
| men ee | 1881 | -.3 | -.3 | -.6 [-.7, -.3] | -.7 [-.8, -.3] | -1.0 |
| men eh | 1558 | -.3 | -.3 | -.6 [-1.1, -.2] | -.7 [-1.0, -.5] | -.6 |
| men ah | 1040 | 0 | -.5 | .2 [-.3, .4] | .1 [-.6, .4] | .9 |
| men oh | 847 | .1 | .8 | 1.2 [1.0, 1.6] | 1.9 [1.5, 2.4] | 2.4 |
| men oo | 849 | .4 | .3 | .5 [0, .9] | 1.1 [.7, 1.4] | 1.5 |
- **R3 and R4** stay within .6 half steps up to an octave, with one exception: R3 of "ee" goes down by .8 to .9 in both.
- **When R1 begins to follow the note:** early, not when the note arrives. In women "ee" and "oo" are 5 to 6 half steps over the note at the start and move at once; at +1/2 they are 1 to 2.5 over it. "eh" and "oh" begin about 9 to 12 half steps over the note and reach it at +1 1/4. "ah" stays put until the note is 2 half steps away. In men "ee" and "oo" begin when the note is some 10 half steps below.
- **Louder** at the same note, 10 dB: R1 +.4 [-.1, 1.0] in women, +.8 [.5, 1.0] in men; R2 to R4 within .3.
- **Widths.** In men R2 is as wide an octave up as at the bottom (made-up singers whose resonances get 1.6 times wider were told apart from those who do not). R1 of men may widen a little (up to 1.4 times). R3 of men probably does not. In women it cannot be told.

## 2. The folds
dB against partial 1, mouth taken off, change against the low note. The second number of a pair: as really sung, with the loudness that comes with height.

| partial | women +1/2 | +3/4 | +1 octave | men +1/2 | +3/4 | +1 octave |
|---|---|---|---|---|---|---|
| 2 | 2 / 3 | 2 / 2 | -2 / 0 | 2 / 3 | 3 / 5 | -3 / 0 |
| 3 | -2 / 0 | 1 / 2 | 2 / 7 | 1 / 4 | 3 / 7 | 0 / 2 |
| 4 | 5 / 7 | 3 / 6 | 1 / 6 | 5 / 8 | 5 / 8 | 1 / 7 |
| 6 | -1 / 2 | -1 / 2 | -4 / 3 | 6 / 7 | 5 / 10 | 1 / 8 |
| 9 | 2 / 7 | 2 / 5 | -1 / 6 | 8 / 12 | 6 / 12 | 1 / 7 |
| 14 | -3 / 1 | -5 / 0 | -5 / 1 | 2 / 4 | 1 / 6 | -3 / 2 |
- **By height alone there is no common course:** the quartiles lie 4 to 9 dB apart, mostly on both sides of zero. What is common comes with loudness. Men sing with a heavier voice up to 3/4 octave, then they fall back.
- **How loud:** 5.5 dB (women) and 3.5 (men) at +1/2, 7 and 6.7 at +3/4, 11.5 and 7.7 at an octave, always "sung at middle loudness".

| 10 dB louder, against partial 1 | 2 | 3 | 4 | 6 | 9 | 14 | R1 |
|---|---|---|---|---|---|---|---|
| scales, women / men | 1.2 / 2.8 | 2.4 / 5.2 | 3.5 / 5.4 | 4.4 / 5.7 | 6.8 / 6.4 | 4.6 / 7.6 | .4 / .8 |
| actors speaking | 2.5 / 1.5 | 4.2 / 2.9 | 4.7 / 4.0 | 4.0 / 4.9 | 5.6 / 4.8 | 6.2 / 5.5 | .6 / .5 |
| actors singing | 4.5 / 1.5 | 5.5 / 2.4 | 5.0 / 5.5 | 5.6 / 4.6 | 8.0 / 5.1 | 6.0 / 7.8 | .6 / .9 |
| our rules (`lo` and `ls`), at 130 / 220 Hz | -.2 / 1.5 | 1.0 / 3.9 | 1.1 / 2.7 | 2.0 / 2.6 | 1.6 / 3.2 | 1.9 / 2.4 | -.1 |
- Ours were learned from single sentences of a speech model, which are all about equally loud. That may be why [G].
- **An octave up at the same loudness, speaking** (actors): partials 2 to 14 lose 0 to 2 dB on the 1st in women, 2 to 4 in men. Singing: less than 1, except the 14th in men (-2.4).

## 3. The test
Mouth and folds of each singer from his notes up to .3 octaves over the low one, all vowels together, then the partials of all higher notes foretold with "mouth fixed in Hz, folds fixed to the partial". Miss: dB over all partials up to 8 kHz, the lower ones counting more. **Shared**: the median miss of all singers for each vowel, partial 1 to 9 and step, taken over all of these; that is the part a rule can mend. Every rule was learned from four fifths of the singers and tried on the others.

| | women: miss | shared | men: miss | shared |
|---|---|---|---|---|
| nothing changes | 7.26 | 5.01 | 6.80 | 3.62 |
| all resonances up alike (found: -.2 and 0 half steps an octave) | 7.20 | 5.02 | 6.83 | 3.63 |
| R1 up alike (3.3; 1.9) | 7.20 | 4.97 | 6.75 | 3.09 |
| R1 never under the note | 7.11 | 4.43 | 6.79 | 3.46 |
| folds steeper or flatter | 7.26 | 5.40 | 6.89 | 3.28 |
| first partial louder or softer (men -4.8 dB an octave) | 7.28 | 5.07 | 6.83 | 2.83 |
| 2.4 to 3.9 kHz (-3.3; -2.3 dB an octave) | 7.16 | 4.98 | 6.85 | 3.74 |
| folds, seven numbers by height | 7.01 | 4.85 | 6.85 | 2.46 |
| folds, seven numbers by loudness | 7.02 | 4.53 | 6.85 | 2.38 |
| **R1 softly over the note, R2 to a middle: 4 numbers** | **6.60** | **3.56** | **6.71** | **2.29** |
| the same + folds by loudness | 6.44 | 3.09 | 6.78 | 2.18 |
| R1 and R2 for each vowel: 10 numbers | 6.58 | 3.27 | 6.68 | 2.19 |
| the same + folds by loudness + two bands | 6.48 | 2.61 | 6.53 | 1.95 |
| R1 to R4 by vowel, folds, colour, widths: 42 numbers | 6.39 | 2.38 | 6.65 | 2.11 |
| what is left if nothing had changed (made up) [Y] | 4.60 | 1.58 | 4.03 | 1.08 |
| the changes of the singer himself, from other takes | 4.77 | | 5.38 | |
| another take of the same note | 5.41 | | 5.35 | |

**The rule with four numbers, for any vowel.** `f` the note, `f0` the note at which the mouth was learned (tested with the low note of the scales), `o` octaves between them, R1 and R2 the learned ones in Hz:
- R1' = R1 · ((R1^P + (k·f)^P) / (R1^P + (k·f0)^P))^(1/P). Women P = 5.8, k = 1.09. Men P = 1.8, k = .83.
- R2 goes a share of the way (in half steps) to a middle: .41·(o - .15) in women, .19·(o - .15) in men. The middle: 1490 Hz in women, 1470 in men (1.7 and 3.9 half steps over the mean R2 of these five vowels).
- An octave up this gives women "ee" R1 +7.7, "oo" +6.9, "eh" +2.0, "oh" +1.6, "ah" +.5 half steps; men "ee" +2.7, "oo" +2.2, "eh" and "oh" +1.4, "ah" +.9.
- By vowel, half steps an octave, ee eh ah oh oo: R1 women 9.3 2.8 .5 2.6 8.3, men 3.2 2.7 .6 2.9 2.5; R2 women -3.4 -1.0 .7 3.2 3.9, men -.5 -.5 .9 2.5 1.4.

**What is missed**, real minus foretold, dB against the whole voice, all vowels together (by vowel in `height.json`):

| Hz | women +1/4 | +1/2 | +3/4 | +1 | +1 1/4 | men +1/4 | +1/2 | +3/4 | +1 | +1 1/4 |
|---|---|---|---|---|---|---|---|---|---|---|
| 150-350 | 0 | 0 | ? | ? | ? | -2 | -3 | -6 | -1 | -3 |
| 350-600 | 0 | -1 | 0 | 0 | 0 | 0 | 0 | 0 | -1 | -1 |
| 600-900 | 1 | 2 | 1 | ? | 0 | 0 | 1 | 2 | 1 | 2 |
| 900-1300 | 2 | 5 | 0 | 0 | 1 | 0 | 1 | 2 | 3 | 5 |
| **1300-1800** | **4** | **7** | **5** | **6** | **6** | 1 | 2 | 2 | 3 | 3 |
| 1800-2400 | 1 | 2 | 1 | -1 | 3 | 0 | 1 | 2 | 5 | 3 |
| 2400-3100 | 2 | 1 | -1 | -4 | -4 | -2 | -2 | 1 | 4 | 2 |
| 3100-3900 | 3 | 3 | 0 | -5 | -8 | -2 | -3 | -4 | -3 | -2 |
| 3900-5000 | 1 | 2 | -1 | -3 | -7 | -2 | -1 | -1 | -1 | 0 |
| 5000-8000 | 2 | 3 | 1 | -1 | -1 | 1 | 0 | 2 | 1 | 1 |

| partial | women +1/4 | +1/2 | +3/4 | +1 | +1 1/4 | men +1/4 | +1/2 | +3/4 | +1 | +1 1/4 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | -1 | 0 | 0 | 0 | -1 | -5 | -6 | -1 | -3 |
| 2 | 1 | 2 | 0 | 0 | 1 | -1 | -1 | 0 | -1 | 1 |
| 3 | 1 | 5 | 6 | 6 | 5 | 0 | 0 | 1 | 1 | 2 |
| 4 | 3 | 7 | 6 | -1 | -5 | 1 | 0 | 1 | 3 | 5 |
| 6 | 1 | -1 | -2 | -4 | -9 | 0 | 0 | 3 | 4 | 2 |
| 9 | 3 | 4 | -1 | -3 | 1 | 2 | 2 | 1 | 4 | 1 |
| 14 | 1 | 1 | 0 | -1 | ? | 0 | -2 | -1 | -3 | -2 |
- Where nothing changes the same table stays within 1 dB, except over 3 kHz an octave up in women (+1 to +4) [Y].
- **Women have 4 to 7 dB more at 1.3 to 1.8 kHz than foretold, in every vowel, from the first quarter octave on.** After R1 and R2 are moved a gap of about 5 dB an octave is left there. The valley between the resonances fills up. I do not know why.
- "ee" of women, an octave up: partial 1 is 4 dB stronger and everything over 2.4 kHz 8 to 15 dB weaker than foretold, because a fixed R1 stays below the note and lets the 1st partial fall.
- **Folds that go with the partial are not proven here.** Letting them stay in Hz foretells women better (6.82, shared 4.58) and men slightly worse (7.03, 3.68).

## 4. Speaking against singing, the same person and sentence
| at the same pitch and loudness (within 2 half steps, 3 dB, or by a fit) | women (11) | men (12) |
|---|---|---|
| R1, half steps | +1.0 [.6, 1.1] | +.3 [0, .5] |
| the same with the length of the vowel taken out | +.5 [.4, .8] | +.1 [-.2, .2] |
| R2, R3, R4 | +.2, +.3, 0 | 0, +.1, 0 |
| beginning of "by": R1, R2 | +.9, -.5 | +1.3, -1.3 |
| "door": R1, R3 | +1.5, +1.1 | +.6, +.5 |
| how far vowels lie apart, sung / spoken | .96 [.88, 1.01] | 1.03 [.98, 1.05] |
| how far peaks stand out, 200-1000 / 1000-2400 / 2400-4000 Hz, dB | -.8, +.1, -.1 | -.2, -.2, 0 |
| level at 900-1300 / 1800-2400 / 5000-8000 Hz, dB | +1.8, -2.9, -2.4 | +1.9, -1.0, -1.4 |
| nose: level at 230-310 Hz against R1, dB | -.2 [-.3, .1] | -1.0 [-1.3, -.1] |
| nose: level near 1 kHz against R1, dB | +3.8 [1.1, 4.5] | +1.4 [0, 2.7] |
| folds, partials 2 / 3 / 4 / 6 / 9 / 14 against 1, dB | +1.7 -.1 -.5 -3.2 -1.6 -4.8 | -1.5 +.8 -.2 -.3 -.7 -1.3 |
| NG less its vowel, loudness, spoken / sung, dB | -.6 / -.8 | -1.9 / -3.2 |
| NG less its vowel, 2.5-5 kHz, spoken / sung, dB | -15 / -14 | -13 / -16 |
| turn like the next, 1-2 / 2-3.5 / 3.5-5 / 5-8 kHz, spoken | .92 .78 .58 .23 | .75 .60 .35 .14 |
| the same, sung | .99 .95 .89 .58 | .96 .87 .78 .51 |
| difference of pairs like in pitch and loudness | .02 .06 .08 .16 | .14 .20 .26 .24 |
| the same, only vowels whose pitch hardly moves (6 women, 9 men) | .01 .02 0 .10 | .10 .11 .22 .23 |
- **Longer is more open:** twice as long goes with R1 +.3 to +.5 and R2 -.3 half steps. A good part of "singing" is only that vowels have time to arrive.
- More near 1 kHz is R1 and R2 of open vowels, not a nose: a nose would also add at 250 Hz, and there is less.
- **The way into and out of a vowel is a share of it, not a fixed time.** Vowels of .2 to .32 s, distance from their middle at 10, 30, 70, 90% (dB; two moments of a standing sound differ by about 3): spoken 8.0, 4.6, 4.8, 7.9; sung 6.4, 3.7, 4.1, 6.5. Shorter vowels have nearly the same. The sung vowel begins and ends nearer to its middle: it is a flat plateau with short slopes.
- There is no M or N in the two sentences, only NG.

## 5. Inside a long held note
VocalSet, notes of 2 to 6 s, 6 to 8 singers a cell. How much it moves (spread), women / men:

| | slower than 1 Hz | 1 to 3 Hz | 3 to 8 Hz, straight | 3 to 8 Hz, with vibrato | first third to last third |
|---|---|---|---|---|---|
| R1, half steps | .18 / .21 | .11 / .11 | .12 / .09 | .55 / .23 | .26 / .48 |
| R2 | .12 / .16 | .11 / .09 | .12 / .08 | .33 / .23 | .27 / .46 |
| R3 | .18 / .12 | .13 / .09 | .12 / .06 | .31 / .15 | .32 / .32 |
| loudness, dB | .6 / .6 | .4 / .3 | .3 / .3 | 1.3 / .7 | 1.2 / 1.0 |
| slope, dB for each doubling | .5 / .4 | .3 / .1 | .3 / .2 | 1.1 / .3 | .8 / 1.1 |
- So: a slow drift of a quarter to half a half step over the note, a wander of .2 below 1 Hz, half of that up to 3 Hz, and with vibrato everything sways along. Small. Soft notes move most in loudness (.8 dB) and slope.
- "With vibrato": the loud takes, which mostly have it. Read from the partials on both sides of a resonance; a partial that changes for another reason counts too, so take the numbers over 3 Hz as the most it can be.
- Noise alone would read .01 to .05. A true .3 reads .2 to .27, in R1 of women .15 to .2 [Y]: add a fifth, for R1 of women a half.

## What to try [G]
1. Set the pitch rule for the widths to zero (`hi`, numbers 7 to 13) and hear the same line again. It costs nothing, and it is silent at speaking pitch, like the fault.
2. The rule for R1 and R2 of part 3, with a spread between singers: quartiles are about half of the median away.
3. Loudness: the table of part 2 instead of `lo` for the treble, and 8 to 12 dB for an octave.
4. Less breath and less irregular turns in held notes than the speakers have.

## How far to trust it
**The method** (`tools/typical/height.py`). Partials of every note at eight turns (`same.py`). For each singer one fit over all notes: seven resonances with widths for each vowel, one colour in Hz for person and microphone, folds at seven partials, which change with height and loudness, and resonances 1 to 4 that may move every quarter octave. A straight slope of the folds cannot be told from the colour, only its changes.

**On singers who never were** (another formula, extra resonances and holes, bumps of 2 dB, scatter of 3.4 dB, on the very notes of the real ones, three times): half of the singers lie within

| half steps | +1/4 | +1/2 | +3/4 | +1 | +1 1/4 |
|---|---|---|---|---|---|
| R1 women ee / oo | .4 / .4 | .8 / .5 | 1.3 / .8 | 1.6 / 1.4 | 2.1 / 1.7 |
| R1 women eh ah oh | .2-.3 | .3-.5 | .4-.5 | .5-.6 | .2-.6 |
| R1 men | .2-.4 | .1-.6 | .2-.5 | .3-.5 | .3-.5 |
| R2, R3, R4, all | .1-.2 | .1-.3 | .1-.3 | .1-.3 | .1-.4 |
- **R1 of women's "ee" and "oo" is read too low when the note is near it**, by 1.5 to 3 half steps from an octave on. So the movement there is at least what the rule says.
- Folds: half of the singers within 1 to 3 dB, the median within 1 up to an octave; from an octave and a quarter on up to 2 dB off (women too low, men too high).
- Speaking against singing where nothing differs (every other vowel called "sung"): resonances within .1 half steps, folds within .8 dB. Widths drift by .3 doublings even there, so no width is given in part 4.
- **The yardstick for widths** (`height.py yardstick`): how many times too wide R1 / R2 / R3 of 80, 100 and 150 Hz come out: at 150 Hz 1.1 / 1.1 / 1.1, 200: 1.1 / 1.0 / 1.1, 250: 2.1 / 1.3 / 1.1, 300: 2.6 / 2.0 / 1.0, 400: 4.3 / 2.8 / 1.3. That `space.py` compares its formula with such shapes without blurring the formula in the same way was read in the code, not tried.

**Uncertain:** the actors move R1 by next to nothing with height at the same loudness (-.1 to +.2 an octave), the trained singers by 2 to 9 half steps. Their notes stay far under R1 (women near 350 Hz, R1 from 490), and there the rule also asks for little; but untrained singers may simply do less. "Alike from turn to turn" falls when the pitch glides, and speech glides: the row with calm vowels is the fair one, and it has few women. The sentences are acted. Speaking and singing were recorded in different files: a different distance to the microphone would show in the treble. Men over G4 and women over E5 are hardly here.

Scripts: `tools/typical/height.py`, `height_speech.py`, `height_show.py`, `height_held.py`.
