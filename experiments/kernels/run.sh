#!/bin/sh
# Three inner loops of the engine as WebAssembly against the JavaScript they would replace, in node and in Firefox. Needs clang with a wasm32 target and wasm-ld.
# 2026-12-24: 2.2 to 3.8 times faster in V8, 2.9 to 4.3 in Firefox, differences of -120 dB and less, 3.2 KB. Not used by the engine yet.
cd "$(dirname "$0")" && mkdir -p ../../out && clang-19 --target=wasm32 -O3 -msimd128 -nostdlib -ffast-math -Wl,--no-entry -Wl,--initial-memory=33554432 -Wl,--export=__heap_base -Wl,--strip-all -o ../../out/kernels.wasm kernels.c && { node chrome-engine.cjs & node firefox.cjs & wait; }
