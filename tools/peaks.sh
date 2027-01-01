#!/bin/sh
# Sets how loud each tune plays (tools/trim.json, read by build.mjs), so that none of them reaches full scale. Run after changing a tune, an instrument or a voice, then build again.
# Peaks end up 1.5 dB below full scale or lower: a tune with few peaks is held back so it is not louder than the others.
cd "$(dirname "$0")/.." || exit 1; D=$(mktemp -d) || exit 1
for t in daisy formula prelude orchestra night ballad moon band; do timeout 600 node tools/peaks.mjs $t > "$D/$t" & done; wait
node -e 'const fs = require("fs"), d = process.argv[1], o = {}; for (const f of fs.readdirSync(d)) { const { tune, peak, loud } = JSON.parse(fs.readFileSync(d + "/" + f, "utf8")), byPeak = .84 / peak / 1.8, byLoud = .13 / loud / 1.8; o[tune] = +Math.min(byPeak, byLoud).toFixed(3); console.log(tune.padEnd(10), "peak", (20 * Math.log10(peak * 1.8 * o[tune])).toFixed(1), "dB, loud passages", (20 * Math.log10(loud * 1.8 * o[tune])).toFixed(1), "dB, trim", o[tune]); } fs.writeFileSync("tools/trim.json", JSON.stringify(o) + "\n");' "$D"; S=$?; rm -r "$D"; exit $S
