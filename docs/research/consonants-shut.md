# When the mouth shuts: the last D, B, G and P of a line, and "quick"

31 December 2026, branch `consonants-how`. What a listener could not hear in either version of a blind page: "the 'd' in proud", "odd", "nod", "a bum" for "a bump", "lamb" for "lamp". Four new parts, all **off**, and nobody has heard them. On top of the radio of that day (`WON` in `radio/v2/styles.js`): `globalThis.SPELT = [...WON, 'rings', 'aims', 'brief', 'quick']`.

How it was measured [M]: 34 pairs at the end of a line, "I only said proud." and "I only said prow." (`lastd.json`, `lastp.json`), those with M P from `noses.json`, K W from `ells.json`. People are 18 made-up adults of the speech model, a third of them half singing; ours are 18 singers. *Right*: how many are taken by a recogniser for the word they sing and not for its twin. *Over the band*: over the backing of six of our own songs, as loud as there. Errors: over voices and pairs.

## Not the level of the vowel
The first guess was that the note has faded when the mouth shuts. It has not: 40 ms before the end of the vowel ours has lost 9.7 dB, people 9.0, half singing 9.2; just before a D shuts the mouth 14 and 14. `cut`, which does this for P T K, has nothing to mend at B D G.

**Part of it is the band, for people too.** Over it, "nod" is taken for "not" in 71 % of the made-up people, "type" for "tie" in 56, "wide" for "white" in 47, "bad" for "bat" in 41. Alone they are right in 94 to 100 %.

## What ours lacked
| before and after the mouth shuts, people / ours | D | B | G | P |
|---|---|---|---|---|
| second resonance, last 60 ms, half steps | +.6 / -.3 | **-2.0 / -.4** | +.7 / -.2 | **-2.2 / -.1** |
| voice in the closed mouth after 70 and 110 ms, dB against the vowel | -26 -39 / -38 -46 | **-19 -28 / -32 -43** | -28 -38 / -37 -46 | none |
| the release over 1.5 kHz, and .3 to 1.5 | **-19 -21 / -30 -29** | -28 -22 / -39 -33 | -15 -22 / -23 -26 | -27 -23 / -26 -25 |
| the same 60 ms later | -33 -31 / -46 -45 | -35 -30 / -49 -40 | -31 -31 / -42 -45 | -41 -36 / -40 -39 |

A last D, B and G was let go 4 to 11 dB softer than people do it, and the air 60 ms later was 10 to 14 softer. The cause was a lid of ours: B D G may be 3 dB over what is left of the vowel, P T K do not have it. The release of P, T and K is as loud as people's. The first resonance falls by 3 half steps before B D G in people, by 2 before P T, by 1 before K.

- **`rings`** (`RINGS` in `src/plan.js`): the last B D G of a line is let go 8, 10, 8 dB louder, and the voice in the closed mouth dies over 70 ms. Afterwards release and air lie within 6 dB of people's. The hum is up to 9 dB louder than theirs in the middle of the closed mouth.
  Later the same day: a listener heard a drum in these Ds, and `speaks` does this work in another way, see [drums.md](drums.md).
- **`aims`** (`AIMS` in `src/mouths.js`): in the last 65 ms before a last P B D K G the resonances go where people's go. T keeps what it had: with an aim T words lost (82 to 76 % right alone).
- **Dropped:** a longer closed mouth before the release (B against P 81 to 26 %); the first resonance as deep before P and K as before B and G ("cap" and "pick" went to "cab" and "pig"); `aims` for a P inside a word ("upbeat" 50 to 28 % over the band, "stepdad" 33 to 61, the mean the same).

| right, the word and its twin | people | radio | `rings` | `aims` | both | nats, both |
|---|---|---|---|---|---|---|
| **alone:** D, none | 99, 96 % | 84, 93 | 89, 93 | 96, 93 | **99**, 93 | +3.1 ± .4 |
| D, T | 99, 100 | 71, 82 | 76, 82 | 78, 82 | **79**, 82 | +1.2 ± .2 |
| B, none | 100, 100 | 81, 100 | 97, 100 | 86, 100 | **97**, 100 | +4.6 ± 1.0 |
| B, P | 99, 100 | 81, 94 | 93, 94 | 85, 94 | **97**, 94 | +2.5 ± .3 |
| G, none | 100, 100 | 56, 100 | 58, 100 | 67, 100 | **83**, 100 | +5.7 ± 1.4 |
| G, K | 98, 100 | 83, 67 | 85, 67 | 88, 78 | 85, **78** | +1.5 ± .6 |
| P, none | 100, 100 | 77, 98 | 77, 98 | 96, 98 | **96**, 98 | +2.5 ± .3 |
| P, K | 100, 100 | 94, 64 | 94, 64 | 100, 78 | 100, **78** | +4.6 ± .7 |
| **over the band:** D, none | 86, 59 | 64, 54 | 71, 54 | 64, 54 | **71**, 54 | +1.3 ± .3 |
| D, T | 70, 96 | 45, 63 | 52, 63 | 48, 63 | **56**, 63 | +1.0 ± .2 |
| B, none | 78, 83 | 31, 72 | 36, 72 | 28, 72 | 33, 72 | +.4 ± .2 |
| B, P | 81, 79 | 60, 54 | 68, 54 | 67, 50 | **74**, 50 | +.4 ± .2 |
| G, none | 66, 100 | 6, 94 | 14, 94 | 8, 94 | **17**, 94 | +3.2 ± 1.1 |
| G, K | 79, 69 | 74, 28 | 72, 28 | 69, 38 | 72, **38** | +1.2 ± .5 |
| P, none | 73, 82 | 31, 82 | 31, 82 | 33, 82 | 33, 82 | +.2 ± .1 |
| P, T | 64, 96 | 43, 100 | 43, 100 | 63, 100 | **63**, 100 | +1.3 ± .3 |

Of the words of the listener: "proud" (against "prow") 78 to 94 % alone, 72 to 83 over the band. "nod" is "not" in ours alone as well (11 % right, with both 0), so for "nod" and "odd" it is not only the band, and these parts do not mend it. Words that lose: "bag" to "back" (89 to 67 alone, 94 to 83 over the band; "back" gains 61 to 83 and 17 to 50), "rip" to "rib" (100 to 94), "cup" to "cub" (50 to 44, over the band).

**"pick" is "pig" and "neat" is "need"** in ours (0 and 22 % right over the band, people 53 and 89). In people the vowel before a last P T K has 60 % of the length of the one before B D G, in ours 90. A shorter vowel there (`clipped`) was turned down by ear, so nothing is built.

## P behind M: how the M ends, and only then the level
In ours the P of "bump" is let go as loud as in people (-26 -23 dB against -26 -24). What differed was the M: `hums` had halved it, and at the end of a long note that still left it at 100 ms; people's hums for 70.

| "bump", "lamp", "camp" over the band, right | with P | without | nats |
|---|---|---|---|
| people | 91 % | 62 | |
| radio | 43 | 85 | |
| M a third of its time | 47 | 85 | +.7 ± .2 |
| **M a quarter: `brief`** | **60** | 85 | +2.0 ± .4 |
| M .18 | 61 | 85 | +2.2 ± .4 |
| P 6, 12, 18 dB louder, M as it was | 53, 57, 62 | 85 | +1.1, +2.0, +2.4 (± .4) |
| M a quarter and P 12 dB louder | 72 | 85 | +3.9 ± .5 |

- **`brief`**: the last M before the last P of a line keeps a quarter of its time (about 50 ms, never under 45), and the vowel gets the rest. The P is not touched. Over the band "lamp" goes from 50 to 72 % right, "camp" from 56 to 83, "damp" from 44 to 61; in the mean as much as 12 dB on the P would give.
- Louder P is not built: 12 dB over people's would stand alone from its word, and alone, without a band, it harms the P behind a vowel (-.6 ± .2, with 18 dB -1.4 ± .3).
- N before T and CH: a shorter one gains nothing sure. NG before K ("think", 30 % over the band, people 84) neither.
- **"bump" itself stays at 22 %** (people 94), with `brief` and with a P up to 12 dB louder; at 18 dB 28.

## "quick"
Over the band "quick" is right in 50 %, "quack" in 17. In people the breath of K W stands at -21 to -24 dB between .6 and 1.2 kHz for 90 ms, ours fell 7 to 11 dB below that after 35 ms. And when the voice comes back, the second resonance of "quick" was that of "click" (warm voices 1,238 and 1,223 Hz); in people they are 130 Hz apart (1,248 and 1,379).

- **`quick`**: that breath 3 to 10 dB louder from its third step on (`READY['K W quick']` in `src/hiss.js`), and a stressed W behind K or T goes all the way to its own goal (`QUICK` in `src/mouths.js`).

| right with the W | alone: radio | `quick` | nats | over the band: radio | `quick` | nats |
|---|---|---|---|---|---|---|
| "quick" "quack" "quip", not "click" "clack" "clip" | 61 % | **78** | +3.1 ± .5 | 39 | **46** | +1.7 ± .5 |
| "quin", not "twin" | 100 | 100 | +2.1 ± .5 | 78 | 83 | +2.5 ± .7 |
| "quick", not "kick" | 100 | 100 | +.1 ± .1 | 56 | 78 | +2.8 ± .8 |

A longer breath (30 ms) did nothing. "quack" is still "clack" in most (22 % over the band).

## All four, lines and songs
- **Singers:** with `rings`, `aims` and `brief` none of the 18 loses in the mean, alone or over the band. `rings` alone: one bright one -.1. `aims` alone: four of them less than -.1 over the band. `brief` alone: three -.2 to -.4 without a band, none over it. `quick`: one man -.1 over the band.
- **41 songs, five dice:** 28.8 % of the words wrong; `rings` -.1 ± .1, `aims` 0 ± 0, all four -.1 ± .1. **40 lines, ten breaths:** 59.0 % heard; -.2 ± .2, -.2 ± .2, -.1 ± .2. Neither can tell: of the 5,537 words of the songs 37 are a last B D G of a line, 82 a last P or K, none a last M P, 40 have a K W or T W.
- **Sound:** whole songs, 70 singers: level and every region up to 12 kHz the same within .11 dB, peaks and the loudest hiss the same.

## What is still missing: the way into it
Everything from 12 ms after the mouth shuts was replaced by silence (`shutcut.py`). What is heard then comes from the way alone:

| right without release and hum, alone | people | radio | all four |
|---|---|---|---|
| P, none | **94 %** | 1 | 8 |
| M P, M | **95** | 14 | 22 |
| D, none | 79 | 36 | 61 |
| B, none | 58 | 11 | 19 |
| G, none | 56 | 0 | 3 |

(The twins stay right in 81 to 100.) **People say their P before the lips open; ours hangs on the release alone**, and over a band the release is what goes under. Half singing people the same (97 and 87 %).

- (Wrong, see the end of this section:) It is not the length of the vowel: with notes of a quarter (vowel 153 ms, people 155) ours are right in 12 % without release, with half of it in 14.
- Nor how loud each region still is in the last 80 ms before a P: within 3 dB of people's between 400 Hz and 5.5 kHz until 20 ms before, then 6. One difference: before P T K people's voice itself (90 to 400 Hz) begins to die 60 ms before the lips shut (-3 -5 -7 -10 dB at 45, 30, 20, 12 ms), ours stands until 20 ms before (0 0 -1 -6). Not tried yet.
- Nor, by itself, the second resonance: at that length ours falls by 1.8 half steps with `aims`, people's by 2.2.

What it is instead: the length after all, and for a held note the first 25 ms of the release ([consonants-fronts.md](consonants-fronts.md); our short vowels here had been sung in a quick line, and the line was quick with them).

## Again
`LIST=lastd.json|lastp.json|noses.json|ells.json node experiments/consonants/humsay.mjs …` sings the pairs, `fallsover.py` hears them (`BEDS=`: over the band), `bypair.py` sums up (`WORDS=1`: word by word), `shutting.py` measures how the mouth shuts, `shutcut.py` takes the release away. Tests: `test/rings.test.js`, `aims`, `brief`, `quick`.
