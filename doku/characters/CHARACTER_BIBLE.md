# Character Bible

> **Story seit 1.1.:** die [Story-Bibel](../story/STORY_BIBLE.md) geht den Biografien hier und in helden.md vor. Fähigkeiten und Aussehen bleiben.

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

Weitere Detailstufen: 55–65 %, 25–35 %, 10–15 % und 3–6 % der Geometrie. Menschen haben 6,5 bis 7,5 Kopfhöhen. Vorschlag: Die Größe zählt bis zum Scheitel, ohne Haarknoten, Helm und Antenne. Bei neuen Größen müssen Kamerahöhe, Trefferzonen und Kollision mit (Gameplay).

## Stand
| Figur | Wo | Fertig | Wichtigste Lücke |
|---|---|---|---|
| Funke | main (PR 67) | Maske, schwere Uniform, gemalte Texturen | Heutiges Gewehr ergänzen und an der Figur zeigen, BREAKER-9 entfällt; Gesicht ohne Maske, Fernstufe, Figur und Ich-Sicht angleichen |
| Chalk | V3 auf `claude/project-thread-6irvs8`, nicht in main | Neue Figur, Skelett, 3 Gesichtsausdrücke | Abgleich mit Abschnitt 4, 12 weitere Ausdrücke |
| Ori | main (PR 68), Justins Urteil steht aus | Mantel, Haare, Gesicht, Hände, Posen | Faltenmenge und Rücken des Mantels, 218 cm mit Haarknoten, Schultern, Unterarme, Gesicht wie Funke, Drache |
| Ballast | main | Figur V4, Gesicht, sieben Gesten, Seilwinde | Größerer Kopf, Kragen, einzelne Finger, breitere Füße, 144.000 Dreiecke im Menü |
| Patch | main | Figur, 15 Display-Gesichter, Buddy, Medi, Mech | Feineres Gehäuse, Gelenke, Ausrüstung |
| Button | PR 31 eingearbeitet, Prüfung offen | Spielbar mit allen Fähigkeiten, Fell in gemalten Büscheln | Pfoten, Schal |
| Wick, GL!TCH | nur Konzept | | **Pausiert** |
| Gegner | main | 12 Einheiten und Goliath | Justins neues Urteil |

Reihenfolge nach dem Upload: [TASKS](../../tasks/TASKS.md). Ballast, Patch und Button sind ab dem Upload wieder freigegeben (Justin, 15:30).

## Fertig ist eine Figur, wenn
1. sie im Heldenvergleich neben Funke und Ballast nicht aus dem Stil fällt,
2. sie als schwarzer Schatten bei 100 Pixeln Höhe erkennbar ist,
3. die zwölf Ansichten aus der [Art Bible, Abschnitt 21](../artbible.md), vorliegen,
4. sie auf allen vier Grafikstufen angesehen wurde,
5. der erste Download unter 15 MB bleibt,
6. eine unabhängige Prüfung von Funktion und Optik bestanden ist.

## Heldenakten
[Funke](funke.md) · [Ballast](ballast.md) · [Chalk](chalk.md) · [Ori](ori.md) · [Button](button.md) · [Patch](patch.md) · [GL!TCH](glitch.md) (pausiert) · [Station 9](feuerwehr.md) (Ruiz und Mannschaft)

Aufbau nach der [Vorlage](../../templates/heldenakte.md). Die Bildtafeln (Ansichten, Gesichter, Silhouette, Material, Posen, Ich-Sicht, Skelett) entstehen mit dem Heldenvergleich nach dem Upload.

## Widersprüche in den Vorgaben
| Thema | Aussagen | Gilt |
|---|---|---|
| Größen | Ballast 235, Button 235, Ori 184, Chalk 178, Patch 120 cm in älteren Texten | Tabelle oben (15:07) |
| Oris Alter | 37 Jahre im Konzept, wirkt „Anfang bis Mitte 20“ im Art-Pass | Aussehen: Art-Pass. Alter in der Geschichte: **offen** |
| Mias Zeichnung an Ballast | Brust (Biografie), Unterarm (05:08) | Unterarm |
| Chalks Haare | Lockengruppen mit Fade (V3), Locs oder Twists (15:07) | Neuere Angabe; am Konzeptbild prüfen (Lesart) |
| Funkes Skelett | Vorgabe verlangt Mimik und Greifen, die Figur besteht aus starren Teilen | **offen**, vor den Bewegungen klären |

## Zu beachten
- GL!TCH: Das Jackenzeichen im Konzeptbild ähnelt Space Invaders. Er bekommt eine eigene Pixelfigur.
- Ballast nutzt `quelle/gesicht.js`, Ori, Chalk und Funke kommen aus Blender. Gemeinsam sind die Gesichtsmaße, nicht der Code.
- PR 27 (Zwischensequenzen) steuert die Mimik eines älteren Funke-Modells an.
- Modellregeln: [modelle.md](../modelle.md).
