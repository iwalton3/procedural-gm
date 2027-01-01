# Four readers judge songs from their scores (2026-12-27)

Izzie asked for "a few subagents [to] review songs that the system generated for interest and composition quality". Four readers got eleven songs each as scores (`tools/score.mjs`), without title, artist or what the song says about itself. Nobody could listen. **Ideas to choose from, nothing is built from them yet.** The reviews: `reader-1.md` to `reader-4.md`, what is what: `../songs-key.json`, the brief: `../brief-songs.md`, again: `tools/review/songs.mjs`.

## How far to trust them
| Control | Result |
|---|---|
| Two songs whose tune was shuffled | found by all four: interest 2, 3, 2, 2. The same songs whole: 5, 7 and 7, 5 |
| Every song has two readers | .9 points apart on average, correlation .66 over 18 songs |
| Road song pair 1, Izzie: the new one is "more interesting" | all four agree (82 to 88% sure) |
| Road song pair 2, Izzie: the old one "seems more interesting" | **all four disagree** (72 to 82% sure). But all of them noticed that the old tune has rests where the new one holds its notes, and two wanted the new band with the old phrasing |
| A song of version 1 | 6, 7, 6, 6. The eighteen songs of version 2: 6.1 on average. One song is no proof, but a score does not show that version 2 is better |
- So they hear broken from whole, and agree on what is plain. On taste between two good versions they are no judge.
- Ambient, acid and house came last. That is where sound and patience count and a score says least; Izzie liked all three ambient places.
- Three of the four had some project notes in their context and said that they left them out.

## What they say, and what 400 songs say
Counted by `experiments/events.mjs`, 20 songs of each genre.

| Complaint | Readers | In 400 songs |
|---|---|---|
| A verse that comes back is a copy | all four, 6 to 8 of 11 songs | the second verse has the same tune in 67%, the second half of a long first verse in 53% |
| The last chorus has more players and no event | all four, 4 to 7 of 11 | its tune is a copy in 42% (dance pop 75, liquid 70, shoegaze 65; post rock 13). 27% have a new top note |
| One rhythm carries the whole tune | all four, 4 to 6 of 11 | one bar rhythm fills over a third of the tune in 43% |
| The chorus lies under the verse | three, 3 of 11 | 10% (post rock 35, trance 25) |
| A call at the start that never comes back; empty bars that nobody answers | one, two | not counted |
- Reader 4 has the reason why copies matter here: "Songs with words can bear it, because the words change." Most of our songs have none.
- **Good, by all four:** harmony with a plan, music that thins out before a return, hooks that leave space.

## Best and least liked
Best: `_bureau_of_left_helpings-4-2` (city pop, 8 and 8), `_second_ice_rink_orchestra-4-3` (alternative rock, 8 and 8), `_sorting_office_evening_shift-1-3` (pulse, 8 and 7), `_bowls_club_auxiliary-2-4` (arcade, 8 and 7). Least: `_upper_lost_property_subcommittee-3-3` (ambient, 4 and 3), `_upper_emergency_exit_ensemble-3-1` (acid, 4 and 4).

What came of it: `radio/v2/turns.js`, counted by `experiments/turns.mjs`. Second verses that are copies went from 67 to 43%.
