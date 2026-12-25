# Numbers station

A radio that composes every song from a number and plays it with the instruments of `../src/`. One page, no recordings, no dependencies.

    node radio/build.mjs                        builds radio/dist/radio.html (open it in a browser) and out/site/, the same page as a website
    tools/pages.sh                              commits out/site/ to the local branch gh-pages: https://iwalton3.github.io/procedural-gm/ once that is pushed
    node --test radio/test/compose.test.js      what is true of every song: rules, chords under the tune, no rubbing half steps, ten numbers are ten songs. SEEDS=100 GENRE=trance
    node --test radio/test/sound.test.js        whole songs rendered: balance, peaks, silence, computing time (about a minute)
    node --test radio/test/station.test.js      codes that people have saved bring the same songs back
    node --test radio/test/told.test.js         what "What it did" says about a song is true: Morse code, order of entry, number of slides
    node radio/same-songs.mjs <older version> [songs] [seconds]   old genres against an older checkout: notes, levels, effects, and with seconds the sound too. Run it with 1000 songs before a new batch goes out
    node radio/same-songs.mjs <older version> 60 tune   the same, but only the notes: who plays them may differ
    node radio/who-plays.mjs [songs] [genres]   how often a genre uses which instrument, and how many notes are struck bars and bells
    python3 tools/prints.py                     after a change on purpose: new fingerprints for station.test.js. Refuses if the notes of a frozen genre moved
    node radio/tone.mjs house,phonk [seeds] [parts]   the last chorus against other genres: loudness to the ear and energy by band
    node radio/space.mjs phonk [seeds] [role]   how far away and how wide every part is: room against sound in dB, and how alike left and right are by band (1 a point, 0 all around, below 0 hollow)
    node radio/fuzz.mjs [seconds] [threads]     composes random numbers, looking for one that throws or never ends
    node radio/check-page.mjs [w] [h] [dark] [page]   plays the built page in headless Chromium. `page`: as if no worker could start
    node radio/look.mjs [desk,phone]            pictures at six sizes with every pane open, and what sticks out, overlaps or is squeezed
    node radio/check-touch.mjs                  the tabs and buttons under a finger: while a list is still coasting, with a finger that slides, alone and in a frame like an artifact's
    node radio/check-site.mjs [address]         the website: links to songs, installing, playing without a network, updates
    node radio/shots.mjs                        the pictures in the README and in link previews
    node radio/check-browsers.mjs               the same in Firefox and Chromium, under a content policy like an artifact's, also at 48 kHz
    xvfb-run -a dbus-run-session --config-file=tools/bus.conf -- node radio/check-background.mjs    hidden behind another tab, with the system's media controls. MINUTES=7 for longer
    node radio/measure.mjs <genre> <seed> ['{"length":"short"}']   loudness of every part in every section, tone, computing time
    node radio/check-handover.mjs               an update arrives while somebody listens
    node radio/wav.mjs <folder> <genre> <seed>   a song as a file; tools/spectrogram.py draws a folder of them, with clicks and width
    node radio/pace.mjs <genre,genre>           computing time of whole songs
    node radio/calibrate.mjs [6] [pulse,acid]   sets the level of every instrument in every part, and writes balance.js. Run it after changing an instrument, a pattern or a strength. Name the genres you changed, and all others stay as they are; with `add` behind them, levels that exist stay too and only missing ones are measured

| File | What it holds |
|---|---|
| `compose.js` | `compose({ seed, genre, ...options })` -> a song for `src/stream.js`, and `info` about what was done. A pure function |
| `theory.js`, `harmony.js` | chords by number (`6m7`, `b7/1`), voice leading, dice; the progressions of each mode |
| `melody.js` | motifs, what is done with them, and `fit()`, which finds the notes that keep a contour and agree with the chords |
| `genres.js` | for each genre its tempo, modes, forms, instruments, effects, and how the band plays each kind of section |
| `genres2.js` | the same for the genres that came later: anime openings, ambient, pulse music, acid techno. Their `play()` returns sentences for "What it did" |
| `genres3.js` | the second batch: house, sovietwave, breakcore, phonk, post rock, shoegaze, witch house |
| `desk.js` | what the genres share: a few patterns, filters that follow the form, the effects every electronic song starts from |
| `guitars.js` | hands on electric guitars: chords as shapes on six strings, strokes of several players, each through an amplifier of their own, and the tremolo arm |
| `cast.js` | who plays: after a song is written, hands parts to other instruments and deals each song its drum machine and the settings of its synthesizers. The notes stay |
| `band.js` | the players: patterns, chords, bass lines, tunes, fills, swing, human timing |
| `words.js`, `title.js` | nonsense syllables for the optional singer; names for songs |
| `room.js`, `finish.js` | renders songs in pieces, in a worker; a limiter, and a resampler for browsers that insist on another rate |
| `station.js` | a station: one word that holds an endless, numbered playlist. New genres are slotted in with a letter: 12, 12a, 13 |
| `code.js` | a song as one line of text (`trance-fern-bpm138-nodrums`), a station too (`station-rainy-easy-lofi-n12`), and finding the same bar in a changed song |
| `page.html` | the page: player, dial, and a pane with playlist, knobs, station and details |
| `site/` | what only the website has: icon, manifest, service worker, link previews, a link to the source |

Options: `tempo`, `energy`, `key` (0 = C), `mode`, `rich` (triads to ninths), `density` (notes in the tune), `swing`, `length`, `lead`, `chords`, `bass`, `voice` (`clear` or `natural`), `mute` (parts).

- **Every question has its own dice**, named after it (`G('drums')`). Asking for more numbers under an old name changes every song that people have written down, so give a new question a new name.
- **People save codes.** `station.test.js` holds fingerprints of songs and stations. GIST is what a song says (when every note begins, its part, its pitch class) and is frozen for the first eleven genres. NOTES and DESK are who plays it and how it is mixed; those may change on purpose.
- **Instruments change in `cast.js`, never in the lists `lead`, `verse`, `other`, `chords`, `bass` of an older genre**: the composer fits a tune to the range of its instrument, so another list means other notes. Casting happens after the notes are written.
- **A sound that dies away after each stroke sounds like a mallet**, also when it is a synthesizer: the old `square` has lost 23 dB after half a second. Leads need to hold and move.
- **Settings per song** (`song.how`): `rack` takes a whole drum machine from `machine()`, the patches of `src/analog.js` take knobs, the break takes speed, squash and treble.
- **A genre can set instruments itself** with `B.how.axe = { long: 1.5 }`; what `cast()` deals for the same instrument is added to it. A note with `desk: 'claps'` has its own place on the effects desk, but then needs its own `drive` and `send` there too.
- **Two guitars need two performances.** The same note twice with a delay is heard as one guitar at one side, and in mono it is hollow. `strokes()` gives every hand its own timing, takes and amplifier.
- **Width: never below 0.** `wide` over 1 makes synths that are already wide hollow, and does nothing for a sound without width. For that there is `side`, which leaves the middle as it was. Check with `space.mjs`.
- **Not frozen yet: the seven genres of batch b** (`genres3.js`). Their songs may still change, so renew their fingerprints when they do. Their numbers stay. Of everything older the notes are frozen.
- **New genres are a new batch** in `station.js`, with the next letter (c), up to seven at once. They go in between the old songs, so every old number stays, and a station without them is the old station. Never add to a batch that is out.
- **A filter never renumbers.** Song 12 of a station is song 12 whatever is on the air, and a number in a code wins over its filter.
- **Background on Android** (Chrome): a page lives on, with controls on the lock screen, only while a media element plays a file longer than 5 seconds. Web Audio alone or a `MediaStream` does not count, so an inaudible hum runs beside the music, and pausing either pauses both. Built for the browser; not tried inside the app of claude.ai.
- **Never read `outputLatency` (or `getOutputTimestamp()`) in Firefox.** It waits for the sound process on the page's own thread and sometimes never returns.
- **A seed has the same title and keynote in every genre, but not the same tune.** All genres score the same 160 contours, but the score depends on the rhythm, which is the genre's own, so another one usually wins (same ups and downs in about one pair of genres in five).
- **The page is one screen that never scrolls**, only the pane does. Wide: the pane is beside the player. Narrow: it is a sheet, and the dial shrinks above it, so one sees what a knob does. The two media queries in the style and `beside` in the script must say the same.
- **The dial is the seek bar.** `draw()` leaves out drums and times when it is lower than 170 pixels.
- **Test touch with touches.** `click()` in a script always arrives. A tap while a list is coasting sends no click at all: use `pressed()` for buttons outside the pane, and `check-touch.mjs`.
- **Copy gives a link on the website and a code in a frame**, where the address means nothing to others.
- **The place is written down every 3 seconds** (`remember()`, `numbers.last` in localStorage): an installed app always opens at its plain address, and Android ends apps without telling the page. A link to anything else wins over it.
- **The service worker asks the network first**, so nobody is stuck on an old version, and touches only caches named `numbers-`: other projects live at the same address.
- Levels are data, not guesses: patterns say how hard to play, `balance.js` says how loud that ends up.
- A new genre is an entry in `genres3.js` or a file like it, a function that plays it, a rhythm style in `melody.js`, harmony in `harmony.js`, its places in `calibrate.mjs` and a run of it, a colour in `page.html`, and a batch in `station.js`.
- **Behind a distortion only `out` changes how loud something is**: `balance.js` works before it. Parts that play now and then are measured by their attacks (`sparse`), or they end up far too loud.
- **A bass that is one sine wave makes everything else quiet**: the volume follows what moves the loudspeaker. Check with `tone.mjs`, distort it (`drive.by` over 20) and take the lowest octave down behind that with `eq`.
- **A song that is soft on purpose** (post rock) needs `top` in `calibrate.mjs`, or calibration turns the soft beginning up again.
- **The row `any` in `balance.js` is frozen.** Old songs fall back on it for rare combinations, so a new entry there changes them. Calibrate genres by name, and they get complete rows of their own.
- Seconds of room cost seconds of run-up when somebody jumps into the middle: `space` and `halls` up to 7 s are still quick, see `Desk.memory`. A computed room costs about .25% of real time.
- The build reads one-line imports only, and takes the engine through `tools/bundle.mjs`, so a faster engine arrives by building again.
