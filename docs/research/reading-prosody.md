# The reading voice: folds, pacing, consonants

**In short.** The folds of ours stayed the same however loud it got: `effort` mends that (A). The pacing is that of a person, only quick, because the page always asks for a quick one (B). Of the consonants S, SH and F are furthest off, and `level` alone mends most of S and SH; songs do not have that fault (C). `effort`, and `level` for the voices with the network's mouth, are options and off.

# A. What the folds do while somebody reads, and ours do not

31 December 2026. A listener about the reading voices: "Vocal cord levels probably needs some work for these as it's a little constrained at times." Measured beside single made-up readers; the repair, `effort`, is an option of `utter()` and **off**. Nobody has compared it by ear yet.

**Answer: the loudness was only a volume knob.** When people get softer, their first partial stands out and their breath stays behind; ours got softer and stayed the same.

## How
`residual.mjs` has our voice say what one reader said, with that reader's lengths, tune and loudness, as the page does it (78 readers, 26 texts; Soft beside the 26 warm ones). `folds.py` reads every vowel in both: the first partial against the second and against the strongest near the first resonance, 2 to 5 kHz against what lies under 1 kHz, the share that is no partial, how unlike one turn of the folds is to its neighbours. All of that hangs on the vowel as well, so what counts is how it **changes** within one person, vowel taken off. 243 other readers say the same as the 78.

## For 10 dB less, dB more
| | men | Deep | with `effort` | warm | Warm | with | Soft | with | high | Bright | with |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1st over 2nd partial | 4.5, 5.3 | 1.5 | **3.7** | 5.8, 6.1 | 1.1 | **6.3** | 3.6 | **5.2** | 4.2, 3.3 | 1.2 | **1.9** |
| 1st over the strongest near the first resonance | 7.4, 8.3 | 5.0 | **6.2** | 6.7, 7.6 | .7 | **6.1** | 4.5 | **5.2** | 6.7, 5.9 | 2.5 | **1.1** |
| breath, 1 to 2 kHz | 3.4, 3.9 | 2.6 | **4.3** | 5.6, 6.6 | 1.7 | **4.6** | 1.9 | **3.7** | 7.7, 6.9 | 1.3 | **3.5** |

(People: the 78, the 243. Errors .4 to 1.7, largest in high voices. Bright gains nothing in the second row; see below.)
- **Pitch:** an octave up the first partial gains 11 to 12 dB in warm people (Warm 7, with `effort` 10), 3 to 8 in high ones (Bright 1, 2), next to nothing in men.
- **At the end of a breath**, last third of the last vowel: people 2.2 to 4.3 dB more first partial and 3.5 to 5.9 more breath than in the middle, ours .5 to 1.2 (Soft 3.3) and .9 to 2.6; with `effort` 2.4 to 5.4 and 2.4 to 3.6.
- **Going the person's way**, vowel by vowel (correlation of the first partial): Deep .36 to .47, Warm .54 to .60, Soft .55 to .59, Bright .45 to .48.
- **Not the cause:** `glare` (these voices do not go through it: Deep and Bright without it are the same); a voice too pressed on the whole (all four within the spread of single people, Soft .8 of it on the pressed side); the slope over 2 to 5 kHz, which hardly moves with loudness in anybody.

## Why
1. `utter()` turned the reading's loudness up and down when the sound was finished.
2. `rounder()` in `src/pulse-voice.js`, the law that a weaker pulse is a rounder one, returns before it for the voices out of the space of the people.
3. With the network's mouth the loudness was not even the reading's: .72 alike in Bright and Soft, .86 in Deep.

## What `effort` does
- The loudness of the reading goes into the lungs (`P.gain`) before there is any sound; breath follows by itself, as the engine lets it stay behind. `P.breathes`: how far.
- The first partial gets `follow` dB for every dB softer and `climbs` for an octave (`P.rounds`, `EFFORT` in `src/speak.js`): one slope for each kind of voice, from the table above.
- The network's movement gets the same first partial in vowels, or it would press the folds back to what most people do on average.
- `level` belongs with it and now works with the network's mouth too: every vowel and hiss in the end as loud as the reading says. A soft phrase is made softer once: by the lungs, by the network or by `level`, never by two of them (there is a test for it; the first versions did it twice, and loudness spread 6 dB instead of 4).

**`level` alone**, in all four voices, is the nearest to people: 30.13 to 29.69 (-.45 ± .09), Soft 29.34 to 28.84, S and SH 29.9 to 27.2. With `effort` 29.92 and 28.93: this measure likes a voice that moves little, and `effort` moves more.

## Checked
- **Loud high vowels** (76, over +3 dB and +3 half steps): 2 to 5 kHz changes by -.6 to +1.1 dB, the shrillest tenth not at all. Not thin either: the first partial stays within 2 dB of people's in Deep; in Bright it is 6 dB too weak there before and after.
- **The last soft vowel** keeps its voice: breath -10 dB at 1 to 2 kHz in the women, people -3 to -4.
- **Loudness in the end:** spread and likeness to the reading as before or better (Deep .86 to .90, Bright .72 to .78).
- **Words wrong**, three dice: all but Soft 2.5 to 2.9 % (± .2). Deep 2.8 to 2.5, Bright 1.4 to 1.7, Soft 1.0 to 1.1, **Warm 3.3 to 4.4 (± .4)**. Last words of a phrase 3.3 to 3.8 (± .5), Warm 4.3 to 5.9 (± .9). So it costs Warm something: her soft vowels lose upper partials, as people's do.
- **Judge** (lower = more like people): Deep -.04 ± .02, Warm -.02 ± .02, Soft -.04 ± .02, Bright .00 ± .02.
- Left out, everything is sample for sample as it was: 36 readings of the page, `same-voices`, `same-bank`, `fingerprint`. It costs 0 to .7 % of a core.

## What holds the rest back
- **Bright:** the network's own first partial goes the wrong way when loudness changes (+.7 dB for 10 dB louder once the loudness is right), and at her pitch the first two partials lie in what the network sees as neighbouring bands. Our mouth alone gives 5.8, too much rather than too little. Not pushed further: a larger number would fit this table and nothing else.
- **Breath in women:** half of what counts as noise at 1 to 2 kHz in ours is not breath but partials that do not hold still (without any breath -19 dB in Bright, with it -16.5), and that share does not move with loudness.
- **Unevenness of the turns** is half of people's in the women. `uneven` makes it people's (off as well). In men it brought too much noise and is set lower. No words or judge were asked for it.

## The singers, only measured
70 songs of the radio, each singer alone and dry (`sing.mjs`), as `folds.py` reads them. For 10 dB less: men 3.1 ± .7 and 6.4 ± .9 dB (rows 1 and 2), breath 4.0: **their folds do follow**, through `effort` and the mouth's own colour for loudness. Between the notes of the women it cannot be told (1.1 ± 2.5, .1 ± 2.5): the dry voice only spreads by 1.6 to 1.8 dB from vowel to vowel, readers by 3 to 4. Inside held vowels all three kinds follow: 3.0, 3.3, 4.8 in row 1 (readers 5 to 9). So the early return in `rounder()` does not freeze them. Nothing was changed there.

# B. Pacing and tune

`pace.mjs` writes down what the page does with a text (12 readings each of 30 texts for three kinds of voice, nothing lent), `pace.py` lays it beside 240 single readers of the same texts. What a text asks for is taken off. *Out*: how many of a hundred readings lie where only 5 of 100 readers lie on either side; 10 is like people.

| | readers, middle [5, 95 of 100] | page | out |
|---|---|---|---|
| sounds a second, without pauses | 11.9 [9.5, 13.6] | **12.8** | **21**, all too quick |
| spread of lengths, the sound taken off (log) | .47 [.37, .58] | **.41** | **21**, all too even |
| how far the tune moves inside a vowel, half steps | 1.5 [.7, 2.5] | 1.2 | 14, all too little |
| stressed vowel higher by, half steps | .8 [-1.9, 3.2] | 1.4 | 16, most too much |
| pauses where no sign stands | one in some readings | hardly ever | 14, all too few |
| stressed vowel longer; last vowel and last consonant of a breath longer (log) | .17; .55; .59 | .22; .56; .60 | 11, 6, 2 |
| slowing down through a breath | .41 | .46 | 9 |
| pause at a comma, s; share of silence | .17; .21 | .16; .21 | 4, 5 |
| tune: spread, half steps; from vowel to vowel | 3.2; 2.5 | 3.0; 2.3 | 2, 5 |
| loudness: spread, dB; last vowel softer by | 3.1; 3.2 | 2.8; 3.5 | 9, 6 |
| end of a statement; of a yes/no question | -3.8; .8 | -4.8; 1.7 | 7, 11 |

**Two readings of one text**, how unlike (lengths, half steps, dB, seconds of pause): two readers .40, 3.8, 3.2, .054; two takes of one person .24, 2.4, 2.1, .034; two readings of the page **.25, 2.9, 2.2, .033**; the page and a reader .36, 3.6, 3.0, .048. So the page varies as one person does, and is no further from a reader than another reader.

- **Quick** because the page always asks for `person: 5`, whose dice say quick. `{ slow: 0, wide: .36, strong: .09 }`, the same person without the hurry, reads at 11.9, out 4. No new code. Words -.4 ± .3 points, judge .00 ± .02: nobody but an ear has a reason to change it.
- **Too even** partly because only .85 of the dice are thrown (`warm`). All of them give .43 and more movement in the vowels (1.4), the judge likes it a little less (+.03 ± .02), words the same. Left.
- Strangers of ours (another person each time) are too alike: .26 where two readers are .40. It does not matter for the page, which has one.
- Nothing here explains "constrained". That was A.

# C. Consonants now

`residual.py` with today's page, one table by `consonants.py`. *Over*: how much further from the person than another person of the same kind is, sum over bands (30 is an ordinary difference). Songs: 18 singers, 7 keys lower, against 18 made-up people with the same words (`sungbeside.py`).

| | page now | with `level` | songs | what is different |
|---|---|---|---|---|
| **SH before a vowel** (6 clips) | **+14.7** ± 4.0 | +7.5 | -1.7 | too loud under 6 kHz, voice left in it |
| **last S** | **+7.8** ± 1.9 | **+1.4** | -2.0 | network's mouth: 4 to 5 dB too much at 1.8 to 6 kHz |
| last CH (7 clips) | +5.6 ± 6.5 | +1.8 | +3.7 | |
| **F before a vowel** (7) | **+4.8** ± 1.9 | +4.6 | -4.2 | its beginning 6 to 7 dB too soft over 3.5 kHz |
| **first S** | **+4.4** ± 1.2 | +2.3 | -2.1 | too much under 900 Hz at its beginning |
| last K; first K; P inside a word | +2.8 ± 2.7; +1.2 ± .9; +1.6 ± .9 | +1.9; +1.5; +1.6 | -4.4; +.9; - | |
| T, P before a vowel; last T | -.1, -.7; -4.4 | the same | -1.2, +.5; -7.5 | as near as people |
| Z V DH, H, M N L R W Y | -1 to -9 | the same | see below | nearer than another person |

- **Songs have other faults.** First CH and JH +10.8 and +6.2: their hiss 13 to 20 dB softer than in people who talk (a loud one was turned down by ear). The D of "and" +11.5: our singers shut the mouth, readers say "an'". H +8.2, soft on purpose. First N +7.9: opens late. S, SH, F and the stops are as near as people are.
- Left out, because somebody is on them: L behind K G P B, nasals and P at the end of a syllable, a first D.
- With our own mouth in all four voices (what the network hides): first K +3.2, first D +3.0, first F +8.6, first T +1.8.

**Next:** hear `level` in all four voices. It is the largest step in this table and costs no words (2.5 %, 2.5 %). Then F.

## Not certain
- SH, F and CH rest on 6 or 7 clips of 78.
- Under "another person" is no praise: a voice that always does the middle lies there by itself ([residual](reading-residual.md)).
- People, judge and network come from one speech model.

## Again
`residual.mjs` with `{"page":{"page":true},"effort":{"page":true,"effort":true}}`, `residual.py shapes`, `folds.py read`, `folds.py tell`; `folds.py worst` for the moments (`LOUD=1`: only loud and soft ones). Clips: `clips.mjs <folder> 5 lines`. B: `pace.mjs`, `pace.py`. C: `OUT=<file> residual.py tell`, `consonants.py`, `sungbeside.py`.
