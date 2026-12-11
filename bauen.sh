#!/bin/sh
# Bündelt das Spiel zu heldenstadt.js. Die Blender-Modelle (modelle/*.glb) werden mit eingepackt,
# damit die Seite aus wenigen Dateien besteht: index.html + heldenstadt.js, dazu heldenphysik.js (Jolt Physics,
# wird im Hintergrund nachgeladen; fehlt die Datei, läuft das Spiel ohne Physik).
set -e
cd "$(dirname "$0")"
# meshoptimizer (gltfpack): diese Modelle werden für das Bündel gepackt (kleiner, auch nach gzip). Die übrigen würden
# gepackt nach gzip größer oder ändern ihre Knoten. Quelle bleibt modelle/*.glb, die Tests lesen weiter die Quelle.
PACKEN="wache9 boden haeuser baustelle"
mkdir -p modelle/_gepackt
{
  echo "// Erzeugt von bauen.sh – nicht von Hand ändern."
  namen=""
  for f in modelle/*.glb; do
    [ -f "$f" ] || continue
    n=$(basename "$f" .glb)
    q="$f"
    p=; case " $PACKEN " in *" $n "*) p=1 ;; esac; case "$n" in bau_*) p=1 ;; esac   # Story-Gebäude bau_* immer packen
    if [ -n "$p" ]; then q="modelle/_gepackt/$n.glb"; npx gltfpack -i "$f" -o "$q" -cc -noq -kn -km -ke -kv >/dev/null; fi
    echo "import $n from '../$q';"
    namen="$namen $n,"
  done
  echo "export default {$namen };"
} > quelle/_modelldaten.js
npx esbuild quelle/main.js --bundle --format=esm --minify --target=es2020 --loader:.glb=binary --outfile=heldenstadt.js
npx esbuild quelle/_jolt.js --bundle --format=esm --target=es2020 --external:node:module --external:fs --external:path --log-level=warning \
  --banner:js='/* Jolt Physics (jolt-physics) - MIT License - Copyright (c) 2022-2024 Jorrit Rouwe - https://github.com/jrouwe/JoltPhysics.js */' \
  --outfile=heldenphysik.js
