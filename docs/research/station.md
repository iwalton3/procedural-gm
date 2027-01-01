# Stations that are somebody (2026-12-28)

Code: `radio/v2/dial.js`, codes in `radio/v2/edition.js`, the Station pane in `radio/page.html`. Scripts: `experiments/station/`. Nobody has listened to it yet.

Izzie: "100% agree, the default radio type should be the random mix (the new type of course, v1 becomes a drop-down or preset), and then users can select some mood and category presets or tune their own radio". And yes to "no song twice within the hour".

## What a station is now
- A word gives it three to six genres that are neighbours (`nextOf`), a mood, about a dozen bands it comes back to, and sometimes a trip to another genre. `fm-rainy` is always the same one.
- Five knobs (dark or light, calm or lively, singers, bands that come back, trips to other genres) and a choice of genres change it. Only what somebody has set stands in the code: `fm-rainy-easy-lofi-light80-drive20-n12`. A knob never moves another one, and each has an undo.
- The kinds one can pick (Random mix, Everything, Night, Slow morning, Good mood, Full speed, For work, Voices, Guitars, Club, Synthesizers, Beats, Version 1) are only settings with a new word. They can change without changing any station that exists.
- New stations are named from the lists of `names.js`: Station Borrowed Teaspoon is `fm-borrowedteaspoon`.
- The page opens on a Random mix. Who has been there before gets their old station and song back.
- A station that is tuned while a song plays is another station: the song goes on without a number, the first song of the new list comes next, and undoing brings number and list back.

## Numbers
12 stations of 200 places, `node experiments/station/stations.mjs`. "Before" is `radio-...`.

| | before | now |
|---|---|---|
| bands in the first 100 songs | 66 | 32 |
| songs by a band heard in the 20 songs before | 12% | 60% |
| places between two songs of a band (median) | 39 | 14 |
| the same song within 20 places, a station | 1.1 times | never |
| any song again in 200 | 10 | 5 |
| neighbours whose tempo differs by more than half | 34% | 8% |
| themes that return without the song they come from | 30 | 0 |
| two songs of an album in a row | 0.1 | 11 |
| songs in the five commonest genres | 25% | 89% |

In 60 other stations of 160 places the same song never came back in fewer than 37 places (two hours), and no band in fewer than 3, except as two songs of one album.

Of the smoother tempo about two thirds come from having fewer genres and one third from the order: the same hours shuffled have 16%, in order 9%.

What the knobs do in finished songs, from the notes (`tunes.mjs`; 1 is as much as songs of the older stations differ): dark to light moves brightness from -0.95 to +0.66, calm to lively moves liveliness from -1.15 to +0.27 and the middle tempo from 84 to 154. Singers: 0% to 94% of songs are sung. Bands that come back: 0% to 61% heard before in 24 songs. Trips: 0% to 49%. Inside a single genre light does much less (-0.26 to +0.32), and calm or lively almost nothing.

## How it works
- **Hours.** Places come in hours of 16 (about 52 minutes). An hour is computed from its number alone, so place 400,000 is as near as place 1.
- **Bands** have a rate, from about 1.5 songs an hour down to one every second or third hour. Counting their turns gives the number of each turn directly, and so the song: another album every time, and nothing twice before all that suits the station was on. So no list of what was played is needed.
- **New bands** can only be met in every third hour, always the same third for a band. That is why they cannot repeat within the hour. One of them is on twice in its hour.
- **Two in a row.** A song that brings back a theme only comes right after the song it is from, about once an hour.
- **Order.** Every hour opens with a strong song by a band one knows. The rest is put in order so that liveliness, light and tempo move in small steps, the same band keeps its distance, and somebody new stands between known bands. In 7 hours of 10 one place asks for a contrast instead.
- **How lively a genre is** (`HEARD`): a third each from the notes, the sound of a chorus and the tempo. Notes alone called breakcore calm, sound alone called shoegaze fast. After a change of scales, tempi or instruments: `moods.mjs`, `sound.mjs`, then `heard.mjs` prints the new line.

## Why
- **Coming back matters more than order.** In a small study (15 listeners, 28 times each) liking for unknown music only rose with repetition ([Madison and Schiölde 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5374342/)). On a streaming service interest in new albums rose and then fell, with a peak at about 12 listens ([Sguerra and others 2022](https://arxiv.org/abs/2210.16226)). Both are about songs. That it holds for a band with different songs is a guess.
- **Order is weaker evidence.** Many users of a weekly playlist did not notice an intended order ([Tintarev and others 2017](https://dl.acm.org/doi/pdf/10.1145/3079628.3079633), read only as a search summary). So flow is a preference here and never overrules who is on.
- **From radio practice**: put what is new next to what is strong, and avoid rotations that come round at the same time every day ([Johansson](https://www.danoday.com/articles/scheduling_tips.shtml)).
- The weights in `ordered()` are my choice, checked by counting and not by ear.

## Off, or not done
- `station-`, `station2-` and `radio-` codes play what they played (600 places compared, 0 different). So a song can still come back within the hour on a `radio-` station: fixing that would move its numbers.
- `fm-` codes are not frozen. A change of albums, tempi or moods also changes which songs suit a station and in what order.
- Uneasy songs have no knob of their own.
- The page needs more time to open on a slow phone, because a station looks for its bands first. Measured with a processor slowed down four times on a very busy machine: 3.3 to 4.0 s, against 2.8 to 3.1 s for `radio-` and 1.8 s for version 1. Worth measuring again on a quiet one.

## For ears
The same songs in the order of the station and shuffled, six joins each: `node experiments/station/joins.mjs <folder> rainy 2` writes `flow.wav` and `shuffled.wav`, 1:55 each.
