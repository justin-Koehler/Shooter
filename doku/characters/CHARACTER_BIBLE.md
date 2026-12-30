# Character Bible

Verbindlich ist Justins [Character Design Bible](../vorgaben/character-design-bible.md) (30.12., 15:07). Hier stehen Stand, Maße und Abnahme. Je Figur gelten zusätzlich: [Funke](../vorgaben/funke-ueberarbeitung.md), [Chalk](../vorgaben/chalk-v3.md) mit [Gesicht](../vorgaben/chalk-gesicht.md), [Ori](../vorgaben/ori-art-pass.md), [Die Erwachten](../vorgaben/die-erwachten.md), [Heldenbiografien](../helden.md).

Justins Noten beruhen auf dem [Gruppenbild](../../references/characters/heldengruppe-30-12.jpg). Funke und Chalk sind darauf noch die alten Figuren.

## Maße
| Figur | Größe | Dreiecke, LOD 0 | Schwerpunkt |
|---|---|---|---|
| Chalk | 175 cm | 45.000–70.000 | Kleidung und Haare |
| Ori | 193 cm | 50.000–75.000 | Mantel und Gesicht |
| Funke | 180 cm | 55.000–80.000 | Kleidung und Ausrüstung |
| Ballast | 245 cm | 80.000–120.000 | Mechanik |
| Button | 225 cm | 45.000–80.000 | Fell und Stoff |
| Patch | 115 cm | 30.000–50.000 | Mechanische Details |

Weitere Detailstufen: 55–65 %, 25–35 %, 10–15 % und 3–6 % der Geometrie. Menschen haben 6,5 bis 7,5 Kopfhöhen. Vorschlag: Die Größe zählt bis zum Scheitel, ohne Haarknoten, Helm und Antenne. Bei neuen Größen müssen Kamerahöhe, Trefferzonen und Kollision mit (Gameplay Engineer).

## Stand
| Figur | Wo | Fertig | Wichtigste Lücke |
|---|---|---|---|
| Funke | Umbau auf `claude/project-thread-kt2akh`, nicht in main | Maske, schwere Uniform, gemalte Texturen | BREAKER-9 einbauen, Figur und Ich-Sicht angleichen |
| Chalk | V3 auf `claude/project-thread-6irvs8`, nicht in main | Neue Figur, Skelett, 3 Gesichtsausdrücke | Abgleich mit Abschnitt 4, 12 weitere Ausdrücke |
| Ori | main (PR 43), zweiter Durchgang nicht in main | Mantel, Haare, Gesicht, Hände, Posen | 218 cm mit Haarknoten, Schultern, Unterarme, Gesicht wie Funke, Drache |
| Ballast | main | Figur V4, Gesicht, sieben Gesten, Seilwinde | Größerer Kopf, Kragen, einzelne Finger, breitere Füße, 144.000 Dreiecke im Menü |
| Patch | main | Figur, 15 Display-Gesichter, Buddy, Medi, Mech | Feineres Gehäuse, Gelenke, Ausrüstung |
| Button | PR 31, nicht in main | Spielbar mit allen Fähigkeiten | Fell in größere Büschel, Pfoten, Flicken an der Achsel |
| Wick, GL!TCH | nur Konzept | | **Pausiert** |
| Gegner | main | 12 Einheiten und Goliath | Justins neues Urteil |

Reihenfolge nach dem Upload: [TASKS](../../tasks/TASKS.md). Ballast, Patch und Button sind ab dem Upload wieder freigegeben (Justin, 15:30).

## Fertig ist eine Figur, wenn
1. sie im Heldenvergleich neben Funke und Ballast nicht aus dem Stil fällt,
2. sie als schwarzer Schatten bei 100 Pixeln Höhe erkennbar ist,
3. die zwölf Ansichten aus der [Art Bible, Abschnitt 21](../artbible.md), vorliegen,
4. sie auf allen vier Grafikstufen angesehen wurde,
5. der erste Download unter 15 MB bleibt,
6. QA und Art Director zugestimmt haben.

## Heldenakten
Je Held entsteht hier eine eigene Datei nach der [Vorlage](../../templates/heldenakte.md), mit Identität, Körper, Kleidung, Griffpunkten und Bildtafeln (Ansichten, Gesichter, Silhouette, Material, Posen, Ich-Sicht, Skelett).

## Zu beachten
- GL!TCH: Das Jackenzeichen im Konzeptbild ähnelt Space Invaders. Er bekommt eine eigene Pixelfigur.
- Ballast nutzt `quelle/gesicht.js`, Ori, Chalk und Funke kommen aus Blender. Gemeinsam sind die Gesichtsmaße, nicht der Code.
- PR 27 (Zwischensequenzen) steuert die Mimik eines älteren Funke-Modells an.
- Modellregeln: [modelle.md](../modelle.md).
