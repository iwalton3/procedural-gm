# What an ear gets: our women against women who sing

Measured on 2026-12-28, branch `hear-voice`, version 1. A listener hears our computed women as "kind of androgenous or maybe strange, like part of it is feminine but when more exerted it is androgenous or strange", "a bit like falsetto at times", "a little vocaloid-ish". A voice whose average partials were matched to 35 real women was heard as worse ("something stuck in their throat", "too much breath", "the harmonics feel off", "resonance strangeness and wheeziness"). So this page looks at what averages hide: courses through time, one cycle of the folds, what an ear makes of it, loud against soft, high against low.

The wall of `typical-singing.md` holds: whoever wrote this opened recordings and builds nothing. Every number is pooled: **middle [lower, upper quartile] over singers**, one vote each, nothing for fewer than five. The listener's own ideas (contour of the harmonics, strongest partial, noise and filter as line plots, what is unexplained, minimum phase) are parts 2 to 5. **Nobody has listened to anything here.** A number says what differs, not what is heard.

*radio*: 16 bright women of the radio as it is now. *found*: the same 16 songs and singers with the settings that a search found (FIT in `listening/throats/make.mjs`). People are always three groups of women, in this order: **pop** (36 students and amateurs) / **CoVox** (22, pop and lullaby) / **trained** (9, VocalSet).

## In short
1. **Each of our two voices has its own fault in the high notes, and people have neither [strong].** From low notes (B3 to E4) to high ones (G4 to C#5) the 1st partial of women moves by -0.2 / 0.5 / 1.0 dB of the whole sound. In the radio voice it jumps by **+7**: below E4 it is as weak as in trained men (-9.9 dB; women -3 to -5, trained men -12 to -14), above B4 there is hardly anything else (-0.6 dB). That is a man's mix that flips into a falsetto within an octave. In the found voice the 1st partial stays, but 4 to 7 kHz rise by **+8 dB** (women 0.7 / -3.5 / 1.6), and what rises there buzzes.
2. **The folds of both open too slowly for a woman [strong as a measurement, not known whether it is heard].** Real voices are close to minimum phase, closer than ours. `swing` .7 turns the 1st partial back by almost half a cycle (-.46, -.47 turns); women have -.23 / -.13 / -.20, trained men -.38 [-.39, -.35]. About **.15 to .35** would fit women, .6 trained men.
3. **Ours stand still where people move, and flicker where people are calm [strong].** A held vowel gains or loses 2.1 / 2.2 / 1.9 dB from end to end, ours 1.0 and 0.8. But within 50 ms 4 to 7 kHz change by 2.8 dB in the radio voice (women 1.8 / 1.4 / 1.6), 2 to 4 kHz by 2.1 and 2.0 (1.4 / 1.2 / 1.5). Slow drift too small, quick drift too large.
4. **Phrases have no shape of loudness [strong].** The last tenth of a phrase is 2.8 / 3.4 / 2.9 dB softer in people, 0.7 and 0.8 in ours. And one phrase is like the next: at the same place they differ by 2 to 4 dB in people, by 0.6 to 1.0 in ours.
5. **Everything happens at once [likely].** Quick changes (11 to 23 a second) that hit the whole spectrum together have 2.5 dB more weight than in people. At the end of a vowel 1 to 2 kHz go 23 / 12 / 11 ms before the low sound does, in ours 5 and 3 ms.
6. **The treble of the found voice behaves like a man's.** Of 39 numbers that tell women from men in both collections, 3% lie on the men's side in CoVox women, 23% in the radio voice, 33% in the found one. Its worst: 3 to 7 kHz swell and fade as one block, and every cycle is a spike there (crest 8.6 dB; women 7.4 / 7.3 / 7.0, men 8.2 / 8.5; radio 6.4).
7. **The breath of the found voice puffs.** At 4 to 7 kHz 48% of its noise fall into a quarter of the cycle, 38 / 39 / 42% in women, 43% in the radio voice. This may be the wheeze: not more breath, but breath that is chopped.
8. **Not the reason:** the row of the partials is as smooth in ours as in people, no dips are missing. The usual statistics of sound texture (spread, skew, kurtosis, most rates) are within people's range once ours stand in a room.

## Which numbers separate ours from people
1973 numbers were tried, so some would differ by chance. A number counts only if ours lie outside of **all three** groups on the same side, and if they still do after our voices were put into a made-up small room with a cheap microphone and hiss. *Spreads*: distance from the nearest group, one spread is that of single singers (quartiles). 0: inside.

| | | women: pop / CoVox / trained | radio | found | spreads: radio, found | says |
|---|---|---|---|---|---|---|
| 1 | held vowel, end to end, dB | 2.1 / 2.2 / 1.9 | 1.0 | 0.8 | **-2.3, -2.6** | both, found worse |
| 2 | last tenth of a phrase, dB | -2.8 / -3.4 / -2.9 | -0.7 | -0.8 | **+1.6, +1.7** | both |
| 3 | place of partial 2 (and 1) in the cycle, turns | -.06 / -.06 / -.06 (-.23 / -.13 / -.20) | -.22 (-.46) | -.24 (-.47) | **-2.1, -2.1** (-1.6, -1.7) | both |
| 4 | 2-4 kHz flicker within 50 ms, dB | 1.4 / 1.2 / 1.5 | 2.1 | 2.0 | **+2.1, +1.7** | both, radio worse |
| 5 | quick changes of the whole spectrum, 16 a second, dB of all changes | -15.4 / -15.1 / -15.4 | -12.9 | -12.8 | **+2.0, +1.9** | both |
| 6 | 1-2 kHz end before the low sound, ms | -23 / -12 / -11 | -5 | -3 | **+1.3, +2.0** | both, found worse |
| 7 | breath at 4-7 kHz in the best quarter of the cycle | .38 / .39 / .42 | .43 | .48 | 0, **+2.6** | **found only** |
| 8 | crest of one cycle at 4-7 kHz, dB | 7.4 / 7.3 / 7.0 | 6.4 | 8.6 | -1.6, **+2.1** | found like a man |
| 9 | 4-7 kHz, high notes against low, dB | 0.7 / -3.5 / 1.6 | 0.4 | 7.9 | 0, **+1.8** | **found only** |
| 10 | 1st partial, high notes against low, dB | -0.2 / 0.5 / 1.0 | 7.1 | 0.7 | **+2.0**, 0 | **radio only** |
| | partials 2 to 4 wander, dB | 2.4 / 2.1 / 2.2 | 1.4 | 1.3 | -1.5, -2.5 | both, found worse |
| | 4-7 kHz flicker within 50 ms, dB | 1.8 / 1.4 / 1.6 | 2.8 | 2.1 | +3.9, +0.9 | radio worse |
| | noise at 1-2 kHz of all, dB | -32 / -35 / -38 | -46 | -46 | -2.5, -2.4 | known: too clean |
| | voice over noise, 2-4 kHz, dB | 9 / 13 / 19 | 27 | 23 | +4.1, +1.2 | known; the found voice is nearer |

- **What may explain that the found voice lost:** 7, 8, 9, then 1, 6 and the still partials 2 to 4. **What cannot:** voice over noise, flicker at 4 to 7 kHz, the 1st partial over the notes; there the voice that was liked better is further from people.
- **What may explain "androgynous" in both:** 3, and the low notes of the radio voice (number 10).
- **"Vocaloid-ish":** 1, 2, 5, 6: a sound that is switched, not played.

## 1. The picture in the ear
30 bands of a cochlea, envelopes to the power of .3, phrases of 1.5 to 14 s with their middle note between G#3 and C5, brought to E4 with the change that people show from note to note.

| Hz | 272 | 408 | 582 | 804 | 1086 | 1444 | 1901 | 2483 | 3223 | 4166 | 5365 | 6893 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **level of all**, pop | -13 | -11 | -12 | -13 | -20 | -22 | -23 | -32 | -30 | -32 | -38 | -39 |
| CoVox | -14 | -8 | -17 | -11 | -16 | -20 | -29 | -30 | -29 | -32 | -38 | -33 |
| trained | -17 | -11 | -12 | -15 | -14 | -20 | -18 | -23 | -21 | -27 | -42 | -36 |
| radio | -15 | -10 | -11 | -12 | -18 | -20 | -23 | -24 | -20 | **-22** | **-34** | -33 |
| found | -10 | -9 | -12 | -14 | -24 | -20 | -22 | -23 | -22 | -30 | **-31** | **-28** |
| **steepest rise in 20 ms, dB**, pop | 13 | 15 | 15 | 14 | 13 | 13 | 14 | 12 | 14 | 13 | 12 | 12 |
| CoVox | 13 | 14 | 13 | 14 | 14 | 14 | 14 | 13 | 14 | 12 | 11 | 10 |
| trained | 9 | 9 | 9 | 9 | 10 | 10 | 10 | 10 | 11 | 11 | 9 | 10 |
| radio, dry / in a room | 12 / 12 | 12 / 12 | 14 / 13 | 16 / 15 | 15 / 14 | 17 / 16 | 18 / 16 | 17 / 14 | 16 / 14 | 16 / 13 | 14 / 12 | 13 / 13 |
| **in step with the band 6 higher**, pop | .28 | .39 | .56 | .68 | .38 | .52 | .60 | .48 | .50 | .63 | | |
| pop men | .31 | .36 | .57 | .59 | .41 | .57 | .59 | .56 | .63 | .77 | | |
| radio | .26 | .13 | .35 | .63 | .40 | .50 | .61 | .47 | .36 | .42 | | |
| found | .21 | .35 | .47 | .51 | .38 | .41 | .48 | .62 | **.68** | .64 | | |

- **Spread** (.31 to .45), **kurtosis** (2.4 to 3.5 up to 4 kHz) and the powers at 1, 2, 4, 8 and 32 changes a second are within people's range in both voices once the room is there. Two holes: at 3.7 to 4.2 kHz ours vary too little (spread .25 and .27; women .30 to .34), and in the found voice everything above 4 kHz varies too little slowly (half a change to one a second: 3 to 5 dB less).
- **Rate and scale:** 16 changes a second across the whole spectrum -12.9 and -12.8 dB (people -15.1 to -15.4), 32 a second -16.3 and -16.7 (-18.0 to -19.5). In a room the first becomes -13.6 and -13.7. Changes of half, a fifth or finer parts of the spectrum: as in people.
- **Dry onsets are steep from 1.4 to 2.5 kHz** (17 to 18 dB in 20 ms, people 10 to 14); in a room 14 to 16.
- **What separates women from men** most, besides the low bands: the treble of women moves in pieces, that of men as one block (2.8 kHz with the band at 5.4: .42 / .49 against .61 / .68; radio .33, found .67).

## 2. Courses through time
**A syllable** (a vowel begins when 1 to 4.5 kHz come within 6 dB of its middle; against the middle of the same vowel; only syllables that broke off before).

| | -60 ms | -20 | 0 | +20 | +60 | 20% | 80% | end -40 | end | +20 | +60 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **loudness, dB**, women | -15 / -14 / -7 | -10 / -8 / -5 | -1 / -1 / -3 | 0 / 0 / -2 | 0 / 0 / -1 | 0 / 0 / -1 | -1 / 0 / 0 | -1 / 0 / 0 | -2 / -1 / -1 | **-3 / -4 / -6** | -6 / -6 / -9 |
| radio, found | -12, -11 | -10, -10 | -1, 0 | 0, 0 | 0, 0 | 0, 0 | 0, 0 | 0, 0 | -1, -1 | **-6, -6** | -7, -8 |
| **1-2 kHz, dB**, women | -19 / -17 / -15 | -12 / -13 / -9 | -2 / -2 / -4 | 1 / -1 / -2 | 1 / 0 / -1 | 1 / -1 / -1 | -1 / 0 / 0 | -1 / 1 / 0 | -4 / -3 / -3 | **-9 / -8 / -12** | -13 / -11 / -21 |
| radio, found | **-25, -26** | -14, -15 | -2, -3 | 0, 0 | 0, 0 | 0, 0 | -1, -1 | -1, -1 | -3, -3 | **-16, -16** | -19, -23 |
| **voice over noise 2-4 kHz, dB**, women | -7 / -8 / -8 | -6 / -8 / -6 | -4 / -3 / -4 | 0 / 0 / -1 | 0 / 0 / -1 | 0 / 0 / -1 | 0 / 0 / 0 | 0 / 0 / 0 | -2 / -3 / -5 | -3 / -6 / -11 | -4 / -8 / -8 |
| radio, found | -11, -10 | -16, -12 | **-13, -9** | **-5, -2** | 0, 0 | -1, 0 | -1, -1 | -1, -1 | **-11, -7** | -12, -8 | -7, -6 |
| **R1, %**, women | -12 / -11 / 1 | -9 / -3 / 1 | -5 / -3 / 2 | -3 / -3 / 2 | 0 / 0 / 1 | -1 / -1 / 1 | -1 / 0 / 0 | -1 / 0 / -1 | -3 / -2 / -1 | -6 / -1 / -3 | -9 / -4 / -4 |
| radio, found | -5, -3 | -2, -1 | -2, -1 | -1, 0 | 0, 0 | 0, 0 | 0, 0 | 0, 0 | -2, -1 | -3, -1 | -4, 1 |

- **Where ours leave the band of people:** 20 ms after the end of a vowel (loudness, 1 to 2 kHz), and in the first and last 20 ms, where noise takes over from a voice that is very clean in between. As that voice is 7 to 18 dB cleaner than people's, its borders stand out more; in absolute numbers they are as noisy as theirs.
- **How different one syllable is from the next** (quartile range): pitch at 80% of the vowel 43 / 37 / 43 cents, ours 22 and 23; loudness at 20 ms after the end 5 / 6 / 7 dB, ours **14 and 16**; R2 in the last 40 ms 13 / 12 / 14%, ours 6 and 5.

**A phrase**, tenth by tenth, against its own middle, loudness in dB:

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | phrases differ |
|---|---|---|---|---|---|---|---|---|---|---|---|
| pop | 1.0 | .7 | .3 | .4 | .3 | .3 | 0 | -.2 | -1.1 | **-2.8** | 2.1 to 4.4 |
| CoVox | 1.7 | 1.1 | .8 | 1.3 | .5 | .5 | -1.0 | -.5 | -.9 | **-3.4** | 1.3 to 4.0 |
| trained | .2 | 2.1 | .9 | 1.2 | .3 | -.7 | -.4 | -1.0 | -1.4 | **-2.9** | 2.5 to 5.8 |
| radio | .2 | 0 | -.1 | .1 | 0 | .1 | .2 | 0 | 0 | -.7 | **.7 to 1.0** |
| found | .2 | -.1 | .1 | .1 | .1 | .1 | .2 | 0 | -.1 | -.8 | **.6 to .9** |

**Within a held vowel** (over .24 s, brought to F4): the middle change within so many ms.

| | 20 ms | 50 | 100 | 200 | 400 | end to end |
|---|---|---|---|---|---|---|
| loudness, dB, women | .4 / .4 / .5 | .6 / .7 / .8 | .9 / .9 / 1.1 | 1.2 / 1.2 / 1.1 | 1.6 / 1.6 / 1.3 | 2.1 / 2.2 / 1.9 |
| radio, found | .5, .5 | .8, .7 | .9, .8 | .9, .8 | .9, .9 | **1.0, .8** |
| 2-4 kHz, dB, women | 1.1 / .9 / .9 | 1.4 / 1.2 / 1.5 | 1.9 / 1.6 / 2.0 | 2.5 / 2.1 / 2.1 | 3.2 / 3.1 / 2.5 | 3.8 / 4.1 / 4.0 |
| radio, found | 1.4, 1.3 | **2.1, 2.0** | 2.6, 2.4 | 2.4, 2.6 | 2.8, 2.6 | **2.4, 2.8** |
| 4-7 kHz, dB, women | 1.4 / 1.2 / 1.0 | 1.8 / 1.4 / 1.6 | 2.1 / 1.8 / 2.2 | 2.4 / 2.2 / 2.4 | 2.9 / 2.8 / 2.8 | 3.7 / 3.4 / 4.1 |
| radio, found | 1.8, 1.5 | **2.8, 2.1** | 3.1, 2.5 | 3.2, 2.6 | 3.5, 2.4 | 3.0, 2.6 |
| R1, %, women | 1.0 / 1.0 / 1.1 | 1.8 / 2.2 / 2.6 | 3.2 / 3.3 / 3.8 | 4.6 / 4.7 / 4.3 | 5.9 / 6.2 / 5.7 | 8.1 / 7.1 / 8.7 |
| radio, found | .9, .9 | 1.9, 1.7 | 2.6, 2.3 | 3.0, 3.0 | 3.0, 3.2 | **4.7, 3.7** |
| R2, %, women | 1.4 / .7 / 1.0 | 2.8 / 1.4 / 1.6 | 4.3 / 1.9 / 2.5 | 6.3 / 2.8 / 2.8 | 8.8 / 3.8 / 4.2 | 11.2 / 6.3 / 6.6 |
| radio, found | .9, .8 | 1.9, 1.5 | 2.6, 2.1 | 2.4, 2.1 | 3.0, 1.9 | **3.6, 3.2** |

- **People drift: the longer one waits, the more has changed. Ours change at once and then no more.** That is a shimmer around a point, not a movement.
- **The mouth stands in ours.** The engine's own resonances move by 0.7% (R1) and 0.5 to 0.8% (R2) within a vowel; what the yardstick reads in ours (3 to 5%) is mostly its own error, so the true gap to people is larger than the table says.

## 3. The row of the partials
Partials 2 to 15 against the smoothest mouth that could have made them (six resonances, one hole, one slope).

| | women | radio | found | men: pop, trained |
|---|---|---|---|---|
| left over, dB | 1.7 / 1.7 / 2.3 | 2.2 | 1.9 | 1.7, 2.8 |
| partials more than 4 dB too low, a note | 0 / .1 / .3 | .7 | .2 | 0, .9 |
| single partials against their neighbours, dB | 3.6 / 3.7 / 3.4 | 3.9 | 3.5 | 3.9, 4.9 |
| a pattern that stays at the same Hz in all notes of a singer, dB | .8 / .8 / 1.1 | 1.3 | 1.1 | 1.0, 1.3 |

- **Nothing is missing here.** People have no dips that ours lack, ours have none that people lack. A pattern that belongs to one singer (side branches, room, microphone) is only about 1 dB.
- A dip of 8 dB and 150 Hz is swallowed by the fit to 3 dB, so narrow dips in single notes could hide; a pattern that comes back in all notes could not.
- **Which partial is the strongest?** The 1st in 56 / 50 / 58% of the notes from A3 to D#4, in 80 / 70 / 63% from G4. Radio 21% and 67%, found 60% and 67%, trained men 13% on the low ones.

| 1st partial of all, dB | B3-D4 | D#4-F#4 | G4-A#4 | B4-D5 |
|---|---|---|---|---|
| pop / CoVox / trained | -3.3 / -4.7 / -4.0 | -4.3 / -1.7 / -5.1 | -2.5 / -1.6 / -3.1 | - / - / -2.0 |
| radio | **-9.9** [-11.9, -7.6] | **-8.3** [-9.2, -6.4] | -2.0 [-3.3, -0.9] | **-0.6** [-2.2, -0.4] |
| found | -3.4 | -3.0 | -2.6 | -2.4 |
| pop men / trained men | -2.3 / -12.5 | - / -10.5 | | |

## 4. Phase: is a voice minimum phase?
For held notes the phases of the partials are compared with those that a minimum-phase tube with the same levels would have, once the best delay is taken off. 1: all partials lie where they should. Partials to the 12th, chance .56, made-up tubes .91 to .97.

| | women | radio, found | pop men, trained men |
|---|---|---|---|
| like a minimum-phase voice | .79 / .87 / .81 | **.69, .70** | .77, .74 |
| the same with folds that open slowly (runs backwards in time) | .88 / .91 / .88 | .87, .89 | .86, .84 |
| the same with that part the other way round | .89 / .91 / .86 | **.78, .79** | .86, .80 |
| place of the 1st partial, turns | -.23 [-.30, -.09] / -.13 [-.15, -.10] / -.20 [-.23, -.15] | **-.46 [-.50, -.44], -.47 [-.49, -.45]** | -.27 [-.29, -.22], -.38 [-.39, -.35] |
| place of the 2nd | -.06 / -.06 / -.06 | **-.22, -.24** | -.08, -.20 |
| place of the 3rd | -.01 / -.04 / -.03 | -.06, -.11 | -.08, -.16 |

- **The listener's doubt is half right.** The mouth (partials 4 and up, to 4 kHz) is minimum phase as far as this can see: .88 / .91 / .90 of 1 in women. The folds are not, but in women the part that runs backwards is small, and allowing for it helps no more than allowing for its opposite. In ours it is large: `swing` .7 is an all-pass at 1.25 times the note.
- **Made-up tubes with the all-pass of our engine**: swing 0 puts the 1st partial at -.06 turns, .25 at -.19, .5 at -.33, .75 at -.48. So women have .15 to .3, or .2 to .35 if their microphones are weak below 100 Hz (that hides up to .05). Trained men .6. In pop, women and men do not differ much (-.23 and -.27), so this is no safe mark of a man.
- **Caution:** an ear hears single low partials apart and hardly hears their phases. It hears the phases of partials that share a band, from about the 6th on, and those are right. Low notes are where a changed `swing` would be heard first; it was put in because low notes creaked without it. This needs a listening test, not a decision by numbers.

**One cycle in time**, B3 to C5, brought to E4:

| | women | radio, found | men: pop, trained |
|---|---|---|---|
| how strongly 1-2 kHz swell in every cycle (0 to 2) | .65 / .66 / .62 | **.82, .81** | .61, .43 |
| 2-4 kHz | .70 / .82 / .92 | .94, .77 | .64, .70 |
| 4-7 kHz | .60 / .63 / .69 | .76, .64 | .59, .79 |
| energy of 2-4 kHz in the best quarter | .48 / .53 / .55 | .57, .51 | .47, .49 |
| peak over trough, dB, 1-2 kHz | 9.3 / 10.2 / 8.5 | 11.7, 10.3 | 8.8, 5.9 |
| 2-4 kHz | 10.2 / 11.8 / 13.7 | 14.1, 13.0 | 10.7, 12.8 |
| 4-7 kHz | 8.4 / 8.4 / 11.0 | 10.0, 11.2 | 9.9, 12.7 |
| crest, whole cycle, dB | 6.0 / 6.3 / 6.2 | 6.5, 5.8 | 5.7, 6.7 |
| crest, 4-7 kHz | 7.4 / 7.3 / 7.0 | **6.4, 8.6** | 8.2, 8.5 |
| breath at 4-7 kHz in the best quarter | .38 / .39 / .42 | .43, **.48** | .38, .44 |

- **By height:** the higher, the less anything swells within a cycle, in people and in ours (2-4 kHz .84 to .74 in CoVox, .93 to .70 in trained women). Only the 4-7 kHz of the found voice do not calm down (+.03; people -.11 to -.22).
- **Survives a room and a microphone:** crest, the place of partials 1 to 3 (moves by .05), agreement with minimum phase (moves by .02). **Does not:** how much breath at 1 to 4 kHz swells (radio .60 dry, .40 in a room), so only the dry collections say something there.

## 5. What is left over
Partials that may change no faster than within 9 cycles are taken off, and an even noise in step with the folds.

| | women | radio, found |
|---|---|---|
| rest against the voice, dB, 1-2 kHz | -13 / -21 / -26 | -26, -27 |
| 2-4 kHz | -6 / -10 / -19 | -23, -20 |
| share of it that comes in lumps, 1-2 kHz | .13 / .19 / .31 | **.61, .57** |
| 2-4 kHz | .06 / .10 / .17 | **.49, .41** |
| events a second in held sound: loudness jumps | .4 / .5 / .2 | .7, .6 |
| pitch jumps | 2.0 / 2.4 / 1.1 | 1.1, 1.2 |
| clicks | .35 / .6 / .4 | .9, .3 |
| bursts of noise, 10 to 80 ms | 1.3 / 1.6 / 3.1 | 3.6, 2.4 |
| at the borders of sounds: bursts of noise | 4.7 / 6.3 / 6.5 | 8.6, 8.0 |

- **In people the rest is an even hiss, in ours it is small and comes in lumps.** Trained women have a rest of the same size at 1 to 2 kHz (-26 dB) and half the lumps.
- The detectors, tried on events put into our own voices: jumps of pitch (one half step) 90% found, of loudness (8 dB) 97%, clicks 64%, bursts 55% with many false ones, a cycle that differs from the next 35%, jumps of a resonance 17%. **The last two are not usable**, so roughness and jumping resonances are still open.

## 6. Loud and high
Within each singer: number = own middle + a x loudness + b x height. Ours for loudness: the same songs with every word written louder and softer (9 dB apart).

| for 10 dB louder | women | radio, found |
|---|---|---|
| 1st over 2nd partial, dB | **-5.5 / -7.9 / -4.1** | **-2.1, -2.1** |
| 1st over 3rd | -7.3 / -9.0 / -6.1 | -3.5, -3.2 |
| 1-2 kHz of all | 2.9 / 6.6 / 2.7 | 2.5, 2.7 |
| 2-4 kHz of all | -1.1 / 3.9 / 6.9 | 3.5, 3.7 |
| 4-7 kHz of all | -0.8 / 1.9 / 4.7 | 5.0, 5.6 |
| voice over noise, 2-4 kHz | 1.7 / 5.0 / 5.6 | 2.2, 3.7 |
| R1, % | 6.5 / 2.4 / 5.1 | -2.5, 0.3 |
| partials 2 to 4 wander, dB | -.6 / -.4 / -.3 | 0, 0 |
| place of the 1st partial, turns | -.05 / .06 / -.02 | .02, .03 |

| high notes (G4 to C#5) against low ones (B3 to E4) | women | radio, found |
|---|---|---|
| 1st partial of all, dB | -0.2 / 0.5 / 1.0 | **7.1**, 0.7 |
| 1st over 3rd | 1.5 / 4.3 / 4.9 | **16.3**, -0.5 |
| 4-7 kHz of all | 0.7 / -3.5 / 1.6 | 0.4, **7.9** |
| centre of the sound, octaves | .39 / .15 / .48 | .00, **.69** |
| voice over noise, 0.5-1 kHz | 2.7 / 4.0 / 4.0 | -2.2, -3.5 |
| loudness, dB | 1.4 / 3.4 / 6.4 | 0.2, 0.8 |

- **When a woman gets louder, her low partials fill up first; ours get a brighter top.** The 2nd partial comes 4 to 8 dB nearer to the 1st for 10 dB, in ours 2, while 4 to 7 kHz grow as much as in the loudest school of singing or more. Effort in ours is treble without body.
- She seems to open the mouth (R1 up 2 to 6%), ours does not; R1 is read badly at these heights, so take it as a hint.
- **When she goes higher, the balance stays and she gets louder.** Ours stay equally loud and change the balance instead, each voice in its own way.

## Handles: which setting moves which number
8 of the 16 voices each, one setting changed, read with `ear.py`. In brackets the spreads outside of all three groups. This says that a number can be moved, **not that it sounds better**.

| number | now | changed | |
|---|---|---|---|
| place of the 1st partial | -.47 (-1.5) | **-.22 (0)** | `swing` .25 instead of .7, both voices |
| 1st partial, high against low, radio | +6.0 (+2.0) | **+0.7 (0)** | folds like those of the found voice, without its rise: `folds: [11.85, 19.95, 25.7, 29.7, 0], light: 0, keep: 0`. `jaw` 1.03 or 1.6 and `keep` 0 alone do nothing (7.0, 6.0, 6.2) |
| 4-7 kHz, high against low, found | +7.2 (+1.8) | **+3.0 (+.4)** | the fifth number of `folds` 0 instead of -.36: folds that get flatter upwards |
| flicker 2-4 / 4-7 kHz, radio | 2.1 (+1.6) / 2.8 (+4.1) | **1.2 (0) / 1.6 (0)** | `stir` .5 and `life` .7 together; each alone (0) gives 1.6 / 1.9 and 1.5 / 2.3. The partials then wander even less (1.0 dB, was 1.4, people 2.1 to 2.4): the quick part is too large, the slow part too small |
| breath in the best quarter, found | .48 (+2.7) | **.40 (0)** | the breath swells with .2 instead of `.45 + .2 * open` in `pulseVoice` (tried in a copy) |
| held vowel, end to end | 1.0 (-2.2) | 1.4 (-1.4) | `evens` 0 |
| last tenth of a phrase | -0.7 (+1.3) | -1.4 (+.9) | `evens` 0 |

All of it together (`stir` .4): the middle distance of the twelve numbers falls from 1.81 to 1.09 for the radio voice and from 1.82 to 1.18 for the found one.

## How wrong is it?
| Yardstick | tried on | error |
|---|---|---|
| place of the 1st partial | made-up tubes, five settings of `swing` | .05 turns; our engine at .7 reads -.46, should be -.44 |
| minimum phase | tubes that are and are not | .91 to .97 against .79 to .83 |
| held vowel, end to end | made-up singer fading by 0, 1, 2, 4 dB | a quarter too small, for everybody alike |
| flicker | made-up treble, 0 to 2 dB | within .2 dB |
| end of the treble | 0, 15, 30 ms early | 1 ms |
| breath in the best quarter | five shapes | .02 above .45; an even breath reads .35 instead of .25 |
| spread and rates of the ear | a tone that swings 8 times a second | exact |
| R2, R3 over time | our engine | off by 1 to 3%, 2 to 9%; R2 goes with the truth (r .62 radio, .92 found); **R3 does not follow, R1 hardly (r .2 to .4)** |

- **The made-up room** is one that lets partials lose their phases as much as the recordings do (.05 turns at 0.5 to 1 kHz; dry .03). A stronger one did twice that, so it was given up.
- Pop women are women because they sing no low notes (`women-and-men.md`). Trained: nine. N20EMv2 ends at 8 kHz and is missing above 7.
- CoVox is cut to silence between phrases, and all three groups have microphones of their own; a number is only in the list when all three agree.

## Open
- **No handle found** for numbers 1, 5 and 6 (a vowel that drifts, changes of the whole spectrum at once, treble that leaves first); `evens` 0 gives a third of the way for 1 and 2.
- Roughness and jumps of a resonance need better detectors.
- What the lumps in our rest are. Not the steps in which the engine moves the mouth (tried with steps 20 to 50 times finer), not `stir`, `life` or `chest`.
- Men, and our warm women: not looked at closely.

## Files
`hearing-voices.json`: all numbers, pooled, and `ten`, the ones above with what `ear.py` needs. `python3 -I tools/typical/ear.py <folder of ours-now.mjs> [more folders] [--json]` scores our own voices on them, without `refs/`, about half a minute of computing for each voice, eight at a time; `ear.py check` prints its errors. With `refs/`, in this order: `ours-now.mjs` (see `hear.py`), `picture.py`, `cycles.py`, `pulse.py`, `courses.py`, `moves.py`, `row.py`, `rest.py`, `effort.py`, then `voices.py all | between | json | <words>`.
