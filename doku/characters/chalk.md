# Heldenakte · Chalk

Umfangreichste Überarbeitung. Stand 30.12.: Figur an das Konzeptbild angeglichen (Gesicht, Haare, Hose, Sneaker, Rucksack, Handschuhe), Spraydose in der Hand; unabhängige Prüfung sowie Justins Urteil stehen aus. Vorgaben: [Chalk V3](../vorgaben/chalk-v3.md), [Gesicht](../vorgaben/chalk-gesicht.md) (neuer), [Konzept](../vorgaben/chalk-und-ori.md).

Maßgeblich ist die [Character Design Bible](../vorgaben/character-design-bible.md). „Lesart“ und „Vorschlag“ hat Justin nicht bestätigt. „Heute“ beschreibt den Code vom 30.12.2026.

## Identität und Hintergrund
Chalk ist seit dem 31.12. eine Frau und heißt Marisol Rivera (Justin). Ältere Angaben zu Gesicht, Bart und Körper weiter unten sind überholt; die Texte in `doku/vorgaben/` nennen noch Mateo.
Marisol Rivera, 24, Straßenkünstlerin aus Brooklyn.

## Persönlichkeit
Humorvoll, impulsiv, frech. Überspielt Angst mit Witzen. Wirkt immer, als habe sie gerade eine verrückte Idee.

## Gameplay-Rolle
Controller. Zeichnet unter Gefechtsstress. Zahlen: `quelle/chalk.js`, `quelle/doodle.js`.

## Körpergröße und Proportionen
175 cm (älter: 178 cm). Schlank, sportlich, größere Hände und Füße. Kollision heute 1,78 m, Augen 1,64 m.

## Primäre Formen
Dreiecke.

## Sekundäre Formen
Abgeschrägte Rechtecke. Sekundäre Formen fehlten der alten Figur am meisten.

Kopf seit dem 01.01. neu (Justin: „Ja, übernehmen und ins Spiel einbauen“): `kopf_chalk*.py`, Einbau mit `kopf_chalk_spiel.py`, siehe [gemalter-stil](../art/gemalter-stil.md). Davor: Gesicht vom 31.12. abends nach Justins Figurentext: Werte in `werkzeuge/blender/chalk_frau_kopf.py`; nur den Kopf tauscht `chalk_frau_spiel.py <ordner>/kopf.npz --nur-kopf`. Der leicht gehobene Mundwinkel folgt dem neueren Text; Justins Urteil steht aus.

## Gesicht
Jung und kompakt, volle Wangen, größere Augen, kräftige geometrische Brauen mit Schlitz, einseitiges Grinsen mit Zähnen, kleiner Kinnbart, kein Schnurrbart. „Mein wichtigster Punkt ist die Persönlichkeit.“

## Haare
Kurze Locs oder Twists nach oben, verschieden groß, türkise Spitzen, rasierte Muster an den Seiten (Character Design Bible 4.2). Die ältere Vorgabe V3 nennt 12 bis 18 Lockengruppen und einen Fade. Welche Form gilt, wird am neuen Modell gegen das Konzeptbild geprüft.

## Kleidung
Seit Justins Figurentext vom 31.12. abends (geht vor den älteren Angaben in V3 und Bible): leicht übergroße, runde Bomberjacke in entsättigtem Petrolgrün mit Saumbund, rechter Ärmel hochgeschoben, links ein weiter gerippter Abschluss; schlichtes dunkles Oberteil; lockere gerade Hose aus schwerem, dunklem Stoff ohne Seitentaschen; eine Werkzeugtasche mit Kreiden an der linken Hüfte; zwei Sneaker desselben Modells. Ihr Motiv ist der unvollendete Kreis (Oberarm, Oberschenkel). Kreidespuren nur an Fingern, Ärmelenden, rechtem Oberschenkel und Tasche. Im Stand: Gewicht links, Hüfte verschoben, rechtes Knie angewinkelt (`quelle/chalkleben.js`). Noch da, aber im Text nicht genannt: der Rucksack. Justin, 1.1., zu den Bildern: „Ja sind gut“.

## Materialien
Rauheit je Material: [Character Design Bible](../vorgaben/character-design-bible.md), Abschnitt 12. Nylon, Baumwolle, Canvas, Leder und Gummi klar trennen.

## Farbpalette
Nach Justins Figurentext vom 31.12. (neuer als die Palette davor): Petrol Jacke, Anthrazit Hose, warmes Creme, Pink nur an Kreide und Pigment, kein Gelb. Werte: `GRUND` in `werkzeuge/blender/chalk_malen.py`.

## Ausrüstung
Kopfhörer, Sprühdosenhalterung, Farbkartuschen, Umhängetasche, fingerlose Handschuhe, eigenes Zeichen: gekröntes Grinsen.

## Waffen
Spraydose statt Pistole (Justin, 30.12., 18:43). Die ganze Dose ist durchsichtig, die schwappende Farbe darin zeigt den Farbvorrat; ist sie leer, wirft er sie weg und holt eine neue. Auf dem Glas stehen die fünf Zeichnungen als Skizze mit Kosten als Tropfen, sie verblassen, wenn die Farbe nicht reicht. Doodles Krone auf dem Deckel füllt sich mit der Ultimate, der Radiergummi hängt an einer Schnur und wächst nach E nach. Gebaut in `quelle/chalkdose.js`. Regel für alles daran: „Die Bildschirmmitte gehört dem Gegner“ (Justin), im Kampf höchstens ein auffälliges bewegtes Element, nichts pulsiert dauernd. Warnzeichen ab 25 % Farbe, Krone füllt sich Zacke für Zacke, Augen am Radiergummi nur außer Kampf, Doodle im Glas nur bei Ultimate und Ansehen. Dosenwechsel: `hoch`, `leer`, jedes fünfte Mal `beine` (Lesart). Die Figur trägt Gehäuse, Krone und Radiergummi, keine Skizzen.

Graffitis (Justin, 31.12.): dezent und matt. T öffnet ein kleines Rad, das nur freigeschaltete Motive zeigt (keine gesperrten Felder), erstes Motiv ist eine Krone; weitere werden später durch Missionen und Erfolge freigeschaltet (`schalteFrei` in `quelle/chalkmotive.js`, noch ruft es niemand).

## Fähigkeiten
WALL, BUBBLE, BOUNCE, POP, Slide, Radierer, MASTERPIECE (Doodle, [Vorgabe](../doodle.md)). Weitere Zeichnungen: Konzept.

## Animationen
Ruhe: Sprühdose drehen, im Rhythmus wippen. Lauf: federnd. Haltung: locker. Gebaut auf dem Branch: Nicken zur Musik, federnder Rucksack, Blinzeln, Grinsen, Kampfgrinsen, Scribbler-Wirbel. Der Scribbler-Wirbel ist ersetzt: er schüttelt die Dose, wirft sie hoch und fängt sie. Dazu Landen in den Knien, Sprühen, Zeichnen und Ultimate-Vorführung in der Heldenauswahl. Ausdrücke in der Figur: Liste `AUSDRUCK` in `held_chalk.py`, wann sie kommen: `quelle/chalkleben.js`. Offen: gezeichnet wird bei Mitspielern noch nicht gezeigt (Zustand wird nicht übertragen).

## Weltinteraktionen
Sechs Stadt-Interaktionen gebaut, aber nur auf `claude/project-thread-7iuucc`. Ideen: [Synergy](../synergy.md).

## Darstellung in der Ich-Sicht
Hände und Spraydose aus `bemalt/chalk_ego.glb` (`chalk_ego.py`). Der Zeigefinger liegt auf dem Sprühkopf und drückt beim Sprühen (Ausdruck `druck`), die drei anderen Finger umschließen das Gehäuse, der Daumen hält dagegen (`GRIFF` und `griff()` in `chalk_ego.py`, dieselben Winkel nutzt die Figur), beim Dosenwechsel wirft er die alte weg und schüttelt die neue. Lage im Bild: `lage` in `quelle/chalkego.js`. Die HAND als Zeichnung ist ein eigenes Modell mit Knochen: `bemalt/chalk_hand.glb` (`chalk_hand.py`), bemalt und bewegt in `quelle/chalkhand.js`.

## Skelett und Griffpunkte
32 Knochen (`modelle/chalk.glb`), darunter `hand_*`, `finger_*`, `spitzen_*`, `daumen_*`, `waffe` (Dose), `stand`, `duese`, `rucksack`, `locke`. Offen: Fußgelenke und Standpunkte für Treppen prüfen.

## Technische Budgets
Ziel 45.000–70.000 Dreiecke. Gemessen beim Bauen: am 30.12. nah 37.511, fern 5.997 (vorher 60.150 und 13.232).

## Unverzichtbare Merkmale
Türkise Jacke, pinke Akzente, Kopfhörer, Graffiti-Ästhetik.

## Referenzbilder, positiv und negativ
Verbindlich: R8, Konzeptbild. Lesart: Das Bild geht vor geschriebenen Maßen. Negativ: Chalk auf R1, das ist noch die alte, kantige Figur.

## Abnahmekriterien
Gemeinsame Liste in der [CHARACTER_BIBLE](CHARACTER_BIBLE.md#fertig-ist-eine-figur-wenn). Zusätzlich: Gesicht in denselben drei Winkeln, Ausdrücken und im selben Licht wie das Konzeptbild.
