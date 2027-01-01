#!/bin/sh
# Builds the WebAssembly module of the page.
set -eu
cd "$(dirname "$0")/.."
PATH="$HOME/.blood/bin:$PATH"

# The module imports its page functions. This linker flag cannot be in package.blood, because the tests link with it too.
mkdir -p target
linker="$PWD/target/wasm-ld-imports"
printf '#!/bin/sh\nexec "%s" --allow-undefined "$@"\n' "${BLOOD_WASM_LD:-$(command -v wasm-ld)}" > "$linker"
chmod +x "$linker"

BLOOD_WASM_LD="$linker" blood build scene.root -o public/village.wasm --emit cdylib --target wasm32-unknown-unknown --opt "${1:-2}"
