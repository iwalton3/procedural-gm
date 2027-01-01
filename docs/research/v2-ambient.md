# Ambient and pulse for version 2 (branch `v2-ambient`, 2026-12-26)

Nobody has listened. Everything below is composed from principles and measured. To run it again: `experiments/streams/` (first lines of each script), `radio/v2/ambient.js`, `radio/v2/pulse.js`.

## Ambient

**Izzie**: "I like it generally, but there is a lot of room for creative expression in the new system in the ambient genre".

**What the genre lives from.** Its composers build a system and let it run: loops of 23 1/2 and 25 7/8 seconds that hardly ever meet again [1]; a tape whose coating comes off while it plays [2]; a sentence recorded in a room and played
back into it until only the tones of the room are left [3]. So a kind is not a set of instruments here but an answer to *who decides the next note?* Version 1 has one answer (loops of prime length) and always a tune over it.

| kind | who decides | what is computed for it | can carry an album's theme |
|---|---|---|---|
| `tides` | loops of unequal length, as in version 1, each player in a register of their own; sea, rain, a brook or insects outside | | yes |
| `tape` | loss: one loop of 4 or 8 bars, every note with a life of its own; darker, more uneven and noisier every time, until 2 or 3 notes and the rain are left. Or backwards, out of the noise, until somebody stops the machine | three stages of tape at the desk | brings it back |
| `room` | a place: a phrase is played, and what comes back is played again, up to four times | a room that answers only in 5 to 8 tones of its own (`modes` in `halls.js`) | yes |
| `wires` | one hidden curve, the wind: which overtone each of four wires sings, how loud, and the sound of the air | `aeolian`: one overtone of a wire, swelling with the eddies, beside a second wire that beats against it. Pure intervals (`play.cents`) | no |
| `bells` | permutation: plain bob, as ringers do it; no row twice, every bell moves by one place at most | `bell`: every mode twice, a fraction of a Hz apart. The third is minor in minor keys and major in major ones | no |

Sound and system are the same idea in three of them (Izzie: "a sort of meta pattern. Not only in *how the music is composed*, but *how the instruments themselves sound*"): the wind plays the overtones that make up the tone, the room's response is the harmony,
and the bells keep one chord because bells cannot be tuned, so only the bass moves.

- **Physics used**: a wire sings where f = .2 v/d comes near one of its overtones, and holds on to it for a while (lock-in) [4]. Bells: hum, prime, tierce, quint, nominal [5]; bells with a major third exist, but are rare [6]. That a bell's modes come in pairs is textbook knowledge that I did not look up again.
- **An artist lives in one kind**: 61% of the songs of 60 artists, against 20 to 30% by chance. Those who live in wires or bells make albums without a theme.

**What a song needs, and what a drone has instead.**
- *A motif*: of a tape, its loop; of the wind, the first tones of the thinnest wire; of bells, the descending order they begin with.
- *What the page shows while it plays*: the state of the process, instead of the state of a tune: "pass 7 of 12, 14 of 21 notes left", "row 9: 3 1 5 2 4", "the wind falls".
- *A last climax*: the whole loop, the phrase as it was over the ringing room, the hardest wind, the bells at double speed. A tape that wears out has it at the beginning. That is why it is not the last thing everywhere.
- **Rules that cannot hold**: "the tune ends on its keynote" (none of the four new kinds; each has a true sentence instead), "a theme returns" (wires, bells), and the half steps of the tests see a wire as the nearest key of the piano, though it is up to 49 cents away.
  "The tune stands on notes of the chord" does hold, because chords were written so that every overtone and every bell belongs to them.
  How many of its notes must fall on strong beats is now 1 in ambient and 2 in pulse (4 elsewhere): a quick theme of another genre may miss all beats of a music without beats.

**Against version 1 and 13 free recordings** (`tools/ear`, medians; three songs of each kind):

| | v1 | v2 | real |
|---|---|---|---|
| sides, 200 Hz to 2.5 kHz / below 150 Hz | -7.3 / -23 dB | -4.9 / -5.7 | -1.8 / -1.4 |
| 1.2 to 3.5 kHz | -11.4 dB | -15.6 | -15.6 |
| new sounds a second | .16 | wires 0, tides .12, tape .15, room .24, bells .39 | .12 (.01 to 2.5) |
| chord changes in 10 s | 1.7 | wires .25, tape .4, bells .6, tides 1.3, room 1.8 | 1.1 (.3 to 2.9) |
| how much songs differ, against real ones | .51 | .70 | 1 |

Still different: little below 400 Hz in `room`, loops shorter than the real ones' 21 s, softer than real files. I did not chase the mean gap, as `ear.md` asks.
In `room` with a piano, four fifths of the energy lie in 60 to 80 Hz of spectrum in the first pass and in 7 to 12 Hz in the last.

**What failed.** Tones of the room 20 cents beside the notes: nothing resonated, a mode of 5 s is half a Hz wide; they are now within 5 cents. The synth bass under tape and bells: a thump that dies, so a thick wire holds those notes. A phase of its own for each ear in `aeolian`: hollow (left against right -.2), so the two are now never more than a quarter turn apart.
A theme on a tape that is already worn: nobody could find it (59% of its steps), so the section called "Whole" is whole (98%).

**To ask Izzie**: Is one of the five a place they would stay for an album? Does one notice that something is happening in `tape` and `room`, and does that make it better or restless? Do rain, brook and insects sound like outside or like a machine? Are pure thirds in `wires` pleasant or out of tune?

### Artists who live somewhere (`radio/v2/scenes.js`)
Izzie liked all three places of the listening test (bells "like I am in a melancholic city", wires "like night time with the background sounds reminiscent of crickets"): "the mood is a big place where artist variety could get interesting".
So every artist whose home is ambient lives in one of six places: a city at night, the sea with nobody there, a forest after dark, a station after the last train, snow in the morning, a house in the rain. It leans which kinds of song they like, major or minor, instruments, the cast of bells, size of the room, brightness, what is heard around the music, and the titles of the first albums. The page says it ("Likes a city at night, ..."). The place is louder in the first bars and the last ones, about 10 dB under the music, and 20 dB under it in between.
- Only leanings: opinions of the artist's own still count as much, and one song in five or so has another sound around it (rain in the city, a brook in the forest).
- **Can one know somebody by it?** (`experiments/scenes/`, 18 artists, 4 songs each, chance 50%): among songs of one kind, two by one artist (from different albums) are closer than two by different artists in 60% of the cases, before 48%; in the first 24 seconds 74%, before 51%. The closest song is by the same artist in 33% at the beginning (before 17%, chance 4%), in the middle in 8% (before 7%). Over all songs the kind still says far more than the artist (63% before, 66% now).
- Albums of artists of all other genres are identical (1458 of 1458). A visit to ambient by somebody else has no place, only better rain.

## Pulse

**Izzie**: "generally interesting, but can sound a little chaotic and too interleaved at times"; before that: "The slipping is interesting, it kinda scratches an itch in my brain."

**Why it was chaotic** (`streams.mjs`, 40 songs of version 1, last chorus):
1. **Seven rhythms at once** (7.0; trance has 7.8, but there drums share one grid and one bar that repeats). Listeners are said to lose count beyond three voices of one colour (Huron 1989 [7]; I could not get at the paper itself).
2. **The two players share colour and register** (one pair in every song), which phasing needs, but so do the breathing chords, 15 strokes a second in the same octave.
3. **Nine attacks a second**, and in the slips one in eight falls 25 to 85 ms after another: neither together nor apart.
4. **Two metres**: the players and the shaker have accents every three sixteenths, tune and bass every four. Only 37% of the weight falls on beats.
5. **No time to learn**: from the first chorus on, notes or rhythm change every 1.6 s, and the slips go on under tune, answers and claves.

Phase music as its composers describe it does the opposite: a process so gradual that one can hear it happen [8], one player who does not move, the tunes that come about in between brought out by others.

**What is built.** At most three movements at once, one player with accents, one thing at a time:

| | rhythms in the last chorus | attacks a second | weight on beats | the bar one hears has repeated for |
|---|---|---|---|---|
| v1 | 7.0 | 9.2 | .37 | 5 s |
| `slipping` | 3.3 | 5.9 | .46 | 11 s |
| `adding` | 3.0 | 4.7 | .52 | 19 s |
| `canon` | 3.2 | 3.7 | .57 | 18 s |

- `slipping`, as it was first: slips only where nothing else happens. Four bars to gain one to three steps, then eight bars of standing still, in which a third player of another family brings out the tune between the two. It stops only where the two make a pattern with holes that meets now and then (`stops()`), and passes the others. Chords change with the slips, every 12 bars.
  **After the listening test** ("a little too tidy"; version 1: "the "interference pattern" B makes is interesting although shouldn't be overdone"): a die says how tidy a song is. The looser, the fuller the pattern (5 to 8 notes of 12), the more slips (one step each, not two or three), the more uneven the stays (2 to about 11 bars), and it may have a shaker, breathing chords, accents for both players, slips that go on in the first chorus, and once a stop of 2 or 3 bars halfway between two steps. The third player comes in a quarter to nine tenths of the longer stays, never in the first.
- `classic`: the piece of version 1 (`classic()` wraps it, no note is new or moved). Where more than six rhythms, or with at least four of them more than nine attacks a second, would come together, one or two of shaker, claves, breathing chords and answers wait for eight bars, the most crowded phrases first; never the two players.

  | verse / last chorus | rhythms at once | attacks a second |
  |---|---|---|
  | version 1 | 3.8 / 7.0 | 8.7 / 9.2 |
  | `classic` now | 3.4 / 5.3 | 8.6 / 8.7 |
  | `slipping` now | 2.5 / 3.7 | 6.8 / 7.1 |
  | `slipping` before | 2.5 / 3.4 | 5.8 / 6.0 |

  Two bars with more than six rhythms: 20% in version 1, 0% now. More than nine attacks a second: 31%, now 27%, and 11% is the floor, because that is what the two players make by themselves while one of them slips.
- `adding`: everybody plays one line of even notes, a note longer after it has been heard at least twice; the bass strikes only where it begins again.
- `canon`: the soft one. One tune at three speeds, two to one, so that the voices always meet: strings four times too slow, a cello, horn or clarinet twice too slow, and at last the tune itself. The slipping has moved into the loudness: left and right swell in waves of 5 and 7 bars.

Artists' habits (a walking bass, holes before a chorus) are off in all three, because they would break what the kinds are made of.

**Version 1, without touching a note** (not changed, only measured, `v1.mjs`): against the left player the claves lie at -5 to -6 dB, the breathing chords at -9, the shaker at -14. With claves -9, chords -6 and shaker -7 dB, four layers instead of 5.3 are within 10 dB of the loudest. The two players could also sit at .85 instead of .55,
and the breathing chords behind a filter near 1 kHz, out of the attacks of the players.

**To ask Izzie**: Is the itch there in the looser `slipping` (`listening/fix-core/`)? Does one hear that the slow voices in `canon` are the tune? Is `adding` fascinating or does it nag?

## Sources
[1] B. Eno, *Generative Music*, talk of 8 June 1996, inmotionmagazine.com/eno1.html. [2] *The Disintegration Loops*, Wikipedia. [3] *I Am Sitting in a Room*, Wikipedia. [4] R. Selfridge and others, *Real-time physical model of an Aeolian harp*, Institute of Acoustics; *Self-oscillation*, arXiv 1109.6640.
[5] hibberts.co.uk, *The musical sound quality of church bells*; row rules: history.cccbr.org.uk. [6] help.chimemaster.com, *Bell harmonic partials*. [7] D. Huron, *Music Perception* 6(4), 361 to 382. [8] S. Reich, *Music as a Gradual Process*, 1968.
