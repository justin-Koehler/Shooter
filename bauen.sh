#!/bin/sh
# Bündelt das Spiel zu heldenstadt.js. Die Blender-Modelle (modelle/*.glb) kommen gepackt in eine eigene Datei
# modelle.paket (werkzeuge/paket.mjs). Die Seite besteht aus index.html + heldenstadt.js + modelle.paket, dazu
# heldenphysik.js (Jolt Physics, wird im Hintergrund nachgeladen; fehlt die Datei, läuft das Spiel ohne Physik).
set -e
cd "$(dirname "$0")"
node werkzeuge/paket.mjs
# ENTWICKLUNG=false baut ohne den Entwicklermodus (F10), so entsteht die Fassung für die Webseite.
npx esbuild quelle/main.js --bundle --format=esm --minify --target=es2020 --define:ENTWICKLUNG="${ENTWICKLUNG:-true}" --outfile="${ZIEL:-heldenstadt.js}"
[ -z "$ZIEL" ] || exit 0
npx esbuild quelle/_jolt.js --bundle --format=esm --target=es2020 --external:node:module --external:fs --external:path --log-level=warning \
  --banner:js='/* Jolt Physics (jolt-physics) - MIT License - Copyright (c) 2022-2024 Jorrit Rouwe - https://github.com/jrouwe/JoltPhysics.js */' \
  --outfile=heldenphysik.js
