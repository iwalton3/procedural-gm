# Records, tape and rain: what they sound like (branch `fix-lofi`, 2026-12-26)

Why: in the test of the new genres the drops in the rainy lofi song "probably need to be shifted up a little", the hiss of the sleepy one "could be a little softer and warmer", and of the chopped one Izzie said "we should research how record pops and rain sound if that was the desired feel".

Measured with `tools/ear/noises.py` (what each number means is in its first lines) on 19 recordings in `refs/noises/` (public domain, CC0 or CC BY, not in git, never shipped; list with licences in `SOURCES.txt` there). **Only one long recording of a worn record** with a free licence was found, and one short needle drop, so the numbers for records rest on little. No free recording of tape without music was found: the new tape follows Izzie's words, not a measurement.

## A record

| | recording | ours before (`surface` 60) | now (61) |
|---|---|---|---|
| clicks a second that stand 12 / 18 / 24 / 30 dB over the bed | 26 / 5 / 3.8 / 1.9 | 19 / 19 / 13 / 8 | 52 / 13 / 4.7 / 1.2 |
| bed against the whole | -6.7 dB | -13 | -8.2 |
| middle of a click (10th, 50th, 90th percentile) | 743 / 1480 / 2089 Hz | 1814 / 2864 / 4091 | 915 / 1437 / 1841 |
| width of a click | 2.2 octaves | 1.2 | 2.0 |
| middle of the whole | 1087 Hz | 2751 | 1044 |

- **So the old one was a row of equally loud, pitched ticks in silence.** A record is a carpet of clicks too many to be counted, some hundred times as many as one hears singly, with few strong ones. Literature agrees: clicks last from under 20 µs to 4 ms, up to about 2000 a second, "only the strongest clicks can be heard as individual elements", the rest is crackle; larger ones ("thumps") are low [1]. Restorers model them with heavy tails and not with a bell curve [2].
- **It hides the beat less** although it is 1.6 dB louder: `ear.py` counts 3.9 new sounds a second in three chopped songs, 4.8 with the old crackle and 3.4 without any.
- Every song has its own copy: how much dust, how many pops, how thin, where the scratch is.

## Rain

- **Rain as a whole is darker than ours**: its middle lies at 500 to 2000 Hz in 9 of 12 recordings, ours at 2800 and 3400.
- **Drops with a pitch are bubbles**, and small bubbles are high (Minnaert). A dripping tap was measured at 8 kHz [3], rain on water at about 14 kHz, larger bubbles from 1 to 10 kHz [4]. In our recordings a tenth of the pitched drops lie below 1300 to 2700 Hz, the middle one between 4 and 11 kHz. **Ours had five a second between 420 and 1500 Hz**, which is a tap over a bucket. They are now an octave higher (840 to 3000 Hz), the small ones a third of that.
- **Drops on glass have no pitch**: a thud at 635 / 926 / 1333 Hz, 1.6 octaves wide, gone by 10 dB after 1 ms.

## New sounds
`surface` 61 (record: `dust`, `pops`, `tone`, `seed`), 63 (tape: `warm`), 64 with `up` (octaves); `outside` with `place`: `shower` (open rain), `pane` (rain from inside), `town`, `hall`, `thaw`, `surf`. All old ones are the same to the last bit (`test/noises.test.js`), because version 1 and the library use them.
`town`, `hall` and `thaw` were compared with one recording each (distant streets, a station hall, melting snow), `surf` with none.

Sources: [1] Moliner and Välimäki, *Realistic Gramophone Noise Synthesis using a Diffusion Model*, DAFx 2022, arXiv 2206.06259, section 2. [2] Godsill and Rayner, *Digital Audio Restoration* (only from summaries). [3] Phillips, Agarwal, Jordan, *The Sound Produced by a Dripping Tap*, Sci. Rep. 2018, PMC6014985: three tests near 8 kHz; the same frequency above and below the water. [4] Prosperetti, Crum, Pumphrey 1989, and earthobservatory.nasa.gov/features/Rain/rain_2.php (from search extracts). Rain on glazing: only that it was measured from 125 to 4000 Hz (Vermeir and others), not the values.

**After blind listening (2026-12-26, evening; `listening/README.md`, `rework`)**: the record (61) won and is 2 dB softer now. The new tape (63) was "too softened like brown noise": the old one (62) is back, 3 to 5 dB softer, with `soft` (Hz above which it falls away). Drops (64) two octaves up won: ours ring for 12 to 35 ms, unlike drops on glass, so below about 1500 Hz many of them make a vowel. `calm` holds the hardest back.

## Insects

Izzie on `night`: "The crickets are a little aggressive and a bit synthetic". Measured (2 to 9 kHz, steps of 1 ms) against a free recording of a meadow (20 s in three places):

| | recording | `night` | `meadow` |
|---|---|---|---|
| loudest 5% over the middle | 8 to 15 dB | 34 dB | 6 dB |
| width of a tone at half its height | 300 to 700 Hz | 31 Hz (as thin as can be seen) | 50 to 250 Hz |
| highest share of one steady pace | none | 5.3 Hz has half of its octave | none |
| both ears hear the same insects | yes | no | yes, each at its own place |

So `night` is four thin tones out of silence, at one's ear, on four clocks. `meadow` has twelve that trill far away and three a little nearer that chirp; their pace wanders, they rest, and leaves scatter what they say. It is lower than the recording on purpose (2.4 to 4.4 kHz instead of 8 to 9): tree crickets, which people find gentle.
