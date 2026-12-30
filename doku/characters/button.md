# Heldenakte · Button

Stand: spielbar in PR 31 (`claude/project-thread-xqi9ec`, ec26a94), nicht in main. Weiterarbeit ist ab dem Upload frei. Konzept: [Die Erwachten](../vorgaben/die-erwachten.md).

Maßgeblich ist die [Character Design Bible](../vorgaben/character-design-bible.md). „Lesart“ und „Vorschlag“ hat Justin nicht bestätigt. „Heute“ beschreibt den Code vom 30.12.2026.

## Identität und Hintergrund
Mias Kuscheltier, durch den Riss lebendig. Sucht Mia und trägt ihr Armband.

## Persönlichkeit
Liebevoll, mutig, tollpatschig. „Solange ich da bin, musst du keine Angst haben.“

## Gameplay-Rolle
Tank für Einsteiger. Kernmechanik Füllung. Zahlen: `quelle/button.js` auf dem Branch.

## Körpergröße und Proportionen
225 cm (älter: 235 cm, so ist er gebaut). Bauch vom Brustvolumen absetzen, Arme weiter vom Körper, Pfoten größer, Füße breiter. Kollision auf dem Branch 2,20 m, Radius 0,50 m, Augen 1,95 m. Muss durch die Missionszugänge passen.

## Primäre Formen
Kreise.

## Sekundäre Formen
Ovale.

## Gesicht
Großes Knopfauge mit Fadenkreuz und Löchern, gesticktes zweites Auge, Stoffnase, Mundnaht, ungleiche Ohren, eine reparierte Ohrkante. Bewusst minimal.

## Haare
Fell in großen, gestalteten Büscheln statt feiner Fasern, größere Schattenflächen, Büschel nur gezielt am Umriss.

## Kleidung
Roter Kinderschal mit großer Strickstruktur, Fransen und Nachschwingen.

## Materialien
Rauheit je Material: [Character Design Bible](../vorgaben/character-design-bible.md), Abschnitt 12. Plüsch, Strick, Stoffflicken, glänzender Knopf. Heute ist die feine Struktur zu dominant.

## Farbpalette
Karamellbraun, Creme, verwaschenes Rot ([Art Bible](../artbible.md), Abschnitt 8.2).

## Ausrüstung
Armband mit Mias Namen, Flicken in verschiedenen Stoffen, dicke Stiche, Füllwatte, Stoffetikett.

## Waffen
Stoffpfoten.

## Fähigkeiten
Tatzenhieb, Beschützer, Kugelrunde Sache, Zusammenflicken, Knuddler, NIEMAND TUT DIR WEH.

## Animationen
Ruhe: Schal zurechtrücken. Lauf: wippend, weich. Haltung: leicht vorgebeugt. Stauchen und Strecken, Bauch und Ohren schwingen nach.

## Weltinteraktionen
Gebaut auf dem Branch: Sofas als Wattevorrat, schmale Spalten, Treppen, Hydrantenwasser. Offen: drei Wechselwirkungen mit Helden, Platz in der Feuerwache.

## Darstellung in der Ich-Sicht
Zwei Tatzen (`quelle/buttonbild.js` auf dem Branch).

## Skelett und Griffpunkte
Durchgehende Haut, Knochen in `werkzeuge/figuren/button.py`: `huefte`, `rumpf`, `kopf`, `ohr_*`, `arm_*`, `unterarm_*`, `hand_*`, `finger_*`, `daumen_*`, `bein_*`, `fuss_*`, sechs Schalknochen. Bekannt: Der karierte Flicken an der Achsel zieht sich bei erhobenen Armen.

## Technische Budgets
Ziel 45.000–80.000 Dreiecke. Fellschalen vervielfachen die gezeichneten Dreiecke (bis 14 Schalen auf Hoch), deshalb Bildrate messen. Erster Download unter 15 MB.

## Unverzichtbare Merkmale
Knopfauge, Kreuzauge, roter Schal, Flicken, weiche Körperform.

## Referenzbilder, positiv und negativ
Negativ: Fell auf R1, zu fein und zu realistisch. Positiv auf R12: Knopfauge, Kreuzauge, Schal, Nähte, Flicken ([Referenzen](../../references/README.md)).

## Abnahmekriterien
Gemeinsame Liste in der [CHARACTER_BIBLE](CHARACTER_BIBLE.md#fertig-ist-eine-figur-wenn). Zusätzlich: Fell aus 5, 15 und 30 m als weiche Fläche lesbar, auch ohne Schalen auf Niedrig und Kartoffel.
