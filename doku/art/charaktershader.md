# Gemeinsamer Charaktershader: Festlegung vor dem Bau

**Stand 30.12.2026:** geplant, noch kein Code. Gebaut wird nach dem Webseiten-Upload. Grundlage: [Character Design Bible](../vorgaben/character-design-bible.md), Abschnitte 11 bis 13. Alles, was dort nicht steht, ist **Vorschlag des Art Directors**.

## Ziel
Alle Helden stehen im selben Licht: vier Helligkeitsstufen, gleiche Schattenfarben, gleiche Lichtkanten. Gesichter treffen die weiche, gemalte Schattierung von Oris Gesicht. Eine Figur, die sich dreht, behält ihr Licht aus der Szene.

## Heutiger Stand (im Code nachgesehen)
- Jedes beleuchtete Material läuft schon durch `quelle/comic.js`: drei Stufen plus Schatten, blauvioletter Schatten, Lichtkante, Risslicht.
- `COMIC_FIGUR` schaltet Raster und Schraffur des Shaders ab und den dunkelvioletten Umriss ein. `COMIC_HAUT` gibt es, bisher nutzt es nur Ballasts Kopf.
- Funke (`werkzeuge/blender/funke_malen.py`) und Ori (`werkzeuge/blender/ori_malen.py`) malen Lichtstufen, Kantenlicht und violette Schatten zusätzlich in die Farbtextur, Funke auch Raster und Schraffur. Das Licht wirkt dadurch doppelt und dreht sich mit der Figur mit.

## Aufteilung
| Übernimmt der Shader | Bleibt in der Textur |
|---|---|
| Vier Lichtstufen, Härte je Material | Grundfarbe mit ruhigen Farbflächen und Pinselstrichen |
| Schattenfarben, tief und normal | Farbunterschiede der Haut (Wangen, Nase, Schläfen), Bart, Brauen, Lippen |
| Schlagschatten und Schatten der Stadt | Schatten in Falten und Fugen, schwach und leicht violett |
| Warme Lichtkante zur Sonne, kühles Gegenlicht | Abrieb und hellere Kanten als Gebrauchsspur |
| Glanz aus Rauheit und Metall | Ruß, Nähte, Schrift, Aufkleber |
| Raster im Schatten, falls gewünscht, für alle gleich | Rauheit, Metall, Verdeckung (eigene Textur), feine Struktur (Normalen) |

**Aus der Farbtextur nehmen, aber erst nach dem Umbau des Shaders:** gemaltes Licht mit fester Richtung, gemalte Lichtkanten, Raster und Schraffur. Bis dahin bleiben die Texturen, wie sie sind, sonst wirken die Figuren im Spiel flach.

## Anschluss
- **Datei:** `quelle/comic.js`, Zweig `COMIC_FIGUR`. Kein zweiter Shader, dadurch gilt er auch für Gegner, Bewohner und das Menü.
- **Aufruf für Figuren:** wie heute, `material.defines.COMIC_FIGUR = 1`. Haut bekommt zusätzlich `COMIC_HAUT = 1` und muss deshalb ein eigenes Material sein. Sie darf dieselbe Textur benutzen und kostet einen Zeichenaufruf mehr.
- **Weitere Schalter** (Fell, Papier) kommen nur, wenn Rauheit und Metall allein nicht reichen.
- **Texturen:** Farbe als `map`. Verdeckung, Rauheit und Metall in einem Bild (Rot, Grün, Blau). Normalen als `normalMap`.
- **Zahlen** (Schattenfarben, Stufen, Kanten) stehen nach dem Bau nur in `quelle/comic.js` oder `quelle/stil.js`.

## Reihenfolge nach dem Upload
1. Art Director: Shader bauen und an Funke einstellen, Ori als Vergleich für das Gesicht. Funkes Texturen in einer Fassung ohne gemaltes Licht gegenüberstellen.
2. Bilder an Justin: Funke vorher und nachher in Sonne, Schatten und Risslicht, gleiche Kamera.
3. Den Commit melden. Erst dann nehmen Funke, Ori und Chalk das gemalte Licht aus ihren Texturen (Character Artist).
4. Ballast, Patch und Button, danach Gegner prüfen.

## Fertig ist er, wenn
1. alle sechs Helden in der Referenzszene nebeneinander gleiche Schattenfarben und Lichtkanten zeigen,
2. ein Gesicht im Schatten, in der Sonne und beim Drehen lesbar bleibt,
3. alle vier Grafikstufen angesehen wurden und der Rauchtest ohne Meldung läuft,
4. die Gegner erkennbar bleiben und Himmel, Sonne und Stadt unverändert aussehen,
5. die QA die Bildzeit vorher und nachher gemessen hat.
