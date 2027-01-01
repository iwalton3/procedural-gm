# Why a D sounds like a drum

31 December 2026. A listener about one warm, breathy singer alone ("I bought the good bread / I ate it in bed"): "d sounds like a drum here too, we should investigate the spectral composition of d's in real/[made-up] voices and see if there is more to them than noise. (this issue exists for other recordings too)". Measured in made-up voices only: 18 people who say words and lines, six of them half singing, 461 clips of single readers, and 14 new pairs for a last D inside a line (`anded.json`). Ours: 36 songs of the radio and 18 singers with the same lines.

**In short.** Yes, there is more to it than noise: a voice around it and a mouth in it. Ours was plain noise that stood alone in a hole. The part `speaks` mends that. **In the radio since 1 January 2027**, with `inside`, `fronts` and `waits`: 2 : 0 and a draw in the second round ("it's decisive, the hihat is gone here"), the softer D inside a line 2 : 0. Before that it was off and nobody had heard it.

## What a last D is made of
Everything laid on the moment when the tongue lets go, dB against the loudest 20 ms of the vowel (`experiments/consonants/drum.py`).

| | people | ours |
|---|---|---|
| **before a pause:** lets go at all | 70 of 100 | always |
| 400 Hz to 4 kHz in the first 3 ms | -28, then -34 to -42 after 10 ms | -33 to -37, falling slowly, the same from 60 Hz to 11 kHz |
| bumps of the mouth in the 40 ms after it | 3.3 dB | 1.4 |
| voice back 15 to 60 ms after it | 46 of 100, at -24 dB, gone after 90 ms | 0 to 1 |
| **after N** ("and a", "find the", "window"): whole sound just before the opening | -1 to -10 | -20 to -28 |
| how far the opening stands over that, over 1.5 kHz | 10 to 25 | 35 to 70 |
| **before a vowel** ("made it"): shut for | 17 to 30 ms | 50 |
| opening over 4 kHz | -32 to -35 | -17 to -22 |
| **before M N; before W** ("said made") over 4 kHz | -50; -40 | -18 to -22 |
| **before B** ("good bread") | not let go: one long closed mouth with a hum | 50 ms of level noise, cut off square |

- In "and" before a consonant nothing is left of the D: the N runs on. In a word with weight ("the wind was") the tongue touches for 17 to 35 ms, with the voice at -8 to -13 dB.
- A first D behind a vowel ("a door") was close to people already.
- The last B and G of a line had the same fault: noise alone, voice back in none of 108, in people in 45 and 32 of a hundred.

## Which part of ours made it
Each part taken out by itself, distance to people in the 60 ms round the opening:

- **Not** `push`, `dees`, `holds`, `upright`, `closes`, `cut`, `gradient`: they change it by 0 to .3 dB at last Ds. A last D never gets a push. `dees` is needed at first ones (6.1 dB, without it 8.8).
- **Before a pause:** the table of `lasts` in `src/hiss.js` (LAST.D), one curve of noise. It cannot simply go: without it nothing of the D is left (18 dB instead of 7).
- **Before a vowel, M, N, W:** `puff`, which gave a last D the opening of a first one.
- **After N:** no single part. The closed mouth fell silent.
- The breathy voice is not a cause: how loud a stop is let go against the vowel does not hang on the breath of a singer (12 of each kind, r -.3 to .2). In that song her two last Ds were 5 dB louder than usual, by chance and by the long note.

## `speaks`
`globalThis.SPELT = [...WON, 'speaks']`; numbers in `SPEAKS` (`src/plan.js`) and `SPOKEN` (`src/hiss.js`); other numbers for trying: `globalThis.SPEAKS`. What it does to a D inside a line is a part of its own, [`inside`](#inside-a-line-inside).

**Before a pause** (for held notes over a band see [`lands`](#over-a-band-lands)) B D G are a click with a colour, breath through the mouth, and the voice again. Dealt by singer and place, always the same for a song: D let go 7 times of 10, B and G 9 and more; the voice comes back in about half of those.

| distance to people, dB | before | `speaks` |
|---|---|---|
| last D, B, G before a pause | 6.5, 8.5, 5.7 | **5.1, 3.6, 4.2** |

**Words** (a recogniser, 18 singers, the word against its twin, % right; `fallsover.py`, `bypair.py`):

| | today | `speaks` | `rings` `aims` | `speaks` `aims` |
|---|---|---|---|---|
| alone: last D ("proud", not "prow") | 83 | 74 | 99 | 86 |
| last D ("bed", not "bet") | 71 | 71 | 80 | 76 |
| last G, B against none | 58, 83 | 33, 83 | 86, 97 | 61, 81 |
| over a band: last D ("proud") | 66 | 66 | 74 | 71 |
| last D ("bed") | 46 | 44 | 55 | 44 |
| last G, B against none | 11, 33 | 28, 39 | 22, 33 | 28, 42 |
| all 48 pairs over a band, nats | | +.4 ± .1 | +.7 ± .1 | +.8 ± .1 |

Over a band nothing gets lost; alone a last D loses 9 points. That is the price of the D that is not let go: with every one let go it was 73 instead of 68 over the band, in a form just before this one. In 36 songs as many words are wrong as before (32.0 and 32.2 % of 2,549; counted before the last change of levels, 1 to 3 dB). The row of all 48 pairs and these 36 songs were counted with the first form of `inside` in it.

## With `rings` and `aims`
- **`speaks` replaces `rings`.** Both mend the release of the last B D G. `rings` makes the same noise 8 to 10 dB louder: the whole D then stands 3 dB over people's, the voice still never comes back, and its hum in the closed mouth is 12 dB too loud (-21 dB, people -33). `speaks` has about half of that loudness (`louder`) and none of the hum. Both together are too loud again. If both are named, the loudness is that of `rings`.
- **`aims` goes with it.** It moves the mouth before it shuts, `speaks` begins when it is shut. Together they are the best pair that does not bring the drum back: over a band "proud" 67 to 83 %.
- **`quick`, `brief`** touch other sounds.
- **`fronts`** gives the release before a pause another colour and about the loudness of people's; whether a stop is let go and whether the voice comes back stays here ([consonants-fronts.md](consonants-fronts.md), with a count of songs in which the D inside a line cost words).
- "nod" stays "not" in all of them (11 % and less over a band, people 53). It is not the opening.

## Inside a line: `inside`
**The first form cost words in songs:** 1.1 ± .2 % more wrong in five dice. The pairs of words had said that nothing was lost. Two causes, each found by itself:
- **It was fitted to quick readers.** A D hangs on the time from vowel to vowel as a T does, and two of three Ds in songs have 300 to 800 ms.
- **N D before a consonant ("and the", "and you", "find the").** In people the voice goes on there at any tempo, and in "and" mostly no D is left. Ours lose words with that, in both forms tried: the N running on .33 ± .09 % (dice 1 to 8), a touch of 25 to 30 ms .32 ± .15 % (dice 17 to 32). So today's D stays there, 11 to 14 dB from people.

What people do (`drum.py tempo`; the older sets and 1,708 new lines, `inside.json`, 30 voices, 18 of them half singing; nearly nothing sorted out by the recogniser). *Falls to*: 100 to 400 Hz, the softest 8 ms. *Opens*: the loudest 5 ms over 2.6 kHz. dB against the vowel; today: with `speaks`, without `inside`; 42 songs, 110 s of each, the singer alone, at their own tempo.

| | vowel to vowel | people fall to, open | today | `inside` | distance today | `inside` |
|---|---|---|---|---|---|---|
| between vowels ("road is") | 300 to 450 ms | -28, -22 | -30, -14 | -28, -20 | 10.0 | 9.2 |
| | 450 to 800 | -42, -23 | -35, -16 | -38, -18 | 8.4 | 7.8 |
| before B D T M N L DH ("good bread") | 300 to 450 | -28, -37 | -30, -19 | -36, -25 | 15.2 | 12.1 |
| | 450 to 800 | -41, -27 | -32, -19 | -40, -24 | 12.8 | 11.0 |
| N D before a vowel ("find it") | 300 to 450 | -23, -14 | -36, -13 | -15, -13 | 10.4 | 8.4 |
| N D before B D T M N L DH ("and the") | 300 to 450 | -12, -18 | -30, -23 | as today | 11.0 | 11.0 |
| N D before W R Y ("and you") | 220 to 300 | -1, -22 | -28, -14 | as today | 14.2 | 14.2 |
| inside a word behind N ("window") | 300 to 450 | -18, -15 | -14, -11 | -16, -16 | 12.9 | 12.5 |
| inside a word behind a vowel ("shadow") | 220 to 300 | -14, -19 | -27, -12 | -20, -14 | 12.4 | 11.0 |

- **How much it hangs on the tempo:** between vowels a D falls to -17 dB under 150 ms, -23 to -28 up to 450, -42 over that. Behind N to -7, -23, -23. In "and the" it hardly does: -4 under 150 ms, -10 at 300 to 450. The opening is about as loud at any tempo.
- **Our D of today is right in its silence at song tempo and wrong in its opening:** 7 to 18 dB too loud behind a vowel. That is what is left of the drum inside a line. Behind N it is the other way round: the voice falls 10 to 27 dB too deep.
- People do let a D go before B M DH when they are slow: 72 of 100 at 300 to 450 ms and 98 over that, softly. The first form left it out.

`INSIDE` in `src/plan.js` has rows by that time; between them a line, over 900 ms the D of today. Dealt by place: the voice by 4 dB, the opening by 2. Before S and other hisses and behind L and R ("told you") there are too few people: today's D stays. **Inside words there is nobody over 450 ms,** and three of ten of ours are slower: there the last row is simply held, which is a guess.

**Words in songs** (41 songs, `diced.py`, % wrong against the same list without it):

| | % more wrong | |
|---|---|---|
| first form, dice 1 to 3 | +1.3 ± .3 | its rules one by one: before B D T M N L +.3 ± .2, between vowels +.3 ± .2, N D before a consonant in a heavy word +.4 ± .6, the others within .1 |
| new rows with a touch in N D before a consonant, dice 1 to 8 | -.1 ± .3 | chosen on these dice |
| the same, dice 17 to 32, not used for choosing | **+.3 ± .15** | high voices +.7 ± .25 |
| **`inside` as it is, without that, dice 17 to 32** | **.0 ± .1** | high +.4 ± .2, men .0, warm -.4 ± .35; with dice 1 to 8 (24 in all) .0 ± .1 |
| the same once more, dice 33 to 44, used for nothing before | **-.1 ± .1** | high .0, men -.3, warm +.2: nothing is left of the high voices' +.4 |

**Eight dice are not enough to choose by.** The form with the touch looked free in the dice by which it was picked and was not in new ones.

It changes little in a passage: in "The Atlas" only the D of "good bread", whose noise goes from -22 to -28 dB. **Heard 1 January 2027: 2 : 0, in the radio.**

## Over a band: `lands`
1 January 2027. A warm voice with its band, "I laughed at all you said / Went home and went to bed": "Said and bed sounded like they were missing the d's at the end". In that passage (`beneath.mjs`, dB against the vowel): "said" was one of the three in ten that were not let go; "bed" opened at -20 dB where the band had -17 to -23, and over 1 kHz its vowel had sunk under the band before the mouth shut.

**What a D needs there is the vowel before it, not a louder stroke.** 24 pairs at the end of a line, 18 singers, vowels of .75 s, over the bands of ten of our songs (right; nats of both words of a pair: the second row against the first, those below it against the second; `fallsover.py`, `bypair.py`):

| | D, none | D, not T | all 24 | release, people -19 |
|---|---|---|---|---|
| today | 77 % | 51 | 60 | -20 dB |
| always let go | 79 | 59 | 63, +.6 ± .1 | -19 |
| and 4 dB louder | 82 | 62 | 65, +.4 ± .1 | **-14** |
| and the mouth shut for longer, as people's | 76 | 60 | 59, -.3 ± .1 | |
| and the second resonance on its way to the teeth | 78 to 80 | 60 | 63, 0 to +.1 | -19 |
| and the voice comes back every time | 80 | 60 | 66, +.3 ± .1 | -19 |
| **and the vowel stands until the mouth shuts: `lands`** | **88** | **63** | **67, +1.1 ± .1 against today** | **-19** |
| people, vowel of .6 s ([consonants-fronts.md](consonants-fronts.md)) | 88 | 79 | | -19 |

- **The vowel.** Over 1 kHz people have -5, -8 and -12 dB left 120, 80 and 40 ms before the D shuts the mouth, ours -11, -14, -17: the note was held at half its strength there, a rule from before. Now .8 of it, from .2 s before on: -9, -11, -13.
- **Let go:** people 97 to 98 of 100 behind a vowel that is held, those who half sing as well. The 70 of `speaks` was running talk.
- **No louder stroke.** What is let go hangs on the strength of the vowel, so it came up by 5 dB with it at first, to 5 over people's. It now hangs on the vowel as it was: within half a dB of today's in short and long notes. That is what `test/lands.test.js` holds.
- **B and G** have the same law and gain less: G against none 39 and 39 %, B against none 31 to 39, B against P 72 to 79. Theirs is the closed mouth (see *Still open* in consonants-fronts.md).
- **Without a band** it helps as well (the same but for .12 s instead of .2): D against none 86 to 96 %, D against T 76 to 83, all 80 to 88.
- **Word by word:** "wide", not "white" 44 to 67, "bad" 28 to 56, "made", not "mate" 72 to 83; "nod" stays "not" (11). No word loses.
- **Songs:** 41 songs, dice 58 to 65: -.2 ± .05 % of the words wrong, worse in none of the eight. Only 37 of their 5,537 words are a last B D G of a line.
- In the passage itself "said" now opens 6 to 15 dB over the band above 2 kHz. "bed" is where it was, 1 to 3 dB over it: only its vowel gained 2 to 4 dB. If that is not enough, the next thing is the voice that comes back (`back`), at a price: on every last D it would be a habit.

'lands' in SPELT, with `speaks` (`LANDS` in `radio/v2/styles.js`). One law for the three voices. **Off; nobody has heard it.**

## T before a vowel: `tapped`
**A correction first.** This page said that a last T before a vowel is a tap in people and the largest gap of ours. That laid quick reading beside slow songs. What a T is hangs on the time from vowel to vowel, and at the speed of most songs people let go a whole T as well.

541 last Ts between vowels in 163 made-up voices ("but I", "at a", "the seat and"; `tapped.json`, readers, older sets; 85 of them half singing, 6 voices). A touch: the voice at 200 to 800 Hz never falls under -25 dB.

| from vowel to vowel | a touch | shut | voice just before the opening | ours shut, voice | distance: before | `tapped` |
|---|---|---|---|---|---|---|
| under 150 ms | 66 of 100 | 26 ms | -21 dB | 39 ms, -57 dB | 17.8 dB | **7.1** |
| 150 to 220 | 41 | 24 | -27 | 59, -63 | 16.0 | **7.0** |
| 220 to 300 | 18 | 33 | -46 | 58, -64 | 7.3 | **4.8** |
| 300 to 450 | 5 | 68 | -62 | 65, -66 | 5.9 | stays |

- **The weight of the vowel behind it makes no difference** ("let Ann" 70, 31 and 25 of 100, "let it" 69, 47 and 25). The weight of its own word does: "at a" is a touch in 66 of 100 up to 220 ms (over that 3 of 10), "bet it" in 63 under 150 ms and 35 up to 220.
- Voices differ: .2 to .8 touches at 100 to 220 ms. Who half sings does the same at the same speed.
- A T that is a touch is no D: the mouth closes only halfway, the treble falls by 7 to 11 dB and not by 20 to 35. And behind a short T the voice comes back softly over 40 ms.

`tapped` (`TAPPED` in `src/plan.js`, `globalThis.TAPPED` for trying) does that, dealt by singer and place: a touch, or a short stop that gets longer and louder with the time, and from 350 ms on the whole T of today. **Off; nobody has heard it.** Not before a pause or a consonant, not behind N, S, R or L.

**It is rare.** 41 English songs have 69 such Ts in 99 minutes: 13 under 220 ms, 14 under 300, 42 over. In "I ate it in bed" the T of "ate" (338 ms) stays whole, as people do it, and only that of "it" (129 ms) changes.

**Inside a word** ("water", "pretty") ours is no whole T today but a short stop (shut 28 ms, `gradient`), a touch in quick lines. People: 74 of 100 touches at 120 ms, 38 at 170, 10 at 250, 2 at 350. In songs 31 of 41 lie over 300 ms. Left as it is.

**Words** (18 singers, mean of both words of a pair, % right; quick: 100 to 300 ms from vowel to vowel, as the songs: 300 to 450):

| | people | quick: `speaks` `aims` | and `tapped` | as songs: `speaks` `aims` | and `tapped` |
|---|---|---|---|---|---|
| T or D ("bet it", "bed it"), alone | 67 | 89 | 62 | 88 | 87 |
| before a vowel with weight ("let Ann", "led Ann") | 75 | 90 | 65 | 81 | 81 |
| T or nothing ("bet it", "bay it") | 100 | 97 | 95 | 97 | 97 |
| T or D, over a band | | 79 | 60 | 72 | 68 |
| T or nothing, over a band | | 91 | 91 | 86 | 84 |

In quick lines T and D fall together, as far as in people and 5 to 10 points further; ours are then heard as D, people's as T. That there is a consonant still arrives. People here are all clips, also those that the recogniser got wrong; the sets on disk hold only those it got right, which makes them look perfect.

**T behind N** ("went in"): at the same speed people are shut for 24 to 26 ms, ours 42 to 53, and at 220 to 300 ms their hum is 13 to 21 dB louder in it. Not built: `hums` has shortened that N so that the T arrives, and the two would have to be weighed again.

## Not known
- A T between vowels behind R or L ("heart is"), and any over 450 ms from vowel to vowel: 6 cases.
- The half singing people let go a little more often (74 of 100). Nobody was measured who really sings.
- Low hum before the opening: ours holds the voice in the closed mouth in all cases, people in about half.
- D before S, F and others was seen in few people.
