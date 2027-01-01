# How real singers move their throats in songs, beside ours on the same words and notes

Measured on 2026-12-29 behind the wall of `typical-singing.md`: whoever wrote this page opened recordings and builds nothing. 17 women and 13 men (students singing English pop, N20EMv2), 289 pieces of 8 to 24 s. Ours sang the same words on the same notes at the same times with the voice of commit 8e03eeb (`body: 1400`; what came into the engine later that day, `effort`, is not in it). The body finder (`experiments/singing/finder.py`) read both. Numbers are median [lower quartile, upper quartile] over singers, one vote each, at least five. **[M]** measured, **[G]** a guess. Nobody has listened to anything built from this. All numbers: `bodies.json`.

**Three groups of ours.** `same-words.mjs` gives every woman a *bright* singer. These tunes go down to A3, and there the radio would take a *warm* one (`kindFor()` in `radio/v2/styles.js`). So the women were sung twice. Where one number stands for our women, it is the warm one. "Ours" are always our singers in a made-up room with noise, as if somebody had recorded them.

**The question:** "There's something missing still in the vowels and notes changes in how they adjust the modeled voice."

## In short
1. **People get louder when they go up, ours do not** [M]. 6 half steps higher: women +2.4 dB [1.6, 3.6], men +3.8 [3.5, 4.6]. Ours: warm -.4, bright 0, men -.4. 29 of 30 singers lie on that side. For men that is 5 times as far as people differ among each other (women 1.7).
2. **Women open the mouth when they go up. Ours are open already on low notes** [M]. R1 goes up by 2.4 half steps [1.2, 3.2] in 6; warm ones .4, bright ones 1.2. Men 1.3 [.9, 1.4], ours .8. So on low notes R1 of our women is 4 to 5 half steps too high in EH, AE, AH and AY; on high notes EH fits.
3. **People begin a vowel strong and let go. Our women swell into it** [M]. Loudness against the middle of the vowel, 0 / 20 / 40 ms after it begins: women -.3 / +.8 / +.9 dB, warm -4.4 / -2.7 / -2.0, bright -4.9 / -2.8 / -2.0. Every woman lies on that side, after every kind of consonant. Men +.4 / +1.0 / +.9, ours -1.6 / -.1 / +.2.
4. **The mouth is slower than the pitch, and ours is too quick at both ends** [M]. 40 ms into a vowel, 13% of the way from the last vowel is left in R2 (men 12%), in ours 7% (men 5%). 20 ms before a vowel ends, 12% of the way to the next one is done (men 8%), in ours nothing. The pitch: 4% left after 40 ms (men 10%); ours are 2 to 4% past the note.
5. **In held notes the mouth of people moves about twice as much, and loudness and colour go together** [M]. R1 and R2 wander by .4 half steps, in ours by .2. When a held note swells by 10 dB, 1.2 to 4 kHz gains 4.7 dB more than the rest in women and 7.0 in men. In ours it loses 1 to 2.
6. **Stress is not loudness in people** [M]. A stressed vowel is .2 dB louder in people, 1.4 (women) to 1.7 dB (men) in ours. What people do has a place in ours, too: R1 .8 half steps higher (ours 1.3 and .9) and 1 dB more at 1.2 to 4 kHz (our women .8, our men only .2).
7. **R1 of our women is too wide** [M, size by the yardstick]. Found: women 75 Hz [46, 80], warm 121, bright 157. With narrow ones the finder says a seventh to a fifth too little, so about 90 against 140 to 150. Men are alike (93, ours 86).
8. **Steepness of the partials cannot be measured well enough** in such recordings. "Slope hardly goes along with height" is partly the finder's own doing (part 6).

## 1. Height
Every vowel sung counts once. Which vowel and which recording it is, is taken out. Change for 6 half steps up:

| | women | warm | bright | men | ours |
|---|---|---|---|---|---|
| **loudness, dB** | 2.4 [1.6, 3.6] | -.4 | 0 | 3.8 [3.5, 4.6] | -.4 |
| **R1, half steps** | 2.4 [1.2, 3.2] | .4 | 1.2 | 1.3 [.9, 1.4] | .8 |
| R2 | 0 [-.3, .2] | **-.9** | 0 | .4 [.3, .5] | 0 |
| R3 | .35 [.2, .6] | .05 | .1 | .3 [.2, .3] | 0 |
| **1.2 to 4 kHz against the whole, dB** | 3.1 [2.8, 4.2] | .6 | 1.2 | 1.0 [.4, 2.1] | .7 |
| 1st partial beside the slope, dB (half of it arrives) | 1.0 [.4, 1.4] | .4 | .7 | 1.1 [.9, 2.0] | .2 |
| slope, dB an octave (a quarter to a half arrives) | .2 [-.1, .6] | .1 | .2 | -.1 [-.2, 0] | -.1 |

Step by step, against the lowest notes (half steps over the 10% lowest):

| | +3.5 | +6.5 | +9.5 | +13 |
|---|---|---|---|---|
| women, dB louder | 2.2 | 2.9 | 3.3 | 3.7 |
| men, dB louder | 1.2 | 3.4 | 4.9 | 6.6 [5.7, 7.8] |
| ours, all groups | 0 to .2 | -.7 to .1 | -.7 to .2 | -.8 to -.1 |
| women, R1 | 1.3 | 2.0 | 3.5 [2.8, 5.8] | ? |
| warm / bright, R1 | .4 / .8 | .4 / 1.5 | .5 / 1.9 | ? |
| men, R1 | .6 | 1.2 | 1.6 | 2.6 |
| ours, men, R1 | .5 | .6 | .9 | 1.4 |
- **Songs are like scales:** trained singers got 5.5 dB (women) and 3.5 (men) louder in 6 half steps (`height.md`). Students in songs: 2.4 and 3.8.
- **The mouth opens by itself, not because it is louder:** at the same loudness R1 still goes up by 2.4 (women) and 1.1 (men).
- The warm ones let R2 fall by .9 half steps. No group of people does that.
- The same within single pieces instead of recordings: 2.5 dB and 3.6 dB, R1 2.4 and 1.3. So it is not only that choruses are recorded louder.

## 2. Vowels
Hz. **Bold**: ours lie outside the quartiles of people. "?": cannot be read in enough singers. Low: up to 4 half steps over the low note (about A3 in women, B2 in men). High: from 6 on.

| low | women R1 | warm / bright | women R2 | warm / bright | men R1 | ours | men R2 | ours |
|---|---|---|---|---|---|---|---|---|
| IY | ? | ? | 2468 [2301, 2640] | **2869** / **3274** | 407 [376, 442] | **366** | 2170 [2077, 2255] | **2380** |
| IH | 489 [467, 542] | **605** / **626** | 2174 [2118, 2214] | **2428** / **2717** | 480 [454, 496] | 477 | 1906 [1809, 1930] | **1994** |
| EY | 532 [522, 581] | **645** / **656** | 2230 [2101, 2368] | **2544** / **2890** | 462 [446, 485] | **513** | 2038 [1880, 2139] | 2097 |
| **EH** | 653 [590, 687] | **827** / **934** | 1901 [1780, 1981] | **2135** / **2385** | 579 [545, 596] | **624** | 1690 [1641, 1794] | **1795** |
| **AE** | 712 [639, 744] | **939** / **1036** | 1888 [1812, 2005] | 1973 / **2256** | 660 [606, 670] | **687** | 1644 [1628, 1816] | **1832** |
| AA | 750 [669, 765] | **899** / **995** | 1413 [1288, 1464] | 1404 / **1530** | 693 [667, 707] | **711** | 1225 [1204, 1252] | **1145** |
| AO | 670 [638, 719] | **824** / **981** | 1202 [1150, 1275] | 1191 / **1323** | 577 [534, 622] | **633** | 980 [955, 1113] | 955 |
| AH | 629 [589, 679] | **808** / **857** | 1653 [1558, 1723] | 1721 / **1954** | 579 [523, 604] | **643** | 1420 [1374, 1479] | 1386 |
| OW | 555 [533, 601] | **681** / **727** | 1248 [1146, 1318] | **1410** / **1452** | 506 [468, 520] | **537** | 1024 [968, 1070] | **1100** |
| **UW** | ? | ? | 1513 [1465, 1605] | **1462** / 1534 | 390 [378, 408] | **365** | 1365 [1261, 1435] | **1105** |
| AY | 728 [700, 754] | **968** / **1056** | 1664 [1615, 1713] | **1839** / **2127** | 709 [671, 728] | 728 | 1489 [1418, 1567] | 1436 |

| high | women R1 | warm / bright | women R2 | warm / bright | men R1 | ours | men R2 | ours |
|---|---|---|---|---|---|---|---|---|
| IY | ? | ? | 2405 [2341, 2496] | **2578** / **3206** | ? | ? | 2221 [2085, 2287] | 2258 |
| EH | 797 [742, 848] | 845 / **1011** | 1825 [1736, 1944] | 1908 / **2348** | 629 [587, 659] | 659 | 1722 [1653, 1834] | 1755 |
| AE | 731 [701, 768] | **873** / **1067** | 1853 [1796, 1889] | **2008** / **2389** | 644 [620, 695] | **700** | 1743 [1688, 1806] | 1779 |
| AA | 780 [763, 835] | **882** / **1063** | 1467 [1366, 1511] | 1472 / **1667** | 726 [664, 755] | 743 | 1309 [1255, 1338] | **1225** |
| AH | 729 [718, 811] | **839** / **969** | 1618 [1566, 1740] | 1649 / **1918** | 623 [582, 653] | **667** | 1467 [1423, 1501] | **1421** |
| OW | 667 [633, 802] | 713 / **825** | 1254 [1214, 1339] | **1453** / **1480** | 554 [526, 583] | 571 | 1132 [1091, 1199] | 1144 |
| UW | ? | ? | 1548 [1473, 1627] | **1462** / 1535 | ? | ? | 1407 [1340, 1541] | **1213** |
| AY | 807 [777, 842] | **918** / **1131** | 1675 [1640, 1774] | 1730 / **2049** | 742 [694, 765] | **776** | 1531 [1484, 1591] | **1435** |
- **EH and AE of women on low notes, which Izzie named:** R1 is 4.2 and 4.9 half steps too high in the warm ones, 6.7 and 6.8 in the bright ones, in every singer. R2 is 1 to 2 (warm) and 3 to 4 too high.
- Two things add up there [M]. **The whole voice** has a shorter throat: all places times 1.02 [.97, 1.06] in women, 1.11 in warm and 1.20 in bright ones, which is 1.5 and 2.8 half steps. And **R1 is too high for that throat**, by 2 to 3 half steps in the middle of all vowels, most in AE. Against the middle of all of a singer's own vowels AE lies +.9 half steps [-.4, 1.8] in people and +2.6 in the warm ones, EH -.5 and +.2.
- **Vowels lie too far apart:** the spread of R2 is 3.6 half steps in women, 3.9 warm, 4.6 bright; men 3.5, ours 4.4. IY is too far in front, **UW too far back**: against their own middle 1 to 1.6 half steps below it in people, 3.3 to 4.9 in ours. In men it is the only large fault of a vowel (R2 3.6 half steps too low).
- **Men's vowels are nearly right.** All but UW lie within 2 half steps, R1 mostly a little too high.
- ER has nearly no R in these singers (R3 2707 Hz in women, 2377 in men; ours 2448, 2005). That is their accent, not our fault [G]. **AE and EH are near each other here, and UW is in front: that may be accent, too** [G]. That R1 rises with height is not.
- **Repeats of a vowel differ more in people:** 1.2 to 4 kHz varies by 3.9 dB (women) and 3.5 (men) from one to the next, in ours 2.4 to 2.8; R1 by 1.6 and 1.5 half steps, ours 1.3 and 1.0.

## 3. Held notes
One vowel on one note, 350 ms or more, without its first and last 60 ms. 20 to 33 notes a singer, in ours 41 to 58, because their pitch stays put more often.

| | women | warm / bright | men | ours |
|---|---|---|---|---|
| **R1 wanders, half steps** | .41 [.36, .44] | .23 / .26 | .37 [.26, .44] | .20 |
| **R2 wanders** | .38 [.33, .46] | .19 / .20 | .37 [.29, .41] | .19 |
| R1, last third against the first, whichever way | .71 [.58, .83] | .34 / .40 | .64 [.49, .72] | .28 |
| R1, last third against the first | -.33 [-.54, -.11] | 0 | -.06 [-.29, -.03] | 0 |
| loudness, the same, dB | -1.2 [-1.9, -.7] | -.4 | -1.3 [-1.5, -.5] | -.6 |
| **1.2 to 4 kHz when it is 10 dB louder** | 4.7 [2.9, 6.1] | -2.2 / -1.3 | 7.0 [2.0, 8.8] | -1.1 |
| loudness at 10, 30, 50, 70, 90% | 0, -.6, -.9, -1.1, -1.9 | -1.6, -.7, -.5, -.8, -1.9 | 0, -.5, -.8, -1.0, -1.7 | -.4, -.8, -.8, -.9, -1.2 |

How a vowel of 200 ms or more begins, loudness against its middle, dB:

| ms after the beginning | 0 | 20 | 40 | 60 | 100 |
|---|---|---|---|---|---|
| **women** | -.3 [-.8, .4] | .8 [.4, 1.2] | .9 [.5, 1.1] | .7 | .2 |
| **warm / bright** | -4.4 / -4.9 | -2.7 / -2.8 | -2.0 / -2.0 | -1.4 / -1.3 | -.5 / -.4 |
| men | .4 [-.2, .9] | 1.0 [.5, 1.4] | .9 [.5, 1.3] | .7 | .2 |
| ours | -1.6 | -.1 | .2 | .2 | 0 |
- At 20 ms our women are 3 to 4 dB behind after M N, after L R W Y, after P T K, after a hiss, after B D G and after nothing. It is the voice, not a consonant.
- The engine itself moves R1 by .14 and R2 by .11. The finder adds noise, so the real gap is larger: about 2.5 times [G].
- **What it does:** it goes down. Loudness, brightness and, in women, R1 sink together. The last 100 ms of a vowel have .8 to 1.0 dB less at 1.2 to 4 kHz, in ours +.1 to +.3.
- Vibrato is small in these singers (.1 half steps), so what goes along with it cannot be told.

## 4. When the note changes
**From vowel to vowel**, consonants or not in between. How much of the way from the last one is left, and how much of the way to the next one is done (0: none, 1: all):

| | women | warm / bright | men | ours |
|---|---|---|---|---|
| pitch, 0 / 20 / 40 / 60 ms after the vowel begins | .12 / .07 / .04 / .05 | 0 / -.06 / -.04 / -.03 | .15 / .10 / .10 / .08 | .04 / -.01 / -.02 / -.01 |
| **R2, the same** | .32 / .22 / **.13 / .08** | .29 / .14 / .07 / .02 | .27 / .17 / **.12 / .07** | .28 / .12 / .05 / .02 |
| R2, 40 / 20 / 0 ms before it ends | .05 / **.12 / .18** | -.02 / 0 / .08 | .03 / **.08 / .17** | -.01 / 0 / .06 |
| R1, the same, men only | | | .11 / .18 / .28 | .05 / .10 / .19 |
- **When:** over a voiced consonant the pitch is halfway 65 ms [60, 80] before the new vowel in women, 70 [50, 80] in men; ours 80 and 85. The way from 20 to 80% takes 63 and 75 ms; ours 46 and 63.
- **From vowel straight to vowel** (few: 10 women, 6 men, 3 to 5 times each): the way of R2 takes 80 ms [64, 102] and 108 ms [90, 128], ours 52 to 60. The pitch goes first, the mouth is halfway about when the new vowel begins.
- **Loudness** falls by 5.2 dB [4.4, 5.7] over a voiced consonant in women, by 7.6 in warm and 8.6 in bright ones. Men 5.6, ours 5.2.

**Within one vowel** the note changes rarely (mostly 2 to 9 times a singer, 27 singers). The size of a change is about 2.3 half steps:
- R1 goes the same way as the pitch: 1.6 half steps [1.0, 2.2] in women, .2 (warm) and .3 (bright) in ours; men 1.3 [.3, 1.8], ours .6. It moves together with the pitch, not after it (0 ms going up, 15 going down).
- Going **down** people get 4.0 dB softer [3.1, 5.5] in women and 3.1 [1.6, 5.9] in men. Ours .4 to .8. Going **up** they do not get louder at once, but dip by 1.5 dB on the way (ours .2 to .7).
- Going up takes 75 to 80 ms, in ours 46 to 63.

## 5. What was wrong in `laws.py`
A corrected copy is `tools/typical/bodies_laws.py`. The old one says the same about height and vowels, but:
- **"Held" was one pitch, not one vowel.** Every syllable sung on it was in it, so a new vowel counted as movement. R1 wanders by 1.17 half steps in women and 1.12 in ours by the old way (no difference), by .41 and .26 by the new one.
- "Height" compared other vowels and recordings with each other, and the loudness of recordings made at other distances.
- The time of a movement was the first moment over one half. Noise makes that too early. Now a ramp is fitted.
- "The same vowel" could be two syllables with a consonant between.

## 6. How far to trust it
**The made-up room is like the real ones:** noise in pauses 56 to 63 dB under the voice, theirs 52 to 67; it dies away a little slower (18 to 19 dB in 80 ms, theirs 21 to 23), so it is rather too hard. The same bandwidth (16 kHz sampling).

| middle of a vowel, ours in the room against the truth of the engine | R1, half within | R2 | R3 |
|---|---|---|---|
| bright women | .5 half steps | .3 | .3 |
| warm women | .8 (.3 too high on low notes) | .3 | .25 |
| warm women with resonances half as wide | .5 to .65 | .2 to .3 | .2 |
| men | .4 (.2 too low) | .3 | .4 (.4 too high) |
- **R1 cannot be read** in a fifth to a quarter of the low vowels of women and in half of the high ones: hardly ever in IY and UW. Those are left out in people and ours alike.
- **Does R1 only seem to follow the note?** No. The engine moves R1 by .30 half steps in 6, the finder says .37. With narrow resonances, as people have them, .30 and .34.
- **Widths:** the engine has 140 / 150 / 99 Hz (warm, bright, men), found are 121 / 157 / 86; with half the width 70, found 56.
- **Slope and 1st partial do not survive** (`bodies_sure.py`, 16 throats that never were). Of a change of slope 20 to 50% arrives, of the 1st partial 10 to 25%, and the correlation with the truth is .1 to .4. The finder holds both near the middle of a singer. Fitted once more over a whole vowel, half of a change of the 1st partial arrives, the slope gets no better. So "1.2 to 4 kHz against the whole" stands in for it here: it needs no model, but it also has R1 and R2 in it.
- **Safe** (all or nearly all singers on one side, no model needed): loudness with height, loudness at the beginning of a vowel, stress, brightness when a held note swells. **Good:** R1 and R2 of the vowels, R1 with height, what is left of the last vowel, wandering. **Weak:** changes within a vowel and from vowel straight to vowel, because they are few.
- The aligner sets the borders of vowels some 9 ms late in the recordings. Set right, the gap at the beginning of a vowel would be at most .5 dB smaller, what is left of the last vowel larger, and what is done of the next one about a quarter smaller [G].
- People are fitted worse than ours (3.8 and 4.2 dB against 2.9). Something in them is not in the model.

**Not known**
- **Microphones.** A singer who leans back on high notes would be louder than measured. On the whole, people have less at 2 to 4 kHz than ours: women 3 to 8 dB less than warm, 10 to 11 less than bright ones; men 3 to 5. Voice or microphone, nobody can tell from here.
- **Ours sang every note equally strong here** (`vel: .85`). What the radio adds (`arcs`) is not in it. In songs of the radio the same finder found -.1 dB for 6 half steps.
- Students singing a known song are not trained singers. Trained ones on scales got louder still.
- R1 of IY and UW in women, vibrato, notes over E5.

## 7. Files
`tools/typical/bodies-ours.mjs` (ours on the same words, with the truth), `bodies.py` (`cut`, `read`, `find`, `floor`), `bodies_laws.py` (`rows`, `pool`, `show <words>`, `old`), `bodies_sure.py`. From nothing: about 15 minutes on 12 processes and 20 on the graphics card. Single singers stay in `refs/typical-singing/work/bodies/` (4 GB, ignored by git).
