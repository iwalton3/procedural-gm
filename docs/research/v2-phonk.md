# Phonk: the voice and the space (2026-12-26, night)

## After Izzie's answers (2026-12-26, evening)

What follows below was written before anybody had listened. Now settled, in Izzie's words in `TODO.md`:

- **No voice calls out, in either version.** The cowbell won; the spoken syllables sounded "a little odd", the old singer "too church choir like". Cowbell, synth brass and a short dark stab (new) call instead, on the same notes. In version 1 the songs that already had a cowbell or a brass keep it. `src/shout.js` stays in the bank, unused by the radio.
  "The voice in A is fine" was the wordless choir among the pads of `night`: nobody calls out in that clip. It is unchanged.
- **`club` had the backing of a generic electronic song**: an organ or a synth with sevenths behind a filter, a string machine and a wide saw pad, a round bass, loud open hats. Now: minor triads off a dirty tape (230 Hz to 3.6 kHz, distorted), a low cowbell that hammers one figure, the sliding bass of `drive` or a distorted one, hats in rolls, straight, 121 to 132 beats.
  Tune, form and layers are as they were. Median of 6 songs before, 8 after, and the two free recordings of phonk house [M]:

  | | before | now | real |
  |---|---|---|---|
  | 8 to 14 kHz | -16.8 dB | -25.7 | -24.6 |
  | chord changes in 10 s | 3.1 | 1.9 | 3.4 (all phonk 2.6) |
  | peaks over the loudness | 11.3 dB | 10.3 | 8.6 |
  | 60 to 150 Hz | -4.3 dB | -3.5 | -2.6 |
  | swing | 55 % | 50 | 51 |

- **No flute.** In `tape` an electric piano, a trumpet, an organ or a nylon guitar has the tune of the record.
- **`drive` won** and is now 44% of what a song can be (before 34%). `night` and `tape` keep their own basses.
- Clips: `listening/fix-club/`.

## Before that

Nobody has heard any of this. [M] measured, [S] a source at the end. Scripts: `experiments/phonk/` (`shouts.mjs` how often, `voice.mjs` and `voice.py` what a shout is, `where.mjs` level, room and width of every part by section, `refs.py` width of recordings).

## Version 1

Izzie: "still iffy on the use of vocals the way they are, and there is room for improvement in the sort of spatial mixing, but the composition and instruments are good."

**What was wrong with the voice** [M, 200 songs]
- It always sang the same syllable. `shade` begins its word again with every phrase, and here every phrase was one note, so each of the 8.4 shouts a minute was "ma", with the M cut off: a held "ah" on the root of the chord, at 155 to 280 Hz, with a pitch as steady as an organ. That is a note, not a shout.
- It was in front where it should hide. Its attacks were 2.6 dB over the level of the whole song in the intro, 4 dB under it in the chorus, and in bridge and breakdown, where no drums cover it, twice as often as in the chorus.
- It was mostly room: 5 to 6 dB more hall than voice. Loud and far away at once, with two copies left and right.

**What the genre does**: short pieces of old rap records, pitched down, through the band of a telephone (400 Hz to 4 kHz) [S1], in mono, "often buried in the mix and unintelligible", ducked by kick and snare, with other octaves of the same take beside them [S2]. In drift phonk "minimal or absent" [S3]. Early phonk has them float over jazz [S4].

**What was done.** `src/shout.js`: two nonsense syllables from a list checked by hand, spoken by the bank's own `natural` voice, pitch falling, 6 to 9 half steps too slow, 380 Hz to 3.2 kHz, coarse, hissing, cut off hard, and the same slice to the last sample whenever it returns. It is mono and near, 10 dB under the mix, softer where the drums are gone; a second copy exists only as echo and hall. In 40% of the songs. In 35% a low cowbell calls instead, in 25% a synth brass in octaves: call and answer without anybody. All of it falls on the old notes.

**What was wrong with the space** [M, last chorus, and 14 free recordings]
| side against middle, dB | 120-300 Hz | 300-1k | 1-3k | 3-9k | above |
|---|---|---|---|---|---|
| recordings, loud third | -20 | -11 | -7 | -6 | -5 |
| ours before | -6 | -7 | -9 | **-13** | **-13** |
| ours now | -6 | -7 | -7 | -8 | -6 |

- The top was narrow, because hats and claps stood in the middle and everything else was dark.
- Only the cowbell and the strings were in a room (-5 and -3 dB). Whatever else played the tune (square, and all that `cast.js` hands it to), the chords, and pads other than strings had -16 to -21 dB: two spaces in one song.
- The bass is wider than on any of the recordings. Izzie likes it ("Yes! It's more encompassing now"), so it stays.

**What was done.** Hats, claps, crashes and chords get `side` (mono stays what it was). One small room for tune, chords and pads (.7 s, [S3] asks for .6), so that they share a place: tune -5, pads -2 to -4, chords -6 dB. In intro, bridge, breakdown and ending the tune steps back (0 to +2 dB, 2 dB less of itself) and comes to the front with the drop. Of the 40 numbers of `ear.md` only the width of the top moved (sides -10.0 to -6.8 dB, recordings -5.8).

**The gap that `ear.md` found.** 1.2 to 3.5 kHz lay 3.8 dB under the recordings, 150 to 400 Hz 1.8 dB over them, mostly from the bass. The bass now has less at 230 Hz and more at 2 kHz after its distortion, and the whole mix 2.5 dB more at 2.2 kHz: -16.0 to -13.8 dB (recordings -12.2) and -5.6 to -6.9 (-7.4). Not closed on purpose.

## Version 2: `radio/v2/phonk.js`, four kinds of song

What was missing: version 1 is one kind of song in two rhythms. Sources agree on families: early phonk at 80 to 100 beats over jazz, soul and funk records, chopped and slowed "to create a darker sound" [S5, S6]; drift phonk at 120 to 160 with a kick on every beat, cowbell and clipped low end [S2, S5]; phonk house at 120 to 140 [S5].
For the slow dark one I found no source with numbers; it is my own extension of the chopped and screwed idea.

| | lives from | who begins | the biggest moment | how it ends |
|---|---|---|---|---|
| `tape` 78-98, swung | a dull record with ninth chords that is lifted for half a bar every eighth bar; talk in rap rhythm over it; hiss all the way | the record alone, then its tune | record, bell and talk at once | a hand on the reel: everything sinks |
| `drive` 126-146 | what Izzie likes in version 1: sliding bass, bell, rolls | the bell behind a filter | after a passage at half speed, or after the tape was held for two beats. In 40% of the songs it comes early, then a long way out | the last hit |
| `night` 62-76 | few notes, a flat second degree, a hall of 6 s | bell and choir in the hall | everybody leaves: four bars of bass and drums | half the band has gone home |
| `club` 118-128, slightly swung | layers one at a time; sevenths behind one filter; off-beat bass | the kick, and the bell behind a filter | the filter opens through the whole last drop | layers leave in the other order |

- Albums give the slow centre to `night` and `tape` (96%), the single and the climb mostly to `drive`. Artists differ in the kinds they prefer, in their 808, in their tape machine (what it lets through, how it wavers) and in which slices of voice they own.
- The voice: in 47% of `tape`, 38% of `night` and `club`, 24% of `drive`, before an artist's own taste. `SPEAK` at the top of the file turns it down or off everywhere.
- The bell has the tune in 41% of the songs on albums, and is there as a call or a second voice in many others.

**Against the 14 recordings** [M, four songs of each kind, `ear.md` for the numbers]: the kinds lie on both sides of the middle of the real ones instead of beside each other. New sounds a second 2.8 (`night`) to 6.6 (`drive`), real 4.9; 8 to 14 kHz -26.5 dB (`tape`) to -17.7 (`club`), real -21.0;
quiet against loud parts 3 dB (`drive`) to 10.5 (`night`), real 6.6; swing 50 to 58%, real 50. Still off in most kinds: more tone and less noise in the treble than real ones, loops that are not exact copies, and a loudest part at 60 to 88% of the song (real 34%) in spite of the forms with an early climax.

**What did not work**
- Telling how often the voice is heard: the silence before a last chorus, which `compose()` adds in 45% of the songs, swallowed some. The page no longer counts.
- The same silence cut off the tape that sinks before a drop; there it is now switched off.
- More hiss in `tape` hardly fills the gaps between hits (they stand out by 16 dB, recordings 10). Turning it up further would make noise a feature, and Izzie has complained about noise before.

**Ask Izzie**: `listening/v2-phonk/` (voice in three ways, space before and after, five songs). Is a voice worth having at all? Is `club` still phonk? Is the sinking end a nice idea once, or on every `tape` song?

[S1] blog.landr.com/what-is-phonk. [S2] edmprod.com/how-to-make-phonk. [S3] musicproductionwiki.com/articles/how-to-make-phonk-music. [S4] splice.com/blog/what-is-phonk-music (search extract only). [S5] beatstorapon.com/blog/phonk-music. [S6] en.wikipedia.org/wiki/Phonk.
