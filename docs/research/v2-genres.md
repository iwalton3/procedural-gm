# Writing genres anew for version 2 (started 2026-12-26, night)

Version 1 is frozen: the notes of all 18 genres stay, only instruments and mixing may get better there. Version 2 (`radio/v2/`, read `radio/README.md` first) may compose as it likes. Izzie said of every genre what is missing; their words are in `TODO.md`,
section "Izzie on the genres of v1, and the second round". The strongest genres (synth pop, dance pop, trance, easy listening, liquid, arcade, acid) are not touched now.

| branch | genres |
|---|---|
| `v2-lofi` | lofi hip-hop |
| `v2-rock` | post rock, shoegaze |
| `v2-breakcore` | breakcore |
| `v2-phonk` | phonk, also its singer and its space in version 1 |
| `v2-house` | house, sovietwave |
| `v2-ambient` | ambient, pulse |

## Rules

1. Only your genres. Each has one new file, `radio/v2/<genre>.js`, that exports an entry like those in `radio/genres*.js`, and one line in `radio/v2/genres.js`. What an entry can have is written there. Start from the old one, keep what is good (Izzie says what), change what is not.
   Rhythms, `CAST` rows and chords are registered from your own file, so nobody has to edit the same lines. If you need a hook in another file of `radio/v2/`, make it small and general, and list it in your report. New sounds go into a new file in `src/`, or are reached through `how`. Approved sounds do not change in themselves.
   Version 1 and `src/` without your new names stay as they are, to the last sample: `node radio/same-songs.mjs <main checkout> 60 2`.
2. No samples, no dependencies, nothing installed. Own tunes and words. No real artists, songs or labels in names, on the page or in code comments; the notes in `docs/research` may name sources. No singer's voice as a model, ever, not even to compare with. No names of people or local paths in `src/` or `radio/`: comments there reach the public page.
3. Nobody here can hear. Do not write that something sounds good. Izzie's words come first, then what makers and listeners say about the genre, then measurements against free recordings in `refs/genres/<genre>/` (measure them, never copy from them; no audio leaves that folder). The tool for that is being made on
   branch `try-ear`: `tools/ear/` and `docs/research/ear.md`, whose section on your genre says what is most different between ours and real ones. You will be told when it is ready; begin without it. A number is a hint, not a goal: closing every gap gives the average song, and Izzie wants songs that differ.
4. Variety comes from having several kinds of song, not from one better kind: use `feels` for two to five kinds, each with an arrangement of its own. Who begins, who stops, what the climax is made of and how it ends may differ between them. Songs by different artists and with different roles on an album (slow centre, single, climb, farewell) should profit from that.
5. Music that is alive: what happens between the notes counts. Use what is there and nobody uses yet: marks on phrases (`src/touch.js`: `>` `.` `<` `o` and others, see `docs/research/try-breath.md`), `note.open` and `note.stop` for cymbals, `song.foot` for solo piano (`docs/research/try-memory.md`), shapes for guitars
   (`src/frets.js`, `radio/hands.js`, `docs/research/try-hands.md`), `n.arm`, computed rooms (`src/halls.js`), chops, `chained` moods (`rec.mood`). But if a thing is only one of the options on Izzie's listening page (hand shapes on guitars, tongued trumpets, answering piano strings), do not make a genre depend on it: a switch in one place.
6. It has to keep up on a phone: under 6% of real time on this computer when it is quiet, and composing under 60 ms.

## Tests

`node --test radio/v2/test/catalogue.test.js` (`PART=1/6`), `GENRE=<yours> SEEDS=4 node --test radio/v2/test/sound.test.js`, `node radio/v2/levels.mjs <genre> 12` for `levels`, `radio/test/told.test.js` and `station.test.js` (version 1), and a test of your own in `radio/v2/test/<genre>.test.js` that every sentence of "What it did" is true, for 30 songs at least.
`node radio/build.mjs` must still work (it refuses imports over several lines).

## What each leaves behind, committed on its branch

- The genre, its test, and `docs/research/v2-<genre>.md`, at most a page and a half per genre: what the genre lives from, with sources; what was missing in ours; what was built; what failed; what to ask Izzie.
- `listening/v2-<genre>/make.mjs` and `clips.json`, as in `docs/research/next.md` (questions that a listener can answer, three groups at most per genre, always with version 1 among them, 20 to 40 seconds a clip, equally loud, neutral file names).
