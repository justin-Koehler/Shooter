# Bekannte Fehler

Neue Fehler mit Fundort und Weg zum Nachstellen eintragen. Behobenes löschen, der Verlauf steht in Git.

| Schweregrad | Bedeutung (Justin, 15:35) |
|---|---|
| P0 | Spiel startet nicht oder Fortschritt unmöglich |
| P1 | Zentrale Spielmechanik defekt |
| P2 | Deutliche Einschränkung |
| P3 | Kleiner funktionaler Fehler |
| P4 | Sieht falsch aus |

Der Schweregrad ist nicht der Vorrang in [TASKS](TASKS.md). Ausführliche Berichte: [Vorlage](../templates/fehlerbericht.md).

| Schwere | Fehler | Bereich | Zustand |
|---|---|---|---|
| P4 | Mission 1, Hoch und Mittel: die große Neun an Station 9 geht in der Morgensonne fast im Hell auf (Blick von der Straße Richtung Wache) | Stadt | offen |
| P3 | Hound schwebt rund 0,5 m über dem Boden und springt nicht richtig hoch: `a.flug` (Sprungdauer) macht ihn in `bewege()` in `aegis.js` zum Flieger (aus dem Code gelesen, in The Pit gesehen; dort gleicht `boden0` die Höhe aus) | Gameplay | offen |
| P4 | Der Plattenladen ragt hinten bis zu 2,8 m schräg in Brick & Bean (`brooklynplan.js`: Café zurückgesetzt und gedreht). Innen als Ziegelwand gestaltet; das Café ist dadurch hinten rechts enger | Stadt | offen |
| P4 | Grafikstufe Kartoffel: am Auslauf der Kaffeemaschine in der Wache dunkle Zacken (im Intro nah zu sehen) | Stadt | offen |
| P2 | New Game startet `first` nicht: `offenspiel._frei` ruft `d.szenen`, das es nicht mehr gibt. Man steht ohne Mission in der Wache (aus dem Code gelesen) | Story | offen (P2.0) |
| P1 | **Ballast ist unverwundbar, solange sein Bremsschild steht.** `anzeige()` in `ballastspiel.js` schreibt die Schildpunkte in `held.schutz`, `held.schaden()` bricht bei `schutz > 0` vor `held.schirm` ab. Der Schild leert sich nie, das dritte Schwungrad und die Ultimate laden kaum | Gameplay | offen: die Behebung (41e146c) ist nicht in `main`; Ballast ist zurzeit ausgeblendet |
| P2 | Budgets für Dreiecke und Aufrufe weit überschritten ([PERFORMANCE](../doku/technical/PERFORMANCE.md)) | Stadt, Technik | offen |
| P2 | Ruckler im Kampf auf Hoch und Mittel, gemessen auf einem M3 Pro (längstes Bild 135 ms). Teils neue Shader, Ursache sonst offen ([PERFORMANCE](../doku/technical/PERFORMANCE.md)) | Technik, Optik | offen |
| P2 | Zurückgenommene Bildqualität kommt auf dem M3 Pro praktisch nicht wieder: Die Uhr für die Grafikkarte zeigt das Zwei- bis Dreifache der echten Zeit | Technik | offen |
| P3 | Taste F ist dreifach belegt ([GAMEPLAY](../doku/gameplay/GAMEPLAY.md)) | Gameplay, Oberfläche | Vorrang geregelt, Bedienung unklar |
| P4 | 3D-Grasbüschel zu dunkel auf dem neuen Rasen | Optik | offen |
| P4 | Gepunktete Linien auf der Fahrbahn der Grand Avenue, vermutlich Netznähte | Stadt, Optik | offen |
| P3 | Ballast hat im Menü 144.000 Dreiecke statt höchstens 120.000 | Figuren | offen |
| P3 | Zwei bis drei Shader laden auf Niedrig erst im Spiel, kurzer Ruckler | Optik | offen |
| P3 | Karussellpferde im Uferpark haben keine Kollision | Stadt | offen |
| P3 | Zerrissener Platz am Ground Zero ist schon am ruhigen Morgen zu sehen | Stadt, Story | offen |
| P3 | Startfilm erzählt noch die alte Uhrzeit 15:47 statt 08:42 | Story | behoben (PR 27) |
| P2 | Ein FRACTURE-Lauf geht verloren, wenn man den Browser schließt | Gameplay | offen |
| P4 | Menüfigur von Funke trägt eine ältere Waffe | Figuren | offen |
| P3 | Kartenlauf bleibt an vier Stellen hängen (x/z -372/312, -24/-12, -240/324, -384/312) | Stadt | offen |
| P4 | Koop: Die Basketbälle werden nicht synchronisiert, jeder sieht seine eigenen | Gameplay | offen |
| P4 | Funkes neuer Kopf hat keine einfachere Fassung für große Entfernung | Figuren | offen |

## Nie geprüft
- Bildrate auf M1, Intel UHD 620 und altem Laptop.
- Spielen durch einen Menschen: Stadt-Interaktionen, Schwierigkeitsgrade, FRACTURE mit den neuen Helden, HUD, offene Welt.
- Infinity Online zwischen zwei Haushalten (geprüft: zwei Browser auf einem Rechner, auch über echtes WebRTC mit eigenem Vermittler). Service Worker. Wie Töne im Spiel klingen.

## Chalk (31.12.)
- Die Figur hat im Spiel rund 58.000 Dreiecke, die Vorgabe in der Doku ist 24.000 bis 32.000.
- Auf der Stufe kartoffel sind die Kopfhörer kantig und die Hose zeigt dunkle Flecken.
- Beim Nachladen reicht die linke Hand die neue Dose nur angedeutet, sie hält weiter die Kreide.

## Lücke in den Tests
Die Regeltests merken fehlende Bilder nicht. Bei PR 51 verschwand die nahe Stadt und alle Tests blieben grün. Deshalb nach jeder sichtbaren Änderung alle vier Grafikstufen ansehen.
