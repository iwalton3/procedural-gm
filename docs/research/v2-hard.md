# Hardstyle and hardcore for version 2 (`radio/v2/hard.js`, key `hard`, 2026-12-27)

Izzie has heard one song of each kind (2026-12-27: "Overall pretty good"), and the low end was changed after that, see the end of "What did not work". [M] measured here (`experiments/hard/`), [n] a source of `next-genres.md`, [A], [B] sources below, [G] my guess. The study behind it: `next-genres.md`, part 3.

## What it lives from

- **The kick is drum, bass and sometimes tune at once** [16, 17]: a click, a body, a tail tuned to the key, filters before every distortion [18*, 19]. Shops sell kick rolls and kicks with a gate as things of their own [A], so the player matters as much as the sound.
- **A long break with a tune of its own, then the climax** [22]. Happy hardcore: a chopped break beside a distorted kick, a piano, a bass between the beats, 160 to 180 [B, 21*].

## The cheapest test first [M]

16 bars of climax twice, with the same tune, chords and cymbals, made equally loud to the ear (`first.mjs`):

| | the kick is the bass | a kick and a rolling bass |
|---|---|---|
| power it takes | -18.6 dB | -16.2 dB |
| what a small loudspeaker keeps (over 300 Hz) | -6.3 dB | -9.3 dB |
| low end within a beat, strongest against weakest | 8.3 dB | 6.7 dB |
| the attack over 1.5 kHz | 13.7 dB | 13.2 dB |

So the kick as a bass costs less and loses less on a phone. Whether one *feels* it is group 1 of the listening page.

## What was built

- **`stomp`** (`src/hard.js`): one sine that falls to its note, distorted, filtered, distorted again. The beater comes after all that squashes; the dirt of the tail fades and its note stays. How long a note is held is how long the tail lasts. Five families of settings, dealt once per song. Against the machine kick of `rage` [M]: tail after .3 s -2 to -5 dB (hammer -9 on purpose, `rage` -16); its pitch follows the root, where `rage` always has 49 Hz; 0.5 to 2 kHz at -5 to -13 dB (-13).
- **`offbass`**: the same tail without a drum, swelling, for the bass between the kicks. **`scream`**: two saws through two moving bands of a throat, six words, 2.5 to 6 kHz 5 to 10 dB lower than in our other harsh leads. `drive` in `fx.js` has **`before`**, filters in front of the distortion.
- **The player** (`crew()`): writes bars from a book (base, variation, turn; for `raw` pairs of bars that never settle), follows the bass notes of the chords or the notes of the tune, cuts tails, and leads into every new part with a roll, triplets, a climb, a hole or one long tail that sinks. While the kick has notes nobody else plays a bass.
- **Ten ways to make a climax**: the kick walks, plays the tune, is cut by the same knife as the chords, strikes twice or half as often, gallops in threes, asks for two bars; the bass lies or runs between the kicks; a break pushes the kick aside. No song uses only one, and the last climax has two, one after the other. Half as many kicks never come first or last, and outside `raw` and `hammer` the first climax has the whole tune: whoever waited through a break should get it [G].

| Kind | Tempo | What it is | How its climaxes are made |
|---|---|---|---|
| `offbeat` | 140-149 | dry kick, bass between, a machine figure all through | between, running, half, walk |
| `anthem` | 148-153 | the tune small on a piano or whistle first, then under a wide lead | walk, sing, knife, half, ask |
| `raw` | 150-160 | few notes, screams, another two bars of kick every two bars | ask, knife, sing, double, walk |
| `happy` | 165-178 | mostly major, piano, chopped break | between, walk, sing, break |
| `hammer` | 172-198 | hoover, breaks of 8 bars at most, sometimes the end speeds up until it is a tone | walk, double, threes, ask, knife |

The five kinds of the study stayed. What changed: in `happy` and `offbeat` some climaxes have a dry kick with a bass beside it, and in others the kick itself is the bass, because that contrast is the clearest one there is [G].

**Against sameness**, over 80 songs a kind [M]: 17 to 23 different chord loops, the commonest in 9 to 13% of the songs; 21 to 64 ways to order the climaxes; four beginnings, four ends. **Against tiring**: a break is 4 to 6 dB softer to the ear than its climax, now and then 10. A build has no low end, so a climax brings back 5 to 9 dB, and 20 dB under 150 Hz (4 where it follows a break at once).

**Treble** [M]: 2.5 to 6 kHz against the whole, to the ear: -13.8 (`offbeat`) to -15.6 dB (`hammer`); trance -12.6, `rage` -9.6, phonk `drive` -13.9. The worst half second: -9.5 dB in all five; trance -6.9, `rage` -6.0. **Computing**: 4 to 5% of real time, trance 3.3 to 4 and breakcore 7 to 8 at the same time.

## What did not work

- Clean low end under the dry kicks: they made everything else quiet, and a small loudspeaker kept -10 dB. Now -4.
- The beater before the last distortion: it was squashed with the rest, and the attack stood out by only 5 to 7 dB in `hammer` and `anthem`. After it: 7 to 10. `raw` is still at 6 to 9: if one of the kinds is a buzz, it is this one.
- Kicks with a full low end in the build: the climax brought nothing back.
- Crashes at the level of the hats: they were the sharpest thing in every song, -2.5 dB in the worst half second. They belong to the noises now (`sharp.mjs` finds such places).
- Calibrating levels with the soft breaks in place: it made up for them, and the contrast was gone. `levels.mjs` turns them off.
- **A mouth on the bass between the kicks**: a resonance that opened from 380 to 1150 Hz on every note. Izzie heard "wa". Now 560 to 760 Hz and a third as strong.
- **A low end in the middle** ("they should be encompassing, not center panned"). Left and right were alike by 1.00 up to 500 Hz; now by .5 to .7 over 120 Hz, as in phonk, and 1.00 under 60 Hz.
- **A pure sine as the low end of the kick.** Its octave, 60 to 120 Hz, was 6 dB weaker than under a rolling bass, 22 dB weaker than the note itself on low F between the kicks. `warm` is that octave, `grit` how much dirt lies on top. Deep notes keep more dirt, or a phone plays nothing.

## For the integration

- Neighbours for `NEXT`: `hard: ['trance', 'breakcore', 'phonk']`; `trance` and `breakcore` could name it third. How common: .5 or .6 in `HOMES`, less than others, because it is meant for small doses.
- A colour: reds and oranges are taken (`arcade`, `dancepop`), a cold white like a strobe is free: `#e6ebff` [G]. A batch letter is not needed, version 2 only. `VOX` for singers is not measured; none is missing.
- `sound.test.js` lets guests play a genre in which nobody lives. The levels in `LEVELS` come from songs without artists; run `levels.mjs hard` once somebody lives there.

## Ask Izzie

`listening/v2-hard/`: which low end do you feel; which kind would you leave on; is it a drum with a note, or a buzz, and is there still a kick on the phone? Beyond the page: does an hour with two of these songs in it have one too many?

## Sources

[A] loopmasters.com 10712 and samplefocus.com (shop pages, seen as search extracts). [B] en.wikipedia.org, Happy hardcore; masterclass.com (search extracts). All others: `next-genres.md`.
