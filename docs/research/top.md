# The top of the voice, the hole at 6 to 8 kHz, and how the folds gate the breath

Measured on 2026-12-29 behind the wall of `typical-singing.md`: whoever wrote this page opened recordings and builds nothing. Pooled: median [lower quartile, upper quartile] over people, one vote each, at least five. All numbers: `top.json`. Script: `tools/typical/top.py`. Nobody has listened to anything built from this.

## In short
1. **There is a hole, but not that one.** Every group has a dip of 9 to 12 dB in its vowels. In women it lies at 5 to 6.5 kHz and the sound is back at 7 to 8 kHz; in men it lies mostly at 4 to 6 kHz. It is at the same place when a person speaks and sings.
2. **9 to 11.5 kHz is normally weaker than 6 to 8 kHz**, by 2 to 7 dB. It is 5 dB stronger or more in 0 to 14% of people, 10 dB stronger than 6 to 8.5 kHz in 0 to 2%. A voice with 10 dB more at 9 to 11.5 kHz has a habit of its own.
3. **The treble falls off by 15 to 18 dB an octave from 10 to 16 kHz.** Against 9 to 11 kHz it is 5 to 8 dB lower at 13 to 15 kHz and 10 to 11 dB lower at 15 to 17. Women who speak are flat from 9 to about 11.5 kHz and then fall by 23 dB an octave. In singing it falls from 8 kHz on, without a corner that most people share.
4. **Over 7 to 8 kHz the breath is about as strong as the harmonics, over 10 kHz stronger, and it comes in beats:** strongest at the same moment as the harmonics (within .07 of a turn), weakest .55 to .65 of a turn later. Depth .45 to .5 in women who sing, .5 to .8 in men who sing, .4 to .75 and .6 to .8 in women and men who speak.
5. **From 2.8 to 5.6 kHz it is nearly steady:** depth .15 to .35.
6. **`pulse` of `airs.py` reads too much on people.** Its separation does not follow small irregularities of the pitch, so pulses are left in the rest. That rest beats like the harmonics themselves, at the same moment: from 2.8 to 5.6 kHz 1.6 to 5.6 times as deeply as with the irregular turns followed.

## Who was measured
| Collection | People | What |
|---|---|---|
| trained (VocalSet) | 9 women, 11 men | scales, long notes, songs, soft to loud; one spoken text each |
| light (CoVox) | 22 women | pop, lullaby, classical; spoken lines |
| actors (RAVDESS) | 12 women, 12 men, 23 of them also sing | two sentences, spoken and sung, several moods |

- Together 42 women and 23 men who sing, 43 women and 22 men who speak (one more man had too few steady vowels). Pitch in the middle: 379, 175, 258, 141 Hz.
- **All of them reach 20 kHz:** no cliff of more than 12 dB in 1 kHz under 21 kHz in any of the 66 people. Left out: MUSDB18 (AAC, ends at 16.5 kHz in all), N20EMv2 (8 kHz), vocadito (all cut, some at 9 kHz), URSing (compressed, treated), LM-SSD (two people, too few for a group). The test: the loud moments of up to twelve recordings of each person.
- Only the middle of voiced stretches: 20 ms (speech) or 40 ms (singing) from any edge, 800 to 4000 Hz within 6 to 8 dB of the strongest moment nearby. Checked on the actors, where it is known when every sound is said: 96 to 98% of what falls on a sound is vowels and R; S, Z, T, D and K together 1%. 7 to 17% falls behind the end of the last sound.
- The noise of each recording is taken off.

## 1. Vowels from 3 to 16 kHz
dB in a band of 500 Hz against the whole voice (100 Hz to 9 kHz).

| kHz | women, sung | men, sung | women, spoken | men, spoken |
|---|---|---|---|---|
| 3-3.5 | -26 [-29, -22] | -26 [-28, -24] | -27 [-31, -24] | -26 [-28, -22] |
| 3.5-4 | -28 [-33, -26] | -36 [-40, -30] | -29 [-33, -27] | -33 [-37, -28] |
| 4-4.5 | -36 [-40, -30] | -45 [-50, -43] | -31 [-37, -29] | -43 [-46, -40] |
| 4.5-5 | -46 [-50, -42] | -47 [-50, -40] | -41 [-44, -36] | -46 [-51, -42] |
| 5-5.5 | -50 [-54, -47] | -47 [-51, -43] | -47 [-50, -44] | -47 [-52, -42] |
| 5.5-6 | **-52** [-55, -48] | -47 [-50, -41] | **-48** [-53, -46] | -47 [-51, -38] |
| 6-6.5 | -50 [-54, -48] | -46 [-49, -42] | **-48** [-52, -44] | -45 [-48, -40] |
| 6.5-7 | -47 [-51, -43] | -46 [-49, -44] | -45 [-49, -41] | -46 [-49, -43] |
| 7-7.5 | -45 [-49, -41] | -48 [-50, -45] | -43 [-47, -40] | -47 [-49, -42] |
| 7.5-8 | -46 [-49, -43] | -51 [-53, -48] | -43 [-47, -40] | -48 [-50, -44] |
| 8-8.5 | -48 [-52, -44] | -51 [-55, -49] | -45 [-48, -43] | -48 [-50, -46] |
| 8.5-9 | -49 [-55, -45] | -51 [-53, -50] | -48 [-51, -46] | -48 [-49, -44] |
| 9-9.5 | -50 [-55, -46] | -52 [-57, -49] | -48 [-51, -45] | -48 [-51, -44] |
| 9.5-10 | -51 [-54, -47] | -53 [-59, -51] | -49 [-52, -45] | -47 [-49, -44] |
| 10-10.5 | -52 [-55, -47] | -55 [-59, -51] | -48 [-52, -43] | -48 [-51, -44] |
| 10.5-11 | -52 [-56, -48] | -55 [-57, -51] | -48 [-52, -43] | -49 [-53, -47] |
| 11-11.5 | -54 [-57, -49] | -54 [-56, -51] | -47 [-51, -44] | -49 [-54, -48] |
| 11.5-12 | -53 [-57, -51] | -55 [-57, -51] | -48 [-51, -46] | -52 [-56, -47] |
| 12-12.5 | -56 [-58, -52] | -57 [-59, -51] | -50 [-54, -47] | -53 [-57, -49] |
| 12.5-13 | -57 [-60, -53] | -57 [-60, -53] | -52 [-57, -49] | -54 [-60, -48] |
| 13-13.5 | -58 [-60, -53] | -57 [-61, -55] | -52 [-57, -51] | -55 [-58, -50] |
| 13.5-14 | -58 [-61, -53] | -59 [-61, -56] | -53 [-56, -51] | -54 [-58, -51] |
| 14-14.5 | -59 [-61, -54] | -60 [-62, -57] | -55 [-57, -53] | -53 [-59, -52] |
| 14.5-15 | -59 [-62, -55] | -61 [-64, -59] | -57 [-59, -54] | -56 [-58, -54] |
| 15-15.5 | -60 [-62, -56] | -62 [-65, -61] | -57 [-60, -55] | -57 [-58, -54] |
| 15.5-16 | -60 [-62, -58] | -63 [-66, -61] | -58 [-61, -56] | -58 [-61, -55] |

- The median of each band is taken by itself. Since the dips of people lie at different places, this table shows a flatter dip than any person has.
- Trained singers have 0 to 3 dB more over 5 kHz in songs with words than in vowels alone. That is the most that consonants can have added.
- Same person, sung less spoken, 10 to 14 kHz: women 2 to 5 dB less, men 3 to 6.5 dB less.

## 2. The hole
| | women, sung | men, sung | women, spoken | men, spoken |
|---|---|---|---|---|
| lowest band from 5.5 to 8.5 kHz, dB under the line from 4-5 to 9-10 kHz | 7.9 [5.4, 11.8] | 2.4 [-1.8, 6.8] | 11.1 [6.1, 14.6] | 5.4 [.7, 8.4] |
| where, kHz | 5.75 [5.75, 6.25] | 6.75 [5.75, 8.25] | 5.75 [5.75, 6.25] | 7.0 [5.75, 7.75] |
| deeper than 3 / 6 dB, share of people | .81 / .69 | .48 / .30 | .91 / .74 | .68 / .50 |
| highest band over the same line, dB | 4.4 [.9, 8.2] | 7.3 [4.8, 10.1] | 4.2 [.8, 7.1] | 5.2 [.9, 10.9] |
| **9-11.5 over 6-8 kHz, dB** | **-4.4** [-8.9, -.8] | **-7.2** [-10.6, -3.3] | **-3.9** [-6.7, 1.1] | **-2.1** [-7.0, 1.4] |
| more than 0 / 5 dB, share | .21 / .12 | .09 / 0 | .33 / .14 | .36 / .09 |
| 9-11.5 over 6-8.5 kHz by 10 dB, share | .02 | 0 | .02 | 0 |
| **without a line: deepest dip from 4 to 9 kHz, dB it comes back** | 12.1 [9.0, 14.8] | 9.0 [6.8, 12.0] | 11.4 [9.7, 15.4] | 10.9 [8.6, 14.7] |
| where, kHz | 5.75 [5.25, 6.25] | 5.25 [4.25, 7.0] | 5.75 [5.75, 7.0] | 5.25 [4.75, 7.25] |
| at 4-5 / 5-6 / 6-7 / 7-9 kHz, share | .07 .60 .24 .10 | .39 .26 .09 .26 | .02 .51 .21 .26 | .41 .27 0 .32 |
| strongest again at, kHz | 7.75 [7.25, 8.25] | 6.75 [5.75, 8.75] | 7.75 [7.25, 10.25] | 8.25 [6.9, 9.75] |

- **The line is a poor ruler for this.** 5.5 kHz is the edge of the window, and two thirds of the women have their lowest band there: their dip begins below it. The rows without a line say more.
- It fits the hole behind R4, at 1.25 to 1.3 times R4, that `women-and-men.md` found in everybody.
- **Steady in a person:** one half of the recordings against the other, and speaking against singing, move the lowest band by 0 kHz in the median (upper quartile .5).
- **It depends on the collection, so partly on microphone and room.** 9-11.5 over 6-8 kHz: actors +.1 (women sung), -3.3 (men sung), +1.2 and +1.4 (spoken); trained -2.9, -10.6, +.2, -8.6; light -6.8 (sung), -6.3 (spoken). Actors who speak come nearest to the pattern in question: women have their dip at 7.25 kHz [6.6, 8.4] and are back at 10.5. But even there three quarters of the women stay under +5 dB.

| from 10 to 16 kHz | women, sung | men, sung | women, spoken | men, spoken |
|---|---|---|---|---|
| slope, dB an octave | -15 [-19, -9] | -16 [-19, -11] | -18 [-24, -14] | -17 [-20, -11] |
| 11-13 / 13-15 / 15-17 against 9-11 kHz, dB | -4.6 / -8.1 / -10.2 | -1.1 / -5.5 / -10.2 | -1.4 / -7.1 / -10.8 | -4.5 / -7.4 / -10.6 |
| corner, kHz (8 = none found, it falls from there) | 8.1 [8, 11.2] | 8 [8, 12] | 11 [8, 11.75] | 9.5 [8, 11.5] |
| slope behind it | -16 [-22, -13] | -18 [-21, -10] | -23 [-31, -15] | -17 [-23, -8] |

## 3. How the folds gate the breath
**The rest** is what differs from one turn of the folds to the next. **Depth:** power goes as 1 + depth·cos; 0 steady, 2 a single click. Corrected for the width of the region, which hides beats when it is not much wider than the pitch. **?**: over half of the people have so little rest there (under -13 dB) that it is mostly pulses that change, not breath.

| Hz from | 1000 | 1500 | 2100 | 2800 | 3600 | 4500 | 5600 | 7000 | 8500 | 10000 | 11800-16000 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **rest against harmonics, dB** | | | | | | | | | | | |
| women, sung | <-25 | <-21 | <-18 | <-17 | -13 | -9 [-11, -6] | -5 [-9, -2] | -3 [-6, -1] | 0 [-3, 2] | 2 [-1, 4] | 4 [0, 7] |
| men, sung | <-20 | <-17 | <-15 | -13 | -8 [-10, -7] | -5 [-7, -4] | -4 [-7, -3] | -2 [-5, -1] | -1 [-3, 1] | 1 [-1, 3] | 3 [2, 5] |
| women, spoken | <-18 | <-15 | -12 | -11 | -8 [-12, -6] | -4 [-7, -2] | -1 [-3, 1] | 0 [-3, 1] | 2 [0, 3] | 3 [1, 4] | 5 [3, 6] |
| men, spoken | -8 | -7 | -5 | -5 [-7, -3] | -3 [-4, -1] | 0 [-3, 2] | 0 [-1, 1] | 1 [0, 3] | 2 [1, 3] | 3 [2, 4] | 5 [4, 6] |
| **depth, once a turn** | | | | | | | | | | | |
| women, sung | ? | ? | ? | ? | .20 | .15 [.07, .22] | .28 [.16, .44] | .45 [.34, .56] | .51 [.36, .58] | .46 [.34, .57] | .51 [.36, .62] |
| men, sung | ? | ? | ? | .31 | .32 [.26, .46] | .34 [.20, .45] | .46 [.32, .52] | .49 [.41, .66] | .52 [.43, .67] | .58 [.49, .75] | .83 [.65, .92] |
| women, spoken | ? | ? | .38 | .31 | .23 [.15, .34] | .24 [.11, .38] | .27 [.21, .42] | .40 [.29, .52] | .57 [.46, .76] | .68 [.56, .81] | .76 [.61, .89] |
| men, spoken | .49 | .50 | .34 | .22 [.15, .29] | .25 [.15, .32] | .25 [.23, .38] | .35 [.27, .61] | .62 [.44, .88] | .64 [.54, .78] | .75 [.67, .84] | .80 [.71, .98] |
| **depth, twice a turn** | | | | | | | | | | | |
| women / men, sung | ? | ? | ? | ? / .37 | .16 / .20 | .10 / .20 | .11 / .31 | .17 / .33 | .15 / .30 | .12 / .32 | .13 / .39 |
| women / men, spoken | ? / .31 | ? / .36 | .32 / .23 | .26 / .26 | .21 / .17 | .14 / .25 | .15 / .35 | .25 / .46 | .37 / .44 | .33 / .43 | .34 / .52 |
| **strongest, turns after the harmonics at 2-4 kHz are** | | | | | | | | | | | |
| women / men, sung | ? | ? | ? | ? | .10 / -.28 | -.11 / -.19 | -.05 / -.10 | -.01 / -.07 | -.03 / -.07 | .01 / -.04 | .01 / -.03 |
| women / men, spoken | ? | ? | ? | -.27 / -.14 | -.21 / -.17 | -.23 / -.12 | -.05 / -.03 | -.01 / -.05 | -.05 / -.04 | .01 / -.03 | .01 / -.03 |

- Quartiles of "strongest" lie .02 to .07 to either side from 7 kHz on, .05 to .15 at 4.5 to 7 kHz.
- **What noise alone gives** (the same sum at rates that are no multiple of the turn), over 4.5 kHz: .01 in singing, 95 of 100 under .02 (women) and .05 (men); .03 and .05 in speech, 95 of 100 under .08 and .17. Not subtracted. Steady breath of made-up people reads up to .18 (part 4), so under .2 may be nothing.
- **The harmonics beat more deeply** in the same regions: from 7 to 16 kHz .6 to .8 in women who sing (1.1 to 1.6 times the rest), 1.0 to 1.3 in men who sing, 1.2 and 1.5 to 1.7 in women and men who speak (1.6 to 2.9 times).

**The shape**, 10 to 11.8 kHz, power against its mean at sixteen moments after the clock, mean over people:

| turn | 0 | 1/16 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| women, sung | 1.5 | 1.4 | 1.3 | 1.1 | 1.0 | .9 | .8 | .7 | .7 | .6 | .6 | .7 | .9 | 1.1 | 1.3 | 1.5 |
| men, sung | 1.8 | 1.5 | 1.1 | .8 | .6 | .6 | .7 | .7 | .7 | .6 | .6 | .6 | .9 | 1.3 | 1.7 | 1.9 |
| women, spoken | 2.0 | 1.8 | 1.4 | 1.0 | .7 | .6 | .6 | .7 | .6 | .5 | .4 | .5 | .7 | 1.1 | 1.6 | 1.9 |
| men, spoken | 2.0 | 1.7 | 1.2 | .7 | .5 | .5 | .6 | .7 | .7 | .5 | .4 | .5 | .8 | 1.3 | 1.8 | 2.1 |

So one burst around the click, a third of a turn wide, and between the bursts a floor 4 (women, sung) to 7 dB lower with at most a small bump half a turn later. Only two waves of the shape were measured: a sharper burst would look the same.

**Louder and higher**, within each person:

| from 5.6 kHz on | women, sung | men, sung | women, spoken | men, spoken |
|---|---|---|---|---|
| rest against harmonics, 10 dB louder | -2.4 to -3.3 dB [-4.8, -.9] | -.9 to -1.7 [-2.6, .8] | -.7 to -2.4 [-4.1, .5] | -.4 to -2.0 [-3.3, .5] |
| the same, an octave higher | -.3 to -2.5 [-4.9, 2.3] | -2.9 to -5.3 [-8.6, .9] | -.5 to -3.4 [-7.7, 1.2] | -1.6 to 1.4 [-4.6, 4.6] |
| depth, 10 dB louder | -.02 to .05 [-.10, .20] | .09 to .17 [-.02, .35] | .05 to .12 [-.08, .27] | .13 to .21 [.07, .42] |
| **depth, an octave higher** | **-.31 to -.49** [-.69, -.03] | **-.24 to -.52** [-.63, .07] | -.11 to -.34 [-.59, .15] | -.15 to -.46 [-.62, .04] |

From, to: medians of the five regions; in brackets the outermost quartiles.

## 4. The test on voices that are known
Made-up people (ten of each kind, twelve notes each): pulses whose turns differ by .2 to 2% in time and 2 to 10% in strength, a treble that changes from turn to turn, vibrato, resonances that wander, breath behind a known gate.

| off by, women / men | 2100-2800 | 2800-3600 | 3600-4500 | 4500-5600 | 5600-7000 | 7000-11800 | 11800-16000 |
|---|---|---|---|---|---|---|---|
| level, dB | +4 / +3 | +4 / +3 | +2 / +1 | +1 / 0 | 0 / 0 | 0 / 0 | -.5 / -.8 |
| depth (true .3 to 1.2) | wrong | -.10 / -.22 | -.16 / -.18 | -.12 / -.08 | -.07 / -.07 | -.04 / -.04 | -.02 / -.01 |
| moment, turns | wrong | .02 / -.02 | 0 / -.03 | -.02 / -.02 | -.02 / -.01 | -.01 / -.01 | -.01 / -.01 |
| depth read where the breath is steady | .69 / .29 | .26 / .14 | .08 / .11 | .12 / .05 | .18 / .06 | .05 to .17 / .03 | .02 / .01 |

- From 1000 to 2100 Hz the level comes out 6 to 12 dB too high and the depth is invented (up to 1.3 where the breath is steady). Those regions say nothing in singing.
- Made-up speech: the same, but levels over about +5 dB come out 1 to 6 dB too low. The +5 dB of the speakers over 11.8 kHz is a lower bound.
- Slopes over 5.6 kHz: a true change of -5 dB for 10 dB louder reads -2.4 to -5.7 in singing, 0 to -4.5 in speech, so the true ones are rather larger than in the table. Depth that does not change with height reads .1 to -.1 an octave, so most of the -.3 to -.5 is real.
- The hole: a smooth spectrum reads .2 dB deep, a valley of 10 dB reads 8.7 to 9.6, at the right place.

**`airs.py` to the letter** (its own `split` and `pulse`, up to eight recordings of everybody):

| Hz from | 2100 | 2800 | 3600 | 4500 | 5600 | 7000 | 8500 |
|---|---|---|---|---|---|---|---|
| pulse of the rest, women sung / spoken | .23 / .51 | .27 / .50 | .32 / .62 | .23 / .44 | .39 / .52 | .64 / .63 | .66 / .80 |
| men sung / spoken | .68 / .92 | .84 / 1.08 | .43 / .77 | .62 / .73 | .81 / .85 | .83 / 1.04 | .81 / 1.04 |

- The same number (width not corrected) with irregular turns followed, 2.8 / 3.6 / 4.5 / 5.6 / 7 kHz: women sung .12 .13 .11 .23 .35, spoken .24 .16 .19 .23 .36; men sung .27 .27 .28 .42 .47, spoken .19 .22 .23 .33 .58.
- The rest comes at the same moment as the harmonics of its region everywhere (0 to .02 turns, once .06), and in men beats just as deeply. That is what left-over pulses look like.
- So compare a voice of ours with people only by the same measure, and only if its turns are as irregular as theirs.
- `apart()` knows 80 harmonics. A man at 120 Hz has none over 9.6 kHz, so there everything counts as breath: his levels in the last regions are wrong in `airs.py`.

## What is sure, what is not
- **Sure:** the dip and its place in women, in three collections; that 9 to 11.5 kHz is not 10 dB over 6 to 8.5; the fall over 12 kHz; that the breath over 7 kHz beats, together with the click.
- **Not sure: single dB of the treble.** Three collections, three microphones and distances. They differ by up to 10 dB in 9-11.5 against 6-8 kHz.
- **Not sure: what the rest is over 7 kHz.** Air that rushes when the folds shut, and a click that is a little different every time, cannot be told apart by any of this. For a synthesizer they are the same thing: noise around the click.
- **Not sure: 2.8 to 5.6 kHz.** The gate is shallow and seems to come .1 to .3 turns before the click, so in the open part of the turn. The method reads depth .1 to .2 too low here, and a second method (every turn free in strength and delay) says -.2 to -.25 as well but favours that answer.
- **Not sure: men who speak, under 2.8 kHz.** Their rest is far stronger than irregular pulses explain in the test, but short vowels on a gliding pitch may do more than the made-up ones.
- Women who sing are mostly trained. Actors play moods. Speech is short: 7 minutes in all, against 86 of singing.
- Rooms: a reflection of a gliding note counts as rest.

Sources: VocalSet (CC BY 4.0, https://doi.org/10.5281/zenodo.1203819), CoVox (CC BY-NC-SA), RAVDESS (CC BY-NC-SA 4.0, https://doi.org/10.5281/zenodo.1188976).
