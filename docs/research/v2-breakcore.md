# Breakcore of version 2

Izzie: "the type that often shows up on YouTube with stereotypical art of *Serial Experiments Lain* over it. It tends to be really loud and chaotic, the type of music one often listens to when they want to drown out their thoughts." Earlier: drums "less reverberated and a little more in focus", "a little louder".
[M] measured here, [S] a source below, [K] my guess. Izzie's answers and what came of them: next section; the rest of this page is from before.

## After the listening test (2026-12-26, afternoon)

"These are all within distribution I think, B [`rage`] feels like the centroid I would expect more often." `toy` won the other group. `float` "is a little too subdued, but I could see it being a rest period in a song, not the entire song."

- **`rage` is a third of all breakcore songs** (138 of 400 on albums, 118 of 355 on stations; before 8 of 100), `flood` and `toy` 18% each, `ghost` 16%, `classic` 13% on albums. So that it is not one song a third of the time, its dice now decide who has the floor and for how long (eight ways, one of them inside every bar), the kick's pattern, bass and riff, the beginning, what a verse is, the end (a roll, the hammer alone, a stopped record), which trick the sampler loves, dirt and hall. Tempo 170 to 200 (was 178 to 198), three modes, five forms.
- **`float` is gone as a song and is now a rest** (`rest()`), in 193 of those 349 songs that are not `classic`: 8, 12 or 16 bars instead of the bridge, a third to two thirds into the song. Dealt: what is left (only chords, noise and a voice; the break half as fast; the same from the next room), four ways in, five ways out. 1.5 to 4.5 dB softer to the ear than the drop before it [M].
- Clips: `listening/fix-core/`. Not heard yet.

## What it lives from

- **Two speeds that ignore each other.** "Dry, gritty drums to the foreground against reverberant chords", "dreamy, often melancholic" [S1]; "calm leads and hyper-chaotic drums" [S2]; "aggressive break slicing with twinkly synth swells" [S3].
- **Why it soothes.** One listener: the more chaotic, "the more it feels like my brain is sinking into a warm bath", "like brown noise, but moreso", perhaps because of "an undercurrent of structure" [S4, a single voice]. Hearing sums up dense sound as one texture instead of following its parts [S5]. So: no gap for a thought to enter, something regular underneath, something slow on top that does not flinch [K]. A study found that loud music did not make 39 angry fans angrier, but silence calmed them just as well [S6].
- **How breaks are cut.** Pieces shorter than a hit and of unequal length, some faster, some stretched, one repeated with moving pitch, a snare backwards into a downbeat, distortion *after* cutting, a pattern that is rewritten as it goes [S7].
- **16 free recordings** [M]: squashed, bright, gaps filled, a chord every 10 beats (ours 5), as many hits a second as ours. The chaos is loudness and filled gaps, not more notes (`ear.md`).

**What was missing:** version 1 cuts single hits. Between them is silence, so its drums jump about by 32 dB, and more notes only made it busier. And there was one kind of song.

## What was built

- **`src/breaks.js`, a break as a record.** A drummer plays two bars, they go round on a worn record driven far too hard, and a sampler plays pieces of it with everything that rings in them: at another speed, backwards, stretched in grains, sliding away, read coarsely, or as a roll that ends as a tone. Also a singer on such a record (`scrap`).
- **A plan for the chaos** (`plan`, `run`): unequal pieces, but the snare stands at its posts, louder than what is around it; the first of every four bars comes back; it gets wilder towards the end of four bars. Under the drops runs a ride cymbal that nobody cuts.
- **A desk** that drives the drums and then everything together (9 dB, version 1: 3), chords that hardly give way to the kick (2.5 dB, version 1: 5), one hall for all that is slow, and a break "next door" that is nearly only hall.

| Kind | What it is | How it ends |
|---|---|---|
| `flood` | the wall; chords of 2 or 4 bars; before the drop the pieces are halved until the roll is a tone | the turntable is switched off |
| `float` (no longer a song, see above) | half time, chords of 4 bars, noise like rain; the drums come in from next door | drums lose piece after piece, the noise outlasts them |
| `rage` | a distorted kick for two bars, the break for two; the tune once small and alone | one roll of seven beats and one hit in a hall, or the hammer alone, or a stopped record |
| `toy` | a console; the only drums that listen: where the tune rests they run wild | somebody pulls the plug |
| `ghost` | four syllables on a sampler in one rhythm, a slowed voice in the breakdown; the only kind with a voice | one syllable, later and later |

On albums `rage` is likeliest for the darkest song, `flood` for climbs, `toy` and `ghost` for singles.

| Medians of 3 to 12 songs [M] | v1 | flood | float | ghost | rage | toy | real |
|---|---|---|---|---|---|---|---|
| loudness, LUFS | -17.7 | -16.2 | -16.7 | -16.5 | -15.6 | -15.8 | -6.5 |
| peaks over it, dB | 12.9 | 9.0 | 9.5 | 9.3 | 7.9 | 10.6 | 6.4 |
| hits stand out by, dB | 12.5 | 6.8 | 7.0 | 7.6 | 7.7 | 6.9 | 8.0 |
| drums move by, dB (`calm.mjs`) | 32 | 11.5 | 11.0 | 11.2 | 11.5 | 13.8 | |
| drum notes a second, last chorus | 19 | 13 | 10.5 | 12 | 11 | 11 | |
| pads move by, dB | 3.7 | 2.6 | 2.4 | 2.5 | 3.4 | 2.9 | |
| chord changes in 10 s | 2.9 | 1.8 | 1.6 | 1.9 | 3.3 | 2.3 | 1.6 |

Louder is not possible inside the sound test (loud passages at most -15 dB; these lie at -15 to -17, depending on the artist's tone). The rest up to real ones is mastering, and would leave every other genre behind.

## What did not work

- The kick on the record drowned everything once it was squashed. The record has no low end now; a machine's kick and the bass stand under it.
- A second, different break under the first: two grooves fight, the beat gets unclear. A ride alone does what it was for.
- Pieces at another speed ran away from the beat, so they are cut again at every sixteenth. Rolls were everywhere, now half as many.
- `toy` measures rough (.32, real .18): its drums stand bare. `float` and `toy` are further from the recordings than version 1 in the overall distance, which is what kinds are for.

## Ask Izzie

`listening/v2-breakcore/`: which one drowns out thoughts, is one of the kinds not breakcore, how much distortion. Also: does the cut up singer belong or annoy? Is the snare enough in front of its own noise? Is the half time sad, or only slow?

## For version 1 (nothing changed)

Mix only, six songs [M], `experiments/breakcore/v1-louder.mjs`: `fuzz` 3 to 9 with `tone` +2.5 dB at 7.5 kHz and -1.5 at 300 Hz gives loudness -17.7 to -16.0 and peaks 12.9 to 11.6 dB over it. With the drums' `mix` .4 to .6, `tight` 1.2 to .5 and `room` .22 to .5 as well: -15.0 and 10.4, 3.5 to 8 kHz +2.5 dB, hits stand out by 11.1 instead of 12.5. That second step brings back tails that Izzie asked to have cut, so only with a listening test.

## Sources

S1 melodigging.com/genre/chill-breakcore (unsigned). S2 thetonearm.com/the-strange-science-of-breakcore. S3 daily.bandcamp.com/lists/breakcore-revival-list. S4 a thread on lemmy, post 74562. S5 McDermott, Schemitsch, Simoncelli 2013, PMC4143328. S6 Sharman and Dingle 2015, PMC4439552. S7 orphiq.com/resources/what-is-breakcore (unsigned).
