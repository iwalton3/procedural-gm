# Can the radio make an album? (2026-12-26, branch `try-records`)

**Yes on paper. A theme that comes back, covers and a shared band work and are cheap. A mood is two things that clearly move the sound and half of a third, not ten. Nobody has listened yet.**
`radio/record.js` (30 KB, 12 compressed) plans an album from a word in about 1 ms without composing anything: titles, lengths (right to a second, in easy listening to 2.3), genres, keys, tempos, moods, and options for `compose()`.

## The theme that returns

A tune is only known after `fit()` has bent it to the chords, so handing over the motif is not enough. What works: hand over the eight bars *as they sounded*, in scale steps, and pick from 16 progressions the one
on which their long notes stand best. Compared with the first statement and those of 100 other songs of that genre (`experiments/records/theme.mjs`, 90 albums; chance is 1%):

| what the last song gets | steps that go the same way | the right one is the most alike of 101 |
|---|---|---|
| nothing, a tune of its own | 41 to 44% | 0 to 2% |
| the motif as written | 77 to 79% | 58 to 62% |
| the motif as it sounded | 78 to 80% | 69 to 71% |
| eight bars as they sounded, chords chosen for them | 97% | 94 to 100% |
| the same in whole albums, with mood and closed ending | 97% | 90% (98% in the first five) |

The yardstick is my own (`alike.mjs`): it stands in for ears and does not replace them. Published work agrees on what to keep: new tunes are first known by contour, after a pause by their intervals too (Dowling and Bartlett 1981).
One thing only the rules noticed: a clipped dance theme at 55 beats a minute became single dots. Under 100 a band now holds each note until the next.

## Covers

`cover(song, genre)`: theme, verse and chords by the dice of the original, everything else by the new band. All 306 pairs, five songs each: no broken rule, the tune stays (median distance .16; two unrelated tunes have .5).
- **Good on paper:** synth pop, trance, sovietwave, shoegaze, house, breakcore and liquid as the band (.08 to .10).
- **Three beats against four** works by squeezing the third and fourth beat into one (pulse .18, easy listening .27).
- **Doubtful:** acid and pulse get chords twice as often as they are used to; post rock's guitar shapes rub against borrowed ninths (1.3 long half steps per song, 0 in its own); a melody of the slowed singer has little range and moves most.

## Mood

Effect of each lever from end to end, in standard deviations between songs of one genre (`mood.mjs`, six genres): tempo 4.6, chord richness 4.3, treble 3.3, touch 2.7, height of the tune 2.6, softness 2.4, mode 2.3; energy and density under 1.
Today's knobs do not reach height, touch, treble or softness at all: that is what a mood adds. Controlled listening tests rank mode, tempo and register first and find that such cues simply add up (Eerola, Friberg and Bresin 2013), so sad and
fast, or sad in major, is a matter of setting them against each other.

Turned into levers (the mapping is mine), Astra's ten are not ten: warmth and nostalgia are the same (.94), energy and motion (.90), tension and surprise (.78). Three directions hold 78% of all differences. I kept:
- **light** (mode, height, touch, treble) and **drive** (tempo, energy, density).
- **near**, of which only "far" moves much. In a chorus the room is 11 to 24 dB below the sound in 16 of 18 genres (`room.mjs`), so less of it should hardly be noticed, and playing softer is undone by the volume knob. Closeness is probably who plays, which belongs to the arrangement.

## The album

Eight to ten songs with roles (opening, single, visit next door, slow centre, night, climb, farewell...), one of four arcs of light, keys that share most notes with their neighbours, three leads, one bass, one chord instrument, one drum
machine and one set of synth knobs per album, and names from one of ten small worlds. Three plans: `experiments/records/plans.txt`. Read critically:
- **One album: yes, a person could believe it.** The slow song is slow, the last title looks back at the first, the keys lead somewhere.
- **Three albums: you see the machine.** The second song is always the single and the farewell always has the theme. Artists should have habits here (no reprise, two halves, one long piece).
- **Genres with a narrow tempo** (trance, house) have no arc of tempo, so their slow songs go next door, to ambient or lofi.
- **Names run out:** 27% of artists with eight albums use an album title twice. The artist has to deal them out, or there must be five times as many words.
- **Do not expect the order to be noticed.** In 51,010 real albums energy falls by a fifth of a standard deviation from start to end, and the ups and downs between neighbours are what a shuffled list gives, two in three (Neto and others 2024).

**Rules:** 5,285 album songs break none, and have fewer long half steps than as many of today's (269 against 457). `radio/test/record.test.js` also checks that the story is true: whose theme, how much slower, other chords, other instrument.
**Without `who`** nothing changes: 3,600 songs in notes, levels and effects, and three seconds of sound per genre to the last sample.
**Sound:** all 18 songs of two albums rendered (`sound.mjs`): peaks up to .66, loud passages at -19.2 to -17.4 dB, both inside the limits for single songs; the tune against the rest within 2 dB of the same song without its album.
**Cost:** composing 17 ms instead of 12 (processor time, on a busy computer); rendering 1.0% of real time instead of .9 in synth pop, no difference in two other genres.

## Hooks

`compose.js`: `who`; `inst` from `rec.band`; one line that swaps motif, plans and chords for borrowed ones; `rec.form`; the height of the tune in `write()`; `gear` as dice for `cast()`; `finished()` at the end. `cast.js`: `kit`. `build.mjs`: the module's name.

## Addresses in v2

`artist-fern`, `artist-fern-3` (their third album), `artist-fern-3-5` (its fifth song), then today's knob words (`-nodrums`). `cover-shoegaze-` in front of any code, v1's too. Today's codes always begin with a genre or `station`, so nothing collides.
A plan is a pure function of artist and number, so nothing is stored. Once v2 is out the planner is frozen like the station: later genres must come as a batch, because `NEXT` and the choice of a home would move every artist.

**From `artist(seed)` I need:** home genre and neighbours, where they are at rest (`light`, `drive`, `near`) and how far they move, drum machine, favourite instruments, worlds and dealt album titles, a skeleton for albums, and per album a shift of all that. `taste` is passed on to every song already.
**Later:** a career is that shift. A guest on an album is another artist's home, drum machine and lead for the song next door. Influence is an artist's matter.

## What to build

1. Theme and covers: strongest numbers, about 40 lines. 2. The album plan. 3. `light`, if group 3 is heard. 4. Album skeletons and names, with the artist.
**Drop:** ten moods, "near" as a room effect, covers by acid and pulse, post rock covers until guitars know their strings.

## Found in today's radio

- "The verse has the same contour in another rhythm" is **false in about four of five** synth pop, dance pop, trance and arcade songs, a third of liquid. The two share their 160 contours, not the winner. Album songs say what is true.
- In major or lydian with some richness, a note held into a chord with a major seventh can rub whatever it is: 29 of 1,200 songs with these knobs set are over the limit of the tests. Album songs let go of it.

## For ears (`listening/try-records`, four groups)

Is the theme recognised (the other last song has its own tune)? Do the covers sound meant? Are the three moods three? Does an album sound like one against today's songs, and does shuffling it matter? If not, keep the shared band and forget the arc.

To change elsewhere: README (table and test), TODO, `code.js` for the addresses, `page.html`. Sources: doi 10.3389/fpsyg.2013.00487, arXiv 2408.04383, labs.utdallas.edu/mpac (1981.pdf).
