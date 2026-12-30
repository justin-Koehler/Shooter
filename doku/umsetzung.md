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

## Gegner: Figuren (30.12.)

**Vorgabe:** [figurendesign.md](figurendesign.md).

**Umgesetzt.** Alle AEGIS-Einheiten, die Hollow und Goliath sind neu modelliert. Der Baukasten liegt in `werkzeuge/figuren/` (Python): Er rechnet Formen, Farbverläufe und Umgebungsverdeckung in Scheitelpunktfarben und schreibt `modelle/figuren.fig` mit drei Detailstufen je Figur. Neu bauen: `python3 werkzeuge/figuren/bauen.py`, danach `npm run bauen`. Haltungen und Bewegungen stehen in `quelle/aegisfigur.js`, das Material in `quelle/figuren.js`.

- **Goliath:** Schulter und Flanke fehlen ab 65 % Leben. Ab 30 % liegt der Reaktor frei, Kabel hängen heraus, die Kolben glühen.
- **Trooper:** drei Seriennummern, dazu Antenne, Lampe oder Tasche.
- **Hollow:** Das Material `riss` ist ein Fenster in die andere Dimension: drei Ebenen aus einer gemeinsamen Textur, die sich mit der Kamera gegeneinander verschieben. Jede Art hat ihre Energiefarbe. Splitter steigen auf, lose Teile folgen Drehungen verspätet. Beim Tod zerfallen die Hollow.
- **Crawler:** läuft seitlich an Wänden und kopfüber an Decken, bevor er springt.
- **Screamer:** Der Schrei verzerrt das Bild ringförmig.

**Abweichung und Offenes.** Die Nahstufe der AEGIS-Einheiten hat 17.000 bis 20.000 Dreiecke und liegt über dem Testbudget (8.000 und 14.000). Sie gilt nur unter 12 m. `modelle.paket` ist auf rund 8 MB gewachsen. Warden misst in den Regeln 2,55 m statt 2,70 m, Engineer 1,75 m statt 1,70 m, Goliath 5,40 m, Screamer 2,05 m. Es fehlen Normal Maps, ausfahrende Halterungen beim Marksman und Energielinien des Commanders. Bildrate auf echten Geräten ist nicht gemessen.
