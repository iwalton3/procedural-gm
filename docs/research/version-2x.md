# Version 2.x: new bands beside the old ones

1 January 2027, a proposal. Nothing of it is built, and nobody has heard the ideas in it yet.

Izzie: "v2's invariant is artist identity and "deliberate" composition is frozen. There's nothing that says we can't expand the namespace or add more songs/artists/genres to the radio. Consider that a "v2.x" option, similar to how v1.x was implemented."

## Is it worth it?
Two studies of the same night asked what our tunes cannot do ([melodies we cannot make](melodies-we-cannot-make.md)) and what they do too often ([what we overdo](what-we-overdo.md)); a model from elsewhere read the public code for the same question. They agree on more than was expected:

- **No version 3.** All three say so, for different reasons. A genre may already hand over finished notes, and 160 of 160 trial songs made like that had no technical fault.
- **One thing stands behind most of it:** a motif has 4 to 7 notes in two bars, in every style but J-trance. So all bands speak in the same short sentences, hardly one runs, and a tune does not tell which genre it belongs to (drums 96%, tunes 37%).
- **The second:** nearly every phrase comes to rest on the first beat of bar eight.

## What stays as it is
- A band that exists keeps every album, title, note and word. A number of a station keeps its song: `fm-rainy-n12` is the same for good.
- **Not the way J-trance came in.** It takes the place of another genre in some stations (`LATEST` in `radio/v2/dial.js`). Before the freeze that was fine; done again, it would change what old stations play.

## Where new songs stand
As in version 1 (`LATER` in `radio/station.js`): between the old numbers, with a letter. After song 12 comes 12a, then 13. Not after every one, or an old station is half new: after every fourth or so, by dice of its own, so that old and new can be told apart in the list. A station tuned to genres gets only new songs of those genres.

## Who plays them
Bands with a new kind of name. There is room for two more kinds (`NAMES` in `radio/v2/names.js` holds eight patterns, six are used), and of 14 million short codes about 20,000 mean somebody. Where they live is drawn from a list of its own, so nobody old moves.

## What they can do that others cannot
Each needs ears first. A band has one or two of these as its own, by dice, not all.

| | from | what it needs |
|---|---|---|
| **How much somebody says**: bands of few notes and bands that run, 2 to 16 in two bars | both studies | `motif()` with a range for each band; breaths that suit |
| **Where a phrase ends**: third beat, half a beat early, bar seven, or not at all every other time | both, and the outside reader | other endings beside `close` and `home` |
| `loop`, `threes`, `stream`, `falling`, `passing`, `dark` | melodies we cannot make | writers of their own, each with its second verse and last chorus, which such tunes lose today |
| **Chords of half a bar or of two bars** | what we overdo, outside reader | every genre's players tried with it |
| **A drummer with more than one fill**, the second time stronger | outside reader | small; sound and strength only, so perhaps for old bands too |
| **A genre in 6/8** | melodies we cannot make | drums, bass and chords of its own; the biggest job |

## In which order
1. Ears on the pairs of melodies. What does not win is not built.
2. The frame: a letter, a kind of name, a list of its own; `radio/v2/frozen.mjs` has to pass without a new line, and gets codes of the new songs once they are frozen too.
3. First how much somebody says and where a phrase ends, because they change most songs; then the melodies that won.
4. 6/8 last, as a genre of its own.

## Tried already
- **How much somebody says and where a phrase ends**, as a switch that nobody has ([try-says](try-says.md)): it works on the song's own motif, so hooks, second verses and last choruses stay. Bands grow more unlike each other, genres do not. Read as notes, few notes are good half of the time, runs a third of the time; other endings are hardly noticed. Waits for ears.

## Not known
- Whether anybody notices sameness in tunes at all. Nobody has complained about more than the quick turn; that one was a fault of a single habit.
- Whether new bands feel like part of the same radio. The best test is an evening with a station in the beta, not pairs.
