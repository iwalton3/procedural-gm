# Procedural GM

A radio station, an orchestra and a few singers, made of nothing but code.

**[Listen to Numbers station](https://iwalton3.github.io/procedural-gm/)**, right in your browser. No account, nothing to install.

[![Numbers station playing a song: the whole song drawn as notes on a dial, with the playlist beside it](docs/player.png)](https://iwalton3.github.io/procedural-gm/)

There are no recordings in here: no samples, no loops, and no AI model running behind the radio. When you press the button, your browser composes a song, works out how every instrument in it sounds, and plays it. The whole thing is one page of two and a half megabytes, as much as two minutes of MP3, and it never runs out of songs.

## Numbers station

<img src="docs/phone.png" alt="The same player on a phone at night" width="270" align="right">

- **It opens on a station with a taste of its own:** a few neighbouring genres, a mood, and a dozen bands it likes to come back to. Pick another kind, such as Night, Full speed or Voices, or tune your own with five knobs.
- **Any word is a station.** [`fm-rainy`](https://iwalton3.github.io/procedural-gm/#fm-rainy-n1) is an endless, numbered playlist, and it is the same one for everybody who types it.
- **The bands do not exist.** Each has a name, a taste, habits, moods, instruments of its own and a career of three to nine albums. You can follow one and listen to everything they ever made.
- **Some have a singer,** a woman or a man, who tells small stories in English, in something like Japanese, or in a language of their own that the page translates. Add `-women`, `-men` or `-inst` (nobody) to a code, or press a button, to choose who sings.
- **Twenty-one genres.** Synth pop, dance pop, trance, easy listening, lofi hip-hop, liquid drum and bass, arcade, anime openings, ambient, pulse music, acid techno, house, sovietwave, breakcore, phonk, post rock, shoegaze, city pop, alternative rock, hardstyle and J-trance: sung trance pop, where a singer and a synthesizer share one tune.
- **Change it while it plays.** Another tempo, key, mood or lead instrument, or the same song played by a band of another genre. It goes on from the same bar.
- **See what it did.** The dial shows the whole song at once, and Details says how the tune was built, what it is about, and what is sung.
- **Take it along.** It installs as an app, works without a network, and on Android with Chrome it goes on playing with the screen off. "Save this song", under Change, gives you any song as a FLAC file with its title and band in it.

**Links last.** Since 30 December 2026 a code brings the same songs for good: the same bands, notes and words, in the same order. Only the sound may still get better. The first version, which has songs but no bands, is still there as one kind of station.

## Why it is interesting

The same idea runs through every level, from a whole station down to a single note: rules, and dice.

- **The station.** The word is the seed for everything: which genres, which mood, who comes back. Then it puts its hours in an order that flows.
- **The band.** Dice with names decide what somebody likes, once, so that you can tell them from others by ear: how high their tunes lie, how they begin a song, how far they lean into a chorus.
- **The song.** It looks for a hook first: 160 random shapes are scored by rules of thumb for tunes that stay in the ear (few leaps, one highest note, a turn or two), and one of the best is taken. The song then repeats that motif, answers it, turns it upside down or cuts it in half, in a form that suits the genre and in a breath of its own. Not every song does the same: a script reads hundreds of them and lists whatever nearly all of them have in common.
- **The sound.** Every instrument is worked out, not played back. The piano is a hammer hitting strings that share a bridge and a soundboard. The violin's overtones flicker as vibrato sweeps them across the body. The drum break in breakcore is computed first and then chopped up. Acoustic instruments play a repeated note a little differently, while the synthesizers stay strict on purpose.
- **The voice.** One pulse for every opening of the vocal folds, shaped by a mouth that is always on its way from one sound to the next. How a mouth moves was learned as averages and spreads over 2,304 voices that a speech model had made up, so every singer is a new person and nobody in particular. Then we ran the model backwards over real singers, pooled, to see what they do and ours did not: high notes are sung harder than low ones, the mouth opens with the note, and a vowel begins strong. That was the step that made it sound like somebody.

It has limits. The chord progressions and rhythms it draws from were written by hand, it goes through each song only once, and it cannot hear the result.

## What else is in here

- **A library of 109 songs** on 13 albums, from Bach and carols to an imaginary pop singer. You can play them in [the demo of a music player](https://iwalton3.github.io/mrepo-web/), which computes them the same way.
- **About fifty instruments**: pianos, strings, winds, brass, mallets, guitars, synthesizers, drum kits. Open `dist/index.html` to play them.
- **Four singers** that sing in English and Japanese, from written phonemes. Real singers were measured for comparison, only as averages over many people; no voice is sampled or copied.
- **[Read by nobody](https://iwalton3.github.io/procedural-gm/talk/)**: type any English text, and one of the singers reads it aloud, or whispers it. The voice is formulas, like the singing, and no neural network is in the page. How the text is read is about a hundred rules and some dice: lengths, melody, loudness and pauses, another reading every time. Most of the rules were read off a small neural network that had learned from texts read by people whom a speech model had made up; since then the rules have beaten it 8 : 5 in blind tests ([what it had learned](docs/research/what-the-reader-learned.md)). A second network moved the mouth of three of the four voices until 1 January 2027; then formulas won that too, 4 : 0 ([how](docs/research/rims.md)). The whole page is 0.7 MB.
- **[tts.js](dist/tts.js)**: the same voices as one file for your own page: `const voice = tts.voice('warm'); await voice.say('Good evening.');` See [docs/tts.md](docs/tts.md).
- **A SoundFont** of the General MIDI sounds, for other programs. It is large, so you build it yourself.

## How it was made

The code and the original songs were written by Claude, an AI model, in conversation with a person. The model cannot hear, so it measured: spectrograms, tuning, loudness, how a real violin or piano fades. The person listened, mostly to pairs of clips without knowing which was which, and words such as "metallic" or "buzzy" pointed at real faults. When the numbers and the ears disagreed, the ears won.

## Run it yourself

You need [Node](https://nodejs.org) and nothing else.

    git clone https://github.com/iwalton3/procedural-gm
    cd procedural-gm
    node radio/build.mjs        # then open radio/dist/radio.html

The file map, the tests and all tools are in [docs/DEVELOPING.md](docs/DEVELOPING.md), and how the radio composes is in [radio/README.md](radio/README.md).

## License

AGPLv3, see [LICENSE](LICENSE). If you host it, let your users have the code and your changes to it. One file is also under the MIT licence: [dist/tts.js](dist/tts.js), the reading voice for your own page ([dist/tts.LICENSE](dist/tts.LICENSE)). Borrowed scores keep their own licences: [songs/CREDITS.md](songs/CREDITS.md). The pronunciation of words comes from the [CMU Pronouncing Dictionary](http://www.speech.cs.cmu.edu/cgi-bin/cmudict), and the reading model holds a small table worked out from the word vectors of [GPT-2](https://github.com/openai/gpt-2) (OpenAI, MIT licence).
