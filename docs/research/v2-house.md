# House for version 2 (branch `v2-house`, 2026-12-26)

Izzie: "House I generally like a lot, but there may be room for more compositional variety here [...] sometimes sounds a little like *Vibe Tracks* from the YouTube Audio Library, which is not *bad* but there is more room for variety."

## After Izzie's answers (2026-12-26, evening)

- **Elevator music** was an electric piano with the tune (version 1, the verse of `night 4`; 56% of the songs had one somewhere). `never` in `cast.js` now names who may have the chords but not the tune: electric piano, flute, vibraphone, dulcimer. Organ, stab, vowel, saw synth, studio piano, pulse and brass take over. Both versions; no note of version 1 has changed.
- **`dub` had "a little too much inertia".** Median of 20 songs in the first groove, against `classic`, which won [M]:

  | | before | now | classic |
  |---|---|---|---|
  | sixteenths of a bar in which something begins | 11 | 15 | 16 |
  | drum hits a bar | 14 | 21 | 33 |
  | bass notes a bar | .6 | 4 | 5 |
  | the bass comes in bar | 28 | 4 | 8 |
  | strokes of the chord a bar | 1.5 | 3.5 | 4 |
  | chord changes in 8 bars | .2 | 1.4 | 6 |
  | 3.5 to 8 kHz | -23.6 dB | -19.4 | -16.4 |

  It has a second, higher chord that answers the first, two hat figures that take turns every eight bars, and a filter that breathes in 16 to 32 bars. Half of the songs still stay on one chord; the others give way to a second one in the last two bars of every eight.
- **`deep`**: "the bass line is a hair too aggressive". 4% softer, 6% more off the beat, and a lower filter: .5 dB less at the bottom, about 2 dB less from 400 to 1200 Hz.
- Clips: `listening/fix-club/`.

## What stock music does, and what house does instead

Nobody has studied stock music itself in this respect; what is written about it comes from people who sell alternatives. The common points: written to fit any film, so no part may ask for attention; one arc, smooth builds, clean endings, everything on the grid of eight.
Ableton's book on making music calls the result "loop music": good contrast and well-placed borders, and still no surprise after the first listen. Its cure: things that happen once and never again, sparingly [1].

Seven bar-by-bar analyses of house records [2 to 6] and three papers say the same about what holds attention with few parts:

- **One thing changes at a time, and the place at the front changes hands.** Constant hats cover the gap when a part goes, so that one hears what is new. A ride for eight bars is an event.
- **The return is held back.** Parts come back one by one, not all at a drop, and not when expected. Sections of 8, 12 and 16 bars are mixed. The kick may be gone for two beats, once.
- **The chord mostly stays.** One minor chord through a filter that opens for 32 bars, with an echo that is played like an instrument (more of it on some strokes, none on others) [7]. The harmony of a sampled chord moves as a block, all notes by the same interval [8].
- **Friction.** A bass sample on E, D and G under a saxophone and pads in F: "this shouldn't work but does" [2]. A bell that is not on the grid.
- **The place of the bass is a choice**: from bar 1, after 90 bars, after three minutes, or alone at the end.
- **The end is for the next record**: 16 bars of kick, clap and pad, or the parts leave in the order of how much one would miss them, the bass last.
- Repetition is a pleasure in itself while there is something to follow: which layer, when it began, when the kick comes [9]. Most wish to move at a middling amount of syncopation, less at none and at a lot; rich chords help only through being pleasant [10]. The strongest reaction on the skin comes at the drop, where bass and kick return [11].

## Ours against 17 free recordings (a hint, not a goal)

Medians. The first three rows are from `experiments/v2-house/arcs.py`, the others from `tools/ear` (`docs/research/ear.md`). Version 2: 12 songs by 12 artists.

| | version 1 | version 2 | real |
|---|---|---|---|
| loudest 20 s, at % of the song (middle half) | 82 (75 to 87) | 76 (66 to 79) | 51 (31 to 87) |
| stretches without kick and bass | 2 of 8 s, in every song | 0 to 1, of 0 to 32 s | 0 to 1, of 0 to 61 s |
| of 5 bands, how many change at once | 2.7 | 2.5 | 2.2 |
| 30 to 60 Hz | -7.5 dB | -4.1 | -1.8 |
| roughness | .34 | .24 | .13 |
| 400 to 1200 Hz (mostly the tune) | -4.2 dB | -7.6 | -11.3 |
| how exactly a loop returns | .19 | .40 | .52 |

## What was built: `radio/v2/house.js`, `radio/v2/mixer.js`

A song is a desk with faders. A form belongs to an arrangement, and says for each part who is up at its end; one fader moves at a time, every four bars, and only climaxes and breaks move several.

| kind | lives from |
|---|---|
| deep | one chord shape moved as a block, a round low bass, a tune in pieces, a break of up to 24 bars or none |
| dub | one chord, strokes thrown into an echo that belongs to the song, a filter that breathes over 32 to 64 bars, a tune that is a call of two bars |
| soulful | piano, organ, bass of an organ, dominants, a "church" without kick, a voice-like lead that sings, calls or waits |
| raw | distorted drums, tuned toms, mute buttons (3 to 12 presses a song), no pads, a tune that knocks on few notes |
| bassline | the way `riff`: as before, or the bass waits for a third of the song while its riff is heard two octaves higher, or bass and chords talk, or no pads and a filter over the bass |

The last climax begins at 28 to 77 % of a song, by form. Once a song something happens that never returns: a kick missing for two beats, a bell beside the beat, a bar without drums.

**How far apart two songs are** (100 = two songs of any two genres; `experiments/ways/same.mjs`): 65 before, **107** now; two songs of artists 91 before, 108 now. Within one kind: deep 83, dub 88, soulful 66, raw 82, bassline 84 (`experiments/v2-house/kinds.mjs`).

## What did not work

- Soulful songs are still as alike as those of version 1, also after a form that begins with voice and drums: what they do with a tune is the same everywhere (phrases 32, a new chord every bar).
- The first dub was one more house song: too many calls, chords too quiet under a closed filter, and the artist's own echo replaced its long one.
- One sentence was wrong until a test caught it: a tune that ends on its keynote over a chord with a major seventh does not, so songs in major come home to a chord without it.

## For version 1 (notes untouched; not built in, `experiments/v2-house/old.mjs`)

Kick ducks everything 9 dB instead of 6, `tone` gets `['peak', 45, .8, 5]` and `['peak', 640, .7, -3]`. Ten songs: roughness .34 to .21, 30 to 60 Hz -7.5 to -3.7 dB, 400 to 1200 Hz -4.2 to -6.8. Whether the character stays is for Izzie to say.

## For synth pop, dance pop and trance, later

1. Give each a second and third arrangement in which another part begins, waits or is alone, and tie it to the form (`mixer()` can be used as it is). This did more than new chords.
2. Let the top come early in one song of three, with a long way down. All genres of version 1 peak at 70 to 94 %.
3. Things that happen once (`events()`), one or two a song. 4. Odd lengths: two bars of nothing but toms, sections of 12 and 20 bars.

## To ask Izzie (`listening/v2-house`, three groups)

Does one chord for three minutes pull or bore? Is raw exciting or harsh? Is a bass that waits a third of the song worth it?

## Sources
1 makingmusic.ableton.com/unique-events. 2 to 6 attackmagazine.com, Deconstructed: Robert Owens, Mr G, DJ Boring, Floorplan, Blawan (and Tiga, for a bass that waits three minutes). 7 ableton.com, dub chords; attackmagazine.com, dub techno chords. 8 attackmagazine.com, passing notes, deep house chords; the block as such is my own knowledge.
9 Garcia, On and On, Music Theory Online 11.4. 10 Matthews et al. 2019, PLOS ONE 14(1); Witek et al. 2014. 11 Solberg and Dibben 2019, Music Perception.
