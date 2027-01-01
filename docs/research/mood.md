# What sets the mood of music, and what our moods do with it

2026-12-28, branch `work-mood`. Izzie: "Yes I noticed those two scales were appearing a lot, probably good to make more even without losing mood modulation, may be worth research on what sets mood in music so we've got other methods than relying on scale".

Builds on `try-mood.md` (whom a mood belongs to, uneasy songs) and next to `liked.md` (what is liked). Nobody has listened. For artists who are found by name only; the oldest ones are note for note as they were.

## In short
1. **Scale and tempo carry most of the mood, everything else a little, and it adds up.** In experiments the scale does about half, tempo an eighth to a fifth, register up to a tenth. Interactions are close to nothing, so a lever that is missing can be replaced by others.
2. **Our moods used the scale, register and treble, and hardly tempo**: a light song was faster than a dark one of the same genre in 57% of pairs, 50 is chance. Now 72%.
3. **The scales now stand in the proportions of the genres**: dorian and mixolydian 21% of songs, was 49%, the tables ask for 24%.
4. **The difference between light and dark is not smaller, and artists still own theirs**, by notes alone: .51 against .48 on Eerola's scale; of a light and a dark song in one genre the light one sounds happier in 87% of pairs, was 85%. 30% of how bright a song is belongs to its artist, was 33, in real music 28.
5. Two pairs wait for ears: `node experiments/mood/pairs.mjs <folder>`.

## What others found
Shares of the differences that each lever explains, where every lever was varied on its own:

| lever | [Eerola, Friberg and Bresin 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3726864): 200 examples, listeners rate | [Micallef Grimaud 2022](https://etheses.dur.ac.uk/14706): listeners set the levers themselves until it says what it should | how sure |
|---|---|---|---|
| major or minor | happy .48, sad .54, peaceful .05, scary .08 | .59, the strongest | strong for people who grew up with this music; for others [weak or absent](https://pmc.ncbi.nlm.nih.gov/articles/PMC7806179). A [review of 70 studies](https://www.psych.ox.ac.uk/publications/publication_modal/2072675) finds a small and very uneven effect (.22 spreads) on all that was rated |
| tempo, notes a second | happy .12, sad .21, peaceful .15 | .52 | strong |
| register | happy .09, scary .15 (low), sad .01 | .47 | good for happy. For what is *pleasant* [lower was better](https://researchers.mq.edu.au/en/publications/a-comparison-of-acoustic-cues-in-music-and-speech-for-three-dimen/) |
| short or long notes | happy .02 (short), sad .04 (long) | .50, in another experiment there the second strongest | contested. Izzie's two answers disagree as well: "higher and more sustained" was happier, and short notes won |
| loud or soft | peaceful .14 (soft), scary .08, sad .01 | .28 | for calm and for excitement, not for sad. Over the length of a piece loudness [leads](https://www.bohrium.com/paper-details/modeling-perceived-emotion-with-continuous-musical-features/812346981258100737-7982) how excited it is |
| bright or dull sound | peaceful .13 (dull), sad .01 | .27 | the same. In [single tones](https://jyx.jyu.fi/jyx/Record/jyx_123456789_48672) treble and attack explain half of pleasant and awake |
| which piece it is | scary .33, peaceful .12, others .02 to .04 | not asked | so unease is composition, which is what `uneasy.js` does |

- **Scales in between**: [Temperley and Tan 2013](https://mtosmt.org/issues/mto.15.21.1/mto.15.21.1.horn_huron.html), as others report it: the lower the steps, the sadder, with one exception: **major is happier than lydian**. Our ladder had lydian on top.
- **Mixed signs give mixed feelings**: fast and minor, or slow and major, is [happy and sad at once](https://sites.utm.utoronto.ca/sites/sites.utm.utoronto.ca.glenn_website/files/download/HunterEtAl2010.pdf). Chords of four notes have a major and a minor chord in them and are heard as [bittersweet or happy, not as sad](https://dx.doi.org/10.1037/aca0000705); the major seventh as [nostalgic](https://doaj.org/article/e7dd89aaa33d402eab24d3d848bcc9f3). In songs with words, seventh chords stand with [happier words than major ones](https://arxiv.org/abs/1706.08609v2).
- **Harmony that changes sides** (minor chords, borrowed ones) works over about 20 s, everything else within 1 to 4 s (`try-mood.md`).
- Contour, rhythm, how thick a texture is: named as levers in reviews, but I found no numbers that I would build on.
- All of this is what music *expresses*. What it makes one feel is weaker (Hunter), and most listeners were students in Europe and North America.

## What our moods used, and use now
What changes when a song goes from half dark to half light (`light` -.5 to .5) within one genre, 1,313 songs of 8 stations (`songs.mjs`, `levers.mjs`). In brackets: in spreads between songs of a genre.

| | before | now |
|---|---|---|
| scale, minor 0, dorian 1, mixolydian 2, lydian 2.5, major 3 | 1.59 (1.5) | 1.55 (1.3) |
| share of minor chords | -.18 (-.9) | -.17 (-.9) |
| tempo, beats a minute | 3.6 (.25) | **6.8 (.5)** |
| notes a second | .32 (.33) | **.47 (.5)** |
| height of the tune, half steps | 4.0 (.75) | 4.2 (.8) |
| gaps between notes | .06 (.55) | .06 (.55) |
| treble, octaves of the filters | .36 | .38 |
| drum strokes a second | .57 (.2) | .89 (.3) |
| how hard they play, contour, chord changes, room | nothing or nearly nothing | the same |
| **happier less sadder, Eerola** | **.48 ± .02** | **.51 ± .02** |

What each contributes on Eerola's scale: minor chords 61% before and 56% now, notes a second 15 and 21%, register 16 and 16%, short notes 8 and 8%. Of a light (over .3) and a dark song (under -.3) of one genre the light one has the lighter scale in 87% of pairs (was 93, on purpose), fewer minor chords in 82 (80), is faster in 72 (57), higher in 77 (75).

**Levers that exist and moods hardly touch:** how loud and how short everybody plays (loud and soft is being worked on elsewhere; short notes: see the disagreement above), which instrument has the tune (it belongs to the artist), contour, chord changes a bar.

## What is changed
In `temper.js`, `record.js`, `harmony.js`. Every new question has its own dice.

- **Scales** (`scales()`): before, a song took the scale that lay nearest to its mood on a ladder, and the genre's wish counted only by its square root. Most songs lie in the middle, and so do dorian and mixolydian. Now the genre's own weights are *tilted* by the mood: a song that is neither light nor dark gets exactly the genre's table, a dark one more minor, a light one more major. That keeps both: the proportions over all songs and the difference between moods. How far a genre is from its own table: 22% of its songs before, 4% now (house and anime 13, because the people who live there are darker or lighter). Major stands above lydian.
- **What the scale leaves over** (`beyond()`): if a light song ends up in minor, tempo, register, treble, density and chords have more to do, and less if the scale has done it already.
- **Tempo and density** follow the mood of the song: up to 22% of a genre's range to either side, a little more or fewer notes.
- **Minor chords by song** (`inMood()`): the taste for minor chords followed the mood of the album; it follows each song now. A theme keeps the chords and the notes it was written with.
- **Which kind of song** (lofi `night` or `morning`): half by the album and half by the song. Not in genres where an artist lives in one kind, and not for uneasy songs.
- **Bittersweet**: a light song in a dark scale, or a dark one in a light scale, gets richer chords.
- **A borrowed chord** (`lend()`): in about 5% of songs one chord of the hook turns minor or major, or comes from the darker or lighter scale next door, never in the first eight bars, because a surprise is liked where one was sure (`liked.md`). It is asked for in every sixth song, more where chords go round, and in two of three no chord can. Nothing in minor gets darker: that is what `uneasy.js` does.
- **Uneasy songs** (a third of all) take their scale by the new rule and are otherwise as they were: their own ways, lowered, dry, a little sharp. In 419 of them the scales were spread as in all other songs, so their character does not lie there.

44% of the songs of named artists have another scale than before, 56% another tempo (mostly by a few beats), 9% another form, 2% are of another kind.

`inWords(song.mood)` says the mood of a song of an album in words (dark, bright, calm, driven, uneasy); `song.mood` has the numbers.

## Two repairs
- **A song that began with silence**: a record made in a hurry sends the second voice and the percussion home, and where the percussion plays the intro alone nobody was left (8.2 s of nothing in deep house). They stay now if a hole would be left (`needed()` in `record.js`). Of 900 songs none begins later than after .9 s.
- **One note, then 3.4 s of nothing**: the habit of beginning alone could pick a player who has a single note in those bars. Now it picks somebody who has something to say (`alone` in `artist.js`).

## For ears
1. `levers`, city pop, 50 s: one song in major, with no mood and dark by everything but the scale. *Which one is darker, and what would you call them?* If there is no difference, the other levers are too weak and the scale has to do it.
2. `scale`, sovietwave, 50 s: a dark song in dorian as it was, and in minor as it is now. *Which one would you keep?* Minor is what the genre asks for, and darker; dorian may be what made some songs hover.

## Not known, not done
- Whether more minor (40% of songs, was 21%) makes the radio as a whole too sad. The tables of the genres say so, and those were written, not measured.
- The scale of "happier" is a model from one laboratory's 200 examples, used on our notes. It does not hear sound.
- Dynamics and note length as levers of mood; a lead instrument that suits the mood; moods in the words.
- `KINDS` in `temper.js` was measured with the old proportions of scales. The genres' tables were in force there, so it should hold; not measured again.
