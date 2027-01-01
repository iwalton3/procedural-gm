# Measuring how our voices talk
`src/speak.js` reads aloud by rules; these scripts made the rules and say what they are worth. Results: `docs/research/reading-aloud.md`. `TTS=<scratch folder>` for what they write; the clips of made-up readers come from `experiments/made-up/voices.py` and `mouths.py` and are not in the repository.

**Texts.** `q.json`: 30 short ones with questions, commas and exclamations, in words that `radio/v2/spoken.js` knows (`q.mjs` made it); the 96 others are `experiments/made-up/lines.json`. `syl.mjs`: a list of texts as syllables. `stub.mjs`: `clauses()` with the syllables the made-up readers were cut by; `STUB=1` uses it.

**Rules out of readers** (learned on two thirds of the texts and three quarters of the voices, asked about the others)
- `read_aloud.py`: the readings as Python reads them, and which are held back. `marks.mjs`: what `marks()` and `stretch()` say about every syllable and sound
- `rules.py`: tune and loudness, one weight for every mark, and what people do differently every time. `lengths.py`: how long every sound lasts
- `acc.py`, `q.py`: accents and ends of phrases. `reduced.py`: how far vowels go, and what loudness does to the treble

**What gives us away**
- `crowd.mjs`: our people read the same texts, for `mouths.py`. `tables.mjs`: the same without a voice, only numbers
- `naturalness.py`: a small network says who read it, with lengths, tune or loudness of a made-up reader put in
- `borrow.py`, `borrow.mjs`: our voice with THEIR lengths, tune, loudness, one at a time. `paths.py`, `resay.py`: their voice with OURS
- `judge.py`: how surprised a speech model is by a reading. `experiments/made-up/heardwords.py`: how many words a recogniser gets wrong
- `ours.mjs`: ends of phrases, spread and steps of `score()`. `say.mjs`, `batch.mjs`, `pagevoices.mjs`: clips. `lost.py`: which words the recogniser loses

**One reader at a time** (`docs/research/one-reader.md`; no means of several)
- `reading.py`: one reading as numbers. `reader.mjs`: our voice says it with that person's lengths, tune and loudness, or some of them. `beside_one.py`: sound by sound beside it, with other readers of the same text as the measure
- `halves.py`: one property at a time from the other of two clips. `habit.py`: what is always wrong, and what only here. `context.py`, `learned.py`: how much of it the text tells. `generic.py`: one change for everything
- `joins.py`: how stops are let go. `joined()` in `src/speak.js` (`joins: true` in `utter()`) came out of it; it is off
- Clips for ears: `listening/reader/make.mjs`
