# What the mouth does around consonants: the map, and what came of it

Night of 30 to 31 December 2026. The question: consonant by consonant, where do the resonances go, how far and how fast, and what runs on beneath? 22 consonants before and behind a front, a middle and a dark vowel in real words ("I saw a peach and a pad and a pole again", `map.json`), read by 18 made-up people ([made-up-voices.md](made-up-voices.md)) and sung by ours. Men and warm women are counted (12 people); in bright ones the resonances lie closer than the partials. The tracker (`track3.py`) is within .3 to .5 half steps of the truth in ours, where it is known, for the second and third resonance; the first one it pulls down, so that is compared only with itself.

## The map
**In people one straight line per consonant says where the second resonance stands at the border** (`mapped.py`): slope x vowel + shift, in half steps from the middle of the voice, within .4 to 1.1 half steps for most. A slope of 1 means that it stays with the vowel.

| into the consonant | people | ours | out of it | people | ours |
|---|---|---|---|---|---|
| T | .62, +1.4 | .73, -.1 | T | .80, +1.0 | .92, +.7 |
| D | .48, +.2 | .74, +.3 | D | .48, +1.4 | .51, +2.0 |
| S | .60, +2.4 | .82, +.1 | S | .39, +.3 | .65, .0 |
| TH | .43, -.4 | .82, +.1 | TH | .56, -.2 | .69, +.1 |
| SH | .55, +1.5 | .84, +.4 | SH | .66, +1.2 | .75, +.8 |
| K | .45, +4.0 | .89, -.1 | K | .76, +1.4 | .93, +.9 |
| G | .88, +1.1 | .87, +.3 | G | .70, +1.8 | .73, +2.6 |
| B | .51, -2.7 | .92, -.7 | B | .81, -.7 | .88, -1.4 |
| L | .69, -3.8 | .70, -3.7 | L | .56, -1.9 | .72, -2.2 |
| R | .61, -1.4 | .66, -1.7 | R | .55, -.9 | .71, -1.4 |

- **Into a consonant our mouth stays with the vowel.** Half steps off people who had no part in the fit: ours 1.94, a line for each part of the mouth 1.63, one for each consonant 1.71, no movement at all 2.62. A dark vowel before T S Z TH SH rises by 4 to 5 half steps in people, ours by 1.4 to 2.6.
- **Out of a consonant ours are nearly right:** 1.02 (.67 for people's own lines). Only the first resonance comes from too close by behind consonants of the tongue: 5 half steps lower in people, 2 to 3 in ours (men).
- **The third resonance** of ours is further off (.98, .95) than if it stood still (.75, .71).
- **Speed:** half of the way in 20 ms into a consonant, in 30 out of it.
- **Beneath a consonant nothing runs on:** 0 to 4 % of the vowel on its other side, under P B M neither. Only under H: 39 % of the coming vowel is there before it, ours 5 %.
- K, P, S and F at the end of a syllable differ widely from person to person; before M N NG the tracker slips in dark vowels; T at the beginning rests on 13 readings. And it is reading, not singing.

**What to mend first**, distance over spread, times how often in songs, times how often heard wrong in 42 unguessable lines of that evening (`../../experiments/reviews/heard-lines.txt`): D, N, T at the end; DH, M, T, R, S at the beginning; then Y, B, W. Fine: L and R at the end, SH, V, P, F at the beginning.

## In which part of the sound the place of a consonant sits
Both lines of a pair of words that differ only in the place of one consonant (`places.json`, 35 pairs) cut at the closing and the opening, the parts swapped in all ways (`swapped.py`). Nats that each part brings to the recogniser, mean of the pairs:

| | before it | the consonant and what follows | together |
|---|---|---|---|
| at the end of a syllable, people | **7.6** | 21.1 | 26.9 |
| ours | 1.4 | 10.6 | 11.8 |
| at the beginning, people | **6.3** | 25.2 | 30.1 |
| ours | 1.4 | 14.2 | 15.5 |

Of the part before it, the last 60 ms hold nearly all (4.8 of 5.7 nats in twelve pairs; ours 1.4). So the way into a consonant does tell people's consonants apart, but **three quarters of the difference lie in the consonant itself and the first moment behind it**, and there ours has half of theirs.

## What was built on it, and did not help
Everything off, everything judged on 35 pairs of places (nats between them; 14.4 without), 24 to 60 lines nobody can guess, and whole songs.

- **Second and third resonance on people's lines, in and out** (first `ways`): the distance to people falls as it should (1.97 to 1.62), pairs 13.5, lines 43 to 41 %.
- **A line for every consonant** instead of one for a part of the mouth: nearer to people, 12.2.
- **Each piece alone** (second or third resonance, in or out, first resonance out): 13.9 to 14.7, no difference.
- **The vowel free of its neighbours in the middle, the consonant late, quick and far.** The reason seemed good: "robe" and "rode" are alike in people until 40 ms before the closing, ours differ by 11 to 13 dB all through the vowel. Three strengths, 11.6 to 12.0, clearly worse. That colouring of the whole vowel is worth something in ours.
- **`ways`, what was left of it:** the second resonance on its way in, the first one from further below out of the consonants of the tongue, in full vowels only. Lines kept aside 36 to 38 and 50 to 51 % (28 words more often, 17 less, p = .14), whole songs .0 (table below). Taken out of the code.
- **NG in women:** right in 54 % of the pairs (men 91), and neither the place of the tongue's back, nor the second resonance rising by 1.2 to 3.5 half steps, nor the first one lower helped. In songs it hardly matters: of 101 mistakes in the NG words of women 5 are an N for the NG.

**So the answer is no: moving the resonances of our vowels where people have them does not make consonants clearer to the recogniser.** What is missing lies in the consonants themselves (bursts, hisses, the first moment after the opening), and that is where to look next. Whether it sounds more natural, only an ear can tell; nobody has heard it, and there was no reason left to ask for one.

## What it did find: the voice before P T K (`holds`)
Before P T K at the end of a syllable our voice faded far too early, just while the mouth moves (`fades.py`; dB under the loudest moment of the vowel, .08 to .8 kHz / .8 to 4):

| ms before the mouth shuts | 50 | 30 | 20 | 10 |
|---|---|---|---|---|
| people | -2 / -4 | -3 / -6 | -4 / -9 | -6 / -12 |
| ours | -2 / -8 | -7 / -17 | -10 / -23 | -15 / -31 |
| with `holds` | -1 / -6 | -2 / -8 | -3 / -10 | -6 / -15 |

It is `tune.letgo`, picked by ear as [.06, .55, false] (27 ms of the fade in the vowel) and [.06, .25, false] (45 ms) since the new singers, without a reason on record. Before hisses the present setting is right (1.2 to 1.4 dB from people, `holds` would be 4.3 to 4.7), so `tune.holds` = [.02, .3, false] is for P T K only, also when they begin the next word. `globalThis.SPELT = [3, 'lasts', 'runs', 'paced', 'puff', 'holds']`, off, **nobody has heard it**. A reason to expect something from it: a last K was heard as "louder and less joined with the previous word".

## Whole songs, five dice
**Heard once, the 41 songs vary by 3 points** (the radio: 32.0 to 35.0 % wrong) from other dice for breath and folds alone. All verdicts from single runs in these documents are worth no more than that. `songdice.py`: the same five dice side by side, percent of 1374 words wrong:

| | wrong | difference (error over dice, over songs) | songs better / worse |
|---|---|---|---|
| radio | 33.8 | | |
| `holds` | 33.3 | -.5 (.3, .4) | 20 / 9 |
| `ways` | 33.8 | .0 (.3, .5) | 20 / 19 |
| both | 33.7 | -.1 (.3, .6) | 17 / 20 |
| lean `nosed` (`tip`, `up`) | 33.7 | -.1 (.1, .3) | 21 / 14 |
