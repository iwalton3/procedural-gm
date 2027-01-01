# Songs that begin with something else than a motif (study `try-ways`, 2026-12-26)

**Answer.** Worth building, in this order: a bass riff first, then a chain of chords first. By the numbers a riff song is further from today's song with the same seed (114 to 116) than two of
today's songs of any genres are from each other (100). But each way is a narrow place of its own: two riff songs are as alike (61 to 63) as two of today's (55 to 65). **The variety comes from having several ways, not from a better
one.** Deal them out evenly and house goes from 65 to 105, synth pop from 55 to 105, lofi only from 65 to 71, post rock from 47 to 59. Nobody has listened yet, and the yardstick is mine: it counts what differs, not whether that is good.

## How alike today's songs are (`node experiments/ways/same.mjs`, 40 songs per genre, 100 = two songs of any genres)

breakcore 39, pulse 44, anime 45, liquid 46, trance 46, post rock 47, sovietwave 48, dance pop 48, ambient 49, arcade 51, shoegaze 54, synth pop 55, phonk 59, witch house 62, house 65, lofi 65, acid 70, easy listening 71.
(Breakcore looks worse than it is: its chopped drums hardly count here.) What is shared without need:
- The bass plays the root under 83 to 100% of new chords, and 0 to 5% of its notes are outside the chord.
- Sections are multiples of four bars, always, except short openings and endings in lofi and arcade. In 13 of 18 genres over 75% of the tune's phrases begin 2, 4, 6 or 8 bars after the last.
- 44 to 68% of the bars of a tune were there before, in the same places on the same notes, and every tune is one motif sent through eight plans. By rule the last chorus is among the fullest sections and ends on the keynote.

## What was built: `compose({ seed, genre, who: { way: 'riff' } })`, `radio/ways.js`

| way | what comes first | changes | itself | from today | genres |
|---|---|---|---|---|---|
| `riff` | Two bars of bass that never change. Chords are searched that go over them, four in the chorus; the tune takes a rhythm that starts where the bass is silent | bass, chords, tune, form, who plays when | 61, 63 | 115, 117 | house, synth pop |
| `voices` | A chain of eight chords in which one or two of four voices move by a step, mostly over a bass that keeps its direction. The tune is the voice that moves: it holds its old note, then gives way | chords and tune only | 57, 42 | 79, 72 | all but phonk (measured: lofi, post rock) |
| `cell` | One bar of four notes. Every two or three bars one note is added, moved or taken away. Bass, stabs, hats and a tune at quarter speed all come from it. No verse, no chorus | everything | 62, 62 | 123, 124 | house, synth pop |

Checks: `radio/test/ways.test.js` (rules, knobs, singer, and that "What it did" is true), 40 songs per genre and way, `voices` 24. Everything passes. `node experiments/ways/score.mjs house way9 riff` prints a song as text.
Without `who`: 5400 of 5400 songs identical, and 5 seconds of sound in each of 18 genres to the last sample; the older tests pass.
In the last chorus the tune is up to 2.4 dB lower against the band than today (`sound.mjs`, 3 short songs each). Rendering costs about the same (measured on a busy computer); composing takes 38 ms instead of 7 for `voices`. The module is 38 KB.

## Rules, and breaking them

- **Technical, always kept:** keys that exist, no long half steps, breath, the same song twice.
- **Conventions, broken on purpose:** root under the chord (`riff`: 38 to 54% of new chords, `voices`: 54 to 60%), phrases of eight and verse against chorus (`cell`), coming home (`open`). Kept: the tune on the chord on strong beats, a late climax.
- **Taste:** which chords, how dense, how often something changes. This belongs to `who.taste`.
- **`{ seven: true }`**: every phrase of eight bars has seven. **`{ open: true }`**: every chorus and the song stop on the same chord that is not home. Only `open` needs a test to give way: "the last chorus ends on the keynote".
- **What could make it sound meant** (`breaks.mjs`, 40 songs in 3 genres): cut one bar out once, and the long note the tune was heading for is gone in 100% of the songs, at a length never heard before. Write the tune for seven, and it is there in 100%, after 7 to 9 earlier phrases of that length.
  So: do it every time, everybody together, and let the tune know. That is a guess until group 4 of the clips has been heard.

## What did not work

- The first `cell` changed one note every five bars and kept a chord for 20: by the score nearly half a minute of a bare pattern. Now two or three bars, and more chords. It is still the way most likely to bore or to crowd.
- `riff` and `cell` have one arrangement each, so who plays when is the same in all their songs (28 to 38, today 56 to 72). This is the first thing to fix.
- `voices` changes little in genres whose sameness is form and layers. In post rock it is still the same single climb.
- In phonk the sliding bass rubs against such chords (1 song of 40 broke the rule), so it is left out.
- Not built: a chorus that never comes. Page, story and tests all hang on a last chorus, and `cell` already does without verse and chorus. Not tried either: combining ways, or `seven` with another way (refused).

## For artists (v2)

- **A favourite for a whole output:** `voices` (fits nearly every genre and leaves sound and form to the artist) and `riff` (the strongest identity, but only with three or more arrangements).
- **A rare exception:** `cell`, one song on an album, or a minimalist's speciality. `seven`: a whole song or not at all, for an artist who does it now and then. `open`: a good habit, or the first song of an album that goes on.
- An artist with one way only would sound as uniform as a genre does today. Rather a favourite in two songs of three, and a second way.

## What to build

1. `riff` with three arrangements, and riffs for lofi, dance pop and liquid. 2. `voices` as it is, dealt out per song. 3. `open` and `seven` as habits. 4. `cell` only if the ears say so.
Then: `calibrate.mjs` must know the ways (levels are borrowed from today's parts), `code.js` needs a letter for them, the README a paragraph. `compose.js` has about 18 small hooks; in v2 three functions (idea, form, players) would be cleaner.
Risk: the sentences of "What it did" are written per way, and each new one needs its test.

**From the outside list, not worth it now:** the sound designer (acid techno is that already), the storyteller (form and mood: `who.taste`, `who.record`), the orchestrator (`cast.js`).
Not tried: the drummer (in synth pop the riff already sets the kick) and the improviser, for whom I know no measurement that tells free from aimless.

## Only ears can answer (`listening/try-ways`, 4 groups; `node listening/try-ways/make.mjs`)

1. Is the riff a hook, or a bass that got stuck? 2. Does the chain go somewhere, and is its tune a tune? 3. Does the cell pull, or bore? 4. Which seven sounds like a mistake?
