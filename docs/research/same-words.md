# The same words, sung by people and by ours

2026-12-28, branch `same-words`. 17 women and 13 men (students singing English pop, N20EMv2), 1047 lines of 21 songs, 6212 words. Our singers sang the same words on the same notes at the same times: a bright woman of the beta for every woman, a man for every man. The recognizer of `tools/hear.py` listened to both.
**The wall:** all numbers are pooled, median [quartiles] over singers with one vote each. No line of a song is written here. Results of single singers stay in `refs/`.
Parts 1 to 3 compare, part 4 tries cures. The engine learned new settings, all off by default. **Nobody has listened to any of it.**

## In short
1. **Most of the gap was the text, not the voice.** The old numbers were 80% for people and 49% for ours. On the same words ours reach 74% (women) and 69% (men), with the same yardstick; people 79 and 80%.
2. **What is left, singer by singer: women 7 points [-1, 12], men 12 [8, 18]** (long letters and words that sound alike allowed for). 5 of 17 real women and 1 of 13 men are understood *less* than ours.
3. **Our own words are the hard part:** our women fall from 74 to 55% when they sing words of the radio on the real notes, and to 62% with the real words on the radio's notes. Rare words have to be heard, common ones can be guessed.
4. **Ten sounds that get lost, by lost words:** M at the beginning (a third of the net loss, mostly before "ee"), R at the end, OW, M at the end, the short AH, R after a consonant, K in clusters, L, Y and W at the beginning, then K between vowels and G. S, SH, F, JH, T, D, N and DH at the beginning arrive at least as often as in people.
5. **The largest difference is time.** Consonants take 43% of the sung time in people and 30% in ours. The beginning of a stressed syllable lasts 125 ms against 85, its end 130 against 80.
6. **Cures (part 4): five small changes give +3.3 points [1.8, 4.7] on ten held-back singers**, 9 up and 1 down. Over all 30, of whom 20 served to choose the cures, ours then get about as many words across by their sounds as the real ones: women +1 point [-2, 6], men -2 [-4, 0].
7. **It is not the timing.** Consonants as long as people's gain nothing. What helps is the colour of single sounds: M that lets go at once, M and N with less of a hole, and for men an R with a more open mouth.
8. **On 16 of the radio's songs that set is not proven for women** (+0.7, error 1.0). Slightly opener EH, AE and EY bring +5.1 there (error 1.3), but lead away from people. That is a question for the listener.
9. **In the radio's own songs** R leads (11% of the lost words), then K in clusters, the vowels EY and AY, L at the end and T between vowels.

## 1. The parallel set, and does it run in step?
- Words: the known lines. Times: the recognizer's letters tell where, an acoustic model with 42 sounds in context (`phones.py`) finds the borders. Notes: from the pitch, one or more for each syllable. Lines whose length did not fit the list of lines were left out.
- Settings as the beta makes them (`dressed`, `ofSinger`): `bright(seed)` for women, `body: 'man'` in seven genres for men. No band, no room.
- **Ours begin their vowels 9 ms after the note that was measured, half of them within 16 ms, nine in ten within 45.** That is what `inflect` does on purpose.
- The same borders were looked for in ours, where the engine knows the truth: +9 ms, half within 12, nine in ten within 39. Vowels, L, R, M, N come out right in length. Stops do not (their silence is taken for a pause), so stops were measured by their silence, burst and voice instead.

## 2. What arrives
Percent of words, median [quartiles].

| | women | men |
|---|---|---|
| people, yardstick of `understood.py` | 79 [72, 84] | 80 [73, 85] |
| ours, same words, same notes | 74 [71, 80] | 69 [62, 74] |
| ours, words of the radio on the real notes | 55 [51, 58] | 48 [43, 53] |
| ours, the real words on notes of the radio | 62 [60, 66] | 65 [60, 66] |
| ours, words and notes of the radio | 53 [48, 56] | 52 [50, 56] |
| people / ours, long letters and words that sound alike allowed for | 85 / 75 | 88 / 73 |
| people / ours, words of which every sound arrives | 92 / 88 | 93 / 84 |

- For the crossed rows a line was exchanged for one with as many syllables and the stresses in the same places as far as possible. They still fit a little worse than a line that was written for its tune, so both rows are a little too low.
- **Nearly half of the words that only people get across** (462 of 1004) **have all their sounds in ours as well:** the letters stand for the right sounds, but not in the dictionary's way. The next table counts sounds, so its differences are smaller than those of whole words.

### Which sounds
A word that arrives in one and not in the other is shared out among its sounds that did not arrive. Net: lost in ours minus lost in people. In brackets: 5 to 95% if other singers had been asked.

| | arrives, people | ours | net words lost of 6212 | singers with a loss / a gain | taken for |
|---|---|---|---|---|---|
| **M, beginning** | 99 | 85 | 61 [39, 85] | 20 / 1 | L 42, N 22 |
| **R, end** | 93 | 81 | 25 [12, 37] | 20 / 4 | nothing 25, L 9 |
| **OW** | 97 | 89 | 23 [12, 33] | 19 / 4 | A 24, nothing 6 |
| **M, end** | 88 | 80 | 22 [9, 36] | 15 / 7 | N 23, nothing 13 |
| **AH**, mostly short | 98 | 96 | 19 [8, 31] | 14 / 6 | nothing 32 |
| **R after a consonant** | 97 | 93 | 18 [9, 26] | 11 / 2 | L 12, nothing 9 |
| **K in clusters** | 97 | 86 | 13 [7, 19] | 12 / 1 | T 10, P 3 |
| **L, beginning** | 99 | 94 | 13 [7, 18] | 14 / 1 | nothing 15 |
| **Y, beginning** | 100 | 94 | 12 [6, 19] | 12 / 1 | nothing 7 |
| **W, beginning** | 99 | 95 | 12 [6, 17] | 14 / 2 | L 12, D 5 |
| K between vowels | 100 | 70 | 10 [5, 16] | 8 / 0 | T 7 |
| G in clusters; G at the beginning | 100; 98 | 79; 89 | 10; 7 | 7 / 0; 9 / 2 | D, L |
| K at the beginning | 98 | 88 | 10 [4, 16] | 8 / 1 | P 7, T 5 |

- By rate alone K between vowels is the worst (70 against 100), then G in clusters.
- **People lose more than ours in** D and T in clusters, T, N, L and D at the end, ER, DH at the beginning. They swallow them. Together that is almost as much as ours lose elsewhere, for women.
- **Women and men are not alike.** Women lose M (before "ee"), AH, R after a consonant, W. Men lose M at both ends, R at the end, OW, L, and K everywhere (77 to 80% against 100; between vowels 50).
- With only the 19 singers who are easy to understand the order is nearly the same: M, R end, M end, OW, AY, R after a consonant.
- **Few words carry it.** M at the beginning is two thirds one common word; without it 22 words are left, still in the first four. Y is nearly one word.

### In the songs of the radio
Nobody real sings those, so only ours: 27% of the words lose a sound.

| | arrives here | ours, real words | people, real words | of the lost words |
|---|---|---|---|---|
| R after a consonant; at the end | 71; 59 | 93; 81 | 97; 93 | 7; 5% |
| K in clusters | 70 | 86 | 97 | 5% |
| EY (taken for I), AY | 79, 81 | 93, 93 | 91, 94 | 4, 4% |
| L, end | 57 | 86 | 81 | 4% |
| AW (as in "out") | 62 | 85 | 83 | 3% |
| T between vowels | 49 | 89 | 95 | 3% |
| M, end | 68 | 80 | 88 | 2% |

## 3. What is different about them
People against ours, the same sounds of the same words. Level: dB against the vowel beside it. "Always": in more than 80% of the singers in the same direction.

| | people | ours | |
|---|---|---|---|
| **All: time** | | | |
| share of consonants in the sung time | 43% [40, 45] | 30 [27, 34] | in the engine itself 26 |
| beginning of a stressed / light syllable, ms | 125 / 93 | 85 / 70 | |
| end of a syllable, ms | 130 | 80 | in the engine itself 102 |
| **M, beginning** (before "ee": the same) | | | |
| length, ms | 88 | 75 | always |
| 800-1700 Hz | -32 to -33 | -39 to -40 | always: the hole is 7 dB too deep |
| 2.4-4.8 kHz, women | -38 | -32 | where it gets lost -28, there people have -42 |
| rise into the vowel, ours: lost / arrived, dB | | 12 / 17 | |
| **M, end** | | | |
| length, ms | 150 | 70 | always (N the same: 140, 70) |
| half of the way from the vowel to M is done, ms before the end of the syllable | 160 | 100 | |
| 800-1200 Hz | -32 | -42 | always |
| **R, end** | | | |
| lost where it moves the colour less, dB | | 6.7, else 8.1 | women take 175 ms for it, people 107; men 125 and 120 |
| men, 1.2-2.4 kHz | -19 to -26 | -25 to -32 | their 2nd and 3rd resonance is 6 dB weaker |
| **R after a consonant**: rise into the vowel, dB in 10 ms | 7.0 | 5.2 | always |
| **L, beginning** | | | |
| length, ms | 85 | 60 | always |
| 800-1200 Hz | -30 | -22 | always; where it gets lost -17 |
| 2.4-4.8 kHz | -32 | -21 | always |
| rise into the vowel, dB in 10 ms | 8.4 | 4.8 | always: it smears |
| **W, beginning**: 2.4-4.8 kHz | -38 | -27 | always; length is right |
| 1.2-1.7 kHz where it gets lost | -33 | -28 | |
| **Y, beginning**: length, ms | 140 | 120 | men 140 and 90 |
| level | 0 | -4 | always |
| **OW**: 500-1200 Hz | -5, -14 | -2, -9 | always: more open, so "A"; most often lost on long notes (570 ms) |
| 300-500 Hz | -6 | -11 | always |
| **AH**: length where it gets lost, ms | 60 | 50 | where it arrives 110 in both; its level is right |
| **K before R L W**: closing + breath, ms | 74 + 91 | 60 + 56 | breath: always |
| **K between vowels** | 76 + 40 | 41 + 29 | together 124 and 69 ms, always |
| K, burst: share over 3.4 kHz where it gets lost, dB | -11 | -16 | the burst for dark vowels is too dark: "P", "T" |
| K, voice in the closing, dB | -31 | under -50 | always: a perfect silence |
| **G**: burst, dB; breath after it, ms | -4; 25 | -11; 5 | always |
| voice in the closing, dB | -29 | -13 | always: too loud |
| **D**: breath after it, ms | 26 | 5 | always, though D is not lost |
| **T**, beginning: burst, dB; breath, ms | -2; 76 | -7; 54 | T is not lost |
| **HH**: length, ms; 80-300 Hz, dB | 130; -14 | 80; -28 | always: people voice it |

- **Our voice is 8 to 12 dB brighter at 2.4-4.8 kHz in every vowel** (known, and chosen by the listener), so L, W, Y and R are as well. Against their own vowel L and W have as much treble as in people, M has 6 dB less. The middle, 800 to 1700 Hz, is where M and N are too empty and L too full.
- "The silence around consonants" is not a hole in general: before M, L and W the voice goes on in ours as in people. Only the closings are too silent (K, T under -50 dB; people -30 to -40).

## 4. Cures
One change at a time on two thirds of the singers (11 women, 9 men), then the combination on the last third. Every change was sung with three throws of the dice, each against the same throw without it; without that the result moves by a point by itself. Points: words that arrive, mean over singers, error in brackets. "Real" is the parallel set, "own" is words of the radio, sung by the same voices.

### The sets (`settings` in `same-words.json`)
| change | setting | women alone: real / own | men alone: real / own |
|---|---|---|---|
| M lets go of its vowel at once | `nose: { edge: .01, of: 'M' }` | +1.5 (.4) / 0.0 (.1) | with N too: +1.0 (.3) / -.4 (.2) |
| M and N with less of a hole | `hole: [10, 2400]` | 14 dB: +1.2 (.7) / +.5 (.2) | 14 dB: +.9 (.3) / +.3 (.2) |
| L 90 ms instead of 66 | `last: { on: { L: .09 } }` | +.7 (.2) / +.5 (.2) | +.2 (.4) / +.2 (.2) |
| K and G darker before dark vowels, not louder | `back: [.81, .65, .16, .05, .03, .025]` | +.1 (.1) / +.2 (.1) | +.5 (.2) / +.4 (.1) |
| R at the end with a more open mouth (replaced on 2026-12-28 by the average of people, women 410 1240 1510, men 490 1430 1770, which won by ear) | `own.R.coda`: women 440 900 1500, men 440 1150 1600 | see below | +2.1 (.4) / +2.2 (.3) |
| vowels lean into L R N M, as the women's do | `foretell: true` | has it | +.5 (.5) / 0.0 (.5), sounds +1.7 / +1.1 |

- Alone, `hole` was tried up to 3300 Hz, K with more strength, and the men's R at 460 1200 1600. The values in the set are milder, to stay near people.

| all together | held-back singers, real | held-back voices, own words | 16 songs of the radio |
|---|---|---|---|
| **women** | +1.9 (.7), 5 up 1 down | +1.2 (.3) | +.7 (1.0), 10 up 6 down |
| women, R opener: 500 1250 1650 | +3.1 (.8) | +2.7 (.4) | +1.2 (.9) |
| women, opener EH AE EY | +2.6 (.7) | +2.9 (.5) | **+5.1 (1.3), 14 up 2 down** |
| women, both | +3.9 (1.0) | +4.0 (.5) | +6.2 (1.3) |
| **men** | only four singers, so with the women: +3.3 [1.8, 4.7] | +4.4 (.7) | those songs have no men |

- **What arrives now, women / men, in the singers it was tried on, both kinds of words:** M at the beginning 84 to 98 / 83 to 97%, M at the end 79 to 87 / 66 to 84, R at the end 76 to 84 / 63 to 93, K in clusters 78 to 82 / 69 to 75.
- **What each part is worth:** without `nose` the set loses 1.7 points on the real words, for women and men alike; without their R men lose 2.1. Without `hole`, L or K it loses .2 to .8, which is no more than the error. (All but the men's R were left out of a set with R at 400 900 1500.)
- The held-back singers were used twice. The first set (+3.8 for women) had an R, an M and a K that were too strong, see below. It was replaced because of the levels, not because of the score.

### Does anything stick out?
- **All consonants together stay as they were.** Their loudest 20 ms against the middle vowel, by ear: women -1.1 to -1.0 dB, the loudest hundredth 5.1 to 5.3 (people 7.8). Men -1.6 to -1.4 and 6.5 to 6.5 (people 9.4). No hiss was touched.

| | before | now | people | |
|---|---|---|---|---|
| M, beginning: length, ms | 70 / 80 | 80 / 90 | 80 [80, 100] / 110 [90, 120] | women / men |
| its loudest 20 ms, dB | -.6 / -.6 | -.2 / +.7 | .3 / -.4 | |
| its level at 800-1200 Hz | -42 / -40 | -38 / -32 | -32 [-36, -30] / -34 [-35, -28] | |
| M, end: length, ms | 70 / 73 | 95 / 100 | 135 / 158 | by the aligner, nobody made it longer |
| L, beginning: length, ms; loudest, dB | 50 / 75; -.8 / .7 | 70 / 90; -.8 / .4 | 80 / 115; 1.8 / 2.7 | |
| R, end: loudest, dB | .4 / -1.4 | .7 / -.5 | .8 / -.1 | |
| K: loudest, dB | -2.7 / -3.5 | -1.8 / -3.4 | -4.9 / -5.3 | the burst alone is .4 softer for women, the rest comes from its neighbours |

- **Outside the quartiles of people:** the women's R at 500-800 Hz (-4 dB, people -12 to -8), the men's at 800 Hz by 1 dB, before a last consonant by 5 (it was 3), M at the end in men at 2.4 kHz by 4 (before by 1), K as before.
- **An R that arrives and an R like people's are not the same for women.** The opener one lies 3 to 13 dB beyond the quartiles from 1.2 to 2.4 kHz, and R at the end arrives in 95% instead of 84. Men have both at once.
- **The opener vowels leave people's range**: EH and EY get 2 to 6 dB more from 800 to 1700 Hz, and were already above people there. Half of the way gave the same on own words (+.9 over the set, as all of it).

### What does not help
Points on real / own words, women; men where they differ.

| tried | result |
|---|---|
| **consonants a quarter, half, all of the way to people's lengths** | +.8 / +.3, +.6 / +.5, **-.4 / -.6** (error .4 to .6) |
| by class, all of the way: N and M; W Y H; soft hisses; silences of stops; breath of stops | 0 / -.5; -1.6 / -.1; -.4 / -.2; 0 / +.3; +.2 / -.2 |
| K between vowels without the softening | -.4 / -.2; men -.6 / +.1 |
| a brighter K | **-.7 / -.6, worse in all 11 women**; men -.5 / -.6 |
| more breath after K before R L W | -.1 / 0; K in clusters 78 to 80% |
| G louder, with or without breath | 0 / +.1; G itself 93 to 95%, men 80 to 87 |
| quicker L and R | -.2 / +.3, R after a consonant 87 to 84%; men -.9 / 0 |
| a darker L | -.1 / 0; men -.4 / -.4, L 91 to 85% |
| `closing` 5 and 10 | -.6 / -.1, **-1.2 / -.1**; men -.6 / -.7, -.7 / -1.3 |
| `letgo` [.06, .55, false] | -.5 / -.6, 16 songs -1.5 (.9); K between vowels 88 to 54%, T at the end 92 to 89 |
| `nerves` .25 with `where` .8 | -.5 / -.9, DH 96 to 92% |
| `swing` .25 | +.4 / +.1 (.4); men +.7 / +.7 (.4): harmless, perhaps good |
| OW closer | +.1 / +.2; men the same, OW itself 88 to 92% |
| **vowels as measured in people** (`SUNG`), all, half | **-7.0 / -7.9**, -1.5 / -1.0 |
| no mouth left open in men's consonants (`near` off) | in the set about +1 / +.6 more, but that habit was chosen by ear, so it stays |

- So the lengths of part 3 are a true difference, but not the reason why words are lost. The same goes for the breath of K, the soft G and the bright treble.

## What this says about choices made by ear
- **Short stops inside words, a mouth that takes its time:** no quarrel. Undoing them gains nothing. The guess in the first version of this page, that K is too short between vowels, was wrong.
- **Vowels that lean into L R M N:** right, and men gain from it too.
- **The bright voice:** taking treble away with the mouth (`closing`) costs words.
- **`letgo`, `closing`, `nerves` and `where` are on the page "Voice clinic".** If one of them wins there, it costs some words: `letgo` most.

## What is uncertain
- One recognizer. It knows what English words are likely to follow each other, so common words arrive although their sounds do not. That is why the same faults cost much more in our own songs. How many of our own words a real singer would get across, nobody can say.
- 21 songs, 507 different words, many sung by several singers. The order of the first four sounds is safe, behind that the ranges overlap.
- Where the recognizer sees nothing of a real singer, her times are wrong as well. Whole lines that it did not find are missing. That helps people.
- One of ours for every singer. One take in parts 1 to 3, three in part 4.
- **Part 4 is tuned to the same recognizer that judges it.** The held-back singers guard against chance, not against that. They also sing the same songs as the others. The 16 songs are the only test with other words.
- Many changes were tried, so an unexpected gain of a point can be luck. L and K are of that size.
- Single changes were tried on both sexes, but the lengths by class only on women.
- Lengths in people depend on the borders of an acoustic model for speech. Its error on ours is known for vowels and soft consonants, not for people.
- "Where it gets lost" compares sounds of ours with each other. It shows what goes together, not what is the cause. For that see part 4.

## The files
- `tools/typical/same_words.py`: `lay` (times), `pieces` (what is to be sung), `hear`, `when`, `step` (in step?), `count`, `lost` (ranking), `differ` (part 3), `shares` (time), `cross` and `songs` (words of the radio), `pool` (writes `same-words.json`: 94 sounds by place, with lengths, bands and rates, for people and ours).
- `tools/typical/phones.py`: the borders. It reads the acoustic model of pocketsphinx from this disk; nothing was installed.
- `tools/typical/same_try.py <file.json> women|men train|held`: tries changes; `songs <folder> <names>` scores what `words-of.mjs` sang, `both` puts held-back women and men together. A change takes about 40 s.
- New in `src/plan.js`, all off: `last` (lengths), `nose.of`, `whole`, `bar`, `run`, `travel.way`. In `src/pulse-voice.js`: `hole` as [dB, up to which Hz]. `whole`, `bar`, `run` and `way` gained nothing and could go again.
- `experiments/singing/same-words.mjs <way> [part/of] ['{"tune":{...},"as":{...},"habits":{...}}']`: our singers, with any change to a voice. One round (13 processes, then the recognizer) takes about a minute and a half.
