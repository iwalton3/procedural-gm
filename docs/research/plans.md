# More plans for songs

2026-12-29. [What gets old](what-gets-old.md), point 9: 15% of the songs on a station had the kind and the plan, bar for bar, of one of the ten songs before. Izzie: add more plans. **Nobody has listened to the new ones.** They come from general knowledge of how such songs are built, not from counted records.

## What it was
A kind of song had two to seven plans in three lengths. An album looks for the plan that lasts about as long as it should, so mostly the middle length was taken, and often one and the same.

## What it is (`radio/v2/plans.js`)
- **351 more plans**, for all 78 kinds of songs: 12 to 17 for genres without kinds (trance, acid, liquid, synth pop, dance pop, arcade, anime), 1 to 10 for each kind elsewhere. They use only parts that the players of that kind already know. What is new in them: a chorus or a verse without an intro; one verse and then a long middle; two breaks; the middle before the second verse; a third verse; a song that seems to be over and comes back once more; a turn after the last chorus; one long ride to a single drop; easy listening that does not go AABA.
- **A plan may bend** (70%): one or two parts are a step longer or shorter, a step being what plans of that kind do elsewhere. The last chorus stays the longest, the last build is not the shortest, the second verse is left to `turns.js`. Trance, liquid and acid stay in eights, except for some builds and beginnings.
- **The length is left a little more to chance**: up to 50 seconds of the difference to what the album wants do not count. The page still prints the true length.
- Only for artists who are found by name (`by-`, `band-`, `radio-`, `fm-`). The oldest artists and version 1 keep their plans. `globalThis.MOREPLANS = false` brings the old choice back, for tests and pairs.

## Counted
60 stations, 96 songs each, songs that share with one of the ten before:

| | was | is |
|---|---|---|
| kind and plan, bar for bar | 16.4% | 1.1% |
| the same parts in the same order, together at most 8 bars apart | 17.6% | 3.7% |
| the same parts in the same order, however long | 18.6% | 8.4% |
| worst genre (bar for bar) | liquid 44%, trance 43%, acid 37% | acid, easy, breakcore 3% |
| the commonest plan of a kind | up to 89% (easy, ballads), 67% (summer camp) | up to 26% and 13% |
| length: a tenth, the middle, nine tenths | 157, 191, 242 s | 163, 190, 236 s |
| songs that begin with a chorus or a verse at once | 6% | 12% |

- `node --test radio/v2/test/plans.test.js` holds them to the rules above; `experiments/many/frames.mjs` counts the first line in composed songs (30 stations: 15.1% before, .7% after; trance 43.6 and 5.1%).
- Every new plan was composed twice and read by `radio/rules.mjs`: as few faults as with the old plans (30 of 728 against 22 of 642, nearly all of them beginnings that are meant to be empty). Twelve songs were rendered with the old and the new plan: loud passages within .3 dB of each other.

## Not known
- Whether a listener notices that plans were alike, or that they are not any more.
- Whether a chorus without an intro is welcome after another song on the radio, and whether songs that come back after they seem to be over become a habit of their own. Nothing keeps two of those apart.
