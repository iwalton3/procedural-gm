# A small model that reads aloud
How `src/reader.js` got its numbers (`src/reader-model.js`). Results and what is open: `docs/research/small-reader.md`. The clips of made-up readers and everything below that is not a script are not in the repository; `S` is any scratch folder. Nothing here needs more than the torch that the other experiments use.

1. `texts.py S/texts.json 6000`: about 9,600 short texts: a grammar of our own, lines of the project's songs, sentences of its notes. `phones.mjs S/texts.json S/phones.json`: what `src/read.js` makes of them
2. `MODEL=<folder> speakers.py S/texts.json S/clips 12000 2`: a speech model makes up a new adult for every clip, out of a description, and has them read one text. Twenty to thirty clips fill the memory of a graphics card, so nothing else should run on it
3. `hear.py S/phones.json S/clips S/h 0 1`: where every sound lies, the pitch every 5 ms, the shape of the sound in 40 bands every 10 ms, without its partials. Several can share the work: `0 3`, `1 3`, `2 3`
4. `prep.py S/phones.json S/h S/data.npz`: throws out clips where the words or the pitch are in doubt; one row for every sound. `split()` holds back texts and speakers: a clip to judge by has neither in common with those to learn from
5. `wordtable.py S/phones.json S/words.npz`: 12 numbers for each of 6,000 words out of the word table of GPT-2, so that the model has an idea of what a word is
6. `PHONES=S/phones.json tune.py S/data.npz S/words.npz S/tune 24000`: the first network, a reading out of noise. `MEAN=1`: the mean of all readings instead, for comparison
7. `mouth.py S/data.npz S/mouth 40000`: the second, how the shape of the sound moves. `ADV=0`: the mean
8. `pack.py S/tune/tune.pt S/mouth/mouth.pt S/words.npz src/reader-model.js test/reader.json`: both in 8 bits, and an example for `test/reader.test.js`

To judge: `likeness.py` (spreads, ends of questions, against people), `nasal.py` (the first resonance), `put.py` (a movement laid on a clip of ours, in Python), and from before `experiments/speaking/judge.py` and `experiments/made-up/heardwords.py`.

**What it learned** (`docs/research/what-the-reader-learned.md`): `S` as above, `ARCHIVE` the folder with `data.npz`, `phones.json` and `texts.json`. `lab.py`: the first network with many dice at once, in Python; `probe.py`: sentences that differ in one thing; `people.py`: the same questions to the readers it learned from. `gather.py S 0 5` to `4 5`, then `fit.py S` writes the numbers of `formula.mjs`, the same reading as rules; `dice.py S`: does it vary as the network does. `formula-judge.mjs` and `formula-clips.mjs`: sound for the judges and for ears, `vowels.mjs`: one look at the second network.

**Consonants beside their neighbours** (`docs/research/beside.md`): `mouth-swap.mjs`: pieces of our mouth and of the network's put into each other; with `DUMP=1` both as numbers, for `mouth-borders.py` (round every border, beside people), `mouth-pairs.py` (people's mean for every pair of sounds) and `mouth-fit.py` (what ours lacks, with fewer and fewer numbers). `mouth-rules.mjs`: rules tried in our own voice, with sound, distances or numbers. `contours.py`, `levels.py`: one consonant in its exact surroundings, moment by moment, and how loud. `beside-clips.mjs`: pairs for ears.
