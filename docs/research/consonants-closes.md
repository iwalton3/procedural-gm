# L R W Y that close, and what fills the vowels

31 December 2026, branch `consonants-how`. Part `closes` of `globalThis.SPELT`, on top of the radio: `[3, 'lasts', 'runs', 'paced', 'puff', 'gradient', 'hissed', 'closes']`. **Off; nobody has heard it.** The second half, vowels, is only measured.

The lead came from [the reading voice](reading-residual.md): "L R W Y do not close; in the first third +5 dB at 300 to 900 Hz". Measured [M] twice: our reading voice says what 321 single made-up people said (`experiments/speaking/residual.mjs`, the 78 of that note and 243 more), and our singers sing 40 pairs that hang on these four sounds (`glides.json`: wet/yet, light/right, clown/crown, whale/way) beside 18 made-up people who say them (`closes.py`).

## Two causes
**1. The voice, everywhere.** L and R lost 3.9 and 2.6 dB in our plan, the same from their first moment to the border; W and Y had one course for every neighbour. In people it depends on what stands before. dB against the vowel, as ears weigh it, at .05 .2 .35 .5 .65 .8 .95 of the sound, ours at the height of talk:

| | people | ours |
|---|---|---|
| W after a pause | -23 -14 -11 -8 -4 -2 0 | -17 -14 -12 -10 -8 -7 -5 |
| L after a pause | -22 -14 -12 -10 -8 -4 -1 | -14 -10 -8 -8 -8 -8 -6 |
| R after a pause | -19 -14 -11 -8 -5 -2 -1 | -12 -8 -7 -6 -6 -6 -5 |
| W between vowels | -7 -11 -13 -10 -5 -1 0 | -8 -11 -12 -9 -7 -5 -4 |
| R between vowels | -8 -10 -9 -6 -2 -1 0 | -7 -8 -8 -8 -7 -6 -5 |

People come in softly and are as loud as the vowel after two thirds of the sound; ours came in too loud and stayed under.

**2. The mouth, only where the sound is stressed and begins a content word.** The rules know how far each of them closes (W of a man 300 Hz), and the neighbours pull it away from there (400 Hz). That pull is right on average: with all of it taken off, L R Y were 1 to 1.7 of 32 further from people. The average is full of "was", "with" and "you". Stressed, part of the way back to the own goal helps: R .6 for the first three resonances, W .4 for two, L .5 for the first; Y nothing.

**Not the cause:** `slow`, the 60 ms by which the singers' mouth lags (within 1 dB without it), nor the width of the resonance.

## `closes`
- **Voice** (`CLOSES` in `src/plan.js`, through `tune.course`): five numbers a sound, for between vowels, after a pause, a hiss, a nose. Fitted to the 18 people in steps; where the 321 readers disagreed (L between vowels, Y after a pause), the middle. A long sound is as quick at both ends as one of 130 ms.
- **Mouth** (`CLOSER` in `src/mouths.js`): the shares above. It sets out 35 ms before the sound when a vowel, M or N is before it, and lets go after a quarter of it.
- **Not behind a stop.** The first version did, and "crash" was "trash" (97 to 83 % right), "pride" "bride" (67 to 44), "quin" "twin" (56 to 39): the breath of the stop goes through that mouth. The place belongs to [`ready`](consonants-slides.md).
- Only a first L R W Y. A last L ("whale") and the R of "try" stay to the last bit, and no sound moves. (Until the afternoon of 31 December the last L of "all I" was taken for a first one; the counts below still had that.)

**Reading voice against 321 people** (heard, all of L R W Y): 32.01 to 31.42, **-.59 ± .07**. Stressed R -1.8 ± .2 of 37, stressed W -1.1 ± .2 of 28, other W -.8 ± .2; L and Y within the error. Vowels -.02. Whole songs, 70 singers: level and every region up to 12 kHz the same within .07 dB.

**40 pairs, 18 singers**, both words taken for themselves; nats of both together, difference paired by voice:

| | people | radio | `closes` | |
|---|---|---|---|---|
| W Y | 100, 100 % | 100, 81 | 100, 85 | +1.2 ± .2 |
| W R; W L | 100 | 100, 100; 99, 93 | 100, 100; 100, 93 | +1.4 ± .3; +1.1 ± .4 |
| L R; L Y | 100 | 100, 96; 100, 89 | 99, 100; 100, 89 | +1.2 ± .2; +1.6 ± .6 |
| with W, R or none (wear, rage) | 100 | 97, 100; 97, 100 | 100, 100; 100, 100 | +1.5 ± .5; +1.4 ± .5 |
| behind S (sweet, swing) | 100 | 58, 100 | 72, 94 | +.7 ± .5 |
| last L or none (whale, feel) | 100 | 93, 100 | 93, 100 | +.8 ± .3 |
| all 40 | 100, 100 (35.6 nats) | 94, 97 (19.1) | 95, 97 | **+.9 ± .1** |

The level alone gave +.2 of it, the mouth the rest. The 30 pairs behind stops: .0. "whale" is never "way".

| | 40 lines, ten breaths, words heard | 41 songs, five dice, words wrong |
|---|---|---|
| radio (with `loose`) | 49.8 % | 30.4 % |
| `closes` | +1.2 ± .4 | .0 ± .3 |
| `ready`, `holds` | +4.8 ± .6 | -.6 ± .4 |
| ... and `closes` | **+5.7 ± .7** | **-1.0 ± .4** |
| `kept`, `cut`, `clicks`, `stands` | +3.2 ± .6 | .0 ± .1 |
| ... and `closes` | +3.6 ± .8 | -.4 ± .2 |

So a small gain where nothing gives the word away, and none in songs that could be proved by itself.

**Still open:** "yeast" is "east" for 17 to 18 of 18 voices, before and after; "feel" is "fee" and "sweet" "sleet" for some. People have 35.6 nats in these pairs, ours 20: most of what tells their L R W Y apart is not in here.

## Vowels: not a hollow that is filled
"The hollow over the first resonance is filled, +2 to +3 dB at 300 to 900 Hz." Measured only, reading voice with our own mouth, 4,822 vowels:
- **The hollow is as deep as in people or deeper** (IY of a man -33 dB, people -31; EY -26, -22). What is too much lies on the upper side of the first resonance: 5 to 8 dB at 420 to 670 Hz in IY, near 670 in EH and AH.
- **Half of it is no surplus.** From vowel to vowel people swing by 5.7 to 5.9 dB at 300 to 600 Hz, ours by 4.5 to 4.7, and a mean of dB sinks where something swings. As power ours has .3 to 1 dB too much there, and 1.8 to 2.6 at 600 to 1200 Hz.
- **The first resonance lies one half step too high.** That much lower: -.65 ± .04 of 37.7, in men -1.05, warm -.40, high -.52, in nearly every vowel, most in UW, EH, ER, IY; men are still a little better with two (-1.18), women are not. The real surplus at 600 to 1200 Hz falls by about a third to a half.
- **Not the width** (a fifth narrower +.07, a third +.27), **not the breath** (.01), **not the folds** (`swing` 0 -.05, 1 +.12; `phase` -.02), not the way in from the consonant (the first third has the least of it), not the own character of the three voices.
- Not known: whether the singers have the same half step. Their mouth opens with the note, and their timbre was picked by ear.

## Again
`LIST=glides.json node experiments/consonants/humsay.mjs <folder> <part/of> 6 '{}' '[3,…,"closes"]'` (`LOW=7`: at the height of talk), `closes.py people=<folder> ours=<folder>`, `fallsover.py` and `bypair.py … glides`. The people of `glides.json` are made by `twins.py` and `twincheck.py`.
