# Post rock for version 2 (branch `v2-rock`, 2026-12-26)

Izzie: "The percussion and general atmosphere can be pretty good, the guitars have room for improvement. The mood/emotion aspect here is the biggest area for interesting development." Heard on 2026-12-26: see the end.

**Where a claim comes from**: [n] read, [n*] only seen as a search extract because the page refused, [M] measured here, [K] my own knowledge, not checked.

## What moves people

- **Chills come where something joins or grows**: crescendos, new voices, a wider range from low to high, unprepared harmony [1], and notes that lean on the next one [1*]. In that study one of three pieces was post rock: its loud section was rated higher than another section, and ratings went with loudness (r = .47) and brightness (.62).
- **What is taken away keeps working.** Ratings climb with a gradual build, and stay high for a while after instruments leave, gradually or at once [2*]. So what comes after the wall is worth writing.
- **The tune first.** "Melody is everything": a guitar line that nobody hums after practice is dropped; three guitars "carry on a conversation" and nobody has a fixed role [3]. Two other bands say the same [4].
- **The one climb is the cliché of the genre.** Critics call it "crescendo-core" [5*]; others look for intensity without volume: repetition, a whole piece as one build, the moment *before* the loud part [6].
- [K] A chord held back until the wall, the tune an octave higher the second time, drums without a snare until it matters.

## What was missing in ours [M]

Loudness of whole songs, second by second (`experiments/rock/arcs.mjs`), against 16 free recordings:

| | version 1 | real | version 2 |
|---|---|---|---|
| shape | one climb, the same curve in 8 of 8 songs within 3 dB | 10 have a hole and come back, 2 climb once, 4 hardly change | five shapes |
| loudest against softest | 16 to 19 dB | 1 to 19 dB, median 11 (one long fade left out) | 12 to 23 dB |
| 400 to 1200 Hz (`ear.py`) | -4.7 dB | -7.5 | -6.8 |
| new sounds a second | 2.6 | 1.4 | 1.3 |
| chord changes in 10 s | 1.8 | 2.6 | 2.3 |
| strokes a second of the "tremolo" guitar | 5.3 | about 10 to 12 [K] | 10.7 |

The tremolo guitar of version 1 is too slow to be one: sixteenths at 72 to 96 beats a minute are repeated notes.

## What was built

Five kinds (`radio/v2/postrock.js`), dealt by the role of a song on its album:

- **burn** climbs and never breaks. No snare. Loud guitars rise out of the distance, nearer each time, and are gone before they arrive. Where the wall belongs, everybody stops but one guitar.
- **waves**: a wave with two loud guitars, a hole with one guitar and a note that stays in the amplifier, a second wave with four. The first breaks on a chord the song has not used before.
- **wall**: quiet without any climb, 2.5 to 4 beats of silence (or the drummer counts, or an amplifier begins to sing), then everybody.
- **ruin** begins at the top. One after the other leaves, and the tune comes back with fewer notes each time, for instance 20, 13, 10, 7, 5 in eight bars.
- **still**: three beats, no loud amplifier, two players who take turns with the tune and play it together once.

Guitars (`radio/v2/sixstring.js`): the tune is on them (`axe` through an amplifier at the edge of breaking up, so soft is clean and hard is dirty); one stroke a beat with an echo of three quarters that does the rest; picked figures of four bars instead of one; a second loop of another length; lines that climb in tremolo; strumming from a brush to full strokes; swells; feedback; bells on open strings, only where a guitar has them.
**Held over**: where the chord changes, the tune often stays on its old note, rubs, and gives way by a step.
Shapes for the left hand work (rules hold in 40 songs) and are **off**: one switch, `SHAPES` in `sixstring.js`.

## What failed

- Shapes rubbed against the band eight times a song until strings that do so were left out. That takes some of the open strings away again.
- Players first came in beside the bar line, and "one guitar at the end" was not true. The tests of the sentences found both.
- Still unlike real ones: more tone than noise from 1 to 8 kHz (-7.4 dB, real -4.4; not looked into), and a wide range from soft to loud.

## For version 1 (mix only, not changed)

A dip of 4.5 dB at 680 Hz (width .6) and 3 dB more at 6.5 kHz, cymbals 3 dB up, over ten songs: 400 to 1200 Hz goes from -4.7 to -7.4 dB (real -7.5), 3.5 to 8 kHz meets the real value (-15.3), and the bite stays (-10.8 to -11.0). Tried together with 2 dB more at 210 Hz and a firmer compressor, which let the kick stand out more (3.5 to 4.2 dB, real 1.4): leave those two out. `experiments/rock/v1tone.mjs`.

## Only Izzie can answer (`node listening/v2-postrock/make.mjs`)

1. Which way of breaking moves you: the climb, the second wave after a silence, or the wall from nowhere?
2. Do the quiet guitars sound like people, and are they better with shapes?
3. Is a song allowed to end without its wall, or to fall apart?

## Answered (2026-12-26), and what changed

Version 1 won twice. **The moment it breaks**: version 1, "I also like the general atmosphere from C" (wall). **After the top**: version 1 for how it lingers, but its end is too sudden; burn for the length of its way down, but it comes too suddenly; what ruin does before its end. "It would be a mistake to choose one specific formula." (The clip of ruin was cut off at 38 seconds, in the middle of the song. Its own end was never heard.)

- **classic**, what version 1 plays, is now a kind of its own, note for note up to its top.
- **One way down for five kinds**, `after()` in `postrock.js`, asked in separate questions: how the loud guitars go (thin out, strike a last time, are turned down, stop, are heard far away) and for how many bars, what the drummer does, who stays, whether the tune comes back with fewer notes, and how the song ends (a chord that rings, one more note, everybody slows down, an amplifier that is still on).
  Endings have 8 to 16 bars instead of 4 to 8. ruin only takes the last question from it. still is as it was.

| after the top, 24 songs [M] | before | now |
|---|---|---|
| steepest fall, second against second | 9 to 15 dB | 3 to 9 dB |
| from the top to the end | 14 to 27 s | 28 to 52 s |
| the last chord until the song is over | 6.5 s, always | 9.4 to 13.7 s |

- **At the top** version 1 had something the second wave lacked: a low second tune (bowed, 11 to 12 dB under everything), guitars that swell, cymbals 5 to 6 dB softer, and no silence before it. waves now has the first two, cymbals 3 dB softer, and a silence in half of its songs, with an amplifier that sings through it. wall has the low tune and slightly softer cymbals. How much is taken out of the middle (680 Hz) is dealt anew for each song.
- Two old faults came up: a passing note on a clean guitar rang on into the chord (`hands.js`), and silences sat in the wrong place in songs with seven-bar phrases (`compose.js`).

Still open: whether these ends are right (`listening/fix-rock/`), and one song in about fifty has a held note that does not fit after a bar was taken out.

Sources: [1] Bannister and Eerola 2018, pmc.ncbi.nlm.nih.gov/articles/PMC6215865 (and the studies it reviews). [2*] Goodchild, Wild, McAdams, Musicae Scientiae 23, 2019. [3] guitarworld.com, chat with a guitarist of Explosions in the Sky. [4] musicradar.com, post-rock roundtable.
[5*] kcou.fm, bandwagon.asia, beat.com.au. [6] echoesanddust.com, Music vs Noise 07. [1*]: Sloboda 1991, as others quote him. No measurement of picking speed was found, only players' own reports.
