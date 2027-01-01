# tts.js: the voices in one file

[`dist/tts.js`](../dist/tts.js) is the reading voice of [Read by nobody](https://iwalton3.github.io/procedural-gm/talk/) for your own page: one file, 530 KB (about 215 KB compressed), nothing else to load. Four English voices, computed by formulas: no recordings, no neural network, no server. The text stays in the browser.

```html
<script src="tts.js"></script>
<button id="talk">Talk</button>
<script>
  const voice = tts.voice('warm');
  talk.onclick = async () => {
    await voice.say('Good evening. I have never been recorded.');
    await voice.say('Did you wind the clock?', { speed: .9 });
  };
</script>
```

In a module: `import './tts.js';`, and then `tts` is there as well.

## What there is
| | |
|---|---|
| `tts.voices` | `['warm', 'bright', 'soft', 'deep']`: three women and a man |
| `tts.voice(name, options)` | a voice; the options hold for everything it says |
| `voice.say(text, options)` | says it aloud, after whatever is still being said. Resolves when it is over: `true`, or `false` if somebody stopped it |
| `voice.stop()`, `tts.stop()` | silence, for everything that speaks or waits |
| `voice.render(text, options)` | the sound in memory: `{ samples, sampleRate, words }`, a `Float32Array` at 44,100 Hz, and for every word `{ text, index, start, end }` in seconds |
| `voice.wav(text, options)` | the same as a WAV file, an `ArrayBuffer` |

| option | from, to | without it |
|---|---|---|
| `speed` | .5 to 2 | 1 |
| `pitch` | -12 to 12 half steps | 0 |
| `melody` | 0 to 2: how far the voice goes up and down | 1 |
| `volume` | 0 to 4 | 1 |
| `whisper` | `true`, `false` | `false` |
| `seed` | any number: the same one brings the same reading | another reading every time |

## Good to know
- **A browser lets a page make sound only after a click or a key.** `say()` waits until then.
- It computes in up to three background workers and starts to speak when the first phrase is ready. Where a page's security policy forbids such workers it computes in the page itself, which may then stutter for a moment.
- English only. Common words come from a dictionary, all others from spelling rules, so a rare name may come out wrong.
- In Node, `await import('./tts.js')` gives `render()` and `wav()`; there is nobody to `say()` it.

## Licence
`dist/tts.js` is under **MIT or AGPLv3, whichever you like better** ([dist/tts.LICENSE](../dist/tts.LICENSE)): keep the notice at the top of the file, and use it in whatever you make. That holds for this one built file. The source it is made of and the rest of the project are under the AGPLv3 alone. The pronunciation comes from the CMU Pronouncing Dictionary, whose notice is at the top of the file and has to stay there.

`node talk/build.mjs` makes the file out of `talk/tts.js` and `src/`. It reads aloud and cannot sing: the code that shapes a sung note and line, and what the four voices have set for it, are left out (`CUT` and `SUNG` there). `test/tts.test.js` and `tools/check-tts.mjs` try it.
