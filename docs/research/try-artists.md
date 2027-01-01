# Artists: can a listener tell two of them apart? (2026-12-26)

**By the numbers, yes, and it is worth building.** Three synth pop songs each by two artists, every song from another album: a program that only compares finished notes and sound makes the two right piles in 91% of the tries,
81% in lofi (chance is 10%). By notes alone it is 68% over all 18 genres. No single thing does it: only tastes 40%, only habits 44% (notes, all genres), only equipment 24% (with sound).
Nobody has heard it yet. `listening/try-artists` asks the same question of ears.

## What there is

`radio/artist.js`. `artist(seed)` is plain data (.1 ms), every trait with dice of its own: `name`, `taste`, `habits`, `gear`, `albums`. `album(artist, n)` is the same person at album n, and goes into `compose({ seed, genre, who: { taste } })`.

- **Taste** loads the song's own dice instead of replacing them: the same random numbers are drawn, and options the artist likes get more room. No opinion means today's song. An opinion comes from features (how
  busy or syncopated a rhythm is, where a progression rests, the ups and downs of the 160 contours) and from a hash of the artist and the option, so there is a view on every option, also on later ones. Each subject has a strength from .1 to 2.4.
- **Habits**: 14 kinds, three to seven per artist, each done in 50 to 100% of the songs. **Equipment**: a drum machine and synthesizer settings of their own that each song moves a little, favourite instruments, a room, an echo, a tilt of the treble.
- **Albums**: three to nine, each a step from the one before (settled, onward, departure, back home): twelve numbers move, a drum machine may be new, a habit may be swapped.

Hooks in `compose.js`: `who`, the line where dice are made, and calls for the contour (one argument in `melody.js`), the phrase before and after `fit()`, the band after `play()`, the desk, missing levels, and the story.
Without `who`, 1800 of 1800 songs are the same as before (commit 861110c), and the sound of one per genre to the last sample.

## Numbers

Features are taken from the finished song (intervals, contour, lengths, chord moves, where drums and bass fall; tone colour and width of the whole, of the drums alone, of the lead alone), in units of how much today's songs differ. What an artist
is given directly (tempo, density, height, mode) is left out. 10 artists, 3 albums, 3 songs each; two genres with sound, 18 by notes.

| right piles of 3 + 3 | nobody | everything | only taste | only habits | only equipment |
|---|---|---|---|---|---|
| synth pop, notes and sound | 14% | **91%** | 53% | 50% | 24% (by the sound of the mix alone: 53%) |
| lofi, notes and sound | 11% | **81%** | 36% | 49% | 22% (by the sound of the drums alone: 42%) |
| 18 genres, notes | 10% | **68%** | 40% | 44% | 10%, as it must be |

- Best: acid 88%, trance 83%, synth pop 82%. Worst: easy listening 40%, anime 41%, breakcore 53%.
- **How big is that?** By the same notes, today's synth pop and dance pop are sorted right in 72%, synth pop and sovietwave in 90%. Two artists in one genre are about as far apart as two neighbouring genres.
- **Their songs are not all alike.** Two songs of today are 1.00 apart. Two songs of one artist from one album .83, from two albums .91, of two artists 1.08 (synth pop).
- **Across albums** they stay recognisable: all numbers above never use two songs of one album. The albums themselves differ little: piles by album are right in 25% (notes, 18 genres; with sound 43% in synth pop, 27% in lofi). Moving taste more than
  twice as far gives 29% and costs ten points of recognition (six genres), so what makes an album one of a kind has to come from `record()`: mood, palette, theme. In real music it is the other way round, the album is easier to recognise than the artist (see Sources).
- **In another genre** (synth pop to lofi, two artists to choose from, chance 50%): 99% from nine songs to nine, 73% from one song to one. The tune carries it (96%), then the mix (87%) and the groove (72%).

**Which habits survive in the finished song** (`habits.mjs`: the habit switched on, then looked for in the notes; in today's songs nearly all are at 0 to 4%):

| there in | habits |
|---|---|
| nearly every song | a second voice in sixths or thirds 98%, the kick rests before a phrase 100%, the first beat of the chorus left to the tune 95%, a percussion figure 92%, one player begins alone 92% (26% today), silence before the chorus 90% |
| most places | a long note that gives way at its end 86% (47% today, so it marks nobody), a quick turn on long notes 77%, a run into every phrase 70% |
| half of them | the fingerprint, twice in a song with all four steps exact, 59% (13% today), phrases half a beat early 59%, a fill of their own 57%, long notes struck again 54%, a bass that walks into the next phrase 52% (never where the bass is an 808 or holds still) |

"What it did" names a habit only if it changed something.

## Rules, cost, faults

- `compose.test.js` with every song by another artist: all pass, 100 songs per genre. `told.test.js`: 11 of 12, and the twelfth fails on a fault of today's (below). Over 1080 songs 1 has more than six long half steps (today 1 of 720), on average .09 a song (today .05).
- `sound.test.js`, 32 songs in four genres: today 3 miss a limit of the balance, by artists 6. Four are sovietwave (pads or a sequencer up to 1 dB too loud), one house (an answer 1.9 dB), one a lofi snare that peaks at 1.14 before the limiter because of the tilted treble. Sovietwave and lofi need a calibration of their own for v2.
- Otherwise levels hold: against the tune, nearly every part is within 1.5 dB of today's in the middle of 10 to 12 songs (sovietwave's drums are 2.2 dB louder), with about the same spread. A second voice on an instrument without a level gets the tune's less 8 dB. To calibrate later: `double/*` in all genres, `perc/hands` where a genre has none.
- Cost: none that can be measured: 3.7% of real time today, 3.8% by artists (12 songs). Composing takes 23 ms instead of 9. The page grows by 29 KB (11 KB packed).
- **Found on the way, in today's radio:** 13 of 400 house songs tell a wrong order of entry (for example `told29`): when percussion is kept back and the song begins with a chorus, the story still lists the hand drums early.

What failed first: a fingerprint of four fixed steps came through in 8% of the choruses' phrases, because `fit()` bends it to the chords. Now the phrase may begin on another step of the scale, wherever the four survive: 24%. Second voices and early notes broke 24 of 432 songs until they
kept to the ranges and made room in the phrase before. Equipment stayed the weakest even with twice as strong favourites: which instruments play in a song differs so much that settings drown.

## Names

19,656 in five shapes (`The Upper Laundrette Dance Band`, `Three Lollipop Ladies and a Ladder`), 937 different among 1000 artists, so the page should show the seed as well. No first names or surnames, never one word alone, always an institution or a job. `names.mjs` compared all of
them with 92,400 bands from Wikidata, on this computer: none the same, no three words in a row, and five building blocks that are bands by themselves were replaced.

## How v2 could address them (not built)

`artist-k3x9f2`, `artist-k3x9f2-album3`, `artist-k3x9f2-album3-song5`, then the words v1 knows (`bpm120`, `nodrums`).
- Each can be computed from itself: the album's seed is `k3x9f2-3`, song 5 on it is number 5 of `record('k3x9f2-3', { artist })`, and nothing else has to be composed.
- Codes that v1 writes always begin with a genre or with `station`, so the first word tells them apart, as long as no genre is ever called `artist`. Today's page takes such a code for a song with the seed `artist`: wrong, but it plays.
- The first letter of the id should be the edition of `artist.js` it was made with. New traits then go to new artists only, and nobody's discography changes. Once out, `artist.js` needs fingerprints as songs have them.

What would have to change elsewhere: `page.html` (artist, album, habits, "more by"), `code.js` and `station.js` (v2 beside v1), `balance.js` (sovietwave, lofi), fingerprints for artists, the README. `build.mjs` already bundles `artist.js`.

## What to build

1. `artist.js` as it is, with taste and habits. 2. The page: name, album and habits in the details, "more by this artist". 3. `record()` on top, giving albums their own palette and mood. 4. Only then more equipment: a signature sound that is in every song (one lead, one snare),
instead of settings.

Drop from Astra's lists: ending on an unresolved chord (against the rule that the tune comes home, and one cannot hear it in a clip), defects such as a dead string (settings drown already), a parameter for surprising oneself (the strengths do it).
Could break: sentences about counts and orders in the later genres (habits step aside there).

## For ears only

The same program sorts both groups of clips right (synth pop also by the tune or the sound alone, lofi by the tune alone, not by its sound). Can you? Is it the tune, the groove or the sound that tells you? Do habits seem like character, or like a tic, after three songs? Are "quick turn" and "struck again" too much in slow genres?

## Run again

    node experiments/artists/collect.mjs out/synthpop.json synthpop 10 3 3     450 songs with sound, 5 minutes on 4 threads. NOTES=1 and a list of genres: notes only, 8100 songs a minute
    node experiments/artists/identity.mjs out/synthpop.json out/lofi.json      the tables, and one genre to another
    node experiments/artists/genres.mjs out/notes.json                         18 genres. yardstick.mjs: against two genres
    node experiments/artists/rules.mjs 40                                      which part breaks which rule. habits.mjs, levels.mjs, names.mjs: see their first lines
    node --import ./experiments/artists/every-song-by-somebody.mjs --test radio/test/compose.test.js
    node listening/try-artists/make.mjs

Sources: the album effect in recognising artists ([Kim, Williamson and Pilli 2006](https://archives.ismir.net/ismir2006/paper/000172.pdf)); listeners sorting unknown pieces by composer ([Bach, Mozart and Beethoven, 2020](https://labs.utdallas.edu/mpac/files/2021/03/2020.pdf)). Both read as summaries only.
