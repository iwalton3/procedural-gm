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
    node radio/check-page.mjs [w] [h] [dark] [page]   plays the built page in headless Chromium. `page`: as if no worker could start. SOUND=element before node: through a media element, also for v2/check-page.mjs
    node radio/look.mjs [desk,phone]            pictures at six sizes with every pane open, and what sticks out, overlaps or is squeezed
    node radio/check-touch.mjs                  the tabs and buttons under a finger: while a list is still coasting, with a finger that slides, alone and in a frame like an artifact's
    node radio/check-site.mjs [address]         the website: links to songs, installing, playing without a network, updates
    node radio/shots.mjs                        the pictures in the README and in link previews
    node radio/check-browsers.mjs               the same in Firefox and Chromium, under a content policy like an artifact's, also at 48 kHz
    xvfb-run -a dbus-run-session --config-file=tools/bus.conf -- node radio/check-background.mjs    hidden behind another tab, with the system's media controls. MINUTES=7 for longer
    node radio/measure.mjs <genre> <seed> ['{"length":"short"}']   loudness of every part in every section, tone, computing time
    node radio/check-element.mjs [firefox|chromium]   the way through a media element: what the browser's loudspeaker gets, sample by sample, through changes, pauses and a hidden page (2 min each)
    node --test radio/test/flac.test.js         saved songs: ffmpeg and flac read back every sample, the tags, and the file is what one hears
    node radio/check-save.mjs [firefox|chromium]   "Save this song" while the music plays, and the file that arrives (2 min each). QUOTA=40 as on a slow phone
    node radio/check-give.mjs [firefox|chromium]   the same in an artifact, with a stand-in for the platform: refused once, then handed over as a zip (1 min each)
    node radio/check-live.mjs                   after a release: saves a song from the live site and reads the file
    node radio/check-handover.mjs               an update arrives while somebody listens
    node radio/wav.mjs <folder> <genre> <seed>   a song as a file; tools/spectrogram.py draws a folder of them, with clicks and width
    node radio/pace.mjs <genre,genre>           computing time of whole songs
    node radio/calibrate.mjs [6] [pulse,acid]   sets the level of every instrument in every part, and writes balance.js. Run it after changing an instrument, a pattern or a strength. Name the genres you changed, and all others stay as they are; with `add` behind them, levels that exist stay too and only missing ones are measured

**Two versions live on one page.** Version 1 is everything in this folder: its notes are frozen, and every code without `artist` or `station2` in front belongs to it. Version 2 is `v2/`: artists with tastes, habits, equipment and albums. It takes from version 1 what it does not
change, and may do as it likes, because it owes old songs nothing. Its plans and results: `../docs/research/next.md`.

    tools/tests-v2.sh [pattern]                   all of the tests below side by side, about 80 s. Before a commit: tools/tests-v2.sh 'house|cat'
    node --test radio/v2/test/catalogue.test.js   artists and albums: the rules of all songs, themes that return, names, addresses, stations, and that what the page says about somebody can be found in their songs. PART=1/6 for a sixth
    node --test radio/v2/test/frozen.test.js     links bring what they brought. By hand: node radio/v2/frozen.mjs
    node --test radio/v2/test/signature.test.js   beginnings, ends, figures: what a song says it did, it did
    node --test radio/v2/test/career.test.js      what the page says about albums is measured in the songs
    node --test radio/v2/test/people.test.js      singers and moods; fitted.test.js: words that fit
    node tools/nine-in-ten.mjs                    what nine songs in ten do, and what comes more often than the tables ask for: a list to read, in 15 s. --save before a change, --against after it
    node experiments/form/score.mjs --any 9 --once  tunes as one reads them, with --parts who plays where
    node --test radio/v2/test/breath.test.js      how tunes breathe and songs grow: what the page says is in the notes. throat.test.js: tunes for a throat, and hooks with their own notes
    node --test radio/v2/test/craft.test.js       what a songwriter does on purpose (craft.js): one place changes, the rest stays, and it is true what the song says
    node radio/v2/rules.mjs 40 1/8                the rules of all songs on many albums, in shares. CRAFT='{"hook":"keys"}' for every song that can (craft.js)
    node radio/v2/voices.mjs house,lofi [songs]   how loud the singer is against the band, and the `vox` that would bring it to +5 dB
    node experiments/persona/curve.mjs house      how well two artists can be told apart; shares.mjs: whom a mood belongs to
    node --test radio/v2/test/ways.test.js        songs that begin with a bass riff or a chain of chords
    node --test radio/v2/test/sound.test.js       one song each by artists of 17 genres, rendered: loudness, peaks, balance. TELL=1, SEEDS, GENRE
    node tools/strain.mjs [code ...]             no test, takes minutes: is the singer distorted, does anything clip, does she or the tune stand too far in front of the band or behind it? A link's code (fm-late-n6, or fm-late for its first songs), or none for 192 songs
    node radio/v2/fingerprint.mjs | cmp - radio/v2/fingerprint.txt   artists, albums and stations are who they were
    node radio/v2/older.mjs                      220 songs of the oldest artists are note for note the same (needs the full history)
    node tools/voice-cost.mjs <folder>           what singing costs, percent of a core; compare two folders one after the other
- `tools/check-all.sh`: all of these before something goes on for everybody or into a release, about 15 minutes; `node tools/same-songs.mjs`: four singers sample for sample against the state before
    node radio/v2/check-page.mjs [w] [h] [dark]   version 2 on the built page
    node radio/measure.mjs - fern-3-5             the levels of a song by an artist

| File in `v2/` | What it holds |
|---|---|
| `edition.js` | both versions behind one door, for the page: codes, stations, songs. What a code says first tells what it is |
| `catalogue.js` | who there is and what they made: `somebody('fern')`, `disc('fern', 3)`, `piece('fern', 3, 5)`, `track('rainy', 12)`. Everything is computed from its address, nothing is composed for it |
| `dial.js` | a station that is somebody, `fm-rainy-n12`: genres, mood, bands it comes back to, order, kinds and knobs; see `docs/research/station.md` |
| `stories.js` | what a singer sings about: situations, pairs of lines, a chorus that belongs to its title; see `docs/research/lyrics.md` |
| `dynamics.js` | players who play loud and soft, a pass over finished notes; see `docs/research/loud.md` |
| `instruments.js` | the last hand on the instruments of a finished song: what never repeats, and new shakers and pads that wait for ears; see `docs/research/instruments.md` |
| `names.js` | what artists are called. The name is the seed: typing it finds them, and a name that nobody has is somebody new. Every name that can be drawn has a short code, `by-94xdm-3-5`, worked out from its words and back; a made-up one is its own code, `band-my-cat-3-5`. `artist-fern-3-5` and `station2-rainy` are the older kind, given out until 2026-12-27: they still find what they found (`fingerprint.mjs` proves it), new ones are `by-`, `band-` and `radio-` |
| `career.js` | what becomes of an artist, and where they live. `NEWER`: genres that came later. Only people who are found by name live there, so nobody else ever moves. `LATEST`: genres after those, whose people have names of a kind that is new (`names.js`), so nobody moves at all; add one there, with its neighbours. `HELD`: those that no page knows yet; `WORKSHOP=1` before node, or `node radio/build.mjs workshop`, has them |
| `artist.js` | `artist(seed)`: name, taste, habits, equipment, albums, as plain data; `player()` loads the dice of a song with it |
| `signature.js` | what one recognises somebody by: their figure, how they begin and end, mix, chord move, tempo. A favourite answer to each question, and one budget of pull |
| `career.js` | the genre they live in, and albums that follow from each other: a rushed first one, another genre, a quiet one, remixes, a return |
| `temper.js`, `uneasy.js` | the mood they inhabit and where it goes; what is not as it should be in an uneasy song |
| `breath.js` | how a tune breathes: seven ways to deal busy and quiet bars over eight, and small notes that lead into a phrase. By dice, for artists found by name. `globalThis.BREATH = false` for how it was: `../docs/research/form.md` |
| `rise.js` | how a song grows: something is kept for the last chorus, or nothing is, or everybody is there at once, or they come in or leave one after the other. `globalThis.RISE` |
| `throat.js` | tunes for somebody who sings. Off until a blind pair says so, `globalThis.THROAT = true` |
| `turns.js` | what keeps a song from repeating itself: something new in the last chorus, and a second verse that is not the first one again. By dice, and only for artists found by name |
| `craft.js` | what a songwriter does on purpose with a tune that is written: a note that leans, a hook that returns, a last chorus, chords beside the bar line. By dice, two songs in three have nothing of it. `globalThis.CRAFT = false` for none: `../docs/research/try-tunes.md` |
| `singers.js`, `lyrics.js`, `language.js`, `spoken.js`, `rude.js` | who sings and how. On in the page until a listener chooses only women, only men or nobody (`singers()` in `edition.js`, buttons in the Station pane), off everywhere else; codes then end in `-women`, `-men` or `-inst`; words for a tune that is written; a language for whoever has one; how the words of all titles are said; what no invented word may sound like |
| `fitted.js` | what singers sing: words that fit the tune (`../../docs/research/try-words.md`). `lyrics.js` is the older way, to compare with |
| `plans.js` | more plans (which parts follow each other, and how many bars each has) for artists who are found by name, and dice that make a part longer or shorter ([docs](../docs/research/plans.md)) |
| `record.js` | `record(seed, { artist })`: an album with a shape, moods, keys, a theme, names. Also covers: `heard(song)` takes tune, verse and chords from the finished original, because a third of the songs never use the motif of their own dice |
| `ways.js` | what a song can begin with besides a motif |
| `players.js` | `played(song)`, the last step: strings and hammer-ons for clean guitars (`../hands.js`), bow marks, one vibraphone motor, a pedal and answering strings for a piano that is alone. Each was chosen in blind listening |
| `compose.js`, `melody.js`, `theory.js`, `cast.js` | as in version 1, with hooks for the above. Without `who`, `compose()` still writes the songs of version 1 |
| `genres.js` | the genres of version 1, and those written anew. `classic`: what version 1 writes, as one kind of song among the new ones, in the six genres where it won or tied in blind listening |
| `scenes.js` | the place where an ambient artist lives: six of them, and what each leans towards. `../../docs/research/v2-ambient.md` |
| `citypop.js`, `studio.js` | city pop and fusion: five kinds of song (`boogie`, `midnight`, `seaside`, `fusion`, `slow`), and their players: slapped bass, guitar in sixteenths, two horns, a band that stops together. `../../docs/research/v2-citypop.md` |
| `phonk.js` | phonk written anew: four kinds of song (`drive`, `tape`, `night`, `club`). `../../docs/research/v2-phonk.md` |
| `hard.js` | hardstyle and hardcore: five kinds of song around a kick that is the bass (`offbeat`, `anthem`, `raw`, `happy`, `hammer`). Its sounds: `../src/hard.js`, why: `../docs/research/v2-hard.md`. |
| `jtrance.js`, `takes.js` | a pop song in the clothes of trance: three kinds (`sky`, `engine`, `dusk`), a synthesizer whose hook is made of the singer's motif, a build that is sung; and what is done with a singer's takes: a second voice, throws into the echo, songs where she sings quietly at the side and a synthesizer is in front. `../../docs/research/v2-jtrance.md` |
| `altrock.js`, `riffs.js` | alternative rock: `burst`, `jangle`, `twinkle` and `seven`, `slack`, `highway`; riffs and tapped figures invented for a guitar neck that exists. `../../docs/research/v2-altrock.md`, `experiments/altrock/` (`tabs.mjs` prints riffs, `who.mjs` asks who is in front) |
| `lofi.js` | lofi hip-hop: a record that goes round, six kinds of song. Its sounds: `../src/dusty.js`, why: `../docs/research/v2-lofi.md`, test: `test/lofi.test.js` |

- **Version 2 is frozen too, since 30 December 2026.** Whatever a code brings, it brings for good: who plays, titles, notes, chords, words, form, and the order of a station. `v2/frozen.mjs` holds 177 links to that (`v2/frozen.json`, `v2/test/frozen.test.js`), as `station.test.js` does for version 1. Sound may still get better: instruments, voices, levels, rooms, how a word is pronounced. A new genre, plan, word, name or habit changes what the dice of old codes find, so it needs a new kind of code beside `fm`, as `fm` came beside `radio`. Never make the test pass with `write`.
- **A new word in `WORLDS` (record.js) needs its sounds in `spoken.js`**, or nobody can sing the titles it is in. `test/people.test.js` says which are missing.
- **`who.steady`** leaves out changes of tempo and hurry: for tests that count beats, and for whatever listens to a song to play it again. `unsigned(options)` leaves out everything that belongs to a person.
- **A trait gets dice of its own name** in `artist.js`, so a new one leaves the others alone. What the page claims about somebody must be measurable in the finished songs (`TASTE` in `catalogue.js`).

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
| `flac.js` | FLAC: single frames for `element.js`, and `FlacFile`, a song as a file with tags, packed piece by piece |
| `zip.js` | one file in a zip, for saved songs in an artifact |
| `element.js` | the part of an AudioContext that the page uses, played by an `<audio>` element: mixes a little ahead, packs FLAC into MP4, appends it to a MediaSource. For Firefox on Android only |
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
- **The notes of all 18 genres are frozen** (since 2026-12-26). Instruments, levels and effects may still get better, as long as the music stays what it is. New composing goes into `v2/`.
- **New genres are a new batch** in `station.js`, with the next letter (c), up to seven at once. They go in between the old songs, so every old number stays, and a station without them is the old station. Never add to a batch that is out.
- **A filter never renumbers.** Song 12 of a station is song 12 whatever is on the air, and a number in a code wins over its filter.
- **Background on Android** (Chrome): a page lives on, with controls on the lock screen, only while a media element plays a file longer than 5 seconds. Web Audio alone or a `MediaStream` does not count, so an inaudible hum runs beside the music, and pausing either pauses both. Built for the browser; not tried inside the app of claude.ai.
- **Firefox on Android crackles with Web Audio**, even with one oscillator (Mozilla bug 2087144, since version 151: every graph gets a buffer of 6 ms, whatever `latencyHint` says; it is not our computing speed), so there the page plays through a media element (`element.js`); every other browser takes the graph. `?sound=element` or `?sound=graph` in the address, or a global `SOUND`, decides it for any browser; the Details pane says which way it goes. `currentTime` is then what one hears, and `ctx.edge`, .6 s later, the first moment that can still be changed: whatever starts a sound must start behind that. On a real phone it plays clean in the foreground (30 December 2026). In the background Firefox still runs dry; for listening with the screen off, Chrome is the browser to use.
- **A song that is saved comes after the music**: it is one more job of the room (`do: 'save'`), with the last rank, so what plays waits for one piece of it at most. A worker of its own would be faster, but take half of a slow phone away from the music and another 96 MB. The file is what the player gets, sample by sample, in the same browser; between browsers and Node some instruments come out with other waveforms at the same loudness, so compare files made in one place.
- **In an artifact the song comes in a zip** (`zip.js`). The frame there ignores downloads without a word; the platform's capability `downloads`, declared on the artifact, hands files over if the viewer agrees, and takes `zip`, `mp3` and `m4a`, but neither `flac` nor `wav` (30 December 2026). It wants a click for each file, so a finished song waits behind "Keep the file". Viewers from outside the owner's organization never get it; they are told of the website.
- **A pump that stops is a gap.** While the page is busy, nothing is written for the element. So `unready()` stands before everything that composes, and the page writes further ahead when it was busy for longer.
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
