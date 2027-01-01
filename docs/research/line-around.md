# What in our line makes a real consonant worth less?

**Heard on 31 December, blind, repaired and with the band:** as many words as without it (5 and 4 of 12), of four pairs two picked, one "maybe", one nothing, all "hard to tell". It is not in the radio: too small for what it costs.

31 December 2026, branch `consonants-how`. A real person's consonant is worth 23 nats in another person's line and 15 in ours ([before](consonants-moments.md)). Only measured, nothing built. **Answer: how the spectrum moves, from moment to moment and mostly inside the sounds. Not timing, melody, loudness, silences or the folds. Laid on our voice it brings 80 % of the gap and the words from 78 to 93 % (people 95). It need not be that person's: the mean of two to four others brings two thirds of it.** Judged by a machine that learned from talk; nobody has listened.

## How
57 pairs of lines ("I saw the pear again", "I saw the bear again"), three speakers each: 169 pairs, single made-up adults. Our singers of the radio say the same line at the height and speed at which that person talks (`experiments/speaking/reader.mjs`); then one thing after the other is the person's (`line-readings.py`, `line-steps.mjs`, and with the tools of `experiments/shape`, `line-parts.py`). Into every line goes the same consonant of a third person, from its closing to 80 ms behind the voice (`line-heard.py`). Nats between the two lines of a pair, both added; error of a difference in brackets. Words: of the whole line, uncut, written down rightly.

| our line, and what of it is the person's | a real consonant in it | words right |
|---|---|---|
| nothing: our own rules of reading | 17.6 | 76 % |
| 1 lengths of all sounds | 17.6 (-.1 ± .4) | 71 |
| 2 melody | 18.1 (+.5 ± .3) | 79 |
| 3 loudness | 18.0 (+.4 ± .3) | 80 |
| 1 to 3 | 18.5 (+.8 ± .5) | 78 |
| 1 to 3 and the silences (6) | 18.9 (+.3 ± .2 more) | 83 |
| 1 to 3 and a constant colour | 18.2 (-.3 ± .2) | 76 |
| **1 to 3 and the moving spectrum (4)**, our folds and breath | **22.6 (+4.0 ± .4)** | **93** |
| 4 alone, on our own lengths, melody and loudness | 20.6 (+3.0 ± .5) | 87 |
| 1 to 3 and the voice itself (5): their folds and breath, our moving spectrum | 20.6 (+2.1 ± .4) | 86 |
| 1 to 4 and their partials / their breath | 22.8 / 23.0 | 94 / 95 |
| everything: the person | 23.5 (+5.0 ± .5) | 95 |

- **The list is complete:** 1 to 4 together stand .8 ± .3 under the person, and their breath or partials take up to a third of that. Nothing large is missing from it.
- **The mill does no damage:** a person bent to our spectrum and back 23.4, cut into partials and breath and put together 23.5.
- 4 and 5 are not independent: their folds help our spectrum by 2.1, but hardly anything is left for them once the spectrum is right. Forty bands every 5 ms do not hold everything that the mouth does, and what they miss travels with 5.
- Not done: a person's line on our pitch or our lengths. It would need a vocoder that takes a voice apart further than this.

## What in the moving spectrum (all on top of 1 to 3; errors .2 to .5)
| | nats | words right |
|---|---|---|
| all of it | +4.0 | 93 % |
| **the movement inside each sound; its mean stays ours** | **+2.3 ± .3** | 89 |
| the mean of each sound; the movement stays ours | +1.2 ± .4 | 82 |
| only slower than 12 a second | +2.8 | 91 |
| without the loudness of all bands together | +3.2 | 91 |
| only in vowels / only elsewhere | +1.7 / +1.6 | 86 / 88 |
| only P T K B D G and hisses / only M N L R W Y | +1.0 / +.5 | 84 / 81 |
| under .9 kHz / .9 to 3.5 / over 3.5 | +.9 / +1.3 / -.4 | 82 / 85 / 80 |
| **of one other person who says the same line** | +2.0 ± .5 | 86 |
| **the mean of two to four others** | **+2.7 ± .5** | 88 |

- It sits nowhere in particular: every kind of sound and both lower regions carry a part. Over 3.5 kHz nothing.
- A mean of others is no worse than one of them. For how natural a voice is, means had lost nearly everything ([one reader](one-reader.md)); for words they do not.
- Inside a sound our bands move by 5.0 dB in vowels where people's move by 6.5 (hisses 6.8 and 9.1, M N L R W Y 4.9 and 6.4, stops 7.9 and 8.8), and go .55 to .65 the same way as the person's. The mean of others does hardly better by these two numbers (.59 to .69) and still helps, so they do not say what the recogniser misses. More movement of our own had not helped before (`generic.py`).

## In a song
Our singer on notes, .3 s a step, the person's moving spectrum stretched with our sounds (`line-song.py`, 135 pairs; without "I know about", where the sounds did not match):

| | a real consonant in it | words right |
|---|---|---|
| ours, sung | 14.6 | 80 % |
| with the moving spectrum | 16.8 (+2.2 ± .5) | 83 (+3 ± 2) |
| only the movement inside the sounds / only their means | +1.0 ± .4 / .0 ± .4 | 81 / 75 |
| our reading of the same lines | 16.7 | 74 |
| the person | 21.7 | 94 |

**There it brings a third, not 80 %,** and the words hardly move. A spectrum of quick talk stretched over a note is not how anybody sings, so this says little about what a right one would bring.

## What is certain, and what is not
- Certain, for this recogniser and in talk: rows 1, 2, 3 and 6 are worth about a nat together, the moving spectrum four.
- Not certain: what in that movement counts, since the simple numbers do not show it; whether an ear agrees; whether it can be had by rule (it can, for the recogniser: next part). The mean of others was made from the very same line. The mouth of the radio already is a table of means and spreads for every sound with ways between them, and moving its second and third resonance where people's go did not help ([the map](consonants-ways.md)). So it is either in what those two do not hold (widths, levels between resonances, the first moments), or in how sounds of one line hang together.
- Lines are short and alike, the speakers come from one speech model, their sound ends at 12 kHz.

# Can the movement come from a rule?

The same morning, a spike of an hour. **Yes, for this recogniser, for lines nobody had made it from, and in songs as well: the network that the reader of the instrument page already has (`src/reader-move.js`) and a table by context both bring it; a formula of a few numbers does not. 40 sung lines that nobody can guess: 52 to 60 % of the words. Songs the network does not know: 50 to 41 % wrong.** Nothing is switched on, nobody has listened, and the network was once heard, for how natural it is, as "subtle" and not kept.

## How
Our voice with its own lengths, melody and loudness; in place of the person's moving spectrum one that a rule makes (`moves.py`, laid on in the same way). The table comes from 66,830 sounds of 12 made-up adults in 344 texts (`moves-rows.py`); for every test it leaves out all texts with either word of the pair, the speaker of the line and the one who lends the consonant. Five moments of a sound, 40 bands, mean by the sound, the part of the mouth before it and the part behind it (14 classes), for each kind of voice.

## At the height of talk (169 pairs)
| in place of the moving spectrum | a real consonant in it | words right |
|---|---|---|
| nothing (floor) | 17.6 | 76 % |
| the person's own (ceiling) | 19.8 (+2.2 ± .5) | 86 |
| the person's, only inside the sounds | 18.4 (+.8 ± .4) | 82 |
| **a. the network** | **19.3 (+1.7 ± .5)** | **88** |
| a. only its movement inside the sounds | 19.5 (+1.8 ± .4) | 84 |
| b. table, movement inside the sounds | 19.1 (+1.4 ± .4) | 80 |
| **b. table, with the mean spectrum of the sound in that place** | **19.7 (+2.1 ± .4)** | **84** |
| b. movement under 3.5 kHz only / not in stops | 18.7 / 18.5 (+1.0 / +.8) | 78 / 78 |
| b. single sounds as neighbours, where there are enough | 19.2 (+1.5 ± .4) | 80 |
| b. by the sound alone, whatever its neighbours | 17.8 (+.2 ± .3) | 75 |
| c. formula, people's mean spectra / our own | 17.2 / 16.9 (-.5 / -.7) | 68 / 68 |
| d. table with wrong neighbours, as large | 18.0 (+.3 ± .3) | 75 |
| d. the right movement backwards in time | 14.5 (-3.1 ± .4) | 33 |

(The ceiling is .8 lower than in the first part: silences are left alone here, everything stops 55 dB down.)
- **It is the right movement, not movement.** Wrong neighbours bring nothing, no neighbours nothing.
- 90 % of the sounds found both neighbours in the table, 8 to 9 % one side each, 2 % only the sound.
- The formula: share x (mean spectrum of the neighbour - own) x exp(-time to the border / time constant), a share and a time for ten parts of the mouth in and out. The best time was the shortest offered (12 ms) nearly everywhere: it only blurs the border. The movement is not a way from one mean to the next.

## On notes, with the timing of the radio (`paced`)
| | pairs: a real consonant | words right | **40 lines nobody can guess**, five breaths, words right |
|---|---|---|---|
| ours | 15.7 | 80 % | 52.1 % |
| the person's own spectrum, stretched | +2.1 ± .5 | 82 | |
| **the network, only inside the sounds** | +.9 ± .4 | 85 | **60.1 (+8.0 ± 1.6)**, 32 lines better, 7 worse |
| the same with a lid: over 3.5 kHz no stop or hiss louder than ours | | | **59.9 (+7.8 ± 1.5)**, 33 better, 7 worse |
| the network, all of it | +.8 ± .5 | 84 | 57.7 (+5.6 ± 3.0) |
| **table with the mean of the sound** | +1.1 ± .4 | 83 | **57.9 (+5.8 ± 1.8)** |
| only that mean | | | 56.3 (+4.2 ± 1.5) |
| table, only movement | +1.1 ± .4 | 84 | 52.5 (+.4 ± 1.6) |
| table with the mean, under 3.5 kHz | | | 52.4 (+.3 ± 1.8) |
| ways in and out as long as in talk, the middle stands | +.8 / +.7 | 81 / 80 | |
| wrong neighbours | .0 ± .4 | 75 | 44.7 (-7.4 ± 1.4) |

In the 40 lines (`moves.sh`; 12 singers, tunes of the radio, 160 clips a breath, errors over lines) the table knows no text with any of the words that carry the line; 70 % of the sounds found both neighbours, 11 % only the sound. The network never learned from any of these lines, nor from four words in a row of them; the pairs neither.
- **The loudest hiss of a clip rises** with the network by .8 to .9 dB, in a tenth of the clips by more than 5.4, with the table by 1.3 and 5.4. That was never allowed. With the lid it is 2.7 dB lower than ours, and no word is lost.
- Movement does not vanish on notes. What the table brings there is mostly the mean spectrum of a sound in its place, and the part over 3.5 kHz is needed; the network's movement alone is worth more than both.

## Whole songs, five dice (`moves.sh songs`)
The network learned from 9,640 texts, and lines of the project's songs are among them: 41 % of the words of the 41 songs lie in five words in a row that it knows. So only the 17 songs count that have none (438 words sung, words wrong):

| | wrong | against ours, same dice |
|---|---|---|
| ours, as in the radio, alone and dry | 49.7 ± .9 % | |
| **the network, only inside the sounds** | **41.2 ± .7** | **-8.5 ± .9** |
| the same with the lid | 42.7 ± .9 | -7.0 ± 1.4 |
| table with the mean of the sound | 46.4 ± .9 | -3.3 ± 1.3 |

- For comparison: `paced`, the largest gain so far, 40 to 35 in all 41 songs.
- In all 41 songs 33.8 to 30.2 and the wrong neighbours 38.5, but there the network knew many lines, and a tap without a name kept it out of 17 songs.
- The table may know single words of these songs, from other texts.

## What it would cost, and what our mouth could do as it is
- Table: 1,890 places in three kinds of voice, 369 KB in 8 bits; twelve components hold 95 % of the movement: about 24 KB (not tried how it sounds or counts). The network: 446 KB, there already.
- **Both are laid on with a filter** of 40 bands every 5 ms. `lay()` and `part()` in `src/reader.js` do that for the instrument page (2.6 % of real time on one core); songs have none, and nobody has tried what room, band and a second voice make of it.
- **Without a new filter:** the mouth of the radio (`src/mouths.js`) already has every sound at five moments with seven resonances, widths and colours, and lets neighbours pull by shares for 14 classes. That is the form of c, not of b: a place of its own for every sound between two neighbours would fit into it (`want` by context). Whether seven resonances can draw enough of it was not tried; earlier, a person's five moments drawn with our numbers were .1 to 1.3 dB worse than the bands themselves ([made-up voices](made-up-voices.md), `halfway.py`).

## Not certain
- Everything about ears.
- Why the table's movement helps the pairs on notes and not the 40 lines.
- Whether the recogniser simply likes the spectra of one speech model better: people, network and table all come from it. Against that: wrong neighbours come from it too, and cost words.

# Ready for the ear

31 December 2026, last job of the night: the network's movement in whole songs, for one listening page. `listening/moved.mjs`, settings in `listening/moves.mjs`. **Nothing in `src/` or `radio/` knows of it:** Node changes the one line of `sing()` in memory while a listening tool loads it (`node --import ./listening/moved.mjs ..`), so the moved voice goes through the desk, the room and the mix of its song. Nobody has listened yet.

## Which version
| | 40 lines, words right | 17 songs, words wrong | |
|---|---|---|---|
| ours | 52.1 % | 49.7 % | |
| all of it | +8.0 ± 1.6 | -8.5 ± .9 | hisses up to 5 dB louder |
| with the lid | +7.9 ± 1.5 | -7.0 ± 1.4 | loudest hiss 2.7 dB softer |
| treble of stops and hisses left alone | +7.9 | -5.5 ± 1.1 | |
| nothing over 4 kHz, all of it under 3 | +7.2 ± 1.5 | -4.9 ± 1.1 | treble as it was picked by ear |
| **that, repaired (below): the clips** | **56.8 (+4.7 ± 1.1)**, 30 lines better, 9 worse | **44.1 ± .6 (-5.6 ± .9)** | |

3.6 ± .4 points in songs come from the treble of hisses alone, and that is not to be had without making them louder or softer.

## What was wrong with it, and is mended (`moved-harm.py`, 41 songs dry)
- **It lifted our fades.** The network does not know where our voice fades, at the end of a phrase or before a stop, and pulled single moments up by 10 to 15 dB; peaks rose by 2.3 dB. Now the loudness of every moment stays ours and only the colour moves (`loud`): 99 of 100 moments within 1 dB, peaks as before. It costs 2 points in the lines.
- **It made held notes stand still.** Vowels over .4 s, how much their level wanders 3 to 12 times a second, dB, all / .2 to .9 / .9 to 2.5 / 2.5 to 5 kHz: people .3 .4 .7 .7, ours .4 .4 .7 1.1, moved .2 .2 .3 .6. Not a flutter, the opposite: our own life was replaced by a smooth line. Now the movement gets smaller in sounds over a quarter of a second, as .25 s over their length (`calm`): .4 .4 .6 .9.
- **It made every hiss .9 dB softer**, because the phrase was turned down as a whole to be as loud as before. Now only where something moves.
- Afterwards: thirds of an octave within .3 dB, clicks as many as before, loudest hiss .0, in the clips the voice over the band within .1 dB.

## What it would cost
Measured on one core of the machine it was made on, in % of real time for one voice, nine seconds in one go: the voice itself 4.2; the movement 4.4, of it the network 1.9, looking at our own spectrum 200 times a second 1.7, the filter, twice, .8. The network is 457 KB of source, 342 KB packed.
- **In blocks:** not needed. The radio sings a whole breath (up to 9 s) ahead and then plays it (`breaths()`, `sung` in `src/stream.js`); this works on the same piece. It makes that piece take twice as long: .4 s more for nine seconds here, some times that on a phone [G].
- **Where to save** [G]: our own spectrum could come from the plan instead of being measured; one pass of the filter instead of two; the table by context instead of the network (24 KB, half the gain).
- A second and a third voice cost the same again each.

