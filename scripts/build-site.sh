#!/bin/sh
# Refreshes what the website takes from the app: the page of the village, its demo fleet and its pictures.
# The results are in git, so that the website builds without Blood.
set -eu
cd "$(dirname "$0")/.."
PATH="$HOME/.blood/bin:$PATH"

scripts/build-page.sh
mkdir -p target website/public/village
BLOOD_WASM_LD="$PWD/target/wasm-ld-imports" blood build site.root -o target/site.wasm --emit cdylib --target wasm32-unknown-unknown --opt 2

cp -R public/brand public/fonts public/style.css public/village.js public/village.wasm website/public/village/
cp target/site.wasm website/public/village/demo.wasm
node scripts/site-page.mjs
node scripts/site-art.mjs
