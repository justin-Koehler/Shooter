#!/bin/sh
# Copies the built game into a website checkout as the sub-page /pantheon (justinyoudreams.de/pantheon).
# Usage: sh werkzeuge/website.sh /path/to/website-checkout   (run npm run bauen first)
set -e
cd "$(dirname "$0")/.."
ziel="${1:?website folder}/pantheon"
mkdir -p "$ziel/schrift" "$ziel/musik"
ENTWICKLUNG=false ZIEL="$(cd "$ziel" && pwd)/heldenstadt.js" sh bauen.sh   # the website gets the build without the developer mode (F10)
cp index.html stil.css hud.css offen.css heldenphysik.js modelle.paket helden.paket stimmen.mp3 stimmen.json sw.js "$ziel/"
cp schrift/*.woff2 "$ziel/schrift/"
cp musik/*.mp3 "$ziel/musik/"
cp -r zeichen bemalt "$ziel/"
# version in the addresses: browsers keep files for days, a new build must never meet an old style sheet or picture
v="$(git rev-parse --short=8 HEAD)"
sed -i.alt -E "s/(href=\"(stil|hud|offen)\.css|src=\"heldenstadt\.js)\"/\1?v=$v\"/" "$ziel/index.html"
sed -i.alt -E "s/(zeichen\/[^\"'\`) ]+\.(webp|svg|png))/\1?v=$v/g" "$ziel/index.html" "$ziel/stil.css" "$ziel/hud.css" "$ziel/offen.css" "$ziel/heldenstadt.js"
rm -f "$ziel"/*.alt
echo "copied to $ziel"
