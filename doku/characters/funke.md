# Heldenakte · Funke

Maßstab für alle menschlichen Helden (Justin, 15:07). Stand: Umbau mit Maske in main (PR 67). **Neu (Justin, 31.12., Masterprompt): 178 cm, 7,1 Kopfhöhen, 38 bis 45 Jahre, breites kantiges Gesicht, kurzer Vollbart**; das geht den älteren Maßen unten vor. Schritt 1 (Kopf, Proportionen) ist gebaut: `werkzeuge/blender/funke_neu_kopf.py`, `BEINE` und `KOPFMASS` in `helden_funke.py`. Schritt 2: neues Gesicht auch unter Helm und Maske, Jacke nach der Palette, ohne Karabiner und Stern. Bekannt: Kleidung und Gewehr sind noch nicht neu konstruiert, Mimik und eine Fernstufe fehlen. Volle Vorgabe: [Funke](../vorgaben/funke-ueberarbeitung.md).

Maßgeblich ist die [Character Design Bible](../vorgaben/character-design-bible.md). „Lesart“ und „Vorschlag“ hat Justin nicht bestätigt. „Heute“ beschreibt den Code vom 30.12.2026.

**Neu, Justin, 30.12., 16:16: Character Art Direction 3.0.** Sie geht bei Maßen, Farben, Gesicht, Helm, Falten, Maske und Budget vor. Die vorhandene Figur bleibt Grundlage. Umbau nach dem Upload.

## Identität und Hintergrund
Jonas Keller, 31, Feuerwehrmann der Station 9. Verweigert den Befehl, Eingeschlossene aufzugeben, und erwacht, als seine Axt an einer Stahltür weiß glüht. Biografie: [Helden](../helden.md). Nicht bestätigt: ob seine Schwester Sophie in der Geschichte bleibt ([LORE_BIBLE](../story/LORE_BIBLE.md)).

## Persönlichkeit
Sarkastisch, beschützend, erfahren. Witzelt in Gefahr, bittet schlecht um Hilfe, prüft in jedem Gebäude die Notausgänge, liebt FIZZ! Mango und Basketball.

## Gameplay-Rolle
Damage. Wechsel zwischen Fern- und Nahkampf über die Hitze. Zahlen: `quelle/funke.js`, `quelle/axt.js`.

## Körpergröße und Proportionen
180 cm ohne Helm, 186–189 cm mit Helm, sieben Kopfhöhen, betonte V-Form: Schultern breiter, Taille schmaler, Kopf, Hände und Unterarme größer. Athletisch, breite Schultern, kräftiger Nacken und Unterarme. Ballast bleibt sichtbar massiver. Kollision heute 1,80 m, Augen 1,72 m.

## Primäre Formen
Rechtecke; Umriss als umgekehrtes Dreieck.

## Sekundäre Formen
Kreise: Filter, Manometer, Druckflaschen, Helmplakette.

## Gesicht
**Mimik (gebaut 01.01.):** acht Ausdrücke und Sprechbewegung, Werte in `quelle/mimik.js`. Neutral ist freundlich (Justin, 1.1.). Bau: [Gemalter Stil](../art/gemalter-stil.md), Abschnitt „Mimik“.

Kantiger Kiefer, größere Augen in Petrol oder Türkis, kräftigere gezeichnete Brauen, Narbe an einer Braue, Dreitagebart, Ruß. Mund und Nase bedeckt die Atemschutzmaske; sie bleibt (Lesart, Abschnitt 18 der Character Design Bible nennt sie nicht). Zustände der Maske: am Hals beim Erkunden und im Gespräch, hochgezogen im Kampf, aktiv im Rauch, glühend in der Ultimate.

## Haare
Dunkelbraun mit Kastanienton, größere modellierte Strähnen, einzelne auf der Stirn.

## Kleidung
Schwere orange Einsatzjacke mit hohem Kragen, verstärkten Ellenbogen, Druckknöpfen und Schriftzug KELLER; dunkelblaue Hose; kantige Feuerwehrstiefel; roter Helm mit der 9.

## Materialien
Rauheit je Material: [Character Design Bible](../vorgaben/character-design-bible.md), Abschnitt 12. Schutzstoff und Reflexstreifen müssen sich deutlich unterscheiden. **Farbtexturen nicht ändern**, bis der Charaktershader steht (Bitte des Art Directors, [Charaktershader](../art/charaktershader.md)). Danach entfallen darin gemaltes Licht, Lichtkanten, Raster und Schraffur; Pinselstriche, Ruß und Abrieb bleiben.

## Farbpalette
Grundfarben nach 3.0: Jacke `#EE792A`, Hose `#343D5C`, Helm `#C83840`, Iris innen `#4DA8B4`. Ältere Werte in der Vorgabe, Abschnitt 7, gelten nur, wo 3.0 nichts sagt.

## Ausrüstung
Maske mit zwei Seitenfiltern und Schlauch, Druckflaschen, Axt am Rücken, Funkgerät, Karabiner mit Seil, Namensschild.

## Waffen
Feuerwehraxt und das heutige Gewehr. **Justin hat entschieden (30.12., 16:05): „Heutiges Gewehr behalten“.** Die BREAKER-9 kommt nicht ins Spiel, der Entwurf (`claude/project-thread-kt2akh`, 1887bd2) dient als Vorlage für Einzelteile. Nach dem Upload kommen Manometer, Kupferleitungen und türkise Zellen nach und nach ans heutige Gewehr. Unverändert bleiben weiße Panzerung, Warnzeichen, Munitionsanzeige, Handschuhe und roter Ärmel ([Spielersicht](../vorgaben/spielersicht.md), Abschnitt 7).

## Fähigkeiten
Gewehr, Backblast, Breach, Druckflasche, Axt, Entlüften und perfektes Nachladen, Flammenwerfer. Texte: `quelle/heldenkonfig.js`.

## Animationen
Ruhe: Helm richten, Brille hochschieben, Manometer prüfen, Axt kontrollieren, Gewicht verlagern. Lauf: sportlich, kontrolliert. Haltung: selbstbewusst.

## Weltinteraktionen
Hydrant, Dampf, Metalltüren, Rauch und Wärmebild: [Weltinteraktion](../weltinteraktion.md), Abschnitt 2, und [Synergy](../synergy.md). Nichts davon gebaut.

## Darstellung in der Ich-Sicht
Handschuhe, Streifen, Armbänder, Verschlüsse, Nummern und Waffe müssen mit der Figur übereinstimmen. Heute trägt die Figur ein anderes, dunkles Gewehr; sie bekommt das der Ich-Sicht. **Offen:** Der Ärmel ist in der Ich-Sicht rot, die Jacke der Figur orange. Waffenhaltung nach Lage: Gameplay, Zustand aus `spiel.lage`.
Anzeigen an der Figur (`quelle/funkeanzeige.js`, Prüfung `tests/funkeanzeige_browser.mjs`): Display = Munition, Metall = Hitze, Klappen = R (zu: lädt oder zu kalt), Zellen = Hitze bis zum Flammenwerfer (läuft er, sind alle sechs weiß, den Rest zeigt der Balken im Display; Lesart), Flasche = E, Nadel im Druckmesser = Hitze (rotes Feld ab 75 %), gelbe Streifen am linken Ärmel = Breach (Shift). Alles steht still; wird etwas bereit, kommt ein Impuls, einmal.

Handschuhe, Streifen, Armbänder, Verschlüsse, Nummern und Waffe müssen mit der Figur übereinstimmen. Heute trägt die Figur ein anderes, dunkles Gewehr; sie bekommt das der Ich-Sicht. **Offen:** Der Ärmel ist in der Ich-Sicht rot, die Jacke der Figur orange. Waffenhaltung nach Lage: Gameplay Engineer, Zustand aus `spiel.lage`.

## Skelett und Griffpunkte
Einzelteile ohne Haut: `rumpf`, `kopf`, `maske`, `arm_l/r`, `bein_l/r`, `axt`, `waffe`, `muendung`. Keine einzeln beweglichen Finger, keine Gelenke an Ellenbogen und Knie. **Das begrenzt das Greifen** (Mimik geht seit 01.01. über Formen im Kopf) und muss vor den P2-Bewegungen geklärt werden (Vorschlag: Skelett wie bei Ori).

## Technische Budgets
Ziel 69.000 Dreiecke, Stufen 41.400, 20.700, 8.280, 3.450. Vorschlag: leichte Fassung im ersten Download, volle Figur lädt nach. Heute rund 38.000 (`modelle/helden.glb`).

## Unverzichtbare Merkmale
Helm, orangefarbene Schutzkleidung, Axt, Brille; dazu die Maske (Lesart).

## Referenzbilder, positiv und negativ
Positiv: R1 für Material und Gesicht, R2 für die Waffe. Negativ: das dunkle Gewehr auf R1. Dort steht noch die alte Figur ohne Maske ([Referenzen](../../references/README.md)).

## Abnahmekriterien
Gemeinsame Liste in der [CHARACTER_BIBLE](CHARACTER_BIBLE.md#fertig-ist-eine-figur-wenn). Zusätzlich: Figur und Ich-Sicht nebeneinander, gleiche Teile sind gleich.
