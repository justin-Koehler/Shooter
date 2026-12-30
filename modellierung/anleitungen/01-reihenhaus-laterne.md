# Anleitung 1: Ein Reihenhaus und eine Straßenlaterne

Für The Heights, gebaut in Blender (kostenlos, blender.org). Die Maße sind unser Vorschlag. Wenn dir etwas besser gefällt, ändere es, nur Abschnitt 1 und 4 müssen genau stimmen.

## 1. Einmal einstellen
1. Neue Datei, alles löschen (Taste A, dann X).
2. Einheiten: rechts unter „Scene“ → Units → Metric. 1 Einheit = 1 Meter.
3. Vorderansicht: Ziffernblock 1. **Die Seite, die du dann siehst, ist die Straßenseite.**
4. Unten ist z = 0. Die Mitte der Grundfläche liegt bei x = 0, y = 0.
5. Statistik einschalten (oben rechts im 3D-Fenster unter „Overlays“ → Statistics). Dort siehst du die Zahl der Dreiecke.

## 2. Das Reihenhaus
Gesamtmaß: **8 m breit (x), 12 m tief (y), 12,3 m hoch (z).** Die Vorderwand steht bei y = -6.

| Teil | Maße und Lage | Material |
|---|---|---|
| Sockel (Kellergeschoss) | 8 × 12 × 1,5 m | stein_8e8290 |
| Hauskörper | 8 × 12 × 10,1 m, von z 1,5 bis 11,6 | ziegel_9a4a3a |
| Dachrand (Attika) | rundum 0,25 m dick, 0,7 m hoch, von z 11,6 bis 12,3 | ziegel_9a4a3a |
| Dachfläche | im Rand, bei z 11,7 | dach_4a4b54 |
| Gesims oben | über die ganze Front, 0,4 hoch, 0,3 vorstehend, bei z 11,4 | stein_3a3558 |
| Bänder zwischen den Stockwerken | 0,15 hoch, 0,08 vorstehend, bei z 4,85 und 8,2 | stein_ead9b6 |

**Fenster** (Stockwerke beginnen bei z 1,5, 4,85 und 8,2):
- Je Fenster 1,2 breit × 2,0 hoch, Unterkante 0,8 m über dem Stockwerksbeginn.
- Erdgeschoss: 2 Fenster bei x = -0,4 und x = 2,2. Darüber je 3 Fenster bei x = -2,4, 0 und 2,4.
- Loch 0,2 m tief in die Wand (Fläche einsetzen mit I, dann nach innen schieben mit E). Glasfläche: licht_ffd28a (leuchtet nachts).
- Rahmen 0,1 m breit: stein_ead9b6. Fensterbank 1,5 × 0,12, 0,15 vorstehend: stein_ead9b6.

**Eingang** (links, x = -2,4):
- Tür 1,3 breit × 2,8 hoch, Unterkante z 1,5, 0,25 tief: lack_14606a.
- Treppe davor: 7 Stufen, je 0,21 hoch und 0,3 tief, 1,8 breit: stein_8e8290.
- Zwei Geländer, 1 m hoch, aus 0,06 dicken Stäben, höchstens 4 Stäbe je Seite: metall_33373f.

**Seiten und Rückseite:** glatt lassen. Hinten reichen 6 flache Glasflächen ohne Rahmen (glas_35607f).

**Feuerleiter (erst, wenn der Rest sitzt):** zwei Plattformen 4 × 0,9 m bei z 4,85 und 8,2 vor den Fenstern, dazwischen eine schräge Treppe aus einer Fläche mit Stufen: metall_33373f.

**Weiche Kanten:** bei Hauskörper, Gesims, Stufen und Fensterbänken den Modifikator „Bevel“, Amount 0,04 m, Segments 1.

**Grenze:** höchstens 3.000 Dreiecke.

## 3. Die Straßenlaterne
Gesamthöhe **5,2 m**. Fuß steht bei x = 0, y = 0. Der Arm zeigt zur Straße (nach vorn, -y).

| Teil | Maße | Material |
|---|---|---|
| Fuß | Zylinder, 0,45 Durchmesser, 0,5 hoch | metall_33373f |
| Mast | Zylinder, unten 0,16, oben 0,11 Durchmesser, bis z 4,8 | metall_33373f |
| Zierring | 0,22 Durchmesser, 0,1 hoch, bei z 3,6 | gold_d69a34 |
| Arm | 0,8 m lang nach vorn, 0,08 dick, leicht gebogen, bei z 4,9 | metall_33373f |
| Lampenschirm | Kegel, oben 0,15, unten 0,5 Durchmesser, 0,3 hoch, am Armende | lack_237a62 |
| Lichtscheibe | 0,35 Durchmesser, unter dem Schirm | leucht_ffd28a |

Zylinder mit 8 bis 10 Seiten. **Grenze:** 800 Dreiecke.

## 4. Speichern (genau so)
1. Materialien: Jedes heißt **Art_Farbe** wie in den Tabellen (kleine Buchstaben, ohne #). Die Farbe im Spiel kommt aus dem Namen. Keine Bilder als Textur.
2. Alle Teile eines Modells verbinden (markieren, Strg+J bzw. Cmd+J). Das Objekt heißt `reihenhaus_a` bzw. `laterne_heights`.
3. Vorher: Object → Apply → All Transforms.
4. Nullpunkt: Unterkante, Mitte der Grundfläche (beim Haus x 0, y 0, z 0; die Treppe steht davor).
5. File → Export → glTF 2.0. Format **glTF Binary (.glb)**, „+Y Up“ an, „Apply Modifiers“ an, Compression aus, „Selected Objects“ an.
6. Dateien: `reihenhaus_a.glb` und `laterne_heights.glb`.

## 5. Prüfen, bevor du schickst
- [ ] Straßenseite ist in der Vorderansicht (Ziffer 1) zu sehen.
- [ ] Nichts ragt unter z = 0.
- [ ] Haus höchstens 3.000, Laterne höchstens 800 Dreiecke.
- [ ] Jedes Material heißt Art_Farbe.
- [ ] Jede Datei kleiner als 800 KB.

Lege beide Dateien und ein Bildschirmfoto der Vorderansicht in [`modellierung/output/`](../output/README.md). Wir prüfen sie und zeigen sie dir im Spiel.
