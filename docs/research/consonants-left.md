# What is left of the consonants

1 January 2027, branch `consonants-how`, on the radio of that morning (`WON` with `inside`). Every consonant by its place, ours against made-up adults who say the same lines: 60 lines of our songs, 18 slow or half singing people, 18 singers of ours; for the reading voice 18 who talk or sing, and four voices. **Three repairs came out of it: `rung`, `huffed`, `owned`; all off, not heard by anyone yet.**

**How it was counted** (`experiments/consonants/left.py`; lines: `leftmap.json`, for the repairs `lefttest.json` and `leftng.json`). A recogniser scores the line as it is, and with one consonant left out or put in the place of another that it is taken for. *Lost*: one of those is likelier. *Cost*: how often the sound stands there in 1,000 consonants of 49 songs, times how much more often ours is lost than people's, over the bands of six of our songs. **Limits:** the recogniser hears nothing over 8 kHz and knows words; people have the same help, but only clips it understood were kept (97 %), which flatters them a little. TH and DH are one letter to it. Our notes are longer than people's vowels (middle 213 against 115 ms); at people's length ours are lost *more* often, 14 % alone. Most cells hold 4 to 15 words, so single words weigh much.

**In one line:** alone ours lose 6.0 % of their consonants, people .2; over a band 19.5 and 3.6. Men 13, warm women 25, bright ones 20. It does not hang on how high they sing (7 half steps lower: the same). Last ones inside a line are worst (27 %), first ones best (16 %).

## Songs: the map

| | sound, place | of 1,000 | lost alone, ours | over the band: people, ours | man, warm, bright | taken for |
|---|---|---|---|---|---|---|
| 10.5 | **DH, first** ("the", "that") | 68 | 5 % | 2, 18 % | 3 27 22 | nothing |
| 6.9 | **W, first** ("we", "white") | 38 | 3 | 3, 21 | 11 30 22 | nothing, L |
| 6.1 | D in a cluster at the end ("and", "pond", "told") | 33 | 9 | 4, 23 | 22 26 19 | nothing, T |
| 5.9 | **NG at the end** ("speaking", "wrong") | 7 | **67** | 6, **85** | 83 89 83 | N: `rung` |
| 4.5 | T in a cluster at the end ("gift", "must") | 33 | 8 | 4, 18 | 13 19 22 | nothing, D |
| 4.3 | T, first | 28 | 9 | 2, 17 | 10 18 23 | nothing |
| 4.0 | S in a cluster at the end ("lets", "gets", "box") | 19 | 4 | 3, 24 | 17 32 23 | nothing |
| 3.2 | T, D at the end, before a consonant ("night shift") | 22, 11 | 4, 10 | 2, 17; 5, 33 | | nothing |
| 3.2 | D inside ("thunder", "window") | 15 | 9 | 6, 27 | 23 32 27 | T |
| 3.1 | L at the end, before a consonant ("all nine") | 11 | 8 | 1, 30 | 22 32 37 | nothing |
| 3.1 | **H, first** | 16 | 1 | 4, 23 | 9 36 24 | nothing: `huffed` |
| 2.6 | V at the end ("of", "I've") | 13 | 5 | 6, 26 | 17 32 30 | nothing |
| 2.5 | Y; F; G, first; K in a cluster, first or last | 25 16 15 16 | 0 to 12 | 1 to 22, 15 to 50 | | nothing; P; D; T |

In real songs with their own band the same ones are lost (DH 25 %, D in "and" 28, NG 62, S in "lets" 29). A last Z before a consonant would stand fourth (6.0), but that is one word: "else's" has no Z in our word list. It would need a syllable more, and the tunes are fixed, so it stays.

**The other candidates:** P inside 54 % lost (people 3), K inside 49 ("hockey", "speaking"), rare. First CH 50 (12), as SH or T, and not louder than people's. First B 16 (6), as P; first D 17 (6). R 5 to 11, N 7 to 15, M 7 to 39 (most before a consonant), TH 46, as F. Clusters at the beginning: S 12, T 17, K 35, P 44; there `beside` (off in songs) helps: S P and S K alone 22 to 11 and 12 to 6 %, over the band 44 to 40 and 35 to 31. "nod", "pick", "bump": [consonants-fronts.md](consonants-fronts.md). The S of `by-82x53-1-8` that sounded like a compressor stands level for 200 ms at -8 dB, as people's do; the desk was not looked at.

## The reading voice
Alone. People lose .3 %. **The network's mouth 1.1, our own with `beside` 3.5** (deep 3.5, warm 3.1, soft 3.3, bright 4.0). One sound is a quarter of the difference: **NG at the end, 64 % lost, the network 3, people 0.** Then T in "must" and "left it" (11, 18 %), K in a cluster (18), H (9), D inside (9), K inside (21). The network loses G inside (20) and first CH (38).

## What sticks out
Share of ours over what 95 of 100 people have at the same place; 5 % would be chance. Over 4 kHz little is left: R behind a stop 18 %, a last T or V before a vowel 15, W 11, the rest under 8. From 1.5 to 4 kHz: a last P or D before a vowel 53 and 41 (few), D inside 27, first G 23, B inside 21, L at the end 20, R 17, first B 13. In the reading voice our mouth stays under 11 % in both nearly everywhere; the network's first T has the treble in 19 %, its first K the middle in 25. How steep an opening is cannot be told this way: our closed mouths are silent, people's clips have a floor at -65 dB.

## Mended, off
1. **`rung`** (`RUNG` in `src/mouths.js`). In "-ing" people's second resonance rises from 2,040 to 2,340 Hz before the back of the tongue shuts the mouth; ours fell to 1,600, and the hum jumped in at once. Now it goes up towards the third, and back to the hum within 25 ms. It is a tune of the voice, so the reading voice can have it too (`tune.rung`).
2. **`huffed`** (`HUFF` in `src/pulse-voice.js`). The air of our H had 4 to 13 dB less than people's over 2.6 kHz, and the voice hardly stepped back. Songs only: reading gains nothing.
3. **`owned`** (`radio/v2/spoken.js`). A word with 's that is not in our list was sung without it: "she strong", "the garden wet"; 31 of 89 words with 's in 40 songs. Not behind S, Z, SH, CH, J ("else's"). Counted again with other code over 640 songs of eight stations: 11 of 50 ("light's", "season's", "she's"), while "it's", "there's", "let's" are in the list and right. And "long" on two notes was "lawn": that part is called `longer` now and comes with `rung`.
   **On for everybody since the morning of 1 January 2027**, as the mending of a fault, in songs that exist too. The first draft moved the small syllables beside such a word by up to 49 ms (`loose.js` shares a line out by the length of its words); now it comes after that, and nothing in a song is different but the S itself (`test/owned.test.js`).

| lost, 44 new lines full of NG and H, 30 other new ones | alone: today | mended | over the band: today | mended |
|---|---|---|---|---|
| NG before a consonant | 25, 53 % | **1, 23** | 64, 66 | **30, 41** |
| NG before a vowel; before a pause | 30; 21 | 2; 0 | 48; 53 | 20; 32 |
| H | 1, 0 | 1, 1 | 13, 15 | **8, 7** |
| all consonants of these lines | 5.3, 6.5 | 3.2, 6.1 | 20.8, 19.3 | 17.0, 18.4 |
| reading, our mouth: NG; all | 22; 4.3, 3.6 | 3; 2.1, 2.8 | | |

**41 songs, eight dice not used before (75 to 82): 29.3 to 28.9 % of the words wrong, -.4 ± .1**, bright voices -.8. Level and brightness of 70 songs stay within .5 dB, the loudest hiss within .2. Distance of H to people 7.4 to 5.7 dB. "speaking" stays "speakin" in songs (K before the vowel).

**Tried for DH, not built:** people close 10 to 18 dB deeper than ours behind a vowel, L R or a hiss. Made as deep, it was lost in 15.5 instead of 17.7 % over the band, the likelihood the same (-.02 ± .11).

## Next
DH and W first: together as much as the next three, nearly only in women, and not the sound itself as far as can be seen. Then the D of "and".
