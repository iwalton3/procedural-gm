# Last stops, moment by moment

30 December 2026, branch `consonants-mouth`. Consonants that arrive (`SPELT`, [consonants.md](consonants.md), 8) had been heard blind: words had their ends again, but the ends were wrong. "band" had a K behind it, "weeks late" was "slick", the T of "frost" was strange, the K of "joke" came late. Here is why, and what was changed. Switch: `globalThis.SPELT = 2` (everything, `lips` of [consonants-lips.md](consonants-lips.md) too), or a list of parts with 2 in it. **Off.**

Yardstick: 18 made-up adults (speech model), six of every kind, 22 more pairs of lines (`experiments/consonants/twins.json`), 6,466 stops. They talk or half sing, slower than a quick sung line, and end at 12 kHz: lengths are only compared where a line has room, and nothing is known above. Three people and three lines were kept aside and not used for fitting (except for P, B and G, of which there are too few). How long D and G are shut and how fast they die was set by hand afterwards, with all of them in view.

## What was wrong
1. **T, D and K had become one noise.** The table of the space holds the mean over all moments of all people. For last stops the moments did not lie upon each other, so what was left was a flat noise of 0.3 to 11 kHz: a block of 50 ms that stopped dead. In people the colour of the first 12 ms tells T or D from K in 35 of 37 pairs said by the same person (over 4.5 against 1.2 to 2.6 kHz: T +9 to +14 dB, D +15, K -7 to -15). All ours lay between -0 and +6, K as well as T. P was 28 dB too strong over 4.5 kHz in warm women ("shop" became "shak" for the recogniser).
2. **Nothing died away.** People lose 8 dB (T) and 11 (K) within 50 ms; ours lost 3 and 7, or grew. A click followed by less and less noise is what one hears as the moment of a K; a block has its middle 25 ms later. That is the likely reason for the K that comes "slightly after"; the silence before it is not too long (ours 81 ms, people 113 to 133).
3. **A last D was a T.** People hold the voice until the mouth shuts and are shut for 36 ms before the release (T 75, K 93, G 74). Ours let the note fade 15 dB first and was shut for 62. After N the D comes while the N sounds, 10 ms behind it, ours after 60 ms of silence.
4. **Two stops were made where people make one.** "used to": 25 ms shut, one release; ours 135 ms and two.

## Is it pressure?
Asked because a stop is a pressure that builds up and bursts.
- **Yes for the course:** a sudden start and a decay are a discharge (2), and the voice dies while B D G are shut, 2.4 dB every 10 ms in men, 7 to 8 in women. Ours stayed level for 60 ms.
- **No for the strength:** a longer closure does not burst harder. 2,604 P T K behind a vowel, everybody's own mean taken off: +0.2 dB for 10 ms more, r = .08. Shut for 20 to 35 ms they are as loud as after 85 to 120 (-16 and -15 dB). So the pressure is there within about 30 ms, and a formula with a time constant would do nothing at our lengths. That fits what is published: pressure rises fast and flattens in stops without voice, slowly in those with it (Koenig and Lucero 2008).
- **No for "band":** the D after N is no weaker than a D after a vowel (-18 dB both). D is 4 dB weaker than T everywhere.
A speech model has no lungs. It has learned from people who have, so a strong rule should show, but it cannot prove one.

## What was changed (each part has its name in the list)
| part | what |
|---|---|
| `place` | last stops, and the clicks before another consonant, as a hump of hiss over a floor, each with a course of 95 ms (`LAST` in `src/hiss.js`): 21 numbers for a sound and all three kinds of singer instead of 195. Only .3 of the resonances of the throat are in it, for a burst is made in front of them. A breath in waits 80 ms |
| `fades` | the voice dies while B D G are shut; a last B D G keeps it up to there |
| `joined` | stops at one place share a closure; after S 40 ms at most; a last D after N at once; last D B G shut for 35, 50, 60 ms |
| `needs` | with `fair`: a word without a mark ("not", "what") is not light. `SPELT` had cut its vowel to 40 ms, people 125 |
| `runs`, `arrives`, `bars` | round 2, below |

## Ours against single people
Seven measures of every last stop in 70 songs: share between the 5th and the 95th of a hundred stops of single people of that kind (`within.py`).
| | against those used | against those kept aside |
|---|---|---|
| people themselves | 84% | 88% |
| as in the radio | 62 | 45 |
| `SPELT` as heard | 78 | 68 |
| now | 99 | 94 |

More than people reach means that ours are too much alike, not that they are better. T and D with the colour of their place: men 43 → 50 → 100%, warm women 30 → 45 → 100, bright 100 → 100 → 92; K 100 throughout (6 to 12 of each).
Recogniser, 1,374 words, percent wrong: alone 41.8 → 39.2 → 38.9, with the band 67.8 → 65.1 → 65.1 (error 1.3): no damage, no more. Loudest hiss of a song -6.7 → -6.4 → -6.6 dB under the voice.

## What this explains, and what not
- Burst and closure: frost, band, late, joke, seat, stood, shop, used to. Movements that overlap: trolley, star, not quite.
- Neither: F in "floors" (too short: 37 ms; its colour has not been looked at), N against M, "good" as "your", "coin" as "climb", "Atlas" as "I lust" (its vowel lies on the right side except in the third resonance), the lost ends of "stations" and "carriage" (they faded; `finish`).
- "Lucky coin" has no two K side by side, there is nothing to join.
- The bend of the resonances before a last stop, my first guess, is small in people: "late" and "lake" have the same, only after OW it tells T from K (7 of 8).

## Round 2: movements that overlap
**Heard blind the same day, off as it is.** Six sung lines whose words cannot be guessed, each in one version: the R of T+R arrived once in six as in the radio ("trade" was "take", "trust" "just"), three times in six with `runs`, but the other three had become SH ("tree" was "she"), all in women. The vowel of "star" and "card" arrived in both, so `arrives` is not needed. In two pairs with the words shown the timing of the radio was liked better.

**T and R (`runs`).** In people they are one: the hiss of the T sinks from 4 to 6 kHz to 2 within 100 ms while the tongue curls, the voice comes with the vowel, 94 to 118 ms after the release ("trolley"), and its third resonance starts at .64 to .77 of its goal and rises for 80 to 130 ms (17 people, one by one). Ours: 35 ms of bright T, the voice after 45, the third resonance at 2920 Hz where bright women have 2200 to 2600. Now: voice after 80 to 94 ms, 2520 Hz rising to 3370 in 100 ms. "trip", said by the same 18 people after the numbers were set, shows the same (voice after 125 to 142, start at .73 to .79). Not after S ("street"), not for D, K or P before R, which nobody misheard.
*Heard blind the same evening, six lines nobody can guess: the R arrived in 1 of 6 words as in the radio and in 3 of 6 with this, but the other three, all in women, were SH ("tree" was "she", "trip" "ship", "trout" "should"), and the consonants came late. Mended below: "T and R once more". `arrives` changed nothing that was heard and is not used.*
**Short words with weight (`arrives`).** "Star" in a note of 160 ms: people have opened the mouth 26 ms after the T; ours, true resonances, came to 739 Hz with `SPELT` as heard (834 in the radio), 1010 to 1070 in long notes of the same voice, and lay on the side of "stir" in all nine measures. Two rules held it: every short vowel leaned on its neighbours, and `slow` rubbed out what was left. Now 890, and the second resonance is right. The R behind it has 35 ms and is hardly there; no time for more.
**A last G (`bars`).** While the mouth is shut a G of bright women keeps the voice at -23 -27 -37 dB after 10 20 30 ms, a K at -28 -42 -51, ours at -34 -46 -53: a K. It is louder at the start now (-26 -34 -41; men -19 -22 -24, people -18 -20 -23). The recogniser still writes "dook" for "dog" (people: 34 of 36 right), so that was not all of it.
**"sing on stage"** ("nonstiter"): nothing is in the wrong order. EY, JH and the H of "heard" share 142 ms, people take about 500 for them; what is left of JH, 40 to 50 ms, is a T to the ear. Notes are frozen, so this stays.
**"not quite", "Atlas"**: T before K and L is not let go in people nor in ours; "not" had lost its vowel (`fair` gave it back).

Recogniser, words wrong, alone: as in the radio 41.8, `runs` and `arrives` with `needs` 40.6 (`needs` alone 40.5), stops 39.0, stops and this round 38.1; its error is 1.3. In passages: "last rain" is "last train", "tra door" "trap door", but "prompt corner" once "cromp". `runs` by itself had a mistake until it was tried alone: its hiss was only painted together with `place`, and "trap" was "frak".

## T and R once more (`runs: 2`, in a list with 3)
**What came late.** For the ear, not in the plan (`onbeat.py`): the voice of "trapdoor" is there 60 ms before the beat in the radio and was there 4 ms before it with `runs`, 55 ms late; "trip" 24 and 5, 19 ms late. The R had lost its voice. `needs` is not to blame, with it alone the voice comes earlier.
**What was SH.** Twelve made-up people in a hurry said trip/ship, trout/shout, track/shack, trade/shade, train/chain (`trish.py`). They keep 100 ms of hiss even then, so it was not the slow talk. T and R differ from SH in how suddenly the hiss begins (43 to 53 dB in 10 ms against 9 to 13, all 25 pairs), in where it ends (1.7 to 2.1 kHz against 2.7 to 4.6, 96%) and in the third resonance of the voice behind it (.72 of its goal against 1, 94%). Ours began as suddenly, but in women after 10 to 20 ms of silence only (people 35 to 50, ours in the man, who was understood, 40), stayed level for 80 to 200 ms, where people's is loudest in its first 20 to 40 ms and has lost 10 to 15 dB after 80, and sank slowly.
**Now:** the silence is whole, the hiss sinks to 2 kHz within 45 ms and dies, and ends 12 ms into the R; the R has its voice and comes when it comes in the radio ("trapdoor" 58 ms before the beat, "trip" 37); its third resonance starts at .72 of its goal and rises for 100 ms. In a quick line T has at least 85 ms with its silence. People's hiss is longer than that; it is left out on purpose, for the beat.
Recogniser, words wrong: 40.6 (as in the radio 41.8, `needs` alone 40.5), together with `between` 40.1; hisses no louder. In twelve new T + R of six lines it writes an R in nine to eleven, but it also does so in most of them as in the radio, so it cannot say how much is won.

## Sources
Only read in search results, not opened: Koenig and Lucero 2008 (JASA; pressure in stops of women and children); Cohn and Riehl 2012 (in N + D the nose takes most of the time, the closed mouth little). Not used: rates at which the mouth opens (lips 35 to 50, tongue tip 20 to 30 cm² a second in one thesis, 100 and 25 for the back of the tongue in another place): they differ too much between authors.

`experiments/consonants/`: `ends.py`, `places.py`, `lastly.py`, `lastfit.py`, `within.py`, `fronts.py` (last stops), `pressure.py`, `runs.py`, `paces.py`, `colours.py`, `passages.mjs` (finds passages for listening pages).
