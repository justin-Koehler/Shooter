# Stand der Umsetzung

Was zu Gegnern, Goliath und Infinity schon gebaut ist. Die Vorgaben stehen in [Report.md](../Report.md).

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

- **Stand.** Version 2 nach Justins Hörurteil vom 30.12.2026: Melodie und Aufbau sind geblieben, Instrumente, Schlagzeug, Gitarren und Mischung sind neu.
- **Stücke.** `werkzeuge/musik.py` rendert alles nach `musik/`. Noten: `musik_noten.py`, `musik_run.py`, `musik_thema.py`. Klang: `musik_klang.py`, Aufnahmen: `musik_instrumente.py` (lädt freie Aufnahmen einmal herunter).
- **„The City That Broke“** (96 BPM, 2:20) läuft beim ersten Menü nach dem Laden, danach die ruhige Menüfassung `thema_menue.mp3` als nahtlose Schleife (80 s). `musik.menue({ vorspann: true })` startet das Hauptthema neu, `musik.themaZeit()` liefert die Sekunde für Bilder, die der Musik folgen: 0:12 Hochbahn, 0:25 Beat, 0:40 Funke, 0:55 Ballast, 1:00 Patch, 1:10 Bruch, 1:24,6 Stille, 1:25 Orchester, 1:40 Chor, 1:55 Klavier.
- **„Run Back In“** (110 BPM, d-Moll, 16 Takte) hat acht synchrone Spuren und eine neunte für Bosse. Schlagzeug, Bass, Gitarre, Heldenmotiv und Orchester gibt es in zwei Fassungen, die alle acht Takte wechseln. Weißglut hat eine eigene Spur, ein großer Sieg und das Missionsende einen eigenen Ausklang (`run_schluss.mp3`).
- **Musikdirektor** in `quelle/musikdirektor.js`, Daten in `quelle/musikdaten.js`. Ruhe, Gegner nah, Kampf, große Gruppe. Mehr setzt auf dem halben Takt ein, weniger auf dem ganzen. Weißglut, Kampfende und Rangaufstieg antworten auf der nächsten Achtel.
- **Style-Rang** D bis PANTHEON wird aus Abschüssen und Kunststücken berechnet und ist bisher nur zu hören, nicht zu sehen. Die Schwellen sind Startwerte.
- **Schwache Geräte** spielen zusammengefasste Spuren: Kartoffel 2, niedrig 3, mittel 5, hoch 7. Kartoffel und niedrig haben keine eigene Weißglut-Spur, nur den Schlag. Die zweiten Fassungen gibt es ganz auf hoch, auf mittel nur beim Schlagzeug.
- **Alte Missionen** mit dem gesummten Lichterlied behalten `quelle/musik.js`. Fehlen die Dateien in `musik/`, springt sie ebenfalls ein.
- **Offen.** Urteil eines Menschen zu Version 2, Musik für Ballast und Patch, eigene Bossstücke, Infinity-Eskalation, weitere Fassungen des Hauptthemas (Feuerwache, Fracture, Jazz, Finale).

P1: Fracture-Klang (`quelle/fractureklang.js`: Bett, Glas, Impulse, kurz die normale Stadt direkt über einer Anomalie), Brooklyn-Einzelklänge von ihrer Seite plus Vögel, Fahrradklingel, Feuerleiter, Menü, Heldenwahl und Infinity-Karten (`quelle/menueklang.js`). Offen: Händler, Portale, Kartenfusion und Kartenseltenheiten gibt es im Spiel noch nicht, also auch keine Klänge dafür. Ungehört.
