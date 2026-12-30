#!/bin/sh
# Lädt PANTHEON nach https://justinyourdreams.de/pantheon/ hoch (nur dieser Ordner, nichts anderes auf dem Server).
# Braucht den SSH-Zugang "vps" (wie werkzeuge/veroeffentlichen.sh im Hauptprojekt). Bricht ab, wenn die Tests scheitern.
set -e
ZIEL=/var/www/justinyourdreams.de/pantheon
cd "$(dirname "$0")/.."
npm run bauen >/dev/null
node --test tests/*.test.mjs 2>&1 | grep -q "^# fail 0" || { echo "Tests sind nicht grün"; exit 1; }
T=$(mktemp -d)
cp index.html stil.css hud.css offen.css heldenphysik.js modelle.paket helden.paket stimmen.json stimmen.mp3 sw.js "$T/"
ENTWICKLUNG=false ZIEL="$T/heldenstadt.js" sh bauen.sh   # ohne Entwicklermodus (F10)
mkdir "$T/schrift" "$T/musik" && cp schrift/*.woff2 "$T/schrift/" && cp musik/*.mp3 "$T/musik/"
# vorab gepackt (gzip -9): nginx liefert sie aus, wenn gzip_static an ist (werkzeuge/server_gzip.sh im Hauptprojekt)
gzip -9 -k -f -n "$T/index.html" "$T/heldenstadt.js" "$T/heldenphysik.js" "$T/stimmen.json"
ssh vps "mkdir -p $ZIEL/schrift $ZIEL/musik $ZIEL/bemalt"
scp -q "$T"/*.css "$T"/index.html* "$T"/heldenstadt.js* "$T"/heldenphysik.js* "$T"/stimmen.* "$T"/modelle.paket "$T"/helden.paket "$T"/sw.js vps:$ZIEL/
scp -q "$T"/schrift/*.woff2 vps:$ZIEL/schrift/
scp -q "$T"/musik/*.mp3 vps:$ZIEL/musik/
scp -q bemalt/*.glb vps:$ZIEL/bemalt/   # hero models with textures, loaded when the hero is picked
scp -q -r zeichen vps:$ZIEL/
rm -r "$T"
echo "VERÖFFENTLICHT: https://justinyourdreams.de/pantheon/"
