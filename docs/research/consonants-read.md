# Consonants read in spectrograms

Branch `consonants-read`, 30 December 2026. A listener wrote down which consonants of our singers arrive as another sound (a table that is not in the public repository). Here somebody looked at them, as a phonetician reads a spectrogram: first blind in made-up voices whose words are known, then blind in ours, then side by side. [M] measured, [S] seen in pictures, [P n] published, [G] guess. **Nobody has listened to the change that came out of it, and it is off.**

## In short
1. **The pictures can be read.** Blind, 160 cards of made-up people (18 of them, speaking and half singing): B/W 20 of 20, F/V 19 of 20, G/D 15 of 15, P/K before S 10 of 10, D/K at the end 9 of 10, T or none at the end 9 of 10. N/M only 15 of 20.
2. **In ours the sung consonant is there in most places, also where it was misheard.** Where it is not there, it is nearly always a place where two consonants meet or where a consonant had no time.
3. Four things we do and people do not, the ranges hardly overlap [M]: T is let go before N, M, W; S comes 45 ms too late after P T K; the last T before a pause is 23 dB too soft; after D + TH the voice is away for 48 ms instead of 15.
4. **Words are misheard whose consonants had no room.** F of "floors" lasts 37 ms (people 135), S of "slow" 37 (150), W of "went" 30 (100). The band is no louder over the misheard words than over the others.
5. `tune.meets` (off) changes these. Of twelve misheard places one could be read before and eleven after, all twelve in people. The reader knew by then what to look for, so that is a check that the change does what it should, not that it helps.

## 1. What a reader looks for
From the sources below; "ours" and "people" are measured here.

| sound | what is there | what it turns into when it is missing |
|---|---|---|
| P T K | silence, then a burst: T over 3 to 4 kHz, K half an octave around 1.6 kHz (as high as F2 of a front vowel), P a click over everything, .3 to 7 kHz, strongest at 600 to 800 Hz [P 1, 2] | T or K without its burst: P [P 1] |
| B D G | the same, weaker, voice (or a bar under 200 Hz) in the closure; D: burst over 4 kHz and F2 from near 1.5 to 1.8 kHz; G: burst 1.4 to 2 kHz, F2 and F3 start from one point; B: click, all resonances rise | D without its burst: G; G without: D; B without its click: V, F [P 1] |
| place | 93% right from the first 20 to 40 ms after the opening; G needs the longer piece [P 3]. Without a release a P T K at the end of a word is still told by the resonances that lead into it [P 4, abstract] | |
| F V TH | weak, flat noise; F needs .6 to 2.2 kHz and at least 45 to 65 ms of it, V .6 to 1.4 kHz and 15 to 20 ms; V keeps the voice, its noise beats with it | F cut short: other sounds, without its noise B (over 80%); V under 20 ms: B [P 5] |
| S SH | S over 4 to 6 kHz, at least 75 to 105 ms; SH 1.6 to 4.2 kHz, 80 to 110 ms | S under 40 ms: T; SH of 10 ms: D [P 5] |
| CH J | silence, then the noise of SH; J with less noise and often a voiced closure (people here: J 60 to 130 ms, CH 85 to 150, so they overlap) | |
| M N | a steady hum, F1 at 250 to 300 Hz; a hole at 750 to 1250 Hz in M, at 1450 to 2200 in N [P 2]. The hum alone tells little, most is told by the few periods around the opening [P 6]: F2 there 1270 +-110 Hz in M, 1800 +-150 in N, F3 2780 and 3010 (three women, before a [P 7]) | |
| W against B | W: a dip of 80 to 150 ms, F2 down to 700 Hz and back [S]. The border lies at movements of 24 ms in short syllables and 39 in long ones [P 8] | |
| high notes | sung P at 700 Hz: 18% right, most often heard as T; T 81% at 200 Hz [P 9]. L M N V: 200 ms instead of 0 brings up to 25 points; worse on high notes, in rooms, with a band [P 10] | |
| breath | in singers strongest near 1.6 to 1.7 kHz [P 11, abstract], which is where K and G have their burst [G] | |

## 2. A picture that can be read
`experiments/consonants/look.py`: the wave with its level (black: all, red: over 4 kHz), wide band (5 ms) to 11 kHz, "the mouth alone" to 5 kHz, narrow band. 45 dB, 6 dB an octave brighter over 1 kHz, three to five consonants side by side, 1 ms a step.
- Over 250 Hz wide band shows harmonics and not resonances. `mouth()` takes a window of three periods, smooths over one harmonic and lifters (after CheapTrick), so that neither pulses nor harmonics are left.
- **How far to trust it** (`look.py check`, vowels with known resonances): F2 is off by 20 to 30 Hz at 120 Hz, by about 100 Hz at 300 to 400 Hz, by up to 260 Hz at 500 Hz; a movement is seen 0 to 11 ms late. So read the way, not the number. F1 under the note itself cannot be seen. Creaky voices are drawn with stripes.

## 3. Read blind
**People** (`blind.py`; one card per person and line, the word as sung or as misheard, about 300 ms of it): right of all

| B W | F V | G D | G B | W, none | W, TH | N M | J CH | T, none | D K, end | P K, + S | P F, + S | V, none |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 20/20 | 19/20 | 15/15 | 8/10 | 9/10 | 5/5 | **15/20** | 9/10 | 9/10 | 9/10 | 10/10 | 10/10 | 9/10 |

- N and M can be told (by chance 2 times in 100), but badly; nothing about them is concluded from pictures alone. S + L against S could not be tested, the S filled the whole card.
- The two words of a pair sometimes differ in a vowel as well (cups, cuffs; dough, dove), which helps the reader.

**Ours, in songs, voice alone** (28 beginnings, 18 ends, half of them misheard, mixed with 19 cards of people, 16 of them read right): of 23 misheard places the sung consonant was read in 14. The others, as written down before the key was opened: "went": *T, no W to be seen*; "floors": *25 ms, reads like the puff of a stop, no L*; "slow": *S, no L behind it*; "stood": *release 70 ms of hiss, as after T or K* (heard: stook); "pipes": *K* (heard: pucks); "seat": *release very weak* (heard: see); "chips": *no stop*; "stops", "shops": *place not to be seen* (heard: shafts). Of 23 places that were heard right, 22 were read right (the P of "up" was read as T).

**Single words** (40): N and M 19 of 20 as sung, though 6 of these N were heard with M; G D J CH SH 19 of 20. So the cues are there that a reader uses, and people hear something else: for N and M the pictures do not explain it, but see 4.5.

## 4. What does not belong, and what is missing
`seen.py`, ours: the 41 English songs of `songs.json`; people: 18 made-up persons. Middle [10%, 90%].

| | ours | people | cases | explains |
|---|---|---|---|---|
| 1. T before N M W: release over 4 kHz, dB against the vowel | **-16** [-23, -13] | -37 [-46, -26] | 16, 63 | it went > it end; got new > got my; at noon; and (D) we're > and they're |
| 2. P T K + S: ms until S is there | **61** [32, 72] | 16 [6, 28] | 25, 134 | pipes > pucks, shops > shafts, stops, chips: between the closure and S stands a puff with the colour of K; in people S comes straight out of the closure |
| 3. last T before a pause: release over 4 kHz, dB | **-37** [-41, -34] | -14 [-53, -6] | 11, 123 | seat > see. The bursts of the table are means over T's that are let go and T's that are not [G] |
| 4. D + TH: ms of hiss before the voice is back | **48** [12, 55] | 15 [2, 23] | 10, 34 | stood there > stook there |
| 5. N before IY IH EY EH in bright women: how much the middle of 1.5 to 4.2 kHz climbs in 60 ms, Hz | **+410** (3), with `opens` +245 (4) | N +16 (17), M +157 (10) | | need, knit, name with M: the way back from the locus is that of an M. In warm women and men N does not climb (-45 to -75; people +93 and 0), so nothing is explained there |
| 6. N and M before a stressed vowel, ms | 62, 70 | 130, 130 (middle of 13 and of 8 words; "now", "my" and "me" 60 to 80) | 61, 46 | N heard as M, perhaps [G] |
| 7. the voice as it stops for P T K: one more swell | **4 dB** [0, 7] | 0 [0, 10] | 281, 855 | unknown. In women the last pulse is two to three times as high as the one before: `letgo` in `plan.js` jumps from .15 to .5 at the border |
| 8. noise after an open end (single words), dB, ms | -37, 100 | none in 3 of 4 | 6 | dough > dove, stow > stove, gown > gov: after rounded vowels, where it begins 60 ms before the voice ends, or N; "way", "die", "knee" have the same breath and no V was heard |

- **No room** (`room.py`): the shortest consonant of a misheard word has .60 of the length that people give it, that of a word heard right .79 (36 and 99 words; by chance less than once in 5000). Under .4: 9 of 36 against 4 of 99. **The band does not do that:** 9.4 and 10.1 dB of singer over band at the worst consonant. `makeRoom()` lets consonants shrink to a quarter so that a vowel keeps 45% of its note; people who half sing do the opposite, their S and F last 150 to 300 ms. Quick notes are harder in other ways as well, so this is a strong hint and no proof.
- "good" heard as "your": F2 falls from 2 to 1.2 kHz in 50 ms, as in "your", and the G has hardly a burst. But men who speak have the same F2 there (1370 against 1340 Hz, 10 and 4 cases): not confirmed. UH of our women after G T K D is darker than people's (1630 against 2090 Hz, 8 and 18 cases).
- Looked for and not found: a voice bar in a voiceless sound, a wrong floor under a hiss, resonances that jump, a wrong burst in B, D or G of songs. "Fish" (heard "cafe's"), "door" and "board" look like people's; B of "board" is closed for 37 ms, in people for 60 and more, and the band and the tail of CH fill that. Two more in single words: the P of "map" (heard map or mat) is let go with noise over 4 kHz, as a T; the Z of "nose" (heard "nove") is there, but has nothing under 5 kHz.

## 5. Breath, echo, band
Everything within 150 ms of a misheard place, in the clips as they were heard:

| what | where |
|---|---|
| breath | "five" (begins 60 ms after its V, 30 dB under the vowel), "stops" (at the end of its S, -27), "They told" (ends 109 ms before TH, -29). The loudest breath of all (-25) ends 93 ms before "Behind", another (-27) 65 ms before "Chalkboard": both heard right |
| the line before | "Left me in": the clip really begins with "left", the last word of the line before; only "we're" > "me" is misheard, and the room of shoegaze fills the gap before W, about 8 dB under the vowel. "For the end you set": "for me / and you said". "I can say": "light / and say" |
| an instrument on the release | "seat" and "pipes": a low hit in the very moment of the release; in the region of the consonant the band is louder than the singer by 4 to 10 dB in "pipes", "stops", "went", "that's", "spoke" |
| the consonant itself | "stood", "went", "new", "noon", "slow", "floors", "chips", "shops", "pipes": seen in the voice alone |

So breath is the cause in three single words, possible in "five" and "stops", and not in the other places in songs.

## 6. Causes, the strongest first, and how to refute them
1. **A stop that is let go before the next consonant.** If T, D before N M W TH stay shut and the time goes to N or W, "it went", "got new", "stood there" arrive. Refuted if they do not in a blind page.
2. **Consonants without room.** If F keeps 70 ms, S 85, W 75, L 50 and the vowel before pays, "floors", "slow", "stops" arrive. Refuted if long and short ones are misheard equally often in the same line.
3. **S too late after P.** Without the puff "pipes", "shops", "chips" arrive.
4. **The last T too soft.** With a release of -15 to -20 dB "seat" is heard with its T, also without the band.
5. **N of bright women that climbs like M.** Without the climb (locus as high as F2 of the vowel) "need" is heard. Not tried.
6. **N and M half as long as people's.** 130 ms on stressed words where there is room. An earlier try with 90 ms lost by the recogniser in songs, nobody has heard it.

**The try** (it stayed on the branch `consonants-read`; what `src/plan.js` calls `needs`, `meets`, `finish` and `spent` is the cure of consonants.md, section 8, which came to the same causes by measuring) does 1 to 4 and takes away the last swell (4.7). Measured with all of it on: release before N M W -39 dB, S after 7 ms (people 16, so a little too sudden), last T -21 dB but only 29 ms long (people 51), D + TH 12 ms, swell 0.
![Four misheard places as they were heard and with tune.meets](consonants-read/ours.png)
- **What it costs:** in "new" N has 89 ms and the vowel 53 instead of 95. L after S and F is still not to be seen. The recogniser gets 44.1% of the words wrong instead of 41.8 (one run each on 1374 words, about 1.3 uncertain; ends alone 41.1, stops held 42.1, room alone 42.7): no damage that is certain, and no help.

## How
`lines.mjs` (the misheard lines, voice alone, breath alone, after the desk, with the band; the single words as they were heard; `AS` for a change), `look.py` (pictures), `blind.py` (cards and score), `seen.py` (the counts), `room.py` (room and band), all in `experiments/consonants/`. About 80 pictures were read. Times of people come from an aligner in steps of 10 ms; openings were found in the sound itself. The reader was one language model, not a trained phonetician.

    '{"says":{"meets":{"held":"N M W DH","sibs":true,"last":[12,18,1.5],"room":[0.25,0.045],"least":{"S":0.085,"SH":0.09,"F":0.07,"TH":0.06,"CH":0.09,"W":0.075,"L":0.05,"R":0.05,"N":0.06,"M":0.06,"Y":0.05,"T":0.06,"P":0.06,"K":0.06,"B":0.05,"D":0.05,"G":0.05,"DH":0.035,"V":0.045,"Z":0.05,"HH":0.045},"shuts":true}}}'

Sources. Read in full: [6] MIT 24.915, *The acoustics of nasals and laterals* (after Johnson 1997; Kurowski and Blumstein 1984). [7] Narayan 2008, *The acoustic-perceptual salience of nasal place contrasts*, J. Phonetics 36, table 1. [9] Vurma and others 2024, *Coping with reverberant acoustics in singing*, ISAPh. [10] Vurma and others 2025, *The role of voiced consonant duration in sung VC and CV recognition*, Interspeech. Read through a tool that answers questions about a page: [1] Li, Menon and Allen 2010, JASA 127, PMC2865708. [2] Coleman, *Acoustic structure of consonants*, Oxford. [3] Kewley-Port, Pisoni and Studdert-Kennedy 1983, PMC3515858. [5] Li, Trevino, Menon and Allen 2012, JASA 132, PMC3477194. [8] Pisoni, Carrell and Gans 1983, PMC3513373. Only the abstract or a search result: [4] Lisker 1999, Phonetica (about 90% right without release). [11] Nakano and others 2008, ICMPC. Could not be opened: Jongman, Wayland and Wong 2000 (levels of F TH V), Byrd 1992 (stops that meet between words).
