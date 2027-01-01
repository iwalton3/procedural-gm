# Last stops, between

**Heard blind the same day.** Eight sung lines whose words cannot be guessed, each in one version, four last stops in each: 4 of 16 arrived as in the radio, 10 of 16 with this. In pairs with the words shown the man was clearer with it, both women as in the radio. Off until that is understood.

30 December 2026, evening. Round 1 of [consonants-mouth.md](consonants-mouth.md) had been heard blind, five passages: more last stops arrived ("dog", "log", "heart", "apart", "card", "take", in the radio "daw", "law", "har", "apar"), but they stood out, "louder and less joined with the previous word"; without it they were "too quiet", "something between is likely ideal". And "sound" was "sount", "shop" "shaw". Here is that between: `globalThis.SPELT = [3, 'needs', 'meets', 'finish', 'spent', 'place', 'fades', 'joined', 'bends']`. **Off; nobody has heard it.** What was heard in round 1 (2 instead of 3) is as it was, bit for bit.

The picks themselves say less than the words: the second clip was picked five times out of five, whichever version it was. Whoever has heard the first knows the words of the second. So this one is asked with lines nobody can guess, each in one version only (`listening/other-words.mjs`, set `between`).

## Which number goes with what was heard
Radio / round 1 / between (`joins.py`), dB. *under the note*: the release against the note 25 ms before the mouth shuts. *over the band*: against the band at that moment, in the part of the spectrum where that stop has its noise.
| word | heard in the radio | heard in round 1 | under the note | over the band |
|---|---|---|---|---|
| late | late | late, K and T "louder and less joined" | 21 / 3 / 10 | -6 / 13 / 6 |
| take | today or to take | to take, the same remark | 14 / 1 / 6 | -9 / 4 / -2 |
| coat | cook | cook | 23 / 5 / 12 | 1 / 18 / 12 |
| dog | daw | dog | 23 / 11 / 13 | -4 / 4 / 2 |
| card | card or car | card | 27 / 2 / 10 | -11 / 10 / 2 |
| heart | har | heart | 25 / 13 / 17 | -9 / 8 / 5 |
| apart | apar | apart | 22 / 6 / 13 | -14 / 6 / -1 |
| outside | outside | outside | 23 / 4 / 12 | 1 / 17 / 10 |
| shop | shop | shaw | 15 / 3 / 9 | 17 / 16 / 16 |
| hide | have | have | 19 / 4 / 14 | -20 / -2 / -10 |
| sound | sound | sount | 27 / 9 / 9 | -20 / 4 / -10 |
- **Arrives or not: over the band.** From +1 dB on 9 of 13 were right; the others are "coat" twice (its vowel), "shop" (its colour) and "sound" (its D came as a T). Below, 2 of 9 were right and 2 heard one way or the other.
- **Stands out: under the note.** The remarks fell where it was 1 to 3 dB. In made-up people that is normal (middle 2 to 3, one in ten over 12), but they do not let the note sink before it, and no band covers its end. So people's middle is not the goal here, their edge is.

## What was changed
1. **Level** (`finish`, third number): a stop is let go 3 dB over what the note still has 20 ms before the mouth shuts, times its own loudness, wherever that is, instead of at one level over the whole note. 6 to 17 dB under the note now.
2. **D after N** (`joined: 2`): the voice of the N goes through the closed mouth, the noise is softer, half as long (17 instead of 66 ms) and less of a T.
3. **P**: half of the treble back, as one person in four has it.
4. **Let go or not** (`place: 2`): no stop before M and N ("red mitten"), no T or D before the S of the next word ("word stuck"), as before. But a T before TH, L and W **is** let go, softly: people do it in 80, 75 and 53 of a hundred cases, D in 47, - and 0 (`before.py`). The first `SPELT` had left it out, and "cart will" was "cok".
5. **`bends`**, a new part: "coat" was "cook" in both because the vowel said so. Before a K the second resonance of men falls to 970 Hz, before a T it rises to 1410, before a D to 1260; ours fell to 1040 before a T. Now 1390. Only before T and D.

## Checks
Recogniser, words wrong in whole songs: 41.8 as in the radio, 39.0 round 1, 40.0 between (each heard once; one run is up to 3 points off, so these say little). Last T and D with the colour of their place 92 to 100%, as in round 1. Hisses no louder.

## Open
"kettle", "camp", "hide", "dead" were wrong in both and have not been looked at. Only one stop in a line stands before a pause; the others are clicks before a consonant, so eight lines test more of `place` than of `finish`.
