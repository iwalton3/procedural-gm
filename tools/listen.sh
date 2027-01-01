#!/bin/sh
# Render the singer sung and spoken in every voice, then see what the recognizer hears.
cd "$(dirname "$0")/.." || exit 1
for v in low high pop; do node tools/sing.mjs $v & node tools/spoken.mjs $v & done; wait
exec timeout 100 python3 tools/hear.py out/voice_low.wav out/voice_high.wav out/voice_pop.wav out/voice_low_spoken.wav out/voice_high_spoken.wav out/voice_pop_spoken.wav "$@"
