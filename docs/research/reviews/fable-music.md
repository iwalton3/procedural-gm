# The part that writes the music: what I saw

I looked at what the program produces before reading what you say about it: 480 songs from eight stations (`_0`, `_rainy`, `_fern`, `_m2`, `_k7`, `_night`, `_tea`, `_blue`, 60 places each, singers on, 477 different songs), read as notes. Then I read the code and your notes. I heard nothing. Everything below is counted from notes or read in code, except where I say "guess". All of it can be repeated in about a minute and a half:

    cd experiments/reviews/fable-music && ./make.sh

`node read.mjs _0:2` prints one song as a score (chords and tune bar by bar), which is how I read them.

## The short version

The things you have given a name and dice to are varied, and many of them are lovely. What stays the same from song to song is what has no name, so it has no dice and no test. I think the hundredth song will sound like the first because of those, and that more named events will not change it. I found five such constants, one place where a rule quietly outvotes the genres (modes), one bug, and two things outside the notes: the station, and the words.

## What I would keep

- **"What it did".** Reading 480 of them was the best part of the job. "Under them the bass goes down from F to A and never turns back." It is also tested to be true, which I have not seen anywhere else.
- **An artist is in the notes, not only on the page.** For 20 genres I took 7 artists and 8 songs each from their home genre and asked how much of the difference between songs is explained by who wrote them. By chance it would be 11%. It is 49% for how high the tune lies, 44% for how many notes it has, 41% for how often it sits beside the beat, 36% for long notes. Tempo (17%) and length (5%) are not theirs, which is right, since an album needs both to vary. An artist uses their favourite lead instrument in 54 to 70% of their songs. (`who-explains.mjs`)
- **Albums.** The first one I printed has nine songs in D flat, A flat and G flat, a slow centre, a trip to another genre, and the opening tune back at the end at 68 beats a minute instead of 121. (`album.mjs`)
- **Drums.** Averaged by genre, a song has 16 to 99 different drum bars and 19 to 67 levels of loudness, and its commonest bar fills 7 to 42% of it. (`drums-bass.mjs`)
- **Verse and chorus differ, and differently by genre.** The chorus tune lies 5 to 7 half steps higher than the verse in dance pop, liquid, phonk, breakcore, city pop, arcade and alt rock, and no higher in easy listening, lofi and post rock (where the band grows fivefold instead). The first chorus comes after 15 s in dance pop, 83 s in trance, 133 s in lofi. (`kept-back.mjs`, `timing.mjs`)

## What every song does

1. **A busy bar, then a resting bar.** In verses and choruses, tune notes per bar across an eight-bar phrase are 5.1, 3.2, 4.6, 2.9, 5.0, 3.4, 4.3, 2.5. All 20 genres have this shape; in anime, dance pop, arcade and phonk it is three to one. The cause is that a motif is nearly always two bars (472 of 480), made of a "first" bar and a "then" bar that ends in rests (`RHYTHM`, `radio/v2/melody.js:5`; `len: bar * 2`, line 41). The rhythms themselves vary well: 15 to 23 different first bars in 24 songs in most genres (11 in liquid, 6 in pulse). The breath does not. (`phrase-shape.mjs`, `plans.mjs`)
2. **Four statements, the fourth "brought home".** 403 of 477 songs build their main tune from the plans in `melody.js:60`, and five of them carry nearly all: 80, 79, 77, 72 and 71 songs. Each is two bars four times, and each ends with `close` (line 54): the motif's first notes, two steps, a long note on the downbeat of bar 8. Only 17% of phrases have any note in their last beat, so a phrase almost never leads into the next one.
3. **Something is kept back until three quarters.** 468 of 477 songs say "Kept back until", at a median of 72% of the song (10th to 90th percentile: 60 to 82%). `held = keys.pick(g.held)` in `radio/v2/compose.js` always picks something. Izzie's rule, "not every song should do the same", has been applied to everything added since, and not to this.
4. **The tune reaches its keynote once, at the end,** in 337 of 477.
5. **The tune moves the same way in every genre, and for every player.** Repeated notes 14%, steps 33%, thirds 27%, larger 25%; by genre the steps run from 27 to 46% and the range within a section from 12 to 15 half steps. Ambient and phonk, trance and easy listening differ in rhythm and not in how the tune moves. A singer gets the same line: in the five genres with most singers, sung lines have 18% repeated notes, 33% steps, 25% thirds, 23% larger, and one interval in ten is a fifth or more; the instrumental tunes of the same genres have 15, 35, 25, 25 and 11. (`tune-stats.mjs`, `sung.mjs`)

You know the numbers in 5 for the whole radio, and I know that smoother tunes lost by ear, so I am not proposing that again. What I add is that it is one writer for twenty genres and for throats and keyboards alike. Studies of sung melody agree that small intervals dominate and leaps beyond a fourth are rare because they are hard to sing ([Pfordresher and Brown](https://pmc.ncbi.nlm.nih.gov/articles/PMC3103533), [McBride et al.](https://www.arxiv.org/pdf/2408.12635)). My guess, for the two of you and the colleague on the voice: a line with a quarter of its moves larger than a third is also harder for a built voice to sing naturally, and Izzie's own picture of a sung line ("almost like monotone talking that is modulated up and down") describes more repeated notes than these have. That would be a test with singers only, which the earlier one was not.

What I would try, as dice and not as rules: a motif of one bar or of four; the rest in the first bar instead of the second; phrases of 2+2+4 or 4+4; a phrase that runs into the next; songs that keep nothing back. And a small script that lists whatever is true of nine songs in ten, as the other half of "What it did". Mine are a start.

## Modes: the mood outvotes the genre

By the genres' own tables these 477 songs would be 38% minor, 30% major, 16% dorian, 9% mixolydian, 7% lydian. What plays is 30% dorian, 25% major, 21% minor, 20% mixolydian, 4% lydian. Half the radio is in the two modes that have neither a leading note nor a minor sixth. Phonk is 13 dorian and 11 minor of 24, where its table says 8 to 1.4 for minor; trance is 9 dorian, 8 major, 6 minor, where it says 7 minor to 1.4 and 1.6.

The cause is one line, `radio/v2/record.js:194`: the genre's weight is taken to the power one half and multiplied by how close the mode lies to the album's light, on a ladder (`LIGHT`, line 26) where mixolydian is .1 and dorian -.4. Most songs have a light between -.6 and .3, and there those two win: of 100 songs with a light from -.3 to 0, 49 are dorian and 24 mixolydian. With the genre's weight in full the same songs would be about 31% minor, 22% dorian, 13% mixolydian (`modes.mjs`; my copy of the formula lands near what plays, not on it).

I can't say this sounds wrong. Izzie has heard moods and named them correctly. But nobody chose it, it is not in your notes, and it may be part of why genres feel nearer to each other than their tables intend. Mood already has tempo, register and the share of minor chords to work with.

## One bug

Station `_m2`, place 6, "The Caller before This One Leaves the Mic On" (deep house), begins with 8.2 seconds of nothing. Its intro is percussion alone; the album was "recorded in a hurry", and `hasty()` (`radio/v2/record.js:94`) sent the percussion home. `node hurried-intro.mjs` shows it with and without. Among about 370 hurried songs I found one more like it (3.4 s, synth pop, `_k7` place 366; `node hurried-scan.mjs _k7`).

Smaller: about once in 180 places a station plays a song it played within the last hour (13 times in 12 stations of 200 places, `titles.mjs`).

## The station

A station is a shuffle of all 20 genres, then another shuffle (`genreAt`, `radio/v2/catalogue.js:68`). Every station is therefore the same mixture, and they differ only in who the three regulars of each genre are. In the first 100 places (five and a half hours) there are 59 to 68 artists, about half of them heard once; the median distance between two songs by the same artist is 40 places, over two hours. Three neighbours in ten differ in tempo by more than half. Album closers that bring back "the theme of the song the album began with" play without that song (about 60 of 477). (`station.mjs`)

So the best idea in version 2, that a song belongs to somebody, is hardest to hear in the place where listening starts. Real stations do the opposite of a shuffle: they code tempo and mood and forbid the hard drops ([one trade description](https://www.powergold.com/2019/01/03/super-song-segues-creating-maintaining-forward-flow-in-music-logs/), [a recent paper](https://pubsonline.informs.org/doi/10.1287/inte.2025.0248)). A station could be somebody too: five or six neighbouring genres (`nextOf` exists), a temperament like an artist's, regulars who return within the hour, now and then two songs from one album in a row. I think this is cheaper than anything in the tune and would be heard at once. If I had to say where you are working on the wrong thing, it is here: each new idea in the songs now reaches 5 to 15% of them, and the station spreads those over 60 artists.

## The words

Band names, titles and sung lines are written by one hand, and it is a good one: "Five Tea Ladies and a Sandwich" is funnier than a name generator has a right to be, and a made-up language with its translation beside it is the best answer to "what should it sing" I have seen. But it is the most recognisable artist on the radio. A breakcore band and an easy listening band are both a committee from the same town hall, and all artists draw from the same 20 worlds (`WORLDS`, `radio/v2/record.js:114`), so the same things turn up with unrelated bands: in 269 titles of one station, "A Late Tomato" belongs to a trance, an acid, an arcade and an easy listening band. (`titles.mjs`)

Sung lines are titles: "Pigeons / Chalkboard / At the Far End", capitals included. Nobody says I or you, no line follows from the one before, and a verse is a list. In a language of their own that reads as charm. In English, on a voice, I'd guess it reads as a list. A second kind of line that is not a title (a verb in it, somebody addressed, a line said twice with one word changed) would do more than more worlds.

## Not looked at

Sound of any kind, and the page. Version 1. How each genre's own file plays its band, beyond counting what came out. Remixes and covers, careers, whether signatures can be heard. How words sit on notes. Whether "What it did" is true (your tests do that). The suite of tests; I ran none of it. The corpus is eight stations, so everything is weighted the way a station weights it, towards singles.
