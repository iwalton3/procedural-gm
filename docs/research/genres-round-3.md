# Writing three new genres for version 2 (started 2026-12-27)

Three agents, one genre each. The study behind it: `docs/research/next-genres.md`. How it was done last time, and rules that still hold: `docs/research/v2-genres.md` (rules 1 to 6, "Tests", "What each leaves behind"). Where the two differ, this page counts.

| branch | key | title | file |
|---|---|---|---|
| `v2-altrock` | `altrock` | Alternative rock | `radio/v2/altrock.js` |
| `v2-citypop` | `citypop` | City pop | `radio/v2/citypop.js` |
| `v2-hard` | `hard` | Hardstyle | `radio/v2/hard.js` |

## What Izzie has said, and what it means here
- "It would be a mistake to choose one specific formula." Three to five kinds of song (`feels`) that differ in who plays, how it is built and where the tune is. Not everything in one song; every trick is a matter of dice, and some songs have none.
- Synthesizers and drum machines stay the same sound within a song, "computer music"-like. Acoustic instruments vary from stroke to stroke.
- A faked human touch on machines, an extra random note, a tune that floats without a shape, "elevator music", "that generic kind of EDM sense" were all complaints. A tune that says something, comes back and can be hummed was praised.
- Singers are switched off. Every kind has to work without one: nobody should ask who is missing.
- Approved sounds are never changed in themselves. New sounds are new names, or new settings whose default is the old sound bit for bit (`node tools/same-bank.mjs <older checkout> part/of`).

## New this time
- **Version 2 only.** Version 1, its stations, its page entries and `radio/same-songs.mjs` stay as they are.
- **Nobody moves house.** The genre can be composed (`compose({ genre: 'altrock', seed })` of `radio/v2/compose.js`) and is listed in `radio/v2/genres.js`, but no artist lives there yet and no existing artist, album or station changes. Print a fingerprint of 200 artists with their first albums before and after. Who lives there, colours, stations and the page: the integration, not you. In your report list what the integration needs from your genre (neighbours for `NEXT` in `career.js`, a colour, how common it should be).
- A file that all three have to touch (`genres.js`, `cast.js`, `radio/build.mjs`, `tools/bundle.mjs`, `src/index.js`) gets one line or one short row from each, nothing reordered.
- The riskiest thing first. Make the cheapest test named in the study before the rest, look at it with numbers, and say in your report what it showed.

## Done means
1. The genre with its kinds, a test of its own (what it says it did is true, 30 songs at least), and the tests named in `v2-genres.md` pass; `tools/tests-v2.sh` passes (repeat tests of computing time alone before you believe a failure).
2. `check()` of `radio/rules.mjs` finds no problems in 60 songs of the genre (`radio/v2/test/ways.test.js` shows how it is called); under 6% of real time when the computer is quiet; composing under 60 ms.
3. `docs/research/v2-<key>.md`: a page and a half at most.
4. `listening/v2-<key>/make.mjs` and `clips.json`: at most three groups, two to four clips of 20 to 40 seconds, equally loud, neutral file names, a question that a listener can answer. One group is always: one clip of each kind, "which would you leave on?". Render them once to check; mp3 files are not committed.
