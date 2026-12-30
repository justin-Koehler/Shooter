#!/bin/sh
# Copies the built game into a website checkout as the sub-page /pantheon (justinyoudreams.de/pantheon).
# Usage: sh werkzeuge/website.sh /path/to/website-checkout   (run npm run bauen first)
set -e
cd "$(dirname "$0")/.."
ziel="${1:?website folder}/pantheon"
mkdir -p "$ziel/schrift" "$ziel/musik"
ENTWICKLUNG=false ZIEL="$(cd "$ziel" && pwd)/heldenstadt.js" sh bauen.sh   # the website gets the build without the developer mode (F10)
cp index.html stil.css hud.css heldenphysik.js modelle.paket stimmen.mp3 stimmen.json sw.js "$ziel/"
cp schrift/*.woff2 "$ziel/schrift/"
cp musik/*.mp3 "$ziel/musik/"
cp -r zeichen bemalt "$ziel/"
echo "copied to $ziel"
