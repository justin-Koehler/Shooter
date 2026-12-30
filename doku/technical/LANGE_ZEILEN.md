# Vorschlag: lange Zeilen (noch nichts umgebaut)

Stand 30.12.2026. Entscheidung liegt bei Justin.

## Die zehn Dateien, die am meisten bringen
Ausgewählt nach Textmenge in langen Zeilen und danach, wie oft sie geändert werden.

| Datei | Längste Zeile heute | Zeilen nach Probelauf |
|---|---:|---:|
| `quelle/main.js` | 815 | 6198 |
| `stil.css` | 922 | 4271 |
| `quelle/stadt_depot.js` | 1518 | 2688 |
| `quelle/stadt_iron.js` | 1651 | 2655 |
| `quelle/stadt_riverside.js` | 1345 | 2673 |
| `quelle/kampagne_daten.js` | 237 | 3372 |
| `quelle/stadt_heightshoefe.js` | 1286 | 2128 |
| `quelle/aegisfigur.js` | 453 | 1860 |
| `quelle/stadt_hafen.js` | 1261 | 1817 |
| `quelle/stadt_zero.js` | 1136 | 1600 |

`index.html` (längste Zeile 2350) bleibt draußen: Umbrüche in HTML können die Darstellung ändern.

## Werkzeug
Prettier: `npx prettier@3 --print-width 140 --single-quote --write <Dateien>`

## Probelauf an einer Kopie (30.12.)
- Zusammen 6.589 → 29.262 Zeilen, Dateigröße +12 %.
- Alle neun JavaScript-Dateien ergeben minifiziert exakt dasselbe wie vorher, auch das ganze Bündel ist Byte für Byte gleich.
- Alle Regeltests grün.
- `stil.css` ist damit nicht abgesichert: dort braucht es den Bildvergleich im Browser.

## Abwägung
Gezieltes Lesen, Suchen und Ändern wird billiger, weil eine Trefferzeile nicht mehr Hunderte Zeichen mitbringt. Eine Datei **ganz** zu lesen wird dagegen etwas teurer (12 % mehr Zeichen, mehr Zeilennummern).

## So würde es laufen
1. Warten, bis keine anderen Zweige diese Dateien offen haben, sonst gibt es Konflikte in fast jeder Zeile.
2. Eigener Commit, nur Formatierung, auf eigenem Zweig.
3. Absichern: `npm test`, dann `npm run bauen`; `heldenstadt.js` muss unverändert sein (`git diff --stat`). Für `stil.css` Bilder vorher und nachher.
4. Die Commit-Kennung in `.git-blame-ignore-revs` eintragen, damit `git blame` sie überspringt.
