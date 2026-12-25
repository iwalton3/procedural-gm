# Procedural GM

A radio station, an orchestra and a few singers, made of nothing but code.

**[Listen to Numbers station](https://iwalton3.github.io/procedural-gm/)**, right in your browser. No account, nothing to install.

[![Numbers station playing a song: the whole song drawn as notes on a dial, with the playlist beside it](docs/player.png)](https://iwalton3.github.io/procedural-gm/)

There are no recordings in here: no samples, no loops, and no AI model running behind it. When you press the button, your browser composes a song, works out how every instrument in it sounds, and plays it. The whole thing is one page of about half a megabyte, as much as half a minute of MP3, and it never runs out of songs.

## Numbers station

<img src="docs/phone.png" alt="The same player on a phone, with the knobs open below the dial" width="270" align="right">

- **Any word is a station.** [`rainy`](https://iwalton3.github.io/procedural-gm/#station-rainy-n1) is an endless, numbered playlist, and it is the same one for everybody who types it.
- **A link is a song.** Song `4b` of station `0` is [this one](https://iwalton3.github.io/procedural-gm/#station-0-n4b). There is no file behind it, only the number.
- **Eighteen genres.** Synth pop, dance pop, trance, easy listening, lofi hip-hop, liquid drum and bass, arcade, anime openings, ambient, pulse music, acid techno, house, sovietwave, breakcore, phonk, post rock, shoegaze and witch house. Put a few in the name to hear [only those](https://iwalton3.github.io/procedural-gm/#station-rainy-lofi-easy).
- **Change it while it plays.** Another tempo, key, mood or lead instrument, or the same song as a different genre. It goes on from the same bar.
- **See what it did.** The dial shows the whole song at once, and Details says how the tune was built.
- **Take it along.** It installs as an app, works without a network, and on Android with Chrome it goes on playing with the screen off.

The seven newest genres, house to witch house, are still being tuned, so their songs may change a little. The other eleven stay as they are.

## Why it is interesting

The same idea runs through every level, from a whole station down to a single note: rules, and dice.

- **The station.** The word is the seed for everything. New genres are slotted in between the old songs, as 4a or 4b, so the numbers that people have saved keep their songs.
- **The song.** It looks for a hook first: 160 random shapes are scored by what makes a tune easy to remember, and one of the best is taken. The song then repeats that motif, answers it, turns it upside down or cuts it in half, in a form that suits the genre. Something is always held back for the last big moment.
- **The sound.** Every instrument is worked out, not played back. The piano is a hammer hitting strings that share a bridge and a soundboard. The violin's overtones flicker as vibrato sweeps them across the body. The drum break in breakcore is computed first and then chopped up. Acoustic instruments play a repeated note a little differently, while the synthesizers stay strict on purpose.

It has limits. The chord progressions and rhythms it draws from were written by hand, it goes through each song only once, and it cannot hear the result.

## What else is in here

- **A library of 109 songs** on 13 albums, from Bach and carols to an imaginary pop singer. You can play them in [the demo of a music player](https://iwalton3.github.io/mrepo-web/), which computes them the same way.
- **About fifty instruments**: pianos, strings, winds, brass, mallets, guitars, synthesizers, drum kits. Open `dist/index.html` to play them.
- **Singers** that sing in English and Japanese, from written phonemes. Real singers were measured for comparison, but no voice is sampled or copied.
- **A SoundFont** of the General MIDI sounds, for other programs. It is large, so you build it yourself.

## How it was made

The code and the original songs were written by Claude, an AI model, in conversation with a person. The model cannot hear, so it measured: spectrograms, tuning, loudness, how a real violin or piano fades. The person listened, and words such as "metallic" or "buzzy" pointed at real faults. When the numbers and the ears disagreed, the ears won.

## Run it yourself

You need [Node](https://nodejs.org) and nothing else.

    git clone https://github.com/iwalton3/procedural-gm
    cd procedural-gm
    node radio/build.mjs        # then open radio/dist/radio.html

The file map, the tests and all tools are in [docs/DEVELOPING.md](docs/DEVELOPING.md), and how the radio composes is in [radio/README.md](radio/README.md).

## License

AGPLv3, see [LICENSE](LICENSE). If you host it, let your users have the code and your changes to it. Borrowed scores keep their own licences: [songs/CREDITS.md](songs/CREDITS.md).
