# Heldenakte · Button

Stand: spielbar im aktuellen Hauptstand (PR 31 eingearbeitet, 30.12.2026), Prüfung durch QA und Art Director offen. Konzept: [Die Erwachten](../vorgaben/die-erwachten.md).

Maßgeblich ist die [Character Design Bible](../vorgaben/character-design-bible.md). „Lesart“ und „Vorschlag“ hat Justin nicht bestätigt. „Heute“ beschreibt den Code vom 30.12.2026.

## Identität und Hintergrund
Mias Kuscheltier, durch den Riss lebendig. Sucht Mia und trägt ihr Armband.

## Persönlichkeit
Liebevoll, mutig, tollpatschig. „Solange ich da bin, musst du keine Angst haben.“

## Gameplay-Rolle
Tank für Einsteiger. Kernmechanik Füllung. Zahlen: `quelle/button.js`, Karten für FRACTURE: `quelle/infinity_helden.js` (**Vorschlag**, 15 Karten in den Gruppen Paws, Stuffing, Hugs).

## Körpergröße und Proportionen
225 cm (älter: 235 cm, so ist er gebaut). Bauch vom Brustvolumen absetzen, Arme weiter vom Körper, Pfoten größer, Füße breiter. Kollision 2,20 m, Radius 0,50 m, Augen 1,95 m. Muss durch die Missionszugänge passen.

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
Rauheit je Material: [Character Design Bible](../vorgaben/character-design-bible.md), Abschnitt 12. Plüsch, Strick, Stoffflicken, glänzender Knopf. Heute: Fell als gemalte Büschel, die wie Schindeln übereinander liegen (`fBueschel` in `quelle/buttonstoff.js`), auf den schwachen Stufen dieselbe Zeichnung ohne Schalen. Alle Stoffe nutzen den gemeinsamen Charaktershader (`COMIC_MEISTER`).

## Farbpalette
Karamellbraun, Creme, verwaschenes Rot ([Art Bible](../artbible.md), Abschnitt 8.2).

## Ausrüstung
Armband mit Mias Namen, Flicken in verschiedenen Stoffen, dicke Stiche, Füllwatte, Stoffetikett.

## Waffen
Stoffpfoten.

## Fähigkeiten
| Taste | Name | Wirkung |
|---|---|---|
| Linksklick | Tatzenhieb (Paws) | Breite Hiebe links und rechts im Wechsel. Nach oben gezielt treffen sie auch Drohnen (**Vorschlag**: ohne das blieben Räume hängen, in denen nur noch Flieger leben) |
| Rechtsklick halten | Beschützer (Protector) | Arme auf, fängt Schüsse um sich herum mit dem Bauch, kostet Füllung |
| E | Zusammenflicken (Stitch Up) | Füllt Watte auf und heilt, neben einem alten Sofa ganz voll |
| V | Knuddler (Big Hug) | Packt einen kleinen Gegner, drückt und wirft ihn |
| Q | NIEMAND TUT DIR WEH | Zehn Sekunden fünf Meter groß, stampft, kein Schuss kommt in seiner Nähe durch |
| Umschalt | – | Frei. Das Rollen hat Justin am 30.12. um 18:39 gestrichen |
| Passiv | Weiche Füllung | Nimmt einen Teil jedes Treffers. Je leerer, desto schneller und schmaler |

## Animationen
Ruhe: Schal zurechtrücken. Lauf: wippend, weich. Haltung: leicht vorgebeugt. Stauchen und Strecken, Bauch und Ohren schwingen nach.

## Weltinteraktionen
Gebaut: Sofas als Wattevorrat, schmale Spalten, Treppen, Hydrantenwasser. Offen: drei Wechselwirkungen mit Helden, Platz in der Feuerwache.

## Darstellung in der Ich-Sicht
Zwei Tatzen (`quelle/buttonbild.js`), mit kleineren Büscheln und hellerem Schatten als die Figur.

Sein Körper ist die Anzeige (Justin): Füllung an der Form der Tatzen, gefangene Schüsse als Beulen, E an der Garnrolle, Ultimate an Mias Armband. Werte und Darstellung in `quelle/buttonanzeige.js` und `quelle/buttonpfote.js`.

## Skelett und Griffpunkte
Durchgehende Haut, Knochen in `werkzeuge/figuren/button.py`: `huefte`, `rumpf`, `kopf`, `ohr_*`, `arm_*`, `unterarm_*`, `hand_*`, `finger_*`, `daumen_*`, `bein_*`, `fuss_*`, sechs Schalknochen. Die Arme sind in der Bindehaltung um 26 Grad abgespreizt, damit der Unterarm nicht mit der Seite verschmilzt. Der karierte Flicken hängt fest am Rumpf.

## Technische Budgets
Ziel 45.000–80.000 Dreiecke. Fellschalen vervielfachen die gezeichneten Dreiecke (bis 14 Schalen auf Hoch), deshalb Bildrate messen (steht aus). Das Modell liegt in `helden.paket` und lädt erst, wenn Button gebraucht wird.

## Unverzichtbare Merkmale
Knopfauge, Kreuzauge, roter Schal, Flicken, weiche Körperform.

## Referenzbilder, positiv und negativ
Negativ: Fell auf R1, zu fein und zu realistisch. Positiv auf R12: Knopfauge, Kreuzauge, Schal, Nähte, Flicken ([Referenzen](../../references/README.md)).

## Abnahmekriterien
Gemeinsame Liste in der [CHARACTER_BIBLE](CHARACTER_BIBLE.md#fertig-ist-eine-figur-wenn). Zusätzlich: Fell aus 5, 15 und 30 m als weiche Fläche lesbar, auch ohne Schalen auf Niedrig und Kartoffel.
