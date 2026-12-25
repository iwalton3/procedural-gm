# Numbers station

A radio that composes every song from a number and plays it with the instruments of `../src/`. One page, no recordings, no dependencies.

    node radio/build.mjs                        builds radio/dist/radio.html. Open it in a browser
    node --test radio/test/compose.test.js      what is true of every song: rules, chords under the tune, no rubbing half steps, ten numbers are ten songs. SEEDS=100 GENRE=trance
    node --test radio/test/sound.test.js        whole songs rendered: balance, peaks, silence, computing time (about a minute)
    node radio/check-page.mjs [w] [h] [dark] [page]   plays the built page in headless Chromium. `page`: as if no worker could start
    node radio/check-browsers.mjs               the same in Firefox and Chromium, under a content policy like an artifact's, also at 48 kHz
    node radio/measure.mjs <genre> <seed> ['{"length":"short"}']   loudness of every part in every section, tone, computing time
    node radio/calibrate.mjs                    sets the level of every instrument in every part, and writes balance.js. Run it after changing an instrument, a pattern or a strength

| File | What it holds |
|---|---|
| `compose.js` | `compose({ seed, genre, ...options })` -> a song for `src/stream.js`, and `info` about what was done. A pure function |
| `theory.js`, `harmony.js` | chords by number (`6m7`, `b7/1`), voice leading, dice; the progressions of each mode |
| `melody.js` | motifs, what is done with them, and `fit()`, which finds the notes that keep a contour and agree with the chords |
| `genres.js` | for each genre its tempo, modes, forms, instruments, effects, and how the band plays each kind of section |
| `band.js` | the players: patterns, chords, bass lines, tunes, fills, swing, human timing |
| `words.js`, `title.js` | nonsense syllables for the optional singer; names for songs |
| `room.js`, `finish.js` | renders songs in pieces, in a worker; a limiter, and a resampler for browsers that insist on another rate |
| `code.js` | a song as one line of text (`trance-fern-bpm138-nodrums`), and finding the same bar in a changed song |
| `page.html` | the page: player, dial, knobs |

Options: `tempo`, `energy`, `key` (0 = C), `mode`, `rich` (triads to ninths), `density` (notes in the tune), `swing`, `length`, `lead`, `chords`, `bass`, `voice` (`clear` or `natural`), `mute` (parts).

- **Every question has its own dice**, named after it (`G('drums')`). Asking for more numbers under an old name changes every song that people have written down, so give a new question a new name.
- **The shape of a tune does not depend on the genre**, so a number has the same title, key and contour in all of them.
- Levels are data, not guesses: patterns say how hard to play, `balance.js` says how loud that ends up.
- A new genre is an entry in `GENRES`, a function that plays it, a rhythm style in `melody.js`, and a run of `calibrate.mjs`.
- The build reads one-line imports only, and takes the engine through `tools/bundle.mjs`, so a faster engine arrives by building again.
