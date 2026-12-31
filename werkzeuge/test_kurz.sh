#!/bin/sh
# npm test: Regeltests mit kurzer Ausgabe (nur Fehlschläge und Summe). Der volle Bericht geht nach test-bericht.txt.
# Einzelne Dateien: npm test -- tests/x.test.mjs
cd "$(dirname "$0")/.."
[ $# -gt 0 ] || set -- tests/*.test.mjs
exec node --test --test-reporter=spec --test-reporter-destination=test-bericht.txt \
  --test-reporter=./werkzeuge/test_kurz_bericht.mjs --test-reporter-destination=stdout "$@"
