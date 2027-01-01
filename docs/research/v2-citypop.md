# City pop and Japanese fusion for version 2 (branch `v2-citypop`, 2026-12-27)

Izzie: "City pop was another that I mentioned as being interesting." And on the tune of a house song: it "has a kind of elevator music feel to it". Nobody has heard any of this yet.

## What the genre lives from

- **A bass that is half a drum.** The thumb is the kick, the finger that pulls is the snare, dead notes are the hats [1]. In fusion the slapped bass is what made it funk [2].
- **A guitar whose right hand never stops**, on two or three thin strings, most strokes dead. In Japanese it has a name of its own, "cutting" [G].
- **Chords that go round in falling fifths and do not land**, ninths and thirteenths, and a middle part in another key [2, 3].
- **A tune that is sung beside the beat**, and one place that everybody waits for: the band stops, a run in unison, a last chorus that begins with hardly anybody. The last one is a habit of Japanese pop [G].

[G] is my own knowledge, without a source.

## The first test: is a new bass needed?

`experiments/v2-citypop/first.mjs`: the same chords, tune and guitar over three rhythm sections. Numbers from `basses.mjs`, middle of four keys at two strengths:

| | above 3 kHz, first .2 s | after .5 s | two strokes of one note differ by |
|---|---|---|---|
| `ebass`, fingers | -32 dB | -2 dB | 1.8 dB |
| `fmbass` | -23 | -5 | 0 |
| `slap`, thumb | -14 | -8 | 1.8 |
| `slap`, pulled | -13 | -10 | 3.6 |
| clean guitar, to compare | -17 | -4 | 2.4 |

So `ebass` has nothing of the noise that the players describe, however it is played: the genre needs the sound. Whether ours is a hand or a toy only ears can say. It is group 1 of the listening page.

## What was built

**Sounds, `src/session.js`.** New names, everything older is the same bit for bit (`same-bank.mjs`: 0 of 1052 notes differ).
- `slap`: one string as a waveguide of displacement. The frets under it are a limit on how far it may swing, as Rank and Kubin did it [4]: a thumb is a blow at the end of the neck, a pull is a triangle that is let go. Added to theirs: stiff steel, the thumb that is still in the way for 7 ms, two pickups that are louder when the string is near, a left hand that lies on the string (dead notes), and small errors in place, strength and height of the strings. 5 ms for a note, less than `ebass`.
- `cutting`: the strings of `clean` without its warm amplifier. `breath`: a lead whose filter and volume hang on one breath, so long notes grow. Like the synthesizers it never varies.

**Players, `radio/v2/studio.js`.** A bass figure of two bars is chosen out of 160 by how it fits the tune: together where the tune comes beside the beat, busy where it rests. In the first chorus of the middle one of 80 boogies the bass has 79% of the tune's notes beside the beat together with it (seaside 50%). The kick drum follows the thumb. The guitarist looks for thirds and sevenths under one hand; the accents move within four bars. Two horns with synth brass, in the holes of the tune.

**Kinds, `radio/v2/citypop.js`.**

| kind | tempo | who | how it is built |
|---|---|---|---|
| `boogie` | 106-120 | slapped bass, cutting guitar, horns, strings | verse, lift, chorus; now and then a guitar solo |
| `midnight` | 90-106 | drum machine with a gated snare, synth bass, digital keys, a lead alone | two bars a chord, hardly any guitar |
| `seaside` | 98-114 | congas, timbales, two clean guitars, fingers with dead notes, trumpet or guitar in front | starts with skins or guitars |
| `fusion` | 116-138 | lead and guitar in unison, slapped bass | theme first, strokes of the whole band, two solos, bars for bass and drums alone |
| `slow` | 66-82 | electric piano, rhythm box or a drummer on the rim, strings | one tune, a guitar says it again |

**One moment in every song**, by dice, before or in the last chorus: the band stops and one player has the bar (or nobody), a run in unison, two bars for the horns in the rhythm of the tune, a stop under the tune, a last chorus that begins with four bars of very few. Beside it, the last chorus is in another key in 20 to 45% of the songs, and nearly every bridge is.
`away` in `compose.js` is new and general: a genre may say in which key its middle part stands.

**Against elevator music**: electric piano, digital keys, piano, flute and vibraphone never have the tune (a test says so), the bass is the loudest after tune and drums, and every tune is written in sixteenths with holes in it.

## What did not work
- The first `slap` had a fifth to a third of its energy above 3 kHz, and a first knock five times as high as the note. An amplifier that holds the knock down, less treble and shorter overtones brought it to where a clean guitar is.
- Midnight had 780 guitar strokes in a song and was boogie with a machine. Now it has about 210.
- A key called `keys` slipped into the lists for tunes: it is the electric piano of 1983. Gone.
- Counting claims while writing: strokes were removed later, and sentences were wrong. Sentences with numbers now count the finished notes.

## To ask Izzie (`listening/v2-citypop`)
1. Is the slapped bass a hand or a toy, and too metallic on earphones? 2. Which of the five would you leave on, and is `fusion` still city pop to you? 3. Which of three could play in a shop?

The second group has five clips and not four, because every kind should be heard.

## Sources
1 guitarworld.com, How to play slap bass; talkingbass.net, ghost notes; premierguitar.com, slap bass fundamentals (search extracts). 2 `next-genres.md` part 2 and its sources 10, 12, 13, 14. 3 melodigging.com, City pop (unsigned). 4 Rank and Kubin, A waveguide model for slapbass synthesis, ICASSP 1997 (read); for more ways of playing: Kramer, Abeßer, Dittmar, Schuller, ICASSP 2012 (abstract).
