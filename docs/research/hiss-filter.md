# What a hiss has gone through

31 December 2026. A listener about the reading voices: the hisses "are still shaped noise and don't go through the same filtering process a human mouth ... would go through". Asked here: which detail of a hiss counts, what the filter is, and what the noise itself does. Measured in made-up readers only. Nothing in `src/` was changed. Means, levels and envelopes are in [hisses.md](hisses.md) and [noise-envelopes.md](noise-envelopes.md).

**In short.** A hiss is steady noise that comes out by two ways at once: through the room in front of the tongue, and more softly through the whole mouth of the sound beside it. The first gives way from the top down, the second stays or grows. One body, larger or smaller, does for men and women; S needs one number more, for the tongue. Each voice has a colour of its own that it keeps in all its hisses. Ours has none of this: one table per kind of voice, standing still, with new little peaks on every hiss.

## Recipe, in order of what it brings
1. **Two noises, not one picture.** Front noise: the middle of the sound, `A + B x` the natural logarithm of the size, in `experiments/hisses/rule.json`. Open-mouth noise: through the mouth of the vowel beside it, with its second and third resonance (about 1.9 and 2.85 kHz x size).
2. **S SH CH JH Z move with how loud they are.** When the front noise is L dB under its middle, its top has fallen further: .3 to .4 dB more for every dB and octave over 2.5 kHz (CH JH .6 to .7). The open-mouth noise does not fall with it: 13 dB under the middle of the hiss before the next sound (CH 11, Z JH 8 to 9), 15 behind the last one (Z 20, CH JH 27). All of it happens in the last and first 35 to 45 ms, in CH in 60.
3. **F TH V DH move with the clock.** The front noise stays. The open-mouth noise stands high at the border and falls by .8 dB a ms going into the hiss, so that it is gone after 25 to 35 ms (V: .4 dB, slower).
4. **A colour of its own for every voice**, 2 to 3 dB (F TH V DH 1.5 to 2), broad (half as alike after 1.1 kHz), the same in all its hisses of a sound. No new peaks for each hiss.
5. **Size.** All frequencies x size (men .82, warm 1.08, bright 1.13 of the mean mouth). Front room, as a quarter wave: SH 15 % of the length of the mouth in everybody, 2.8 cm in men, 2.3 warm, 2.1 bright. S 1.9 cm, 1.2 to 1.5, 1.1; that is 10 % of the mouth in men, 8 in bright women, warm ones between.
6. **Rounded lips behind it:** S 7 % lower, CH 5, Z 4, SH 3, F 3 dB less between 2 and 6.5 kHz.
7. **Widths:** S one hill of .7 octave, in warm voices two narrower ones (5.9 and 7.4 kHz). SH and CH two hills, 12 to 20 % wide.

**Not worth doing:** finer spectra that stand still; noise that pulses with the folds in Z V DH, as far as the judge can say; more flicker; blocks with soft edges.

## A. Which detail counts
`again.py` puts every S SH F TH Z V DH CH JH of 243 readings back as noise, at its own level and course (8 ms), everything else untouched. Two measures. *Judge* (`surprise.py`): how much more surprised the speech model is by the 80 ms that lie in a hiss, in nats: first code (what is said), 15 others (how it sounds). *Told* (`tell.py`): how often a small network, asked about people it has not seen, finds the true one of a pair from a coarse picture (5 moments x 24 bands).

| step | first code | others | told |
|---|---|---|---|
| ours | +.25 | +18.9 | 94 % |
| ours without the little peaks | +.20 | +15.0 | 97 % |
| ours, moved as theirs moves | +.13 | +13.7 | 93 % |
| their 13 regions, still | +.18 | +13.6 | 97 % |
| their 40 bands, still | +.16 | +12.8 | 94 % |
| 94 Hz, still | +.15 | +13.4 | 92 % |
| 13 regions, moving (12 ms) | +.02 | +9.5 | 92 % |
| 40 bands, moving | +.03 | +8.1 | 80 % |
| 190 Hz, moving | +.02 | +7.8 | 72 % |
| their picture to the last number, new phases | +.03 | +8.4 | 74 % |

So their own movement counts most, fineness only on top of it, and 190 Hz every 12 ms is fine enough. Steps of 5 ms bring nothing, 40 ms nearly do. In seven blind pairs a listener took the moving over the still one twice, the finer moving one twice, the untouched person over ours twice, and once `finem` over the untouched person.

**What the judge cannot do.** Another *real* hiss of the same voice with the same kind of neighbours gets +15.3, one of another voice +18.6. It measures how near one is to this very hiss. A rule that does not know that hiss cannot come near 7.8, and a random part always costs. The other measure gives those real hisses 82 and 85 %, but it cannot tell a mark of the codec from a mark of a mouth (see C).

## B. What the filter is
Single hisses, not means: 108 voices say 18 sentences full of hisses (`people.py`, `single.py`), 19,391 hisses. The size of a mouth is how far the spectra of all its vowels lie to the right of the mean ones; one reading gives it to 4 %.

**Whose resonances?** Laid on each other by size, men, warm and bright women have their bumps at the same places, and they are those of the vowels (2.80 and 3.95 kHz):

| | bumps, Hz for the mean mouth |
|---|---|
| F | 1940, 2830, 3950, 5000 |
| TH | 1880, 2920, 4100 to 4200, 5500 |
| DH | 1800, 2830, 4120, 5330 |
| S under its hill | 1960, 2920 (women) |
| SH | 2830 to 3000, 3620 to 3860, 6500 |

- F and TH have no room of their own to speak of: the whole mouth shows, 1 to 4 dB high.
- SH and CH are the third and fourth resonance themselves, the fourth 8 % lower than in vowels.
- S stands over the fourth: 4.6 kHz in men, 5.9 and 7.4 in warm, 8.1 in bright women. Under it the back rooms leak through.
- A dB of a bump in a person's own vowels is .3 dB in their S F TH between 2 and 5 kHz, .7 in SH at 2 to 3.2, .6 in DH; over 5 kHz .1.
- The vowel right beside it shows only in the 20 % of the hiss next to it (likeness of the bumps .1 to .5, in the middle 0 to .2).
- Everybody has a rise towards 11 kHz in F, TH and S, at the same place whatever their size. That is not a mouth.

**How much of a single hiss is explained** (middle of the hiss, 0 = by the sound alone, 100 = as by another take of the same place):

| | S | SH | CH | Z | F | TH | V | DH | mean of nine |
|---|---|---|---|---|---|---|---|---|---|
| sound and kind | 62 | 47 | 40 | 59 | 7 | 12 | 11 | 16 | 33 |
| sound and size | 55 | 44 | 37 | 52 | 6 | 10 | 11 | 14 | 30 |
| sound and the person's vowels | 58 | 50 | 43 | 57 | 16 | 18 | 24 | 34 | 38 |
| sound and neighbours | 4 | 6 | 8 | 6 | 34 | 29 | 34 | 24 | 17 |
| size and neighbours | 59 | 50 | 45 | 58 | 40 | 39 | 45 | 38 | 47 |
| the person | 88 | 91 | 84 | 84 | 54 | 50 | 48 | 48 | 70 |
| person and neighbours | 92 | 98 | 94 | 91 | 91 | 84 | 87 | 74 | 89 |

**One body for all?** How high a hiss lies, fitted on two kinds of voice, tried on the third, error in % of frequency:

| | place goes as size to the power | law | table per kind | two takes |
|---|---|---|---|---|
| S | 1.41 | 13 (men 17, warm 9, bright 11) | 9 | 3 |
| Z | 1.36 | 11 | 9 | 3 |
| SH | .81 | 5 | 5 | 1 |
| CH | .78 | 6 | 6 | 6 |
| JH | .83 | 6 | 6 | 2 |

- SH CH JH: one body does as well as three tables. Nothing is left that goes with the kind (3 to 4 %).
- S: were a mouth only larger or smaller, men's S would lie 10 % too high and bright women's 8 % too low. That part goes with the sex. Inside a kind size says little (r .3), and people differ by 10 %.
- What size leaves over belongs to the person: whose S lies high, their Z does too (likeness .94), and SH (.72) and CH (.59).
- By the whole curve (1.4 to 9.5 kHz) the law misses a person's S by 3.1 dB, a table per kind by 2.3, the law with the person's own place by 2.2; two takes differ by .8.

**Movement.** The hills hardly slide. In S before a back vowel 7 kHz falls by 30 dB in the last 35 ms and 5 kHz by 20, while 1.2 to 3 kHz stays; it only comes to light. A real slide: S before rounded vowels, its top from 5.9 to 4.8 kHz in 45 ms.

`rule.py` holds this as tables, `twonoises.py` in few numbers, always fitted without the voice that is painted (`moved.py`). At the edges (40 ms) a hiss moves by 4 to 5 dB. Said of what can be said:

| | S | SH | CH | JH | Z | F | TH | V | DH |
|---|---|---|---|---|---|---|---|---|---|
| the same for all neighbours | 53 | 46 | 56 | 42 | 42 | 41 | 38 | 26 | 19 |
| by neighbour | 63 | 63 | 64 | 50 | 48 | 59 | 49 | 42 | 32 |
| few numbers | 52 | 45 | 48 | 29 | 40 | 38 | 34 | 22 | 2 |

DH needs the tables. By how loud the hiss is, or by the clock, comes to the same in S SH Z; F TH V DH hang on the clock alone.

**The rule painted** (108 readings whose voice is known from other sentences):

| step | others | told |
|---|---|---|
| ours | +18.3 | 93 % |
| the rule, still | +14.3 | 94 % |
| the rule | +13.3 | 92 % |
| the voice's own colour, still | +13.1 | 93 % |
| the rule and the voice's own colour | **+11.4** | 90 % |
| the same out of few numbers | +14.3 | 93 % |
| the very hiss itself, still | +13.1 | 91 % |
| another real hiss of that voice | +15.3 | 84 % |

**Warm voices.** By the judge our hisses are furthest from people in men (+22.6), then warm (+18.7), then bright (+15.8). The hisses are not why warm voices fare differently. On the reading page Warm is the only one with its own mouth, and that costs the first code in V DH (+1.58), M N NG (+1.28), S (+.98) and vowels (+.61). With the mouth of the small model the same voices have .66, .30, .13 and .28; men and bright women given their own mouth get as bad.

## C. The noise itself
- **It is steady noise.** The strength of S SH F TH wavers by .8 to 1.1 dB in every region and rate, and regions side by side go together by .63 (8 to 30 times a second), .18 and .15 (faster). Plain steady noise sent once through the codec of the speech model: .8 to 1.2 dB, .63, .19, .18. Before the codec: .02 to .05. So the common flicker is the codec's, and `flicker()` in `src/hiss.js` has copied it. Whether real mouths do it these voices cannot say.
- The same goes for a wobble of the picture, 2 dB, half forgotten after 15 ms: a hiss painted without any, sent through the codec, has as much. A network that sees everything finds made noise in 98 of 100 pairs for such reasons; that number says nothing about mouths. Part of the gain of "moving" in A is this wobble.
- **With the folds** (`unsteady.py folds`, first partial over a turn; about .6 of what is there is found): Z over 6 kHz .70 to .76 in men, .53 to .59 warm, .42 to .44 bright, strongest half a turn after the voice, when the folds stand open. V .54 to .63, .43, .33, a little later (.56 to .60). DH goes with the voice itself. Between 1.5 and 3.5 kHz little, and with the voice.

## Not known
ZH was not in the sentences. The rule takes how loud a hiss is at every moment from the people; with a course of its own it has not been tried. The codec lifts the quiet region round 1 kHz by 2 to 6 dB, so the open-mouth noise there may be less than it looks. The front rooms are quarter waves of the hills, not measured rooms.
