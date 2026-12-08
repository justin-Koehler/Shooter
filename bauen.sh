#!/bin/sh
# Bündelt das Spiel zu heldenstadt.js. Die Blender-Modelle (modelle/*.glb) werden mit eingepackt,
# damit die Seite aus nur zwei Dateien besteht (index.html + heldenstadt.js).
set -e
cd "$(dirname "$0")"
{
  echo "// Erzeugt von bauen.sh – nicht von Hand ändern."
  namen=""
  for f in modelle/*.glb; do
    [ -f "$f" ] || continue
    n=$(basename "$f" .glb)
    echo "import $n from '../$f';"
    namen="$namen $n,"
  done
  echo "export default {$namen };"
} > quelle/_modelldaten.js
npx esbuild quelle/main.js --bundle --format=esm --minify --target=es2020 --loader:.glb=binary --outfile=heldenstadt.js
