# Stand der Umsetzung

## Lückenliste zur 15-Minuten-Erfahrung · 30.12.2026, 04:30

Ziel und Tabelle stehen in [qualitaetsziel.md](qualitaetsziel.md). Bewertet ist `main` (7229b29). „Fertig“ heißt hier erst: gebaut, geprüft und von Menschen gespielt. Das trifft bisher auf keine Zeile zu.

| Bereich | In `main` | Was fehlt |
|---|---|---|
| Held | Funke mit Gewehr, Hitze, Axt, Powerslide, Druckflasche, Weißglut | Urteil eines Menschen zum Spielgefühl, Trainingsbereich und Live-Regler (PR 9) |
| Map | Erste Fassung der Fulton Avenue | Neue Fassung mit Licht, Häusern und Skyline (PR 4, Entwurf). Danach alle Orte in Lockdown neu prüfen |
| Gegner | Fünf Rollen (Trooper, Bulwark, Hound, Engineer, Drifter) und weitere Typen | Fairness und Lesbarkeit im Spieltest |
| Boss | Goliath mit drei Phasen und Abschluss in Lockdown | Wirkung und Schwierigkeit im Spieltest |
| Bewegung | Slide, Sprünge, Kanten, Coyote Time 120 ms, Sprungpuffer 150 ms | Neue Testwerte sind etwa 100 und 120 ms. Beides mit den Live-Reglern vergleichen |
| Waffen | Trefferanzeige, Rückstoß, Hitstop 50 ms bei der Axt | Schmelzschlag hält 90 ms an, Ziel sind 30 bis 60 ms. Urteil im Spieltest |
| Sound | Grundgeräusche | Sounddesign für Funke und Brooklyn (PR 8), noch von niemandem angehört. Lockdown hat keine Stimmen |
| Musik | Vier Ebenen, die nach Lage wechseln | Neues Hauptthema und Klang sind in Arbeit |
| Interaktionen | Stahltür, Deckungen und Druckflasche | Zerstörbare Umgebung (PR 10) mit Hydrant, Schaufenster, Türen, Laterne, Stromkasten und mehr. Nach dem Zusammenführen auf mindestens zehn nachzählen |
| Infinity | 30 Karten, Boss alle fünf Ebenen, Ausstieg nach jedem Boss | Läuft auf dem alten Platz statt in Brooklyn, ohne die neuen Gegner und Goliath. Ein Lauf geht beim Schließen des Browsers verloren |
| Performance | Lockdown zeichnet auf „hoch“ 240 Aufrufe und 2,09 Mio. Dreiecke | Das Budget für „hoch“ sind 400 Aufrufe und 1 Mio. Dreiecke, also doppelt so viele Dreiecke wie erlaubt. Bildrate auf echter Hardware nie gemessen |
| Qualität | Automatische Durchläufe ohne Konsolenfehler | Durchgang nur auf Platzhalter hin, Lockdown auf 12 bis 18 Minuten bringen |

**Zeit des Spielers.** Vorhanden sind überspringbare Zwischensequenzen, Neustart am Speicherpunkt und ein gesicherter Stand in Lockdown. Es fehlen frei belegbare Tasten und das Zwischenspeichern von Infinity.

**Reihenfolge.** Erst PR 8, 9, 4 und 10 zusammenführen und Lockdown erneut durchspielen. Dann Dreiecke halbieren, Infinity nach Brooklyn holen und zwischenspeichern, Tasten frei belegbar machen. Danach spielen fünf Menschen ohne Erklärung.

## Gegner, Goliath und Infinity

Was zu Gegnern, Goliath und Infinity schon gebaut ist. Die Vorgaben stehen in [Report.md](../Report.md).

Was zu Gegnern, Goliath, Infinity und Ballast schon gebaut ist. Die Vorgaben stehen in [Report.md](../Report.md).

**Stand der Umsetzung.** Die fünf Rollen, Goliath, dazu Marksman, Breacher, Commander, Warden, Crawler, Splinter und Screamer sind im Spiel und im Menüpunkt „AEGIS Trial“ nacheinander spielbar. „AEGIS Patrol“ zeigt den Gegner-Direktor in drei Runden. AEGIS teilt Sichtungen, der Commander reagiert auf das Verhalten des Spielers, sein Tod bringt die Gruppe durcheinander, Soldaten zeigen Überraschung und Angst (`quelle/absprache.js`, `quelle/direktor.js`). Geprüft mit Regeltests und automatischen Durchläufen im Browser ohne Konsolenfehler, mit automatisch geheiltem Spieler und abgeschaltetem Bild. Offen: Test durch Menschen, Bildrate auf echten Geräten, Schwierigkeit (alle Werte sind Startwerte), Brooklyn-Karte, Anzeige für Koop-Gäste, Einbau in Lockdown.

### Umgesetzter Stand · 30.12.2026

Infinity ist im Hauptmenü und über `?modus=infinity` spielbar, vorerst solo mit Funke auf dem Platz. Justin hat Ricochet durch den überarbeiteten Funke ersetzt und Ballast und Patch zurückgestellt. Die 30 Karten sind deshalb für Funke oder allgemein nutzbar. Die ursprünglichen Karten der drei Helden stehen als Vorlage in Report.md.

- **Regeln** in `quelle/infinity.js`, **Karten** in `quelle/infinity_karten.js`, **Verdrahtung** in `quelle/infinityspiel.js` auf Basis von PlatzLauf. Die Platzwellen bleiben unverändert spielbar.
- **Aufgaben.** Räumen, Funkfeuer zerstören, Zone halten, Kopfgeld, ab Ebene 6 auch Landungsangriff und Schwarm. Zwischen zwei Bossen kommen vier verschiedene Aufgaben. Ebene 5, 15, … bringt den Iron Warden, Ebene 10, 20, … den Koloss. Ab Ebene 6 fällt manchmal der Strom aus.
- **Auswahl.** Drei Karten aus möglichst verschiedenen Gruppen. Das Spiel wartet ohne Frist. Sind weniger als drei Karten übrig, füllen einmalige Vorräte auf (Heilung, Punkte, Extraleben). Diese zählen nicht zu den 30.
- **Ausstieg** nach jedem Boss, auch nach dem Miniboss, vor der Kartenwahl. Er bringt 10 % der Punkte je besiegtem Boss, höchstens 100 %. Wer fällt, bekommt keinen Bonus.
- **Niederschlag.** Jeder Lauf startet mit einem Extraleben, höchstens zwei sind möglich. Karten bleiben beim Aufstehen erhalten.
- **Seed.** Er steht am Ende des Laufs und lässt sich mit `&seed=123` wiederholen. Aufgaben und Angebote sind dann gleich, die Landeplätze der Gegner nicht.
- **Rechnung.** Stufen einer Karte werden addiert, danach begrenzt die Tabelle GRENZE die Summe. Feste Fertigkeiten gelten zuerst, Karten darüber. Karten erreichen den Spielstand nie, ein Lauf gibt keine festen Fertigkeitspunkte. Gespeichert werden nur Rekorde (Ebene, Punkte, Bosse, Läufe, Ausstiege).

| Gruppe | Karte | Wirkung je Stufe | Stufen |
|---|---|---|---|
| Gewehr | Oiled Bolt | 12 % schneller nachladen (R1) | 2 |
| Gewehr | Big Magazine | Sechs zusätzliche Patronen (R2) | 2 |
| Gewehr | Hot Rounds | 12 % mehr Gewehrschaden | 3 |
| Gewehr | Rapid Cycle | 10 % höhere Feuerrate | 2 |
| Gewehr | Last Rounds | Die letzten sechs Patronen treffen 40 % härter | 1 |
| Gewehr | Precision Cell | Drei Präzisionstreffer füllen eine Glutzelle, einmal je Magazin (R9) | 1 |
| Gewehr | Rebound | Abpraller behalten 75 statt 60 % Schaden (R3) | 1 |
| Gewehr | Second Angle | Ein zusätzlicher Abpraller (R4) | 1 |
| Hitze | Ember Core | Treffer erhitzen 20 % schneller | 2 |
| Hitze | Long Burn | White Heat dauert 2 s länger (R10) | 2 |
| Hitze | Long Flame | Flamme reicht 2 m weiter, 12 % mehr Schaden | 2 |
| Hitze | Pressure Valve | Ablassen trifft 25 % härter | 2 |
| Hitze | Backdraft | Nach dem Ablassen bleiben zwei Hitzestufen | 1 |
| Flasche | Spare Tank | Eine zusätzliche Druckflasche (statt R6) | 1 |
| Flasche | Cluster Tank | Drei kleinere Explosionen rundherum (statt R8) | 1 |
| Flasche | Overpressure | Explosion 15 % weiter | 2 |
| Flasche | Rocket Valve | Abgeschlagene Flasche trifft unterwegs doppelt | 1 |
| Axt | Sharp Edge | 15 % mehr Axtschaden | 3 |
| Axt | Glowing Edge | Axt glüht 6 s länger | 2 |
| Axt | Quick Swing | Leichte Schläge 12 % schneller | 2 |
| Axt | Wide Arc | Schwerer Schlag reicht 0,8 m weiter | 2 |
| Axt | Harvest | Kills mit der Axt heilen 12 | 2 |
| Slide | Fire Trail | Die Feuerspur eines heißen Slides brennt 2 s länger und 50 % heißer (statt R5) | 1 |
| Slide | Momentum | Der erste Treffer im Slide bringt die nächste Ladung 1 s früher (R7) | 1 |
| Held | Plating | 10 % weniger Schaden | 3 |
| Held | Thick Coat | 45 mehr maximale Gesundheit | 3 |
| Held | Light Boots | 7 % schneller | 2 |
| Held | Leech | Jeder Kill heilt 4 | 2 |
| Held | Chain | Kombo hält 1 s länger | 2 |
| Held | Scavenger | Mehr Herzen und Power-ups | 2 |

Die Karten bauen auf dem überarbeiteten Funke auf (Abpraller, Powerslide, sechs Glutzellen).

**Geprüft.** Regeltests in `tests/infinity.test.mjs`. `node tests/infinity_spiel.mjs [Seed] [Ebenen]` spielt das echte Spiel im Browser ohne Bild mit einem Automaten durch. Die Seeds 7, 11 und 42 liefen je 21 Ebenen mit vier Bossen ohne Fehler und ohne Blockade. Der Automat wurde dabei bei niedriger Gesundheit geheilt, das prüft also den Ablauf und nicht die Schwierigkeit.

**Offen.** Alle Zahlen sind Startwerte ohne menschlichen Spieltest. Es fehlen Goliath und die neuen Gegnerrollen, die Brooklyn-Karte, die übrigen Ereignisse, Göttliche Gesetze, Opfergaben und Koop. Infinity startet nicht, solange eine Koop-Verbindung offen ist.


## Sound (Konzept: sound-und-musik.md, Stand P0)

- Mischpult: `quelle/audiomixer.js` (acht Regler, Prioritäten, Budget je Grafikstufe, Ducking), Klangschichten in `quelle/klang.js`. Statt der vorgeschlagenen audioengine.js wurde das vorhandene System erweitert.
- Das Budget zählt Klangschichten (ein Geräusch hat mehrere), nicht Geräusche: 40 / 56 / 72 / 96.
- Funke: `funkeklang.js`, `gefuehlklang.js`; Gegner: `gegneraudio.js`; Brooklyn: `brooklynklang.js`.
- Offen: knappes Ausweichen (Vorbeizischen), eigene Varianten für Glas, Fliesen, Gras, Schotter, Schnee; Stereo-Ortung und Wanddämpfung; Untertitel und Richtungsanzeige; alles noch nicht angehört.
- Musik: eigener Strang, hängt an `klang.musikBus`.

### Musik · 30.12.2026

Grundlage ist das Sound- und Musikkonzept (`doku/sound-und-musik.md`), Abschnitte 2, 3, 10 und 24.

- **Stücke.** `werkzeuge/musik.py` komponiert und rendert alles nach `musik/`. „The City That Broke“ (96 BPM, 2:20) läuft im Menü, „Run Back In“ (110 BPM, d-Moll, 16 Takte) im Spiel, in acht synchronen Spuren.
- **Musikdirektor** in `quelle/musikdirektor.js`, Daten in `quelle/musikdaten.js`. Ruhe, Gegner nah, Kampf, große Gruppe. Mehr setzt auf dem halben Takt ein, weniger auf dem ganzen. Weißglut, Kampfende und Rangaufstieg antworten auf der nächsten Achtel.
- **Style-Rang** D bis PANTHEON wird aus Abschüssen und Kunststücken berechnet und ist bisher nur zu hören, nicht zu sehen. Die Schwellen sind Startwerte.
- **Schwache Geräte** spielen zusammengefasste Spuren: Kartoffel 2, niedrig 3, mittel 5, hoch 7.
- **Alte Missionen** mit dem gesummten Lichterlied behalten `quelle/musik.js`. Fehlen die Dateien in `musik/`, springt sie ebenfalls ein.
- **Offen.** Urteil eines Menschen zu Klang und Lautstärke, Musik für Ballast und Patch, eigene Bossstücke, Infinity-Eskalation, weitere Fassungen des Hauptthemas (Feuerwache, Fracture, Jazz, Finale).

P1: Fracture-Klang (`quelle/fractureklang.js`: Bett, Glas, Impulse, kurz die normale Stadt direkt über einer Anomalie), Brooklyn-Einzelklänge von ihrer Seite plus Vögel, Fahrradklingel, Feuerleiter, Menü, Heldenwahl und Infinity-Karten (`quelle/menueklang.js`). Offen: Händler, Portale, Kartenfusion und Kartenseltenheiten gibt es im Spiel noch nicht, also auch keine Klänge dafür. Ungehört.

## Gegner: Leistung und Fairness (30.12.)

**Umgesetzt.** Drei Stufen der Gegnersimulation: aktive Gruppe mit voller KI, nachrückende Gruppe mit seltenerem Denken (20, 10, 5, 2 Hz nach Entfernung) und geteilten Laufwegen, Hintergrundarmee als gezeichnete Kolonne. Wer ankündigt, angreift oder getroffen wird, denkt immer in jedem Schritt. Figuren sind zusammengefasste Netze mit drei Detailstufen.

| Messung (Rechenzeit in Node, Zeichnen im Browser auf „niedrig“) | vorher | nachher |
|---|---|---|
| Regeln je Schritt, 20 / 60 / 100 Gegner | 0,16 / 1,00 / 2,62 ms | 0,14 / 0,71 / 1,44 ms |
| Zeichenaufrufe je Gegner | 14,9 | 2,5 |
| Dreiecke je Gegner (20 im Bild) | 18.084 | 6.601 |
| 96 Soldaten im Hintergrund | – | 8 Aufrufe, 77.000 Dreiecke |

**Fairness, nur Funke, Karte Brooklyn, Automat mit echtem Schaden.** Mit den alten Schadenswerten (für 125 Leben) war es zu leicht. Der Schaden der AEGIS und Hollow richtet sich jetzt nach Leben und Panzer des Helden, die Gruppen der Patrouille sind größer. Danach vier ganze Patrouillen: mittlerer Automat 0 und 1 Niederlage, schwacher 0 und 1; am härtesten ist der Höhepunkt der zweiten Runde. Vor der Änderung an der Patrouille liefen alle 17 Runden ohne Niederlage.

**Behoben.** Wer lange auf eine Wand oder den Kartenrand blickte, bekam keine neuen Gruppen; verirrte letzte Gegner konnten eine Runde festhalten.

**Offen.** Ein Automat ist kein Mensch. Bildrate auf echten Geräten nicht gemessen. Einzelrunden nach der Schadensanpassung nicht noch einmal gemessen. Gäste im Koop sehen die Hintergrundarmee nicht.

## Ballast (Report.md, Abschnitt 3)

**Umgesetzter Stand · 30.12.2026.** Regeln in `quelle/ballast.js` (alle Zahlen in `BALLAST`, Tests in `tests/ballast.test.mjs`), Einbau `ballastspiel.js`, Bild `ballastbild.js`, Anzug `ballastfigur.js` (ganz im Code gebaut, kein Eintrag in `modelle.paket`).

- Gehen 5,5 m/s, Anlauf ohne Seil bis 17, Entgleisung bis 28. So lässt sich der Antrieb auch auf Karten ohne Hakenpunkte laden.
- Fäuste 55/55/90, Schienenbrecher 80 bis 150, Ramme ab 10 m/s 60 bis 220, Seil 24 m, Bremse alle 6 s mit 90 Schild aus dem Stand und 16 mehr je m/s.
- Schwungräder: Antrieb nach 45 m über 10 m/s, Einschlag nach einer Ramme oder einem geladenen Schlag aus dem Lauf, Trägheit nach 45 abgefangenem Schaden hinter einer Bremsung ab 8 m/s.
- Das Seil greift Hakenösen (`haken` aus `brooklynplan.js`) zuerst, sonst jede feste Fläche über Augenhöhe unter dem Fadenkreuz.
- Offen: Der Schild schützt bisher nur Ballast selbst (Verbündete erst mit Koop). Halten oder Umschalten des Seils ist nicht einstellbar. Startwerte, noch nicht von Menschen ausbalanciert.

## Zwischensequenzen (doku/zwischensequenzen.md)

**Umgesetzter Stand · 30.12.2026.** Regie `quelle/szenenregie.js` (Kamera, Untertitel, Musik, Überspringen, Wiederherstellen), Zeit und Prüfregeln `quelle/szene.js`, Comicseite `szenencomic.js`, Figuren mit Mimik `szenenfigur.js`, Teile `szenenteile.js`; Tests `tests/szene.test.mjs`.

- The City That Broke (91 s): nur beim allerersten Start, folgt der Musik. Danach wie bisher das kurze Intro.
- Der verweigerte Befehl (38 s): ersetzt in Lockdown die drei Funksprüche vor der Bodega. Das Gebäude ist im ersten Stock aufgerissen und brennt.
- Goliath (17 s): startet in Lockdown, sobald der Spieler die Arena betritt; die ersten 4,6 s behält er die Kontrolle. Nach einer Niederlage nur die letzten 4 s.
- Der gezeichnete Look (`bild.wirkung.zeichnung`) braucht die Nachbearbeitung. Auf der niedrigsten Stufe bleiben Comicrahmen und Schrift, die Konturen und Raster fehlen.
- Offen: Stimmen für die Sätze der neuen Szenen, der letzte Bossangriff auf der persönlichen Comicseite, Szenen 03 bis 05, 07, 08 und die Infinity-Kurzszenen. Bildrate auf echten Geräten nicht gemessen, noch von keinem Menschen angesehen.
