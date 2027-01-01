# A small model that reads aloud

**No page uses either of these networks any more.** The first gave way to rules on 31 December 2026 ([what it had learned](what-the-reader-learned.md)), the second to our own mouth on 1 January 2027 ([beside](beside.md), [rims](rims.md)). What follows is how they were made.

2026-12-30, night. Rules out of averages had lost to the older rules by ear, a copied reading of one person won with that person's movement of the mouth (`reading-aloud.md`, `one-reader.md`). A copy is no way to say a new text. So here a small model makes up ONE plausible reading of any text, another one for every seed, and never the mean. It is in `src/reader.js`. **It won its blind page** (`listening/smallreader`, one listener, four texts, three versions each): its reading beat the rules 4 : 0 ("intonation is solved"), and its mouth on top of that won 3 : 1. Since then it reads on the instrument page and on a page of its own, `talk/`.

## What it is
Two networks in plain JavaScript, 514,000 numbers and 12 for each of 6,000 words, 619 KB in 8 bits (870 KB as a file).
1. *The reading.* For every sound its length, three heights, loudness and the pause after it. It begins as noise and becomes a reading in 8 steps (flow matching), the whole text at once: it knows at the first word that this will be a question. It sees sounds, stress, place in the word, punctuation, a little of what the word is, the kind of voice, and three numbers for the person: how slow, how far up and down, how strong.
2. *The mouth.* The shape of the sound in 40 bands every 10 ms, against the mean of one's own vowels. It learned against a second network that tells made-up movement from real. The voice stays ours: only the difference is laid on it (`lay()`), so its size, breath, pitch and pace are set as before.

It learned from 13.2 hours: 12,975 clips, 8,968 texts of our own, 1,080 descriptions of adults that a speech model made up (`experiments/reader/README.md`). No sound of theirs is in it, only these numbers.

## By the measures
60 clips of 30 texts it has never seen. Surprise of a speech model (lower = more like people, error .03 to .04), and words a recogniser gets wrong (of 752, noise about 1 %):

| | surprise | words wrong |
|---|---|---|
| the rules, stops joined | 1.70 | 5.5 % |
| a copied reading, our mouth | 1.65 | 4.1 % |
| a copied reading and its movement, by the same 40 bands | 1.23 | |
| **the small model** | **1.22** | **1.5 %** |
| the same with other dice | 1.23 | .5 % |
| only its reading, our mouth | 1.58 | 4.7 % |
| both networks trained to give the mean | 1.17 | .7 % |
| its reading, mean movement | 1.32 | 1.9 % |
| mean reading, its movement | 1.10 | .4 % |
| the made-up readers themselves | .93 | .1 % |

- **It beats the rules**, in 90 % of the clips, and is as good as a copied reading.
- **Most of that is the mouth.** The reading alone gains .12.
- **For the movement, making one up is better than the mean** (by .10 and .07), whichever reading it goes with.
- **For the reading this judge prefers the mean** (by .12). It likes what is most expected. The mean is what averages have been before, though: its tune moves half as far as people's, and every sentence ends alike.

| half steps, on held back texts and speakers | people | the model | the mean |
|---|---|---|---|
| spread of the tune | 3.5 | 2.9 | 1.9 |
| from vowel to vowel | 3.7 | 3.1 | 1.9 |
| ends of statements, middle and spread | -3.8, 3.9 | -4.1, 2.7 | -3.7, 1.1 |
| ends of yes/no questions | .2, 4.6 | 2.5, 2.9 | 2.3, 1.5 |
| two readings of one text apart | | 2.8 | 0 |

Speed on one core: reading and mouth 2.9 % of real time; the voice costs 7.1 % without the movement and 7.8 % with it. JavaScript and Python agree (`test/reader.test.js`).

## What is in the mouth network
31 December, after a listener had heard it against our own mouth and named one cause for all six verdicts: "the volume seemed to cut out randomly while the speaker is talking". Same reading, vowels equally loud (`level`), 30 texts, three voices.

**Where ours has holes.** dB under the vowels beside it, middle of all inside a phrase:

| | F | T | K | P | H | D | DH | S | Z | L R M N |
|---|---|---|---|---|---|---|---|---|---|---|
| network | -11 | -11 | -11 | -18 | -5 | -5 | -4 | -13 | -7 | 0 |
| ours | -22 | -22 | -21 | -24 | -9 | -8 | -9 | -14 | -8 | 0 to +2 |
| the reading asks for | -14 | -13 | -16 | -16 | -5 | -5 | -5 | -16 | -7 | 0 |

At the beginning of a phrase H is 17 and K 12 dB too soft. Between two vowels, by moment: the voice lasts longer into a T K P F and is back sooner (at nine tenths of a T -7 dB against -23), it runs on under a quick T (-13 to -18 against -33), F and H have 10 to 18 dB more over 1.5 kHz, a K is let go 13 to 20 dB louder, an N opens towards its vowel sooner.

**Is it complicated?** Its means as a table (`mouth-table.mjs`: sound, what stands beside it, stress, five moments) explain 77 % of what it does, and that is not enough:

| | words wrong | surprise |
|---|---|---|
| ours | 3.7 % | 1.53 |
| ours, F H P T K too as loud as the reading asks | 3.0 to 3.2 | 1.58 to 1.59 |
| table, by sound alone | 6.0 | 1.74 |
| table, with what stands beside it | 4.4 | 1.54 |
| that, and the vowels from the network | 4.5 | 1.39 |
| that, and the **consonants** from the network | **2.3** | 1.37 |
| that, and only 30 ms round every border from the network | 2.9 | 1.42 |
| the network | 1.7 | 1.23 |

So the words are in the consonants, more than half of that within 15 ms of a border, and they hang on *which* sound stands beside them, not only on whether it is a vowel. **Tried on 1 January, [beside.md](beside.md):** it is mostly people's mean for the two sounds side by side, a table and no small rule; but the holes of ours were largely no matter of the mouth: the loudness of the reading leaked from sound to sound and was counted twice, and of two S in a row the first was silent. Mended (`beside`, off) ours loses 7.2 instead of 8.2 % of the words in new texts.

## Through the nose?
A copied movement had sounded "strangely nasally at times" in the bright voice. The first resonance of its vowels, high voices:

| | wide | hollow above it | 250 Hz | 1 kHz |
|---|---|---|---|---|
| people | 345 Hz | 22.7 dB | -1.3 dB | -10.6 dB |
| the rules | 457 Hz | 19.1 dB | -1.4 dB | -9.8 dB |
| the small model | 473 Hz | 18.0 dB | -1.1 dB | -9.8 dB |

The bright voice has too shallow a hollow by itself, and the model makes it a little shallower still. That is a small step in the wrong direction, not a cause that was found. At her pitch the partials lie 290 Hz apart, so these widths are rough.

## Open
- **The voice under it.** With our own mouth it sounded "mostly harmonic" in three voices, and the hisses are then 10 to 14 dB too soft; the movement mends that. (Our mouth counted the loudness of the reading twice in that round. Heard again on 31 December with that mended, the same reading and the same loudness in both: 4 : 2 for the network, Bright 2 : 0, Soft and Deep 1 : 1; words wrong 1.8 against 3.7 %.) In the warm voice it was the other way round, so the warm one has only the reading until somebody knows why.
- Breaths between phrases were 6 to 10 dB louder in our women than in the made-up readers (40 to 43 dB under the voice); mended in `spoken()`.
- The judge is a relative of the model that made the readings. It may like what sounds like its family.
- Whether the mean reading with made-up movement, best by the judge, is flat to the ear. If not, it is the simpler one.
- Yes/no questions go up too often, and the tune is still a sixth narrower than people's.
- The reading network stops getting better on held back clips after 18,000 steps. More readings would help it more than more numbers.
- Long texts are read a few sentences at a time; nothing connects one portion with the next but the person.
