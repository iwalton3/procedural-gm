# Developing

For the overview see the [README](../README.md). This file has the file map and every command. How to write a song is in [COMPOSING.md](COMPOSING.md), and the radio is in [radio/README.md](../radio/README.md).

There is nothing to install: Node runs everything that ships. The tools that measure also use Python with NumPy, and some use ffmpeg, FluidSynth, Chromium or Firefox.

- `dist/index.html` playable page, one file, just open it
- `dist/procedural-gm.sf2` the same sounds baked into a SoundFont (velocity layers and loops included)
- `dist/compare/` the demo tune through this bank, FluidR3 and SGM, and the two sung tunes

| File | What it holds |
|---|---|
| `src/instruments.js`, `src/drums.js` | the sounds. `(key, vel) -> samples`. `drums.js` is the drum machine |
| `src/grand.js` | the acoustic piano: a simulated hammer, strings that share a bridge, and one soundboard for every note |
| `src/solo.js` | violin, viola, cello, double bass, flute, oboe, clarinet, bassoon, trumpet, horn, trombone: every harmonic drawn separately. `note()` for keyboards, `line()` for a whole phrase in one breath |
| `src/struck.js` | harp, pizzicato, glockenspiel, timpani, upright bass, vibraphone |
| `src/kit.js` | the acoustic kit, its room, and `drummer()` for human timing |
| `src/plan.js` | shared by both singers: phonemes to timing, tongue positions and pitch |
| `src/singer.js` | `sing([{ ph: 'D EY', key, t, d }], voice)`, times in seconds. Engine 1: a buzz through resonances (low, high) |
| `src/pulse-voice.js` | engine 2: pulses with a drawn spectrum, Vocaloid-style (pop, natural, idol) |
| `src/mouths.js` | the space of the people: how a mouth moves from sound to sound and how people differ, for the singers of the radio and of the page (table: `radio/v2/people.js`) |
| `src/speak.js` | text to speech: `score(text, { rate, lively, seed })` gives every sound its time and every syllable its height, `utter(phrase, voice, { key, whisper })` makes sound of it |
| `src/reader-rules.js` | what the pages read with: `recited(null, text, { kind, seed, person, rate, lively })` gives phrases for `utter()`, another reading for every seed, by rules (`docs/research/what-the-reader-learned.md`); the mouth is our own (`docs/research/beside.md`, `rims.md`) |
| `talk/tts.js`, `dist/tts.js` | the same for other people's pages, as one squeezed file (`docs/tts.md`); made by `talk/build.mjs` with `tools/squeeze.mjs`, tried by `tools/check-tts.mjs` |
| `src/mouth-model.js` | the small network that moved the mouth until 1 January 2027, instead of `null` above; in no page any more, only for comparisons |
| `src/reader.js`, `src/reader-model.js` | the same by a small network for both, from which the rules were made: `made(READER, text, { kind, seed, person, rate, lively })` (`docs/research/small-reader.md`) |
| `src/reader-move.js` | another mouth for it, off: `made(READER, text, { mover: MOVER })`, with finer movement, breath apart from the folds and small ways of the pitch (`docs/research/voice-shape.md`) |
| `src/read.js`, `src/read-rules.js` | any English text as sounds: common words, spelling rules, stress, numbers. The rules are made by `tools/read-rules.mjs` from CMUdict |
| `src/hiss.js` | consonant and breath noise for both |
| `src/daisy.js`, `src/formula.js` | the sung tunes: words, melody and band part. Song of a Formula is an original, in Japanese |
| `src/moon.js` | Half a Moon, a song of our own for three singers |
| `tools/singers.mjs` | who sings on the page: singers of the radio, asked of `radio/v2/styles.js` at every build, and in which key each tune lies for them. The older voices of the page are `VOICES` in `src/index.js` |
| `src/score.js` | helpers for writing tunes: melodies as text, phrases, rolls, bending the tempo |
| `src/orchestra.js`, `src/night.js`, `src/ballad.js`, `src/prelude.js` | An Orchestra of Nobody (soloists), While You Slept (drum machine and pads), the slow orchestral Song of a Formula, Bach's Prelude in C |
| `src/kernels.c`, `src/kernels.js`, `src/fast.js` | the innermost loops again as WebAssembly, for speed. `tools/kernels.sh` compiles them, `test/fast.test.js` holds them to the JavaScript they stand in for |
| `src/index.js` | bank table (program numbers, levels) and `render(name, key, vel)`, `phrase(name, notes)` |
| `src/sf2.js` | SoundFont writer |
| `src/page.html`, `src/song.js` | the page and demo tune |
| `src/station.js`, `src/club.js`, `src/dance.js`, `src/garage.js` | the sounds of produced songs: studio synths, club synths and kit, and the loud and dark ones (electric bass, clean guitar, chopped break, tuned cowbell, sliding 808, slowed singer) |
| `src/shout.js` | a shout for phonk: nonsense from the bank's own voice, slowed, coarse, cut, the same slice every time |
| `src/shaker.js` | a shaker: beads in a box and a hand that goes forth and back |
| `src/fx.js`, `src/rooms.js` | effects of produced songs: ducking, filters, distortion, echo, glue; a big room, a reversed room, a wavering tape |
| `src/halls.js` | effects that are one computed response: rooms of any shape, a guitar loudspeaker, width for a bass |
| `src/guitars.js` | electric guitars by physics: struck, bowed, never ending, and a cloud of them. Clean, for the amplifiers in `fx.js` |
| `src/places.js` | sounds without a player: bells cast as a song asks, a wire in the wind, what is outside, a room with tones of its own |
| `src/stream.js` | a whole song as a stream of samples, from any position, without Web Audio. For service workers |
| `listening/`, `experiments/reviews/`, `TODO.md`, `HISTORY.md` | our workshop: where the code or the notes point there, that is part of the working copy and not of the public snapshot |
| `listening/` | the blind listening rounds that settled the singer and the studio sounds, and how to make another |
| `radio/` | Numbers station: composes endless new songs in eighteen genres from a seed, and a page that plays them. See `radio/README.md` |
| `radio/site/`, `tools/pages.sh` | what the radio needs as a website: icon, manifest, offline use, a link to the source. The script commits it to the local branch `gh-pages` |
| `songs/<album>/` | the library: `album.json` and one module per song. How to write one is in `docs/COMPOSING.md` |

    tools/all.sh [name...]             render and score against the references (spectrograms land in out/)
    node --test test/bank.test.js      tuning, clipping, loops, on keys across the keyboard. INST=piano for one
    node tools/build.mjs               build the page (reads the scores in out/, so run all.sh first)
    node talk/build.mjs                build the page that reads aloud, talk/dist/talk.html (radio/build.mjs does it too, for the website)
    node tools/check-talk.mjs [address] plays it in headless Chromium: every voice, stop, whisper, an empty text
    node tools/build-sf2.mjs           build the SoundFont
    node --test test/singer.test.js     melody, tuning, no dropouts, drum variants
    node --test test/tied.test.js       a voice that moves as one body (docs/research/movement.md); node experiments/singing/together.mjs measures it
    node tools/page-check.mjs [w] [h] [dark]  plays the built page in headless Chromium: every tune, sliders, solo, stop, clipping
    node tools/library.mjs             build the library for a player: dist/library with index.json, engine.js and one file per song
    node tools/song-check.mjs songs/<album>/<song>.js [--score 0-32]  what ears would tell a composer: clashes, balance, shape, tone
    node tools/tune-check.mjs songs/<album>/<song>.js  sung notes that are not in the chord, and the singer's range
    tools/song-mp3.sh songs/<album>/<song>.js  a song of the library as an mp3
    node --test test/library.test.js test/stream.test.js   the rules every song obeys (ALBUM=name for one album); streaming and jumping
    node tools/vox.mjs [tune]          how loud each singer of the page is, so that they stand over the band as the older voices did (tools/vox.json).
                                       Run it after a change to a singer, before peaks.sh
    tools/peaks.sh                     set how loud each tune plays so that none of them clips (tools/trim.json). Run it after changing a sound
                                       or a tune, then build again
    tools/mp3.sh bright formula         a sung tune as an mp3, exactly as the page plays it
    tools/mp3.sh - prelude [from=to] [secs]  the same for a tune without a singer, optionally with one instrument swapped for another
    tools/listen.sh                    render the singer and see what a speech recognizer hears
    python3 tools/tune.py 45 [pop]     search for a better consonant balance (prints it, changes nothing). Only use a result if the
                                       held-out verse improves too: the last two runs fitted the chorus and made the verse worse
    python3 tools/harmonics.py pop high  harmonic balance and shimmer of one voice against another
    python3 tools/realsing.py; python3 tools/compare_real.py pop natural
                                       our voices against real singers (needs refs/vocalset, see tools/vocalset.py, and out/vow_*.wav
                                       from tools/vowels.mjs). tools/figure.py draws the spectrograms
    python3 tools/weight.py            what changes between soft and full voice in real singers (the `light` setting)
    python3 tools/ess.py W.wav W.json  how loud and how sudden the hissy consonants are
    node tools/kit-hits.mjs; python3 tools/kitcheck.py
                                       the acoustic kit against a real one (tools/fetch-drums.sh gets the recordings).
                                       tools/realdrums.py [velocity|bleed|bloom] shows how the real one behaves
    tools/fetch-drums2.sh; python3 -I tools/realdrums2.py
                                       hats, rides and crashes of two real kits at every strength
    tools/pno.sh grand [piano]         a piano against the Iowa recordings at three strengths: tone, two-stage decay, beating, knock
    tools/solo.sh [name...]            the solo instruments against the Iowa recordings, real > ours. tools/realstruck.py: plucked and struck ones
    node tools/levels.mjs orchestra 0,8,40,72  how loud each part is between those beats, to check a balance without hearing it
    node --test test/solo.test.js      phrases: right notes, no gaps in a slur, repeats separated.  test/tunes.test.js: nobody is given a note they don't have.
                                       test/singers.test.js: who sings on the page, and where a tune lies for them
    node --test test/kit.test.js       what makes the kit acoustic: attack, swell, rattle, timing
    python3 tools/balance.py           loudness of each part next to other soundfonts
    node tools/same-sound.mjs <older version> [names]  the same for every instrument, note by note
    node tools/compare-engine.mjs <older version> <song.js ...>  a change that must not be heard: largest difference and time of whole songs
    node tools/ab.mjs <older version> <song.js> <from> <secs>    a change that should be heard: before and after in one mp3, equally loud
    node tools/profile.mjs <song.js>   where the computing time of a song goes. tools/effort.mjs says how much it is
    node tools/browsers/engine.mjs, tools/browsers/play.mjs  the built demo in Firefox and Chrome: speed of the engine, and playing with little processor time
    node tools/lyrics.mjs <song.js>    the words with their translation, to proofread
    node tools/credits.mjs             the licences of the borrowed pieces against their source pages. tools/credits-list.mjs writes songs/CREDITS.md
    node tools/voice-only.mjs <song.js> <out.wav> [voice] [settings]  the singer alone, to feed these:
                                       tools/phrases.py (phrasing), locked.py (vocoder), noise.py (hiss), fry.py (creak), breaths.py, brighter.py
    node tools/pop.mjs                 vowels that burst after M and N. node tools/colour.mjs <instrument>: a dip that makes notes say a vowel

References are not included. `tools/make_refs.py` renders them from FluidR3 and SGM with FluidSynth. The real-instrument
recordings in `refs/iowa` come from the University of Iowa Musical Instrument Samples. They are measured, never shipped.
The sounds were tuned against these references, so the scores show fit, not proof on unseen data.

`tools/hear.py` uses the wav2vec2 model already in the local Hugging Face cache, offline. The page shows its last result, which is kept in
`tools/heard.json` (percent of letters wrong in Daisy Bell). After changing a singer run `node tools/sing.mjs bright` (and warm, soft, deep), then
`python3 tools/hear.py out/voice_bright.wav out/voice_warm.wav out/voice_soft.wav out/voice_deep.wav`, and write the numbers down there.
Two runs of the same singer with a breath more or less differ by up to 5 points.
The SoundFont is about 410 MB. It has one variant per drum, no singer and no whole phrases; those exist only in the JavaScript.

`VOICES` in `src/index.js` lists the voices; `LAB` is for experiments that are not on the page. `natural` is the pop voice corrected
against real singers and `idol` is the same texture from a smaller throat. On the page these are the earlier voices. The recordings are VocalSet
(Wilkins, Seetharaman, Wahl & Pardo, 2018, CC BY 4.0, doi 10.5281/zenodo.1203819), which is measured here and never shipped.
