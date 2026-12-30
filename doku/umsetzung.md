# Stand der Umsetzung

Was zu Gegnern, Goliath, Infinity, Ballast und Patch schon gebaut ist. Die Vorgaben stehen in [Report.md](../Report.md).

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

## Ballast (Report.md, Abschnitt 3)

**Umgesetzter Stand · 30.12.2026.** Regeln in `quelle/ballast.js` (alle Zahlen in `BALLAST`, Tests in `tests/ballast.test.mjs`), Einbau `ballastspiel.js`, Bild `ballastbild.js`, Anzug `ballastfigur.js` (ganz im Code gebaut, kein Eintrag in `modelle.paket`).

- Gehen 5,5 m/s, Anlauf ohne Seil bis 17, Entgleisung bis 28. So lässt sich der Antrieb auch auf Karten ohne Hakenpunkte laden.
- Fäuste 55/55/90, Schienenbrecher 80 bis 150, Ramme ab 10 m/s 60 bis 220, Seil 24 m, Bremse alle 6 s mit 90 Schild aus dem Stand und 16 mehr je m/s.
- Schwungräder: Antrieb nach 45 m über 10 m/s, Einschlag nach einer Ramme oder einem geladenen Schlag aus dem Lauf, Trägheit nach 45 abgefangenem Schaden hinter einer Bremsung ab 8 m/s.
- Das Seil greift Hakenösen (`haken` aus `brooklynplan.js`) zuerst, sonst jede feste Fläche über Augenhöhe unter dem Fadenkreuz.
- Offen: Der Schild schützt bisher nur Ballast selbst (Verbündete erst mit Koop). Halten oder Umschalten des Seils ist nicht einstellbar. Startwerte, noch nicht von Menschen ausbalanciert.

## Patch (Report.md, Abschnitt 3)

**Umgesetzter Stand · 30.12.2026.** Allein spielbar, in Brooklyn und Lichthafen. Regeln in `quelle/patch.js` (alle Zahlen in `PATCH`), Magnetstiefel in `quelle/patchhaft.js`, Tests in `tests/patch.test.mjs`. Einbau `patchspiel.js`, Bild `patchbild.js`, Display-Gesicht `patchgesicht.js`, Modelle `modelle/patch.glb` (neu bauen: `werkzeuge/blender/held_patch.py`). Browserprobe: `node tests/patch_browser.mjs ["modus=frei"]`, mit `BILDER=1` samt Bildern.

- Nach Vorgabe: 225 Leben, 40 Nägel, 12 Schaden, 15 Reparatur, 8 Schuss/s, 1,3 s Nachladen, 6 und 8,5 m/s, 1,6 m Sprung, 150 ms Coyote Time, höchstens zwei Geräte. Volles Leben bringt keine Reparaturpunkte.
- Magnetisch ist jeder feste Kasten aus Stahl (Hochbahn, Stützen, Container). `magnet: true` oder `false` am Kasten geht vor. Die Kamera bleibt waagerecht.
- Zurückgeholte Geräte behalten Restleben und Restzeit. Erst nach der Abklingzeit sind sie wieder voll.
- Eigene Startwerte, noch nicht von Menschen ausbalanciert: Medi 20 s mit 11 Leben/s, Buddy 22 s, Bumper 40 s, Dome 9 s (mit Nägeln bis 13 s) und 260 Schild, Mech 12 s mit 400 Panzerung.
- Für Infinity liegen die Werte der Karten P1 bis P10 als `boni` bereit (`keineBoni()` in `patch.js`). Die Karten selbst gibt es noch nicht, Infinity und Lockdown starten weiter mit Funke.
- Offen: Verbündete heilen und Geräte auf Ballast (erst mit Koop), wählbare leichte Kameraneigung an der Wand, wachsende Bauteile auf dem Rucksack im Bild anderer Spieler, eigene Stimme (bisher zwei Textzeilen zum Mech), Bildrate auf echter Grafikkarte.

## Ori (Justins Konzept vom 30.12.2026, Bild `doku/bilder/helden/ori-konzept.jpg`)

**Umgesetzter Stand · 30.12.2026.** Allein spielbar mit allen Fähigkeiten (`?stadt=brooklyn&held=ori` oder Heldenwahl). Regeln und alle Zahlen in `quelle/ori.js` (`ORI`), Einbau `orispiel.js`, Bild `oribild.js`, gefaltete Formen und Stoffe `oripapier.js`. Tests: `tests/ori.test.mjs`, im Browser `node tests/ori_browser.mjs` (`BILDER=1` legt Bilder ab). Figur und Hände: `werkzeuge/blender/held_ori.py`, `held_ori_hand.py`; Körper aus MakeHuman-Daten (CC0), Pfad über `KOERPER_DATEN`.

- Nach Vorgabe: 225 Leben; Klinge 38 Schaden, 4/s, 18 Stück, 1,25 s Nachladen, 110 m/s, Kopf × 1,75; drei Treffer falten vier Sekunden (+15 %); Unfold 20 je Klinge, höchstens 5 Treffer je Ziel, 5 s; Flieger 2,5 s, 16 m/s, 9 s, 25 % Schutz, 65 an gefalteten Zielen; Formen teilen sich 10 s; Kranich 3 × 25 und 4 s Enthüllung, Fuchs 5 s und 80, Schildkröte 400 Schild und 4 s; Fächer 40 oder 70; Drache 6 s, 110/s, 4 m breit, höchstens 550 je Ziel, Schluss 100. Unfold trifft Schildträger von hinten.
- Eigene Startwerte, noch nicht von Menschen ausbalanciert: Klingen stecken 14 s (höchstens 36), angefangene Faltlinien verfallen nach 6 s, Unfold auf gefaltete Ziele +12 und 0,35 s Halt, Schildkrötensplitter 70, Fächer auf Bosse +30, Senbazuru braucht 1.900 Schaden. Rückkehrende Klingen gehen durch Wände. Beim Drachen sind die Hände belegt, laufen geht.
- Kamera beim Flug hinter dem Papierflieger, in den Einstellungen auf Ego umstellbar. In engen Lücken bleibt Ori geduckt, bis über ihm Platz ist.
- Zierkraniche um den Drachen: 24 (niedrig) bis 120 (hoch). Treffer und Drache sind auf jeder Stufe gleich.
- `modelle.js` übernimmt jetzt Shape Keys (Handhaltungen). `gefecht.lockt` ist ein allgemeines, bewegliches Scheinziel.
- Offen: Mission „A Thousand Wishes“ mit THE UNFOLDED, acht Infinity-Karten, Kombinationen mit anderen Helden und Dialoge, Mantel löst sich bei Tempo auf (nur von außen sichtbar), Kampfpose im Menü, eigene Stimme (bisher Textzeilen), Bildrate auf echter Grafikkarte, Balance und Klang.
