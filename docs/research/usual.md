# Usual and unusual voices

2026-12-28, branch `measure-women`. How 65 women and 33 men who sing are spread, as a file without any recording in it (`usual.json`), and a tool that says where a voice of ours lies among them (`tools/typical/usual.py`). The groups, the yardstick and its errors are in `women-and-men.md`; the wall is the same: pooled only, at least five singers for every number. **Usual is not the same as good:** nobody has listened to a voice that was chosen like this, and an earlier voice built to averages had fry and a wheeze.

## In short
1. `python3 -I tools/typical/usual.py <folder of ours-now.mjs>`: 4 s for a voice, 38 voices in 30 s side by side, a line of JSON for each. It needs neither recordings nor `refs/`.
2. **Two answers, not one.** *Percentile*: how many percent of real women lie nearer to the middle. *Side*: nearer to women (over 0) or to men, whatever else is odd. The side is right for 91% of the women and of the men, each left out, and for **12 of 13 studio men who were never used to build it**, although they sing higher than other men.
3. **Ours are on the women's side and still unusual:** 10 of 16 bright and 6 of 10 warm women lie further out than 95% of real women. The middle of the side is +1.0 and +0.9, real women +1.5.
4. What makes them unusual, in spreads: neighbouring partials in step +3.4, S begins too low -2.0, notes all equally loud -2.4, too much at 2 to 7 kHz +1.8 to +2.0, in bright women too little 1st partial -2.0. **Resonances and folds are within one spread.** With the first three as in the middle woman, 1 of 16 bright ones would still be unusual, with the band at 2 to 7 kHz as well none.
5. **What tells women from men most: where S begins (25%), R3 (23%), the middle of S (10%), R1 (9%).**
6. Draw the line at 95 with care: single minutes of real women are called unusual in 9% of cases, not 5.

## The traits
Middle of every singer's notes, brought to D4 with the change that the same singers show from note to note. The resonances R1 and R2 are compared vowel by vowel (30 women with words that could be read). Women; share: how much of the differences between singers is only the collection.

| Trait | women: middle, spread | students / amateurs / trained pop / classical | share | men |
|---|---|---|---|---|
| folds, 1st over 2nd, dB | 8.1, 3.5 | 8.7 / 7.4 / 9.4 / 6.4 | .09 | 4.5 |
| over 3rd | 11.8, 3.8 | 14.9 / 12.1 / 10.2 / 9.4 | .27 | 9.7 |
| over 4th | 16.3, 4.5 | 19.6 / 15.3 / 15.9 / 10.7 | .40 | 13.7 |
| over 8th | 19.9, 8.3 | 23.6 / 17.8 / 24.5 / 10.5 | .33 | 15.7 |
| R3 / R4 / R5, Hz | 3110 / 4150 / 5240, 11 to 12% | R4 4670 / 4540 / 4020 / 3940 | .18 to .22 | 2640 / 3670 / 4670 |
| 1st partial of all, dB | -2.8, 1.9 | -2.5 / -4.8 / -1.9 / -2.6 | .30 | -6.0 |
| 1-2 kHz of all | -15.0, 3.7 | -16.6 / -13.6 / -15.0 / -14.0 | .02 | -12.3 |
| 2-3 kHz | -27.1, 4.9 | -26.3 / -25.2 / -28.7 / -22.5 | .00 | -21.7 |
| 3-4.5 kHz | -27.5, 5.2 | -28.4 / -25.7 / -29.4 / -21.7 | .23 | -26.4 |
| 4.5-7 kHz | -37.2, 3.7 | -36.3 / -34.8 / -39.8 / -37.2 | .21 | -34.5 |
| 7-10 kHz (48 women) | -38.4, 7.0 | - / -41.1 / -36.3 / -38.2 | .10 | -39.0 |
| partials 5-10 wander, dB | 2.3, .54 | 2.5 / 2.7 / 2.0 / 3.0 | .39 | 2.5 |
| neighbours in step | .11, .09 | .06 / .08 / .11 / .14 | .07 | .05 |
| vibrato, cents | 15, half to 1.6 times | 16 / 18 / 13 / 43 | .49 | 19 |
| begins inside a phrase, cents | -4, 30 | -31 / -28 / 3 / 32 | .47 | -20 |
| brighter when louder, dB per dB | .42, .24 | .38 / .36 / .41 / .64 | .14 | .46 |
| louder per octave upwards, dB | 7.4, 5.6 | 4.2 / 5.3 / 10.3 / 10.9 | .24 | 6.6 |
| loudest over quietest tenth, dB | 8.2, 2.2 | 7.2 / 6.7 / 8.4 / 10.7 | .12 | 9.6 |
| folds 1-2 per octave upwards, dB | -3.3, 6.8 | -4.6 / 1.2 / -7.3 / -1.8 | .11 | 2.5 |
| S begins at / middle of S, Hz (44 women) | 6350 / 8200, 18 / 16% | begins 4960 / 6770 / 5830 without the students | .34 | 4700 / 6870 |
| S against the vowels, dB | -10.1, 4.1 | - / -13.5 / -8.8 / -12.2 | .19 | -11.0 |

- **The groups agree** on the 1st over the 2nd partial, the bands from 1 to 3 kHz and from 7 to 10, neighbours in step, the spread of loudness, how brightness follows loudness. **They differ but tell of people as well:** R3 to R5, the higher partials of the folds, S.
- **Mostly the recording, therefore only shown and not counted:** voice over noise in four bands (.36 to .52), jitter (.66), shimmer (.45), partials 2 to 4 wander (echoes). Vibrato as a share of notes (two halves of one singer do not agree, .39) and its speed (50 women, few notes) do not count either. R2 by vowel counts, but .65 of it is the collection: classical singers say another "oo".
- **Left out:** widths of resonances 1 to 3, which cannot be read; R4-R3 and R5-R4 and the fall per octave, which follow from what is there.
- Noise: do not add noise to reach the middle of people, a part of it is their rooms. The cleanest recordings (classical, sung close) have 18 dB voice over noise at 2 to 4 kHz, ours 24 to 27.

## How the distance works
Every trait becomes a number of spreads. What goes together is counted once: correlations over the pairs of traits that both exist, **drawn 30% (men 40%) of the way towards none**, the amount that predicts singers left out best (ten groups); the usual formula (Ledoit and Wolf) cannot handle missing traits. The distance is divided by the number of traits known, so 1 is ordinary however many there are.

| real women, each left out | 10% | 25 | 50 | 75 | 90 | 95 | 97.5 | 99 |
|---|---|---|---|---|---|---|---|---|
| distance | .70 | .75 | .92 | 1.18 | 1.33 | 1.51 | 1.57 | 1.63 |

- **Are the collections comparable? Only roughly.** Beyond the 90% line, left out one by one: students 6%, amateurs 35%, trained pop and classical 0%. Judged by the *other* collections alone: trained pop 9%, students 35%, classical 78%, amateurs 82%. Together they are a wide picture of women who sing; one collection alone would call most of another unusual.
- **Men** measured as women: 42% beyond the 90% line, further out than a woman in 76% of pairs. The distance alone does not tell the sex, the side does.
- **One minute is enough:** single recordings of the same students and amateurs lie at the 64th to 82nd percentile in the middle half; 19% and 14% are beyond 90, 9% and 0% beyond 95. A minute says less than three, so everybody looks a little odder.
- With 65 women the 95 and 99% lines rest on three singers and on one.

## Ours today
| | bright (16) | warm (10) | our men, among men (12) |
|---|---|---|---|
| percentile, lowest / middle / highest | 56 / 97 / 99 | 80 / 98 / 100 | 93 / 99 / 99 |
| side: middle [lowest, highest] | +1.0 [.35, 1.9] | +0.9 [-1.9, 3.3] | -0.4 [-2.2, 1.2] |
| middle distance, percentile and voices beyond 95, if like the middle woman: nothing | 1.59, 97, 10 | 1.65, 98, 6 | |
| neighbours in step | 1.46, 93, 5 | 1.40, 92, 4 | |
| S | 1.42, 93, 6 | 1.56, 97, 6 | |
| 2 to 7 kHz | 1.37, 91, 5 | 1.53, 96, 5 | |
| loudness from note to note | 1.59, 98, 9 | 1.61, 97, 6 | |
| folds and 1st partial | 1.58, 97, 8 | 1.66, 98, 6 | |
| resonances 1 to 5 | 1.53, 96, 8 | 1.57, 97, 6 | |
| in step, S and loudness | 1.22, 80, 1 | 1.16, 74, 3 | |
| all four | **.92, 49, 0** | 1.06, 65, 0 | |

These lines change one trait and leave the others as they are, which no real change of a voice would do.

## The files
- `usual.json`: for `women` and `men`: `n`, `traits` (name, n, centre, spread, per_octave: change when the note rises by an octave, counts, between_collections, halves_agree), `correlation` (already drawn in, order as `traits` at the top), `distance` (quantiles of real singers, each left out). `between`: one spread and one set of correlations for the side. `side`: where real women, men and studio men lie on it. `vowels`: middle log R1 and R2 of the women for ee, eh, ah, oh, oo. `template`: the averaged treble of everybody, by which the length of a throat is read. Centres in log are of Hz or cents.
- `usual.py --json`: `voice`, `women` and `men` with `distance`, `percentile`, `off` (every trait in spreads), `side`, `nearer_to`, `values`. Any dry solo voice of 20 s will do; with the `.json` of `ours-now.mjs` it knows the vowels and which hiss is an S.
- `vector.py` makes `usual.json` (needs `refs/`; `new` reads the recordings again, 90 s).
