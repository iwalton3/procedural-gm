# N against M: the way there tells more than the hum: `nosed`

**Heard on 31 December, blind, and turned down.** Six lines nobody can guess: 4 of 12 words with it, 8 of 12 without; of three pairs from songs one was picked and two leaned towards the one without, each time for its clearer N or M. Whole songs counted with five dice had said the same (1.3 points more wrong). It stays off.

Built on 2026-12-30, behind the switch, off: `globalThis.SPELT = [3, 'lasts', 'runs', 'paced', 'puff', 'nosed']`. People are 18 made-up ones ([made-up-voices.md](made-up-voices.md)), pairs of lines by the same person: need mead, net met, nail mail, night might, knock mock, nap map, sun sum, line lime, cone comb, run rum (ours also new my and tin Tim). Section 8 of [consonants.md](consonants.md) had looked at them with "the wrong microscope".

## Where it sits
The recogniser is **not** deaf to N against M, as we believed: in people it is right every time (31 nats between the two lines, only lines it could read were kept), in ours 92 % for N, 89 for M (18 nats). So it can be asked where the difference sits: the parts of both lines swapped in all eight ways (`swapped.py`), nats that each part brings:

| | way into the hum | the hum | way out of it |
|---|---|---|---|
| beginning (net, met), people | 3.7 | 9.9 | **14.9** |
| ours | 2.1 | 7.3 | 7.4 |
| with `nosed` | 2.6 | 6.7 | 8.2 |
| end (sun, sum), people | **9.4** | 12.8 | 6.0 |
| ours | 3.1 | 6.5 | 3.2 |
| with `nosed` | **8.5** | 5.9 | 3.3 |

(The rows with `nosed` were measured before `lips` was added.)

## The hum
- **One measure** (.85 to 1.35 kHz against 1.6 to 1.9, `hums.py`) tells the two apart in 85 % of the pairs of people, by 8 dB; ours in all pairs, by 8 dB. This was not what was missing.
- Nor was our hum too weak over 1 kHz: against its vowel it is about as strong as in people who half sing (`stripes.py`). Outside lay: a stripe at **1.5 kHz in the N of our men** (people's first one lies at 1.65 to 2.25 kHz, in six of six), and an M that was 3 to 10 dB too weak at 1.6 to 1.9 kHz, its stripe 250 to 300 Hz wide instead of 400.
- **A formula for it** (`tubes.py`, `nosed()` in `src/mouths.js`): throat and nose in a row, the closed mouth beside them as a side room. In N it goes up to the tip of the tongue (7.1 cm), in NG it is hardly there (2.9), and M has a second, wider room in front (8.4 cm more). One set of numbers for men, warm and bright women, times the size of the throat. What M has over N is then 1 to 2.5 dB from people it was not fitted to, our table 3 to 5. The lengths are what works best, not anatomy.
- **The soft cheeks** (a loss of its own for the front room, larger in M) came out as nothing: the fit sets it to 0, and in people the stripe of N is wider (900 Hz) than that of M (400). Left out.
- **Only N hums out of the tubes.** With them M was taken for an N more often (89 to 84 % right), though its mean spectrum was nearer to people. Why is not known; a mean over many hums is smoother than any one of them.

## The ways
Measured in pairs (`ways.py`, `around.py`), built in `mouthIn()`; the places are those of `LOCI`, which had been used only behind a consonant.
- **Before an N the tip of the tongue is on its way** (`tip`): the second resonance rises by 2 half steps in the last 40 ms. Ours stood still; "sun" was heard as "tongue" on a page.
- **Before an M the lips pull it down** (`lips`): in "lime" 2 half steps under "line", ours .5.
- **Behind an N the first resonance comes up more slowly** (`up`) than behind an M: 1.7 half steps lower at the opening, gone after 45 ms. That makes M 5 dB stronger than N at .5 to 1.1 kHz in the first moment of the vowel.

## What it brings
24 singers, 12 pairs each (N 288 lines, M 288), `lasts`, `runs`, `paced` and `puff` in both:

| | N right | M right | nats |
|---|---|---|---|
| radio | 92 % | 89 | 17.9 |
| `nosed` | **98** | 91 | 19.8 |
| people | 100 | 100 | 31 |

- `tip` and `up` were chosen from people's paths, not by the recogniser; that only N gets the tubes, and how far `lips` goes, was decided by it on these same lines. There is no set kept aside for them.
- Lines without many N and M (36 kept aside): 48 and 48 %.
- **In whole songs it costs 1.3 points** (corrected on 31 December; here stood "35.4 and 34.7 % wrong, within the error", from hearing the songs once). The 41 English songs, five times with other dice for breath and folds, the same dice side by side (`songdice.py`), percent of 1374 words wrong:

| | wrong | difference (error over dice, over songs) | songs better / worse |
|---|---|---|---|
| radio | 33.8 | | |
| `nosed` | 35.1 | **+1.3** (.3, .4) | 13 / 24 |
| only `hum`, the tubes for N | 34.7 | +1.0 (.3, .3) | 10 / 27 |
| only `lips` | 34.6 | +.8 (.2, .3) | 4 / 14 |
| only `tip` | 34.1 | +.3 (.2, .3) | 18 / 16 |
| only `up` | 33.8 | .0 (.1, .1) | 5 / 8 |

  - `lips` hurts the M itself: words that end in M lose 11 of 100 (error 5): "dream" is "drea", "name" "na", "same" "sa". On the word pairs it had looked good because of one word, "lime".
  - `hum` hardly touches words that end in N (+.9 of 100) and hurts what stands around it: "and they" becomes "ant they"; words without any N lose as much, which we cannot explain.
  - `tip` and `up`, the two that were taken from people's paths and not chosen by the recogniser, cost nothing measurable. If the page is lost, or won narrowly, a lean `nosed` of these two is the next thing to hear: `globalThis.NOSED = { tip: .45, up: 2.2 }`.
- What is left: "lime" (half of them still "line"), "mead" (62 %), and the way out of the hum, which brings people twice as much as ours.

## NG is weak in women
ran rang, thin thing, win wing, sun sung. People 100 % and 18 nats, ours NG right in 54 % (men 91, warm women 31, bright 41), 4.5 nats. In people most of it sits in the vowel before it (7.7 nats): in its last 25 ms the second resonance rises by 2 half steps and the first falls by 1.7; the middle of the vowel is the same. The hum from the tubes makes it worse (33 %), so NG keeps the hum that was heard.

(Corrected on 31 December. Here stood "NG hardly exists in ours", 35 % and 3 nats: the tool that sang the pairs had written an N in "rang" and "thing", because it did not call `ringing()`. The radio does. What had been tried against it, `tip` with the back of the tongue, was measured on the same wrong clips and says nothing.)
