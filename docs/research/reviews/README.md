# Six fresh pairs of eyes, compared (2026-12-26)

Izzie asked for reviews by reviewers who know nothing of our plans and rules: two each (one Opus, one Astra) on the music of version 2, on the instruments, and on the voices. They got the code without documents, tests and our notes. **These are ideas to choose from, not a list of repairs:** no triage, nothing gets built because it stands here.
Nobody could listen, neither they nor I. The Opus reviewers had some project notes in their context from the start and said so; they left them out, but where they agree with something Izzie has said, that is not independent. The Astra reviewers had none.

The reviews: `opus-music.md`, `astra-music.md`, `opus-instruments.md`, `astra-instruments.md`, `opus-voice.md`, `astra-voice.md`. The briefs: `brief-*.md`. What the Opus reviewers tried: `opus-*.patch`, scripts in `experiments/reviews/`, sounds in `listening/reviews/`. Repeat it: `tools/review/make.sh <folder>`.

## Where two who did not know of each other say the same

| | Opus | Astra | checked by me |
|---|---|---|---|
| **The tune never leans on a chord** and gives way. "Everything agrees at every moment, pleasant and a little without need" | 0.2% of strong notes lie outside their chord, 35% in sung rock | 99.2% of long notes belong to the chord | .3% in 360 songs |
| **The last chorus is hardly a summit** | .3 dB louder than the first; a new top note in 24% of songs | one of seven songs that promise it | a new top note in 16% |
| **The harmony moves like a slow clock**, one chord a bar | .7% of bars have two chords, 21% in rock | 382 of 408 sections | 1.5% |
| **Repeats:** either the same rhythm with new notes, or exactly the same block again | 26% of restatements keep their steps | half of all neighbouring eight bars in verses are identical | |
| **"What it did" tells the plan** and not always what sounds | yes | yes | |
| **Artists should own their piano, guitar, drum kit,** and keep them for a career | first after shared machines: "instruments that age" | first direction of all | electric piano, clean guitar, strings have no settings at all |
| **What happens between notes** is weaker than the notes | direction 3: phrases for everybody | "I would spend more of the next round on how instruments behave between notes" | |
| **All singers are one or two people** | throat sizes within 2.8%, listeners need about 8% | "two session singers" | true in the code |
| **A held syllable starts its vowel on every note** ("die-eye-ling") | "close to a plain bug" | second of ten points | 16 to 18% of sung notes hold a syllable |
| **Not worth it:** a full physical simulation of everything, more genres, scales or instruments | yes | yes | |
| **Worth protecting:** the piano, whole chords through one amplifier, phrases of soloists, dice with names, the search for the best path through a tune, several ways to begin a song, the invented languages | yes | yes | |

## Found by one, and checked

- **Opus, synths:** the chorus effect sits inside every single note and starts from the beginning each time, so D4 always begins hollow: 10 dB too little of its lowest partial on `poly`, 8 on `warm` (mine), in every song of every artist.
- **Astra, bass:** a sliding 808 bass starts 5.6 dB quieter because the loudness of the whole phrase is set by its loudest moment, which comes later. Exactly as measured.
- **Astra, flute:** the colour of a phrase follows its average note. The same E4 has a second partial at -3.5 dB when the tune goes on low, and at -25 dB when it goes on high.
- **Astra, piano:** the two softest steps lie 5 to 10 dB apart in the treble, so quiet playing can jump. Opus found the steps fine, but looked at other instruments. Both are right.
- **Opus, voices:** the lowest resonance of the mouth is tuned to 1.03 times the note (`src/pulse-voice.js`). That is what classical sopranos do on high notes, and **the best explanation so far for "almost like an opera or church singer"**. Pop singers do it otherwise.
- **Opus, voices:** words are torn by rests, 18 to 35% of the joints inside words, depending on the language.

## Where they contradict each other

- **The glide between two sung notes:** too bouncy (Astra: 116 of 225 more than 60 cents past the note after 50 ms), or nearly the model fitted to real singers (Opus, after Saitou 2004). The study on voices has both and shall measure.
- **How albums are ordered:** "musical logic" (Opus), or all of them after one school: 95 of 95 albums have their biggest song last or next to last (Astra). That fits what Izzie feared: "there is a risk of trying to specify this creating cliches".
- **Syllables that sound like English:** drop them (Opus, taste). Izzie: "there is room for a variety of these approaches".

## What Izzie's ears have settled already, and the reviewers could not know

- Not every song should do the same. So every idea here is a matter of odds and of who the artist is, never a new rule for all songs.
- Machines stay machines, acoustic instruments vary. Five takes for a synth touch that line: they are phases of running oscillators, not a drummer.
- The strings of the library and the piano were called "true to life" and "so good". More bow noise is a question for the ears, not a repair.
- The tunes of version 1 are frozen; everything on tunes here is for version 2.

## Directions, as I would order them

1. **Judge what is played and not what was planned.** Let a tune lean on a chord, prefer steps, keep the hook's notes when it comes back, and save the highest note. Both reviewers put this first in their own words; the change is small (`opus-music.patch`, 16 lines) and can be a trait: some artists lean a lot, some never.
2. **The voices:** the vowel that starts again, words torn by rests, the resonance rule, then real differences between singers. Runs already as two studies.
3. **Shared machines:** chorus, rotating speaker and tremolo behind the instrument. A cure for thin notes, and closer to the real thing.
4. **Instruments that belong to somebody and age:** the piano drifts out of tune between two albums, the third album has a new snare. Opus calls it "the most original thing to do here", and it is made for careers.
5. **Many drafts, one song:** write twenty, keep one of the best five (a song takes 40 ms). Or a song that remembers what it has played. Bigger, and the most interesting for "taste".
6. Small ones for in between: the bass before a slide, the flute's register, quiet piano steps, five or seven takes for the drums, bass players with fingers.

Izzie listens first: `listening/ideas/` (three songs with two tunes each, four instruments).

# Three more, without a frame (2026-12-28)

Izzie asked for open-ended reviews by three Fable agents, "let's try to avoid overly reified framing": no checklist, no scale, no format, and our own words for things treated as what somebody thought at the time. `fable-music.md`, `fable-instruments.md`, `fable-voice.md`, what they ran in `experiments/reviews/fable-*/` (music: `make.sh` first, a minute; voice: `git apply glare.patch` first, and take it back afterwards). Nobody could listen. Ideas to choose from, nothing is built because it stands here.

Checked by me, the same day:

| | the reviewer | mine |
|---|---|---|
| Music: a busy bar, then a resting bar, in all 20 genres | 5.1 3.2 4.6 2.9 5.0 3.4 4.3 2.5 notes a bar, 17% of phrases lead into the next | the same |
| Music: something is always "kept back" | 468 of 477 songs, median at 72% | the same |
| Music: dorian and mixolydian are half of what plays, a quarter in the tables | `record.js`, the genre's weight to the power .5 | the same. The mood works through the scale on purpose, and moods were named rightly by ear |
| Music: one song begins with 8 s of nothing (`_m2`, place 6) | `hasty()` sends the percussion home, and the intro is percussion | the same |
| Instruments: the radio hardly plays loud and soft | parts stay within one or two strength steps | within a song 10% loudest over 10% softest notes: tune 3.2 dB, drums 4.2, bass 5.4, chords 4.6 (`loud-soft.mjs`, velocity squared) |
| Instruments: round basses get louder downwards | sub808 11.4 dB from E3 to E1 | the same |
| Instruments: a harder cymbal should be brighter | "fairly confident" | **not on the kit we measured**: hat and ride keep their tone within 1 to 3 dB above 800 Hz over 19 to 27 dB of strength (`tools/realdrums.py velocity`, first 60 ms, one kit). The hat rings about twice as long in the treble when hit hard, ours 1.3 times |
| Instruments: the acoustic tambourine in mono | loses 7.6 dB | 7.2 |
| Voice: `glare` holds the treble of bright women down most of the time, against the `body` that lifts it | 48 to 79% of cycles, 7 to 12 dB | the same (5 bright singers), warm ones 7 to 41% |
| Voice: without limit and with a small lift the treble follows effort | 1.30 to .72 (people .82), "curtain" -2.0 to -5.1 dB | the same. Without the limit alone the curtain gets worse (0.0): both have to go together, and the whole gets only 1 to 2 dB darker |
| Voice: "everything equally loud" is `evens` and `steady` | .65 to .27 within 3 dB, 2.6 to 5.8 dB | the same, and phrase ends fall 5.2 dB instead of 1.9 (people 5.5) |
