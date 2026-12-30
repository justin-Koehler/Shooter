# Heldenakte · Ballast

Maßstab für alle mechanischen Konstruktionen (Justin, 15:07). Stand: Figur V4 in main. Weiterarbeit ist ab dem Upload frei.

Maßgeblich ist die [Character Design Bible](../vorgaben/character-design-bible.md). „Lesart“ und „Vorschlag“ hat Justin nicht bestätigt. „Heute“ beschreibt den Code vom 30.12.2026.

## Identität und Hintergrund
Gabriel „Gabe“ Moreno, 43, U-Bahn-Fahrer aus Brooklyn, Vater von Mia. Der Bergungsanzug bändigt die Bewegungsenergie des verschwundenen Zuges. Biografie: [Helden](../helden.md).

## Persönlichkeit
Geduldig, warm, Beschützer. Gibt sich die Schuld an Mias Verschwinden. Trägt Bonbons bei sich, singt beim Reparieren. „Auf den ersten Blick unaufhaltsame Maschine, auf den zweiten der liebevolle Vater.“

## Gameplay-Rolle
Tank mit Schwung. Zahlen: `quelle/ballast.js`. Stand des Fehlers am Bremsschild: [KNOWN_BUGS](../../tasks/KNOWN_BUGS.md).

## Körpergröße und Proportionen
245 cm im Anzug (älter: 235 cm). Kopf 5–8 % größer testen, Standfläche breiter. Kollision heute 2,20 m hoch, 0,45 m Radius, Augen 2,10 m: bei neuer Größe mit Gameplay Engineer und World Designer abstimmen, er muss durch die Missionszugänge passen.

## Primäre Formen
Quadrate.

## Sekundäre Formen
Zylinder: Kolben, Turbinen, Trommel.

## Gesicht
Warm und breit, kräftige Brauen, braune Augen, Vollbart. Aus `quelle/gesicht.js` (`GABE`).

## Haare
Kurz, schwarz, graue Schläfen; unter der Kapitänsmütze.

## Kleidung
Exoskelett aus Bergungsanzug und U-Bahn-Teilen. Neu: Schutzkragen, gepolsterte Fassung, bewegliche Nackenplatten, sichtbarer Übergang zum Menschen.

## Materialien
Rauheit je Material: [Character Design Bible](../vorgaben/character-design-bible.md), Abschnitt 12. Lackierter Stahl, blankes Metall an Kontaktstellen, Gummi an Griffen und Bälgen.

## Farbpalette
Industriegelb, Stahlblau, Kupfer ([Art Bible](../artbible.md), Abschnitt 8.2).

## Ausrüstung
Mias Zeichnung klein auf der Innenseite des linken Unterarms (Justin, 05:08; älter: Brust). Brustplatte mit Transit-Zeichen, 09 und Herzaufkleber. Taschenuhr, Schlüsselbund. Wappen, Schrift und Nummern wie bei Funke (Engine 9).

## Waffen
Hydraulische Fäuste, Stahlseil.

## Fähigkeiten
Kolbenfäuste, Schienenbrecher, Stahlseil, Notbremsung, Entgleisung. Texte: `quelle/heldenkonfig.js`.

## Animationen
Ruhe: Hydraulik entlasten. Lauf: schwer. Haltung: breiter Stand. Vorhanden: Gesten in `quelle/ballastleben.js` (Auftritt, Mütze, Schraube, Rotor, Uhr, Brot, Zeichnung). Auch das Umdrehen muss schwer wirken.

## Weltinteraktionen
Autos heben, als Schild halten, werfen; Laternen, Trümmer, Rettungen: [Weltinteraktion](../weltinteraktion.md), Abschnitt 1. Erster Auftrag: [PAN-017](../../tasks/backlog/PAN-017-ballast-fahrzeugschild.md). Nichts davon gebaut.

## Darstellung in der Ich-Sicht
Zwei Unterarme mit Fäusten, unter 20.000 Dreiecke je Arm. Anzeigen an der Figur (`quelle/ballastanzeige.js`, Prüfung `tests/ballastanzeige_browser.mjs`): Tachometer links = Geschwindigkeit (gelb ab Rammtempo, rot schraffiert = volle Aufprallkraft), Stahlplatten = Rüstung in vier Zuständen, Bremsscheibe mit Zange rechts = E, Bahnsignal = Ultimate (rot, ab halber Ladung gelb, grün = bereit; Lesart). Regeln liest nur `werte()`, mit Rückfall für den Umbau. F öffnet die Klappe über Mias Zeichnung, innen klebt ein Familienfoto.

## Skelett und Griffpunkte
Skelett im Code (`quelle/ballastfigur.js`): `rumpf`, `kopf`, `schulter_*`, `arm_*`, `unterarm_*`, `hand_*`, `kralle_*`, `bein_*`, `unterschenkel_*`, `fuss_*`. Zwei-Knochen-Rechnung für Arme: `greif()` in `ballastleben.js`. **Für PAN-017 fehlen:** Griffpunkte an den Fahrzeugen, zwei Griffhöhen, Abbruch in jeder Phase, Daumengelenk.

## Technische Budgets
Ziel 80.000–120.000 Dreiecke. Heute 144.000 im Menü, unter 80.000 als Mitspieler.

## Unverzichtbare Merkmale
Kapitänsmütze, Bart, industrielles Exoskelett, riesige Fäuste.

## Referenzbilder, positiv und negativ
Positiv: R11 (vorn und hinten) und R1 für Mechanik und Masse ([Referenzen](../../references/README.md)). Negativ: kleiner, aufgesetzter Kopf auf R1.

## Abnahmekriterien
Gemeinsame Liste in der [CHARACTER_BIBLE](CHARACTER_BIBLE.md#fertig-ist-eine-figur-wenn). Zusätzlich: Ellenbogen, Schulter und Knie im vollen Bewegungsbereich ohne Durchdringung; beide Hände an zwei Griffhöhen.
