# Next: a library, and a demo of mrepo-web that plays it

Izzie, 2026-12-24, on the fixes: "Fantastic, all the issues are gone and the orchestra and piano sound true to life as far as my critical listening
can go. The clipping is also gone." The instruments are settled.

On the library: "a mix of: some original vocaloid-style so in both English and Japanese; orchestra music - both royalty free midis that are available
online plus some original compositions (in separate albums); some more of the synth music, in another album (the while you slept one was really good);
some piano music, there is plenty out there; anything else you think deserves to be included or that would be interesting. Everything would be under the
category "demo" and anything you compose you would be listed as the artist in the demo, feel free to come up with song and album names as desired. Some
of this can also be done via subagents too."

On the demo, earlier: "We could make a driver for these songs into mrepo-web and have a version of the service worker that stands in for the backend, so
that everything runs in the browser and people can demo the application off a static GitHub pages URL linked from the readme."

## Rules for the library
- Category "demo". Artist "Claude" for anything composed here, the composer's name for old music, with whoever made the MIDI file and its licence.
- Old music only from files whose licence allows sharing changed copies in public (public domain, CC BY, CC BY-SA). Keep source URL and licence per piece.
- Originals and borrowed music go in separate albums.

## Steps
- [x] `src/stream.js`: any song from any position in small pieces, in plain JavaScript. Matches the page within about half a dB. In a real service worker
      the orchestra piece started in 1.0 s and the ballad in 0.6 s with no gaps. Jumping into a part not heard yet takes 1 to 3 s.
- [x] `songs/<album>/` with `album.json`, `tools/library.mjs` (builds `dist/library`), `tools/song-check.mjs`, `docs/COMPOSING.md`, `test/library.test.js`
- [ ] Albums, one subagent each, started 2026-12-24. They do not commit: read, check and commit what they leave in `songs/`.
      In and committed: small-hours-machine, third-set, felt-and-wire. Still being written: imaginary-singer, orchestra-of-nobody, borrowed-orchestra,
      borrowed-piano, arithmetic, pocket-arcade, midwinter, parts-list (whose author also refines viola, bass, bassoon, trombone, upright, vibes in `src/`)
- [ ] Daisy Bell (`src/daisy.js`, voice low, VOX .75, BAND 1) has no album yet; `songs/songs-machines-sang` is an empty folder made for it
- [ ] Then: `node tools/library.mjs`, compare loudness across albums, send Izzie a few mp3s (`tools/song-mp3.sh`)
- [ ] The demo of mrepo-web: worktree `/working/mrepo-web-demo`, branch `static-demo`, nothing pushed without asking. `/working/mrepo-web` and the other
      worktrees belong to Izzie and other sessions: hands off.
  - [x] `demo/worker.js` streams songs and passes API calls on; `tools/build-demo.mjs` builds the static site, with a note for visitors and credits.html.
        In headless Chromium under /mrepo-web/: songs start in about 0.5 s, jumps take 0.7 to 1.5 s, byte ranges are exact, no POST reaches the server
  - [ ] `demo/backend.js` with a differential test against the real backend: a subagent is on it
  - [ ] Then: an end-to-end test (browse, play, next, seek, search, radio, playlists, reload, offline download), README link, a GitHub Pages workflow,
        and ask Izzie before pushing. The library is built from this project, so decide with Izzie whether its built files go into mrepo-web

## Updating the artifact
`publish_files` with slug 4a939b44-24fc-46d3-b3c6-bdc05dc62570, `shared_live: "public"`, `artifact_title: "Procedural sound module"`.
Run `get_artifact` first; if the live version differs from the last one we saved (1798130914-0a2a), read it before replacing.
