#!/bin/sh
# Copies the built game into a website checkout as the sub-page /pantheon (justinyoudreams.de/pantheon).
# Usage: sh werkzeuge/website.sh /path/to/website-checkout   (run npm run bauen first)
set -e
cd "$(dirname "$0")/.."
ziel="${1:?website folder}/pantheon"
mkdir -p "$ziel/schrift" "$ziel/musik"
cp index.html stil.css heldenstadt.js heldenphysik.js modelle.paket stimmen.mp3 stimmen.json sw.js "$ziel/"
cp schrift/*.woff2 "$ziel/schrift/"
cp musik/*.mp3 "$ziel/musik/"
echo "copied to $ziel"
