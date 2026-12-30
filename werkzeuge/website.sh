#!/bin/sh
# Copies the built game into a website checkout as the sub-page /pantheon (justinyoudreams.de/pantheon).
# Usage: sh werkzeuge/website.sh /path/to/website-checkout   (run npm run bauen first)
set -e
cd "$(dirname "$0")/.."
ziel="${1:?website folder}/pantheon"
mkdir -p "$ziel/schrift"
cp index.html stil.css hud.css heldenstadt.js heldenphysik.js modelle.paket stimmen.mp3 stimmen.json "$ziel/"
cp schrift/*.woff2 "$ziel/schrift/"
cp -r zeichen "$ziel/"
echo "copied to $ziel"
