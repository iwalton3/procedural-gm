# What tells of a last stop: how it is let go

31 December 2026, branch `consonants-how`. It follows [consonants-shut.md](consonants-shut.md), which ended with an open question: with everything after the shutting silenced, people's last P is still heard in 94 %, ours in 8. What is it in the last 100 ms before the lips shut? The answer: **nothing in them. It is the length of the vowel, and where a note is held, the first 25 ms after the mouth opens again, over 900 Hz.** Two new parts, **in the radio since 1 January 2027** (heard in two rounds: 2 : 2, then mended, 2 : 0 and a draw): `fronts` and `waits`, on top of `[...WON, 'speaks', 'aims', 'brief', 'quick']`. (The pieces below were counted when `rings` stood in the place of [`speaks`](drums.md), and `fronts` was called `rooms`; that name belongs to the [hisses](hisses-in-the-mouth.md).)

Measured as before [M]: 34 pairs at the end of a line, 18 made-up adults, 18 singers of ours, alone and over the bands of six of our songs, percent taken for the word that is said. New: pieces of people's clips put into ours, same word, same kind of voice, as loud against the vowel as there (`experiments/consonants/swap.py`). Percent are of the word with the stop, unless it says otherwise.

## The end of the vowel does not carry it
Everything after the shutting silenced, alone; "keep", not "key", and the like:

| people | ours | ours with people's last 100 ms | their last 60 | people with our last 100 ms |
|---|---|---|---|---|
| 94 % | 17 | 23 | 18 | **72** |

(Ours at the height of talk here.) People's last 100 ms say hardly anything in our words, and ours take little from theirs. So it lies further in front. It is the length:

| the vowel made so long, silence after the shutting | 160 ms | 300 | 600 |
|---|---|---|---|
| people: P, none | 93 % | 70 | 49 |
| people: "bump", not "bum" | 93 | 85 | **32** |
| people: T, not D ("mate") | 99 | 73 | 60 |
| ours: P, none | 49 | 6 | 14 |
| ours: "bump" | 79 | 58 | 29 |

As long as our notes, people's vowels do not tell of a P either. Notes are frozen, and a shorter vowel (`clipped`) was turned down by ear. So **under a held note a stop has only its release**, in people as in ours, and people's own words at that length are the measure for ours: over the band 49 % of their P, not 73.

## One at a time, what the last 100 ms could have had
- **The voice dies 60 ms before the lips shut** (the lead of the last page). Put into ours as in people, under 500 Hz or all of it: P against none 36 to 30 and 28 % over the band; T and K against D and G 0 to 5 points better. Not it. `cut` and `holds` are right as they are.
- **Breath that comes in as the folds part**, 24 dB under the vowel: P against none 100 to 83 % alone, 36 to 26 over the band; P T K against B D G 5 to 11 points better there. P is what we lack.
- **All of it together, as it is in people** (their last 70 ms in our words, our release): over the band "mate" 64 to 76 %, "back" 39 to 49, but P against none 30 and 30, P against T 48 to 30. Unsteady periods, a catch of the folds, treble that dies first, how fast the resonances go: all of that is in there, so none of it is worth a part of its own under a held note.

## The release does
Pieces of people's ends in our words, over the band:

| | ours | way in, 70 ms | closed mouth | **from the release on** | both of these | people, vowel of 600 ms |
|---|---|---|---|---|---|---|
| P, none | 30 % | 30 | 33 | 39 | 49 | 49 |
| K, not P ("lick") | **11** | 25 | 25 | **86** | 86 | 67 |
| D, none | 72 | 74 | 69 | 83 | 81 | 88 |
| D, not T | 59 | 52 | 50 | **76** | 65 | 79 |
| B, none | 28 | 31 | 31 | 58 | 72 | 50 |
| G, none | 15 | 12 | 3 | 44 | 71 | 56 |

And which part of the release:

| | none of it | all | under 900 Hz | **over 900 Hz** | **first 25 ms** | the rest | only its colour, noise ours |
|---|---|---|---|---|---|---|---|
| K, not P | 11 % | 81 | 17 | **78** | **69** | 44 | 64 |
| D, none | 72 | 90 | 77 | 86 | 90 | 80 | 88 |
| D, not T | 59 | 74 | 63 | 74 | 70 | 65 | 68 |
| P, none | 30 | 47 | 32 | 46 | 42 | 41 | 42 |
| B, none | 28 | 58 | 28 | 56 | 58 | 58 | 42 |
| G, none | 15 | 44 | 12 | 41 | 38 | 24 | 26 |

People let go of B D G with a bit of voice (periodic .41 to .53, ours .24 to .27, where noise is .25). It lies under 900 Hz, and the recogniser takes nothing from it.

## What was wrong with ours (`bursts.py`)
- **K was too broad.** In people it is one narrow ring, half an octave wide at 6 dB, 12 to 18 dB under the vowel; ours .8 octaves and 19 to 24 under it. It sits where the second resonance is, for the room in front of the tongue makes both: 1.5 kHz in "soak", 2.1 in "rack", 2.4 in "leak" (a man), and not at two fixed places.
- **B, D and G had nearly the same noise**, level from .6 to 6 kHz. People's G is the K of a voice; their D has a hole of 10 dB at 1 to 1.5 kHz between the teeth (over 3.4 kHz) and the second resonance, and what stands after 10 ms is the latter.

## `fronts`
(`FRONTS` in `src/hiss.js`.) The last P, B, D, K and G of a line go through the room in front of the cut: a spike of a few ms, one bell, and behind it breath through the whole mouth, as `gradient` has it. **One law for every size of mouth:** all places are shares of this singer's own third resonance (the middle of their vowels). T has its own already.

| | where it rings, shares of the third resonance |
|---|---|
| K, G | .34 + .55 times the second resonance 20 ms before the mouth shuts, as shares of the third one there, never over .86 (until the evening .36, .65, .9 at the opening: 10 to 25 % too high in women, 8 in men, most before UH and AA) |
| D | the click at 1.5, at the teeth; what stands after it is air at the second resonance |
| P, B | .39, .33, broad |

In 162 K and G of people the first version of this law was 9 % off in the middle, a line of its own for each kind of voice 8. So the three kinds need no tables. The second is fitted to 384 (the same and `lastk.json`).

**With `speaks`.** That part says *whether* a last B D G is let go (D 7 times of 10), *whether* the voice comes back, and how loud that voice is; `fronts` says *what colour* the release has. Its click took the place of the one in `speaks`: both are the same thing. Where no voice comes back it is 1.5 dB softer, as there. D before other sounds, D behind N and everything before a vowel stay with `speaks`.

**How loud, and the drum.** In people the first 10 ms of a last D have -18 dB against the vowel, in `speaks` -23, in `fronts` -18 (B -20, -21, -19; G -16, -21, -17). So it is louder than in `speaks` by 2 to 5 dB, and as loud as in people within 1 dB. What made the drum was noise alone in a hole: here the click is short, and what follows is breath through the mouth of the vowel. Distance to people in the 60 ms round the opening, dB (`drum.py far`, before a pause):

| | today | `speaks`, `aims` | with `fronts` |
|---|---|---|---|
| D | 6.8 | 5.3 | **4.0** |
| B | 8.4 | 3.6 | 3.5 |
| G | 5.6 | 4.2 | 4.0 |

### The K of "book"
On a blind page a listener took the radio's singer in "I bought a book" because the K of `fronts` was "more drum like, but just barely". Measured beside 18 made-up adults who say K after UH, AA, IH and EY slowly (`lastk.json`, `lastk.py`; vowels of 110 to 260 ms, ours 300):

- **It was not too loud and not too narrow.** Over 1 kHz people have -12 to -14 dB 3 ms after the opening, ours had -15. Their ring is *narrower* (.38 octaves, ours .6) and stands 15 dB out of what is around it after 40 ms, ours 8.
- **Around the ring was too much:** 8 to 12 dB more than in people from 2.6 to 5 kHz in women for 15 ms and 6 after, up to 9 in men. That was the floor of the hiss, and a breath with the treble of a P T K before a vowel.
- **It was over too soon.** After UH people's ring falls by 6 dB (men) and 12 (women) from 32 to 100 ms and stands at -36 and -48 after 120; ours fell by 13 and 14, to -55 and -59.
- **It rang too high** (the table above).

So not a pitch that stands but a broad crack that is cut off. Now: one narrow ring at the right place, a weak second one at the teeth, a dark breath that goes on for 130 ms. Distance to people, dB, 300 Hz to 8 kHz, 3 to 100 ms: today's radio 7.1, `fronts` before 5.1, **now 4.4**; one half of the people lies 4.1 from the other. G took the law with it (4.0 to 3.9), D, B and P did not change.

Over the band, right, before and now: K, not P 53 to **69** %; "think", not "thing" 52 to 54; K, not G 50 to 46, G, not K 74 and 74. All pairs 34 and M N NG +1.3 ± .1 nats against the radio, both. 41 songs, five dice used for nothing before (45 to 49), the whole list: +.2 ± .3 points of words wrong against the radio.

## `waits`
(`WAITS` in `src/plan.js`.) The mouth stays shut for 95, 95 and 86 ms before the last P, T and K of a line, as in people (97, 96, 87); ours were 80, 67 and 79. Only right behind the vowel: behind M and N people wait 59 ms, and with more "bump" and "tent" lose. The vowel ends up to 30 ms sooner for it.

| over the band, right | people | **people, vowel of 600 ms** | today | `speaks` `aims` `brief` `quick` | and `fronts`, `waits` | nats, against today |
|---|---|---|---|---|---|---|
| D, none | 86 % | 88 | 64 | 62 | **77** | +1.3 ± .7 |
| D, not T | 70 | 79 | 45 | 48 | **56** | +1.7 ± .3 |
| T, not D | 96 | 65 | 63 | 63 | **70** | |
| B, none | 78 | 50 | 31 | 42 | 42 | +2.3 ± 1.1 |
| B, not P | 81 | 85 | 60 | 75 | 75 | +.8 ± .3 |
| P, not B | 79 | 46 | 54 | 44 | 51 | |
| G, none | 66 | 56 | 6 | 22 | **36** | +6.4 ± 1.6 |
| G, not K | 79 | 84 | 74 | 72 | 72 | +2.1 ± .6 |
| K, not G | 69 | 51 | 28 | 38 | **47** | |
| K, not P | 81 | 67 | 33 | 39 | **50** | +1.5 ± .4 |
| P, none | 73 | 49 | 31 | 36 | 34 | +.5 ± .3 |
| P, not T | 64 | 30 | 43 | 63 | 59 | +1.8 ± .4 |
| **all 34 pairs, both words** | | **68** | 57 | 60 | **64** | +1.8 ± .2 |

(The nats count both words of a pair and stand at the first. The people of the second column: the same clips, their vowels made longer from their own middle.) Alone 84, 88 and 90 %, +2.3 ± .3 nats: K against P 64, 75, 100; K against G 67, 76, 85; T against D 82, 88, 95; D against none 84, 84, 87, for three D of ten are not let go.

- **"bag" and "back":** over the band "bag" is right in 94, 78 and 78 %, "back" in 17, 44 and 67 (people with a long vowel 82 and 83). Alone "bag" 89, 78, 61 and "back" 61, 94, 100. So today nearly everything is "bag"; with the parts the two are told apart better over the band, and "bag" alone pays for it. Less breath behind the G gave it 11 points alone and took .4 nats from G against none.
- **Words, over the band, today and with all:** "proud" 72 to 83 %, "league" 6 to 28, "lick" 39 to 56, "soak" 28 to 44, "mate" 61 to 72, "lamp" 50 to 72. "nod" stays "not" (6), "pick" "pig" (0 and 6), "bump" "bum" (22).
- **"think", not "thing"** and the like at the end of a line: 30 to 50 % over the band, through the K; people 84.
- **Singers:** `fronts` and `waits` make none of the 18 worse, alone or over the band; over the band none is worse than today. Alone one bright voice loses .7 against today, by `speaks` (.9).
- **Words that nothing was fitted on** (`places.json`, other lines; counted with `rings`): the last stops gain as well, "big" and "rogue" against "bid" and "road" +1.9 ± .9 over the band, the others 0 to +.5; none loses.
- **41 songs, five dice: the whole list makes them worse, 28.8 to 29.9 % of the words wrong, +1.1 ± .2.** Three of the dice word by word, by edit distance: `speaks` `aims` `brief` `quick` lose 100 words and win 86, `fronts` and `waits` on top of them lose 30 and win 30. What is lost every time hangs on a D that is not before a pause: "loud umbrella" ("log"), "I'd know" ("I"), "and you" ("an"), "rubber band I" ("ben"), "your ladder I" ("later"). With `rings` in the place of `speaks` the same list had cost nothing (-.1 ± .1), so it is the D inside a line of `speaks`, and not the release before a pause. Of the 5,537 words of the songs 37 are a last B D G of a line and 82 a last P or K.

## Still open
- The closed mouth of B and G: with people's, on top of their release, B and G against none gain 14 and 27 points more. Longer closures of our own were taken for P and K, so it is not only the time.
- "pick" is still "pig" (0 % over the band; people 53, with a long vowel 18): there the length of the vowel is all.
- Stops inside a line and first ones do not have `fronts`.

## Again
`swap.py` (pieces, longer vowels), `shutcut.py` (no release), `bursts.py` (how stops are let go), then `fallsover.py` and `bypair.py`. Tests: `test/fronts.test.js`, `test/waits.test.js`. Clips for a page: `node experiments/consonants/drums.mjs <folder> clips:look,smoke,block …`.
