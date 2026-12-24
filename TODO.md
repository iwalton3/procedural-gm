# Next

Waiting for Izzie's ears on the fixes of 2026-12-24 (grain, flatness, clipping). `dist/compare/before_then_after.mp3` has old and new side by side.

If they are happy with the instruments, the next project is showing mrepo-web off with them. Izzie: "We could make a driver for these songs into
mrepo-web and have a version of the service worker that stands in for the backend, so that everything runs in the browser and people can demo the
application off a static GitHub pages URL linked from the readme." Nothing has been changed in mrepo-web yet.

Weakest by the scores: harp and pizzicato (about 3 dB further from the references than those are from each other). The piano's low notes still fade
a little faster than a real grand's in the first second.

## Updating the artifact
`publish_files` with slug 4a939b44-24fc-46d3-b3c6-bdc05dc62570, `shared_live: "public"`, `artifact_title: "Procedural sound module"`.
Run `get_artifact` first; if the live version differs from the last one we saved, read it before replacing.
