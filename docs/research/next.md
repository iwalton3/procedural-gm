# Musicians and artists: six studies (started 2026-12-26)

Another model (Astra) read the source and wrote down where this could go next. It has not heard anything, so its list is ideas, not findings. Its best sentence: improving the
musicians may now be worth more than improving the instruments. These studies try that out. Nothing here is decided: each ends with something to hear, and Izzie's ears decide.

## The studies

| branch | question |
|---|---|
| `try-hands` | A guitarist has six strings and one left hand. What changes when the computer knows where that hand is? |
| `try-memory` | Instruments that remember: piano dampers and pedal, cymbals and hi-hats struck while they still ring, one motor for the whole vibraphone |
| `try-breath` | Bow and breath: how a note starts, joins the next one and ends, chosen from the music |
| `try-artists` | An artist with tastes, habits and equipment of their own. Can a listener tell two of them apart? |
| `try-ways` | Songs that start from something else than a motif: a bass riff, a chord progression, one tiny cell, a sound |
| `try-records` | Albums: a mood that moves, a theme that comes back, roles for the songs, and covers |

## Two versions of the radio (Izzie, 2026-12-26, after the studies had started)

"Since this has the potential to vastly increase musical variety, I think it may make sense to snapshot the radios with a major version number. v1 would compose songs similar to what the radio generates now, and
v2 could do the more elaborate artist and album system. A really cool possible avenue is finding a virtual procedurally generated artist one likes, and going and listening to other albums."

What follows from it:
- **v1 is today's composer, kept as it is** beside the new one. Codes that people saved are v1. Both use the same sound engine, so approved sounds still do not change in themselves. Cost: 279 KB of source, 82 KB compressed.
- **v2 owes the old songs nothing.** It may use dice, notes, chord shapes, forms and numbering of its own. Where a study is better without the old limits, it may show that too, with today's version still there to compare with.
- **The goal of v2 is finding an artist one likes and listening to their other albums.** So artist, album and song each need an address of their own, and any of them must be computable from it alone, at once, without composing the rest.
- Who owns what: `artist(seed)` says who they are, and which albums they made: how many, in what order, the seed of each, and how their taste moves from one to the next. `record(seed, { artist })` says what is on one album, and works without an artist too.

## Checked in the code before starting (2026-12-26)

- `stringOf` in `src/guitars.js` takes the highest open string at or below a key, whatever else is being played. Two notes of one chord on one string: shoegaze 88% of the chords,
  easy listening 54%, lofi 26%, post rock 15% (20 songs each; notes of one part within an eighth of a beat).
- A struck or plucked note is computed once per key, strength and take, and reused (`shelved` in `src/stream.js`), so no note knows what else is ringing. The one exception: a piano
  string struck again ends its old note, worked out from the score in advance.
- The vibraphone's motor starts at a phase that belongs to the key and the take, so the notes of a chord do not swell together.
- `line()` in `src/solo.js` knows two ways to join notes, tongued (or a new bow) and slurred.
- Every genre scores the same 160 contours with one formula, `worth()` in `radio/melody.js`. Drum machines and synthesizers are dealt per song in `radio/cast.js`.
- Already there, though the list asks for it: FM and phase distortion sounds, a string machine (`src/analog.js`), eight families of drum machines with settings per song (`src/rack.js`).

## Rules for all six

1. Read `CLAUDE.md`, `radio/README.md` and the parts of `docs/COMPOSING.md`, `docs/DEVELOPING.md` and `TODO.md` that touch your question.
2. **Without the new thing, everything is as before, to the last sample.** Sounds that Izzie approved stay as they are: a new behaviour has a new name, or is reached only through `song.how`, a new key on
   a note, or a new argument. In the eleven older genres the notes are frozen. Show it: `radio/same-songs.mjs` against the main checkout, and the tests of whatever you touched.
3. No samples, no dependencies, nothing installed. Recordings in `refs/` may be measured, never copied in, also not as tables. No real artists, studios or songs in names, titles or
   texts on a page; sources may be named in the research notes. Own tunes and words only. Never use the voice of a real singer whose style we like, not even to compare with.
4. **Nobody here can hear.** Never write that something sounds good. Say what was measured, and what Izzie should listen for.
5. Try to prove the idea wrong. Smallest version first, then ask whether it can be heard at all in a real song and not only alone. "Not worth building" is as good a result as any other, if it comes with numbers.
6. No changes to `page.html`, `station.js`, `balance.js`, the fingerprints, `TODO.md`, the READMEs or this file. Write down what would have to change there.
7. It has to keep up: a whole song now takes 2 to 5% of real time on a computer, and phones play it too. Measure the cost. The same song at the same position must always give the same samples, also after a jump into
   the middle, so whatever remembers should be worked out from the score, or need only a short run-up.

The three studies of the radio share one optional argument, so that they can be joined later: `compose({ seed, genre, who })`, with `who` plain data. `who.taste` belongs to `try-artists`
(module `radio/artist.js`), `who.way` to `try-ways` (`radio/ways.js`), `who.record` to `try-records` (`radio/record.js`). Hooks in `compose.js` as few and as small as possible. New questions get new dice names; old dice are never asked more often than today.

## What each one leaves behind, committed on its branch

- `docs/research/try-<name>.md`, at most two pages: the answer first; what was tried, with numbers and how to run it again; what failed; what to build, in which order, what it costs and what it could
  break; which of Astra's ideas are not worth it; the open questions that only ears can answer.
- `experiments/<name>/`: the scripts behind the numbers.
- `listening/try-<name>/make.mjs`, which writes `audio/*.mp3` (ignored by git), and `listening/try-<name>/clips.json`:
  `[{ "id", "title", "question", "listen": "one or two specific things to listen for", "clips": [{ "file", "what": "what it really is, shown only after the answer" }] }]`.
  At most four groups of two or three clips (the artists' sorting test may have six), 10 to 30 seconds each, 192 kbit/s, equally loud (as in `listening/gaze/make.mjs`), real music and not single notes, always with today's version among them, in an order that gives nothing away.
  File names must not say which is which. Look at a spectrogram and check for clicks and peaks before calling a clip done.

## What Izzie chose (2026-12-26, answers in `TODO.md`)

Built into version 2 in `radio/v2/players.js`: strings for the notes as written (not the shapes), hammer-ons in tunes, bow marks for solo strings, answering strings at .2, one motor. The bow's scrape was grainy: it was 6 to 8 dB
stronger than on recordings in the first 20 ms and came at once, now it follows them within 2 dB, and so does the start of a short note. Ways: `riff` in 20% of the house songs (43% before), `voices` in 31% of the lofi songs (none before).
Left out: tongued brass (the slurred trumpet had "more dynamics and breath", against every number here), shapes, short notes for a light mood. Artists are hard to tell apart without a singer.

## Results (before anybody had listened)

| branch, commit | answer | build | drop |
|---|---|---|---|
| `try-memory` `bc65740` | Little is worth it. Hardly anything is audible through a band. | marks for v2: `note.open` (hi-hat), `note.stop` (hand on a cymbal), `song.foot` (pedal, solo piano); buzz roll of three touches per stroke. Only if the clips win: answering strings in solo piano (cost about 1.6 times), one motor for the vibraphone | half pedal, imperfect dampers, key and pedal noise, crash that remembers |
| `try-ways` `944f234` | Variety comes from having several ways. House 65 -> 105, synth pop 55 -> 105, post rock 47 -> 59, lofi 65 -> 71 (100 = two songs of any two genres). Today the bass plays the root under 83-100% of new chords. | `riff` with three arrangements, then `voices` (a chain of chords, the moving voice is the tune), then `open` and `seven` as habits | `cell`, unless Izzie likes it |
| `try-breath` `a42b06e` | The gap is how notes join, not tone. Real trumpet dips 14-20 dB between notes, ours 2. | planner `touch(song)` and marks on phrase notes for brass and reeds; composer writes `>` `.` `<` `o` as part of the motif | flute, clarinet register break, playing near the bridge |
| `try-records` `891ee72` | An album can be planned in 1 ms. A theme comes back recognisably only as eight bars as they sounded, with chords chosen to suit (right theme closest of 101 in 90% of albums). Covers work in 306 genre pairs. | theme and covers, album plan, `light` (mood), varied skeletons and names | ten moods, covers in acid, pulse and post rock |
| `try-hands` `2785ecf` | Strings for frozen notes: hardly worth it. Shapes chosen by the hand (v2): yes, 4.2 dB change in post rock. In easy listening and lofi every chord is playable, only the choice of string was wrong. | shapes with tuning or capo as an artist's trait (140-280 ms per song: too slow for a phone yet); slides and hammer-ons if Izzie prefers them | damped strings, strings in v1 |
| `try-artists` `cf7d4b0` | Two artists can be told apart by a program: right piles of 3 + 3 songs in 91% (synth pop), 81% (lofi), 68% (all genres, notes only), chance 10%. Taste and habits carry it, equipment least. Their songs still differ (.91 across albums, 1.00 for any two songs of today). | taste and habits, then name, album and "more by" on the page, then albums; one signature lead | defects of instruments, unresolved endings, a setting for surprise |

Two faults found in v1: a sentence in "What it did" (fixed in `d81d32b`), the order of entry in 13 of 400 house songs (fixed too), and in major or lydian with richness set by hand 29 of 1,200 songs break the half-step limit of the tests (open).
