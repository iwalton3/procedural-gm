# What tells our voice from a reader's
How the voice of the small model was compared with single made-up readers, and how `src/reader-move.js` came to be. Results: `docs/research/voice-shape.md`. `S` is any scratch folder, `R` the one of `experiments/reader/README.md`; no clip is in the repository.

**Beside single readers**
1. `experiments/reader/speakers.py experiments/speaking/q.json S/clips 270 9`, then `phones.mjs` and `hear.py` as there: readers of the 30 texts that nothing learned from
2. `readers.py S/clips S/heard experiments/speaking/q.json S/reading 26`: the clearest of each kind, and `S/jobs.json`; `node experiments/speaking/reader.mjs S/jobs.json 0 1`: our voice says the same, its parts beside it, in `S/ours`
3. `transplant.py S/reading S/e`: one thing at a time from the one to the other. Then `experiments/speaking/judge.py`
4. `breath.py S/reading S/e/..`: how much of a voice is breath, which that judge does not hear
- `bench.py`: what they share: 40 bands every 5 ms, partials and noise apart, a sound turn by turn

**The network**
1. `finer.py R/clips R/h R/data.npz S/fine 0 6` (to `5 6`), then `finer.py S/fine join`: shape every 5 ms and the share of breath for all clips
2. `move.py R/data.npz S/fine/fine.npz S/move 40000 128`: eight minutes on a large graphics card
3. `given.py S/reading R/phonesq.json S/move/move.pt S/e name`: what it makes up for given readings
4. `pack.py S/move/move.pt src/reader-move.js test/move.json`
5. `node experiments/shape/say.mjs S/reading S/e/name 0 1 '{"mover":true}'`: the whole chain, from the text alone. Look at the peaks it prints
