#!/bin/sh
# src/kernels.c -> src/kernels.js. Needs clang with a wasm32 target and wasm-ld (Debian: clang, lld). Only after changing the C file: the result is kept in git
cd "$(dirname "$0")/.." && mkdir -p out && CC=$(command -v clang-19 || command -v clang) && $CC --target=wasm32 -O3 -msimd128 -mbulk-memory -nostdlib -ffast-math -Wall -Wl,--no-entry -Wl,--import-memory -Wl,--export=__heap_base -Wl,--strip-all -o out/kernels.wasm src/kernels.c &&
  { echo "// Made by tools/kernels.sh from kernels.c, do not edit."; printf "export const KERNELS = '"; base64 -w0 out/kernels.wasm; echo "';"; } > src/kernels.js && wc -c out/kernels.wasm src/kernels.js | head -2
