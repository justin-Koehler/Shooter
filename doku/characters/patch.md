# Heldenakte · Patch

Stand: **archiviert** (Justin, 31.12.): nicht mehr im Spiel. Code, Modell und Töne liegen auf dem Branch `archiv/patch-button`. Die Akte bleibt zum Nachlesen; „Heute“ meint den Archivstand.

Maßgeblich ist die [Character Design Bible](../vorgaben/character-design-bible.md). „Lesart“ und „Vorschlag“ hat Justin nicht bestätigt. „Heute“ beschreibt den Code vom 30.12.2026.

## Identität und Hintergrund
P.A.T.C.H., Seriennummer PT-CH-0009, Wartungsroboter von ORBIT. Letzter Auftrag seines Technikers Arthur: „Reparier einfach alles, was du kannst.“ Biografie: [Helden](../helden.md).

## Persönlichkeit
Neugierig, optimistisch, versteht keinen Sarkasmus, sammelt Schrauben, hält Katzen für Vorgesetzte.

## Gameplay-Rolle
Support. Zahlen: `quelle/patch.js`.

## Körpergröße und Proportionen
115 cm (älter: 120 cm). Großer Kopf, kurze Glieder. Kollision heute 1,20 m, Radius 0,32 m, Augen 1,05 m. Braucht eigenes Balancing der Trefferzone.

## Primäre Formen
Abgerundete Rechtecke.

## Sekundäre Formen
Kreise.

## Gesicht
Display. 15 Gesichter gebaut (`quelle/patchgesicht.js`), dazu Blinzeln. Gegen die Zustände in Abschnitt 9.2 abgleichen; Übergänge zwischen Gesichtern und Kopfneigung prüfen.

## Haare
Keine; bewegliche Antenne.

## Kleidung
Keine; elfenbeinfarbenes Gehäuse in Segmenten mit Fugen, Torx-Schrauben, Wartungsöffnungen, Stoßschutz, Lüftung, Reparaturstellen.

## Materialien
Rauheit je Material: [Character Design Bible](../vorgaben/character-design-bible.md), Abschnitt 12. Kunststoff matt, Gummi an Sohlen und Kanten, Glas am Display.

## Farbpalette
Warmweiß, Orange, Mintgrün ([Art Bible](../artbible.md), Abschnitt 8.2).

## Ausrüstung
Werkzeugrucksack, Sticker. Neu: ausfahrbarer Scanner, Verbandskartuschen, seitliche Fächer, Ladeanschluss, Statuslampen.

## Waffen
Nagelpistole FIX-IT 9000.

## Fähigkeiten
Magnetstiefel, Medi, Buddy, Bumper, Dome, Mech. Texte: `quelle/heldenkonfig.js`.

## Animationen
Ruhe: Kopf neugierig neigen. Lauf: schnell, trippelnd, leicht federnd. Haltung: aufmerksam.

## Weltinteraktionen
Automaten, Kameras, Aufzüge, Türen: [Synergy](../synergy.md). Nichts davon gebaut.

## Darstellung in der Ich-Sicht
Greifer und Nagelpistole, im Mech eigenes Cockpit.

Die Anzeige sitzt an ihm (Justin): Nägel und Geschütze am Nagler; Mech-Teile, Knopf, Heiler und Gesicht auf dem linken Unterarm; Magnet am Handschuh. Werte und Bauteile in `quelle/patchanzeige.js`.

## Skelett und Griffpunkte
Einzelteile aus `modelle/patch.glb`: `kopf`, `display`, `antenne`, `rumpf`, `rucksack`, `arm_*`, `bein_*`, `waffe`. Neu nötig: Kugelgelenke, teleskopierbare Unterarme, Servos.

## Technische Budgets
Ziel 30.000–50.000 Dreiecke. Heute rund 54.000 (Angabe in [umsetzung.md](../umsetzung.md)).

## Unverzichtbare Merkmale
Digitales Gesicht, medizinisches Design, kleines weißes Gehäuse.

## Referenzbilder, positiv und negativ
Positiv: R1 für den Ausdruck am Display. Negativ: zu einfache, saubere Flächen neben Ballast.

## Abnahmekriterien
Gemeinsame Liste in der [CHARACTER_BIBLE](CHARACTER_BIBLE.md#fertig-ist-eine-figur-wenn). Zusätzlich: wirkt wie eine kleinere Baureihe aus derselben Technik wie Ballasts Anzug.
