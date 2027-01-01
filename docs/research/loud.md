# Players who play loud and soft

What was asked (review suggestion "loud"): measure first, and not naively, because some music, post rock above all, does move a lot, partly through lo-fi effects that may be too strong or too long. Then let players play with strength.

Scripts in `experiments/loud/`, each says in its first line how to run it: `measure.mjs` renders songs of the radio and writes the loudness of the whole and of every part each 0.1 s, at several places of the desk; `forms.mjs` reads that; `compare.mjs` compares two such files; `notes.mjs` looks at written strengths only; `lofi.mjs` finds small loudspeakers and wavering tapes; `colour.mjs` says what strength does to a tone; `singer.mjs` how far a singer stands in front, `pair.mjs` makes clips.
Loudness is ITU-R BS.1770, the loudness range (LRA) is what lies between the 10th and the 95th percentile of windows of three seconds ([EBU Tech 3342](https://tech.ebu.ch/docs/tech/tech3342.pdf)). "Strays" is the mean distance from the middle, dB, close to what Essentia calls DynamicComplexity, so that it can be held against the table in `next-genres.md`.

## What was found

80 songs, four of each of the twenty genres, instrumental, before anything was changed.

**1. Whole songs move enough, and it is form that moves them.** LRA 5.9 LU in the middle (1.8 to 20.6). Of 54 songs from the charts of 2024 half lie between 3.7 and 6.8 ([iZotope](https://www.izotope.com/en/learn/mastering-trends)). The loudest section stands 4.1 dB over the softest. That comes from who plays: one part alone moves 3 to 5 dB between its sections.

**2. Inside a section next to nothing moves.** The bars of a phrase differ by 0.5 dB in the finished song (standard deviation), and four bars from the next four by 0.3. By part: tunes 1.6 dB, drums and bass 0.8, chords 0.5, pads 0.5, arpeggios 0.4. Nobody's phrase leans anywhere except the tune's.

**3. Accents are unevenly spread.** Hi-hats of trance, house and synthpop already have 11 to 12 dB between a hard and a soft stroke, those of post rock and sovietwave 0 to 1, and of some songs in alternative rock and city pop. Tunes and bass lines: 0.7 dB inside a bar, chords 1.0.

**4. The compressor at the end takes a quarter to a third.** Without it LRA is 7.7 and the form 5.4 dB. The limiter does next to nothing (more than 1 dB in 1% of the seconds of city pop, nowhere else). Distortion takes more than the compressor where guitars are loud: in post rock 20.7 LU without any effect, 16.8 after the amplifiers, 15.7 at the end.

**5. Post rock is the widest genre (LRA 12 to 17), and effects are not the reason, with one exception.** It is composed that way: a single guitar at -33 to -38 LUFS at the beginning, the top at -15 to -18, and an end that thins out. Effects make this smaller. The exception:

**6. The small radio was too strong and too long.** One of the mixes that belong to an artist (`radio` in `signature.js`) puts the whole band through 420 to 2300 Hz until the first chorus. It takes 10 to 13 dB, and where a first chorus comes late it stayed for minutes. In 800 songs it occurs in 43, usually for 50 to 85 s.

| | through the small radio | of | |
|---|---|---|---|
| `by-f786t-1-1`, post rock, burn | 152 s | 217 | the verse at -30 to -33 LUFS where it would be -19 to -22, then a jump of 13 dB |
| `by-xz498-1-9`, post rock, classic | 117 s | 200 | the same, 7 to 10 dB below |
| `by-82twx-5-6`, acid | 101 s | 199 | |
| `by-c43wc-4-2`, ambient, tape | 92 s | 188 | |
| `by-kcmjg-1-5`, city pop, midnight | 87 s | 215 | |

The one Izzie liked ("the loudspeaker part at the beginning was cool!", `by-sfmbh-3-3`) is sovietwave's own and lasts 13 s, 340 to 3300 Hz.

**7. Wavering tapes** reach 32 cents on all chords at once while tune and bass stay in tune, for a whole song (`by-c3sk5-8-2`, `by-dprs2-2-5`). That is a third of a half step.

**8. Not changed, to think about: how many songs of post rock end by a tape that is stopped or a fade.** 17 and 12 of 50 artists' songs; pulse 16 and 12; alternative rock 3 and 9. Post rock and pulse allow no other signature ending, so whoever would have liked one of the others gets these. Post rock has nine endings of its own, and these two cover them.

**9. The flattest genre is alternative rock:** LRA 3.1, strays 1.5 dB, where real alternative rock had 2.7 (77 songs, `next-genres.md`). City pop 4.7 (4.0), hard 3.1 (2.7 to 4.5), anime 2.7 (3.1).

## What people do

- **Tunes: pitch first, then the phrase, the beat last.** Pianists who played melodies without instructions: a model explains 66% of how loud each note is; pitch carries 37 points of that, phrasing 12, metre less than one. The best single rule is "the higher, the louder" ([Jones and Friberg 2023](https://www.frontiersin.org/articles/10.3389/fpsyg.2023.1269715)). Its usual size, 3 dB an octave, and the arch over a phrase are rules of the [KTH system](https://www.speech.kth.se/music/publications/thesisaf/sammfa2nd.htm); the size is from memory, I found no page that states it.
- **Hi-hats**: a drummer's sixteenths go high, low, medium, low, with a pattern of two bars that comes back almost exactly (correlation .88 from bar to bar) and slow drifts beside it ([Räsänen and others 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4454559)). No dB are given.
- **Genres**: classical recordings have more range than jazz, and jazz more than pop, rock, rap and schlager, which hardly differ (1000 songs, [Kirchberger and Russo 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4753356); values only in the figures).
- **Ghost notes**: only advice, no measurement. That ours lie 15 dB under the backbeat is a guess.

## What was built

`radio/v2/dynamics.js`, called once in `compose.js`: a pass over the finished notes. No pitch, beat or length changes. On for artists who are found by name, off for the older ones. `globalThis.DYNAMICS = false` gives the song as it was written, a number that many times as much.

- **Form.** Softer in verses, and where somebody announces what comes next, a rise or a fall over the last two bars. Nothing gets louder than it was in the last chorus, because that is where all balances were set. The song as a whole is turned up for what it loses, by 1.2 dB or so at most; where only a few bars are loud there is less form. None in post rock, which writes its own.
- **Phrase.** Tunes: louder the higher they are, and a swell towards one note. What lies under them leans somewhere every four or eight bars: rising, falling, an arch, loud and soft bars in turn, or only a push at the end. Mostly the whole band leans the same way.
- **Accent.** Only where a part is flat, up to a spread that depends on the genre. A kick that everything ducks under stays even.
- **Touch.** What is struck or plucked sounds 4 to 10 dB brighter at full strength (piano, electric piano, vibes, marimba, keys; `colour.mjs`), and this survives a compressor. So strength moves about twice as far as level there.
- **Ghost notes** between the strokes of the snare, by some drummers of alternative rock, sovietwave, shoegaze and post rock whose part has none.
- **Everybody is different**: how much of each, which way they lean, where their accents sit and how a hi-hat goes belongs to the artist; six songs in ten follow it, the others roll again.
- **Genres**: much in easy listening, alternative rock, city pop and post rock (phrases of 4 to 6 dB), hardly any in trance, acid, hard and arcade (about 1).
- **Singers** are not touched. Under one the band has 0.6 of the form and keeps its average distance.

The small radio is turned up by 5 dB and is over after 40 s at most, where a section or eight bars begin. A tape pulls chords 25 cents at most. Both only for artists who are found by name.

## What it did

The same songs again, three of each genre (59 or 60), `compare.mjs`:

| | loudness range | strays | from bar to bar, in four | loudest over softest section | softest tenth |
|---|---|---|---|---|---|
| all | 5.9 to 7.0 LU | 2.9 to 3.2 dB | 0.5 to 0.7 | 4.1 to 5.1 | 0.5 dB lower |
| easy listening | 4.8 to 7.0 | 3.3 to 3.7 | 0.5 to 0.8 | 2.6 to 4.7 | 1.3 |
| alternative rock | 2.3 to 3.6 | 1.5 to 1.9 | 0.3 to 0.5 | 2.2 to 3.3 | 0.8 |
| city pop | 8.9 to 8.2 | 4.7 to 5.0 | 0.4 to 0.8 | 4.8 to 6.3 | 2.3 |
| post rock | 15.1 to 15.7 | 6.7 | 0.8 to 1.2 | 11.4 to 11.2 | 0.1 |
| anime | 3.3 to 4.0 | 2.7 to 3.2 | 0.6 to 0.7 | 4.3 to 5.3 | 1.1 |
| trance, acid, phonk, house | hardly changed | | | | |

- **Loudness of whole songs** 0.1 dB lower on average, the worst of 59 is 1.0 (pulse).
- **Balance in the last chorus**, every part against the tune: 0.0 to 0.2 dB away on average; by genre up to about 1 (post rock, where the tune goes up an octave there and is louder for it).
- **Singer over band** (four songs, `singer.mjs`): 0.3 dB away at most over the whole song; in the first verse up to 0.6 more in front, in the last chorus up to 0.6 less.
- **Small radio**, `by-f786t-1-1`: over after 24 s, and 6 dB below the open band instead of 13.
- **Songs by the oldest artists** are the same (fingerprint, 220 of 220).
- **Computing**: up to 20 ms more for writing a song (80 before), and 10 to 30% more different notes (up to 70 in pulse), because there are more strengths.

## Not sure, not done

- Nobody has heard it. Two pairs with a large difference, as written against as played: `node experiments/loud/pair.mjs <folder> by-fwh57-2-9 120 45` (a ballad, the bridge and the last chorus) and `… by-p2x7x-2-3 95 45` (alternative rock, the same place). Whether phrases of 4 dB sound like players or like somebody at a fader is for ears.
- Loudness inside one bar was measured on written strengths only.
- The bank has four steps of strength for most instruments, so a crescendo on an electric piano gets brighter in steps of 2 to 3 dB. They are small, and more steps would mean more computing.
- Hi-hats, ride and snare change nothing but their level with strength (`reviews/fable-instruments.md`). Accents there would gain from it.
- Pieces of a record (lofi, phonk) are left alone on purpose: nobody plays them. So lofi has changed least.
