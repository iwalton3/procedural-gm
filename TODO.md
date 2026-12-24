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
- [ ] `src/stream.js`: the page's mixing desk in plain JavaScript, any song from any position, in small pieces. A service worker has no Web Audio and
      cannot start workers. One thread computes our songs 3 to 10 times faster than they play (measured 2026-12-24; the slow ballad is the heaviest).
- [ ] `songs/`: one folder per album, one module per song, and a catalogue
- [ ] a MIDI reader that maps parts to our instruments and gives stiff files some life
- [ ] a checker composers can use, since none of us can hear: ranges, clashes, balance, silence, clipping
- [ ] a guide for composers, then subagents, one album each
- [ ] mrepo-web, in its own worktree and branch, nothing pushed without asking: the driver, the stand-in backend, the static build

## Updating the artifact
`publish_files` with slug 4a939b44-24fc-46d3-b3c6-bdc05dc62570, `shared_live: "public"`, `artifact_title: "Procedural sound module"`.
Run `get_artifact` first; if the live version differs from the last one we saved (1798130914-0a2a), read it before replacing.
