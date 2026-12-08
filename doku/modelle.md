# Modelle aus Blender – Regeln

Alle Modelle entstehen aus Python-Skripten in `werkzeuge/blender/` (Blender 5.3 als Modul `bpy`, ohne Fenster) und landen als GLB in
`modelle/`. Kein Modell wird von Hand gebaut, damit alles wiederholbar ist.

## Aufruf

    <python-mit-bpy> werkzeuge/blender/<skript>.py          # schreibt modelle/<name>.glb
    node werkzeuge/schau.mjs modelle/<name>.glb bild.png [namen] [winkel] [hoehe]   # Vorschaubild

## Achsen und Maße

- Einheit Meter. In Blender: **z oben, Vorderseite +x, links +y.** (Im Spiel wird daraus: y oben, +x vorn, −z links.)
- Ursprung jedes Modells: am Boden, in der Mitte (0, 0, 0). Nichts ragt unter z = 0.
- Ein Modell = ein Objekt auf oberster Ebene mit genau dem verabredeten Namen. Bewegliche Teile sind Kind-Objekte mit verabredetem
  Namen, ihr Ursprung liegt im Gelenk. Leere Objekte (Empties) markieren Punkte, z. B. `muendung`.
- Alle Modifikatoren angewendet, Skalierung 1, weiche Schattierung mit harten Kanten (`glatt`).

## Materialnamen

`<art>_<rrggbb>` – die Art bestimmt das Material im Spiel, die Farbe wird als Eckfarbe übernommen. Texturen gibt es keine.

| Art | Bedeutung |
|---|---|
| `lack` | Autolack; Farbe `ffffff`, das Spiel färbt je Auto ein |
| `panzer` | Roboter-Panzerung (halbglänzend) |
| `metall` | Metall, mittel glänzend |
| `chrom` | spiegelndes Metall |
| `matt` | matte Flächen: Holz, Stein, Kunststoff, Stoff |
| `gummi` | Reifen |
| `glas` | dunkles, spiegelndes Glas |
| `laub` | Blätter (bekommt im Spiel eine Blatt-Textur über die UVs) |
| `licht…` | leuchtet. Der Name nach `licht` wählt die Gruppe, z. B. `lichtvorn`, `lichthinten`, `lichtlampe`, `lichtauge` |

## Vorgaben

- Eigene Entwürfe. Keine Marken, Logos, Schriftzüge, keine Nachbauten bekannter Figuren oder Fahrzeuge.
- Dreiecks-Obergrenzen stehen beim jeweiligen Modell; `_lod1` ist die sparsame Fassung für die Ferne und fürs Handy.
