#!/bin/sh
# Lädt PANTHEON nach https://justinyourdreams.de/pantheon/ hoch (nur dieser Ordner, nichts anderes auf dem Server).
# Braucht den SSH-Zugang "vps" (wie werkzeuge/veroeffentlichen.sh im Hauptprojekt). Bricht ab, wenn die Tests scheitern.
set -e
ZIEL=/var/www/justinyourdreams.de/pantheon
cd "$(dirname "$0")/.."
npm run bauen >/dev/null
node --test tests/*.test.mjs 2>&1 | grep -q "^# fail 0" || { echo "Tests sind nicht grün"; exit 1; }
T=$(mktemp -d)
cp index.html heldenphysik.js modelle.paket stimmen.json stimmen.mp3 "$T/"
ENTWICKLUNG=false ZIEL="$T/heldenstadt.js" sh bauen.sh   # ohne Entwicklermodus (F10)
mkdir "$T/schrift" && cp schrift/*.woff2 "$T/schrift/"
# vorab gepackt (gzip -9): nginx liefert sie aus, wenn gzip_static an ist (werkzeuge/server_gzip.sh im Hauptprojekt)
gzip -9 -k -f -n "$T/index.html" "$T/heldenstadt.js" "$T/heldenphysik.js" "$T/stimmen.json"
ssh vps "mkdir -p $ZIEL/schrift"
scp -q "$T"/index.html* "$T"/heldenstadt.js* "$T"/heldenphysik.js* "$T"/stimmen.* "$T"/modelle.paket vps:$ZIEL/
scp -q "$T"/schrift/*.woff2 vps:$ZIEL/schrift/
rm -r "$T"
echo "VERÖFFENTLICHT: https://justinyourdreams.de/pantheon/"
