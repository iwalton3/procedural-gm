# What gets old
A few thousand songs of version 2, read by a program as a listener would meet them. What came of it: `docs/research/what-gets-old.md`. Nothing here changes a song.

`OLD=<a folder outside the project>` for what the scripts write (20 MB). In this order:

| | | time |
|---|---|---|
| `for p in 0 1 2 3 4 5; do node songs.mjs $p 6 & done; wait` | composes 3,768 songs (30 stations as the page opens them, every choice of the page, 12 older stations, every genre, 30 bands) and writes for each what is in it: `songs.*.jsonl` for programs, `songs.*.txt` one line a song for people | 1.5 min on a quiet machine |
| `node count.mjs [--all] [--rank] [--genre] [--artist] [--of "tape"]` | how often each choice is made, how often it comes back within 3, 5 and 10 songs against dice without a memory, seconds an hour; `--of` names songs | 3 s |
| `node same.mjs [genre]` | what is the same in many songs: rhythms, drum patterns, fills, chord loops, forms, lines, sentences of the page | 3 s |
| `node frames.mjs` | noises before a chorus, floor plans, what a band does when it comes back, lines, sentences of the page | 2 s |
| `for p in 0 1 2 3 4; do node ears.mjs $p 5 & done; wait` | renders 156 of the songs and measures every half second | 5 min quiet, 15 busy |
| `node agree.mjs`, `node agree.mjs --thin` | is what the notes say heard in the sound? And the other way round: seconds that sound thin, whoever is to blame | 2 s |

- `read.mjs` is the reader: notes, effects and what a song tells about itself go in, one object comes out. A new detector is one line there and, if it can be heard, one in `HEARD` of `agree.mjs`.
- `NOTICED` in `count.mjs` says how much a listener notices each thing. That is a guess.
- To see what a change did: run `songs.mjs` and `count.mjs` in both work trees with two folders. The stations are the same every time.
- What nobody has written a detector for is not found. `ears.mjs` finds only what is thin, soft or dull.
