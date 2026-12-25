# Numbers station

A radio that composes every song from a number and plays it with the instruments of `../src/`. One page, no recordings, no dependencies.

    node radio/build.mjs                        builds radio/dist/radio.html. Open it in a browser
    node --test radio/test/compose.test.js      what is true of every song: rules, chords under the tune, no rubbing half steps, ten numbers are ten songs. SEEDS=100 GENRE=trance
    node --test radio/test/sound.test.js        whole songs rendered: balance, peaks, silence, computing time (about a minute)
    node --test radio/test/station.test.js      codes that people have saved bring the same songs back
    node radio/fuzz.mjs [seconds] [threads]     composes random numbers, looking for one that throws or never ends
    node radio/check-page.mjs [w] [h] [dark] [page]   plays the built page in headless Chromium. `page`: as if no worker could start
    node radio/check-browsers.mjs               the same in Firefox and Chromium, under a content policy like an artifact's, also at 48 kHz
    xvfb-run -a dbus-run-session --config-file=tools/bus.conf -- node radio/check-background.mjs    hidden behind another tab, with the system's media controls. MINUTES=7 for longer
    node radio/measure.mjs <genre> <seed> ['{"length":"short"}']   loudness of every part in every section, tone, computing time
    node radio/calibrate.mjs [6] [pulse,acid]   sets the level of every instrument in every part, and writes balance.js. Run it after changing an instrument, a pattern or a strength. Name the genres you changed, and all others stay as they are

| File | What it holds |
|---|---|
| `compose.js` | `compose({ seed, genre, ...options })` -> a song for `src/stream.js`, and `info` about what was done. A pure function |
| `theory.js`, `harmony.js` | chords by number (`6m7`, `b7/1`), voice leading, dice; the progressions of each mode |
| `melody.js` | motifs, what is done with them, and `fit()`, which finds the notes that keep a contour and agree with the chords |
| `genres.js` | for each genre its tempo, modes, forms, instruments, effects, and how the band plays each kind of section |
| `genres2.js` | the same for the genres that came later: anime openings, ambient, pulse music, acid techno. Their `play()` returns sentences for "What it did" |
| `desk.js` | what the genres share: a few patterns, filters that follow the form, the effects every electronic song starts from |
| `band.js` | the players: patterns, chords, bass lines, tunes, fills, swing, human timing |
| `words.js`, `title.js` | nonsense syllables for the optional singer; names for songs |
| `room.js`, `finish.js` | renders songs in pieces, in a worker; a limiter, and a resampler for browsers that insist on another rate |
| `station.js` | a station: one word that holds an endless, numbered playlist. New genres are slotted in with a letter: 12, 12a, 13 |
| `code.js` | a song as one line of text (`trance-fern-bpm138-nodrums`), a station too (`station-rainy-easy-lofi-n12`), and finding the same bar in a changed song |
| `page.html` | the page: player, dial, knobs |

Options: `tempo`, `energy`, `key` (0 = C), `mode`, `rich` (triads to ninths), `density` (notes in the tune), `swing`, `length`, `lead`, `chords`, `bass`, `voice` (`clear` or `natural`), `mute` (parts).

- **Every question has its own dice**, named after it (`G('drums')`). Asking for more numbers under an old name changes every song that people have written down, so give a new question a new name.
- **People save codes.** `station.test.js` holds fingerprints of songs and stations. When it fails, a change to the composer has altered songs that somebody wrote down: ask the dice under a new name and keep the old way for the old question, or decide on purpose to break them.
- **New genres are a new batch** in `station.js`, with the next letter (b), up to seven at once. They go in between the old songs, so every old number stays, and a station without them is the old station. Never add to a batch that is out.
- **A filter never renumbers.** Song 12 of a station is song 12 whatever is on the air, and a number in a code wins over its filter.
- **Background on Android** (Chrome): a page lives on, with controls on the lock screen, only while a media element plays a file longer than 5 seconds. Web Audio alone or a `MediaStream` does not count, so an inaudible hum runs beside the music, and pausing either pauses both. Built for the browser; not tried inside the app of claude.ai.
- **Never read `outputLatency` (or `getOutputTimestamp()`) in Firefox.** It waits for the sound process on the page's own thread and sometimes never returns.
- **The shape of a tune does not depend on the genre**, so a number has the same title, key and contour in all of them.
- Levels are data, not guesses: patterns say how hard to play, `balance.js` says how loud that ends up.
- A new genre is an entry in `genres2.js`, a function that plays it, a rhythm style in `melody.js`, harmony in `harmony.js`, its places in `calibrate.mjs` and a run of it, a colour in `page.html`, and a batch in `station.js`.
- **Behind a distortion only `out` changes how loud something is**: `balance.js` works before it. Parts that play now and then are measured by their attacks (`sparse`), or they end up far too loud.
- The build reads one-line imports only, and takes the engine through `tools/bundle.mjs`, so a faster engine arrives by building again.
