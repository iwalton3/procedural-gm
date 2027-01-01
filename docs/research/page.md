# The singers of the radio on the page of the sound module

2026-12-28. The public page sang with voices of 2026-12-24. Nobody has heard the page with the new ones yet.

## How it works

- `tools/singers.mjs` asks `dressed()` of `radio/v2/styles.js` for four singers at every build. So the page has what the radio has: throat, folds, consonants (`SAYS`, `ARRIVE`, `ARRIVES`), a mouth that takes its time (`travel`), words that reach for the next one (`joined`, `flowing`), `letgo` and `sink`, leaning on words, what teachers say (`arcs`, `schooled`), quiet breaths. Nothing is copied.
- The page computes a singer breath by breath as `src/stream.js` does it, with the same function (`breaths()`), one piece per worker.
- The older voices are on the page under "Earlier voices", computed as before.

## Who

| Button | Who | Why this one |
|---|---|---|
| Bright | voice `clear`, seed 559 (`by-dh654-4-7`) | heard on 2026-12-28: "pleasant! the singer sounds reasonably natural in terms of voice quality" |
| Warm | `natural`, seed 616 (`radio-0-n13`), no style | "Sounds noticeably less robotic than last time", "genuine vocaloid", "pleasant" |
| Soft | `natural`, seed 276 (`by-vrnx2-2-2`), a croon | "has the volume and sleepiness issues fixed", every word but one was heard |
| Deep | `clear`, seed 505, a man (`body401-1-1`) | picked in "Who is singing?" |

A harmony is sung by one of the others: warm under bright, soft under warm, deep under soft, soft over deep.

## Where the tunes lie

Every singer has a middle note (`home`): 67, 63, 61, 54. A tune is moved in half steps until its middle note is within 3 of it.

| Tune | Who has it now | Key | Middle and range as sung | Before |
|---|---|---|---|---|
| Daisy Bell | warm (the man is a button away, 3 lower, F#3) | 4 lower (Eb) | F4 | low, A3, in G |
| Song of a Formula | bright | 3 lower (F# minor) | A4, C#4 to D5 | idol, D5, 2 higher than written |
| the same, slowly | bright | 3 lower (F# minor) | A4, C#4 to D5 | natural, C5 |
| Half a Moon | warm, deep, bright | as written (G) | E4, G3, A4 | new |

- Written, the Formula lies around C5 and goes up to F5. No singer of the radio has a middle note over A#4, and TOP there is F5.
- The man who was liked sang B2 to B3 around F#3. Daisy Bell three lower is exactly that. As written it lies where men were heard as "singing a bit higher than it would normally do".
- The slow Formula was sung by the warm voice. A warm singer would have to go up to C5 for it, where warm voices were heard as "a male voice singing too high", so the bright one has it. With the warm button it moves to her (5 higher, and she sings it an octave lower).

## What was found on the way

- **Falls come too early in quick songs.** `inflect` (`reach`) lets a singer leave a note for a lower one up to .07 s earlier, on top of the glide, together up to three quarters of the note. In notes of .2 s the middle of the note is then already on the next one: 14 to 18% of the notes of the Formula were off by more than a half step there, before it was 0. In songs of the radio that were liked it is 0 to 11%, where the notes are longer (`j36nx`: 11%). On the page `reach` is a quarter as large in the Formula (2 to 5% left) and half in Half a Moon. The radio is as it was. Worth a rule: never more than a fifth of the note.
- Written lines of Daisy Bell last up to 14 s. The older voices sang them in one breath, now there is one after "Daisy, Daisy", "crazy" and "sweet".

## Numbers

- Voice over band as the page plays it (ITU-R BS.1770, whole tune, dB), published page and now: Daisy 6.7 and 6.9, Formula 4.1 and 4.1, slowly 12.6 and 12.5. With the other three singers within .3 of that. Whole tunes are .1 to .2 dB softer. `tools/vox.mjs` measures and sets it, `tools/vox.json` keeps it. Half a Moon: 7.9, a lead alone 12 (guitar only), 7, 5.5 in the chorus.
- A speech recognizer, letters wrong in Daisy Bell: deep 23%, soft 24, warm 28, bright 40. Earlier voices: low 31, pop 32, high 37, natural 38, idol 42. eSpeak speaking: 9. Another placement of the breaths moved these by up to 4 points, so small differences mean nothing.
- Computing all of the singing, one thread, seconds: Daisy 1.0 to 2.2 (the low voice was a cheap one), Formula 3.1 to 3.8, slowly 5.2 to 4.3. The longest single piece is under .9 s, and pieces are shared among the workers.
- From the click to the first sound on a fresh page, seconds, a page that believes in 4 cores: Daisy 2.1 to 3.4, Formula 5.7 to 6.3, slowly 11.0 to 11.2, Half a Moon 10.5. In 2 cores: 4.8 to 5.3, 7.7 to 9.9, 17.8 to 22.5, 11.1. The machine was busy, so these are high and rough. Beginning before all of the singing is ready would shorten them: now that it comes in pieces, that is possible.
- The 24 instruments and the five earlier voices are the published ones, sample for sample. The build now names the instruments of the page instead of those that are not on it, or 33 sounds made for the radio since then would have come along.

## Off, and why

- Doubled takes of the chorus left and right (`twin`), which synth pop has in the radio: they would double the computing time of a chorus on a phone and change the arrangement.
- There is no place on the page to type words. The singers sing the tunes, and sliders reshape them.
