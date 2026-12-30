# Stand der Umsetzung

## Lückenliste zur 15-Minuten-Erfahrung · 30.12.2026, 10:20

Ziel und Tabelle stehen in [qualitaetsziel.md](qualitaetsziel.md). Bewertet ist der zusammengeführte Stand vom 30.12.2026, 10:20 (Branch `claude/project-thread-6wvnrm`). „Fertig“ heißt hier erst: gebaut, geprüft und von Menschen gespielt. Das trifft bisher auf keine Zeile zu.

| Bereich | Vorhanden | Was fehlt |
|---|---|---|
| Held | Funke mit Gewehr, Hitze, Axt, Powerslide, Druckflasche, Weißglut, Trainingsbereich und Live-Regler (F10) | Urteil eines Menschen zum Spielgefühl. Die Storymissionen starten mit Funke, für Ballast und Patch sind sie nicht geprüft |
| Map | Neue Fulton Avenue mit Licht, Häusern, Feuerwache und Skyline | Drei Wege je Bereich, weniger Absperrungen, Transit Depot als Arena |
| Gegner | Fünf Rollen neu modelliert, Marksman, Breacher, Commander, Warden und vier Hollow | Fairness und Lesbarkeit im Spieltest |
| Boss | Goliath mit drei Phasen und Abschluss in Lockdown | Wirkung und Schwierigkeit im Spieltest |
| Bewegung | Slide, Sprünge, Kanten, Coyote Time 120 ms, Sprungpuffer 150 ms | Neue Testwerte sind etwa 100 und 120 ms. Beides mit den Live-Reglern vergleichen |
| Waffen | Trefferanzeige, Rückstoß, Hitstop 50 ms bei der Axt | Schmelzschlag hält 90 ms an, Ziel sind 30 bis 60 ms. Urteil im Spieltest |
| Sound | Eigene Klänge für Funke, Gegner, Brooklyn, Fracture und Menü | Noch von niemandem angehört. Lockdown hat keine Stimmen |
| Musik | Neues Hauptthema und Spielmusik in acht Spuren, die nach Lage wechseln | Hochwertigere Fassung, eigene Bossmusik |
| Mission 01 | „The Refused Order“ (`quelle/mission01.js`): Ausrücken, Hydrant löscht den Platz, Tür zum Coffee House, erste Hollow, verweigerter Befehl, Feuer lädt die Axt, Schmelzschlag durch die Stahltür, Familien schützen, Hinterhof, Bulwark, das Haus stürzt ein, Captain Ruiz deckt Jonas. Start über „Story“ im Menü, Test mit `?stadt=brooklyn&modus=mission01` (`&schritt=N`), Schluss allein mit `?szene=haus` | Stimmen, eigene Musik zum Schluss, Länge und Schwierigkeit im Spieltest |
| Interaktionen | Zerstörbare Umgebung in Brooklyn: Schaufenster, Holz- und Metalltüren, Hydrant, Laterne, Stromkasten, Automat, Feuerlöscher, Marktstand und mehr, dazu Stahltür und Druckflasche | Mission 01 erklärt Hydrant, Holztür und Stahltür. Die übrigen Gegenstände noch einführen |
| Infinity | FRACTURE mit 39 Karten, Boss alle fünf Ebenen | Läuft noch nicht als Standard in Brooklyn. Ein Lauf geht beim Schließen des Browsers verloren |
| Performance | Missionsbeginn von Lockdown: „hoch“ 160 Aufrufe und 1,05 Mio. Dreiecke, „mittel“ 173 und 0,89 Mio., „niedrig“ 157 und 0,75 Mio. | „niedrig“ zeichnet dreimal so viele Dreiecke wie das Budget von 250.000. Bildrate auf echter Hardware nie gemessen |
| Qualität | Mission 01 läuft mit dem Automaten vom Start bis zum Sieg, Lockdown bis zum Sieg über Goliath, beide ohne Konsolenfehler | Der Automat wird geheilt und spielt schneller als ein Mensch. Durchgang auf Platzhalter, Spielzeit von 12 bis 18 Minuten messen |

**Ausschnitt festgelegt (Justin, 30.12.2026, 05:01).** Die vorhandene Brooklyn-Karte wird der erste vollständig spielbare Ausschnitt. Es kommen keine weiteren Viertel dazu. Hinein gehören eine vollständige Storymission, Funke, Ballast und Patch, Goliath, Zwischensequenzen, Musik, interaktive Gegenstände und zehn Infinity-Ebenen. Diese Prüfungen muss er bestehen, alle sind noch offen:

| Prüfung | Bestanden, wenn |
|---|---|
| Orientierung | Die Feuerwache wird ohne Minimap wiedergefunden |
| Bewegung | Die Karte lässt sich ohne Hängenbleiben durchqueren |
| Entscheidungsfreiheit | Jedes wichtige Ziel ist über Hauptweg, Flanke und Höhe erreichbar |
| Helden | Jeder der drei spielt eigene Stärken aus |
| Erkundung | Mindestens fünf Entdeckungen ohne Missionsmarker |
| Kampf | Gegner aus mehreren Richtungen bleiben verständlich |
| Bosskampf | Goliath bleibt im Transit Depot gut lesbar |
| Infinity | Mehrere Wellen ohne langweilige Laufwege, in Einkaufsstraße, Station-9-Platz und Depot |
| Performance | Stabile Bildrate auch in großen Kämpfen |
| Wiederspielwert | Beim zweiten Durchgang gibt es Neues zu entdecken |

**Zeit des Spielers.** Vorhanden sind überspringbare Zwischensequenzen, Neustart am Speicherpunkt und ein gesicherter Stand in Mission 01 und Lockdown. Tasten und Controller sind frei belegbar. Es fehlt das Zwischenspeichern von Infinity.

**Reihenfolge.** Mission 01 „Der verweigerte Befehl“ ist spielbar. Als Nächstes 02 und 03 nach [missionen-01-03.md](story/missionen-01-03.md). Danach Infinity nach Brooklyn holen und zwischenspeichern, Dreiecke auf „niedrig“ senken. Danach spielen fünf Menschen ohne Erklärung.

## Gegner, Goliath und Infinity

Was zu Gegnern, Goliath, Infinity, Ballast und Patch schon gebaut ist. Die Vorgaben stehen in [Report.md](../Report.md).

**Stand der Umsetzung.** Die fünf Rollen, Goliath, dazu Marksman, Breacher, Commander, Warden, Crawler, Splinter und Screamer sind im Spiel und im Menüpunkt „AEGIS Trial“ nacheinander spielbar. „AEGIS Patrol“ zeigt den Gegner-Direktor in drei Runden. AEGIS teilt Sichtungen, der Commander reagiert auf das Verhalten des Spielers, sein Tod bringt die Gruppe durcheinander, Soldaten zeigen Überraschung und Angst (`quelle/absprache.js`, `quelle/direktor.js`). Geprüft mit Regeltests und automatischen Durchläufen im Browser ohne Konsolenfehler, mit automatisch geheiltem Spieler und abgeschaltetem Bild. Offen: Test durch Menschen, Bildrate auf echten Geräten, Schwierigkeit (alle Werte sind Startwerte), Brooklyn-Karte, Anzeige für Koop-Gäste, Einbau in Lockdown.

### Umgesetzter Stand · 30.12.2026

Infinity ist im Hauptmenü und über `?modus=infinity` spielbar, vorerst solo mit Funke auf dem Platz. Grundlage ist Justins Gameplay-Design vom 30.12. (Abschnitte 9 bis 17) und sein Konzept zur Oberfläche (Abschnitt 22). Die Ricochet-Karten gelten sinngemäß für Funke, Ballast und Patch sind zurückgestellt.

- **Rhythmus.** Jede Ebene ist ein Raum. Jede fünfte Ebene bringt einen Miniboss, jede zehnte einen Hauptboss, abwechselnd Goliath und Koloss. Nach dem Hauptboss gibt es eine legendäre Belohnung und danach die Wahl: aussteigen oder weiter. Der Ausstieg bringt 10 % der Punkte je besiegtem Boss, höchstens 100 %. Wer fällt, bekommt keinen Bonus.
- **Portale.** Nach jeder anderen Ebene öffnen sich zwei oder drei Portale mit Vorschau: Blau Kampf, Rot Elite, Orange auf Zeit, Violett Anomalie, Grün Heilung, Gold Schatz, Weiß Händler, Schwarz Opferkammer. Nie zweimal hintereinander derselbe Raum. Nach zwei Kämpfen ist immer ein ruhiger Weg dabei. Ruhige Räume zählen als Ebene, geben aber keine Karte.
- **Sechs Kampfräume.** Räumen (auch mit Funkfeuer, Landungsangriff, Schwarm), Überleben, Generator verteidigen, Kopfgeld, wandernde Zone halten, Splitter bergen und zum Ausgang laufen. Ein verlorener Generator beendet den Lauf nicht, er kostet nur die bessere Karte.
- **Fünf Ereignisse.** Händler, Opferkammer, Jackpot, falscher Boss und Echo. Das Echo trägt die Karten eines eigenen gescheiterten Laufs.
- **Marken** ab Ebene 6 (alle bei `quelle/infinity_wunder.js`): brennend, gepanzert, flüchtig, gespalten, magnetisch, chronal, verbunden, umgekehrt. Jede ist über dem Gegner zu sehen und wird beim ersten Mal erklärt.
- **Göttliche Gesetze.** Zehn, höchstens drei je Lauf: Time, Space, Gravity, Evolution, Motion, Control, Making, Identity, Resonance, Stability.
- **Schwierigkeit.** Tiefere Ebenen bringen neue Kombinationen. Leben und Schaden der Gegner sind auf das 2,4- und 1,9-Fache begrenzt.
- **Obergrenzen für den Browser.** Zusatzgeschosse höchstens 40 je Sekunde, Druckwellen 4 je Sekunde, 14 Feuerfelder, 4 Helfer (`GRENZEN`). Treffer aus Karten, Marken und Gesetzen lösen keine weiteren aus.
- **Oberfläche.** Karten mit eigenem Symbol, Seltenheitsfarbe, echter Werteänderung, Stapelzahl und Hinweis auf passende Karten. Legendäre Karten zerbrechen in goldene Stücke, göttliche haben eine eigene Inszenierung. Im Lauf stehen Realität, Zeit, Splitter, nächster Boss, Anomalie und die Karten. Tab zeigt den Build als Sternbild mit echten Zahlen.
- **Seed.** Er steht am Ende des Laufs und lässt sich mit `&seed=123` wiederholen. Gleicher Seed und gleiche Entscheidungen ergeben gleiche Wege, Räume und Angebote.
- **Rechnung.** Stufen werden addiert, danach begrenzt `GRENZE` die Summe. Karten erreichen den dauerhaften Spielstand nie.

| Seltenheit | Gruppe | Karte | Wirkung je Stufe | Stufen |
|---|---|---|---|---|
| Gewöhnlich | Gewehr | Oiled Bolt | 12 % schneller nachladen | 2 |
| Gewöhnlich | Gewehr | Big Magazine | Sechs zusätzliche Patronen | 2 |
| Gewöhnlich | Gewehr | Hot Rounds | 12 % mehr Gewehrschaden | 3 |
| Gewöhnlich | Axt | Sharp Edge | 15 % mehr Axtschaden | 3 |
| Gewöhnlich | Held | Plating | 10 % weniger Schaden | 3 |
| Gewöhnlich | Held | Thick Coat | 45 mehr maximale Gesundheit | 3 |
| Gewöhnlich | Held | Light Boots | 7 % schneller | 2 |
| Gewöhnlich | Held | Chain | Kombo hält 1 s länger | 2 |
| Ungewöhnlich | Gewehr | Rapid Cycle | 10 % höhere Feuerrate | 2 |
| Ungewöhnlich | Gewehr | Rebound | Abpraller behalten ein Viertel mehr Schaden | 1 |
| Ungewöhnlich | Hitze | Ember Core | Schüsse erhitzen das Gewehr 20 % schneller | 2 |
| Ungewöhnlich | Hitze | Long Flame | Flamme reicht 2 m weiter, 12 % mehr Schaden | 2 |
| Ungewöhnlich | Flasche | Spare Tank | Eine zusätzliche Druckflasche | 1 |
| Ungewöhnlich | Axt | Quick Swing | Leichte Schläge 12 % schneller | 2 |
| Ungewöhnlich | Axt | Wide Arc | Schwerer Schlag reicht 0,8 m weiter | 2 |
| Ungewöhnlich | Held | Scavenger | Mehr Herzen und Power-ups | 2 |
| Selten | Gewehr | Second Angle | Ein zusätzlicher Abpraller | 1 |
| Selten | Gewehr | Trick Shot | Treffer nach einem Abpraller füllen die Glutzellen viel schneller | 1 |
| Selten | Axt | Harvest | Kills mit der Axt heilen 12 | 2 |
| Selten | Slide | Fire Trail | Feuerspur brennt 2 s länger und 50 % heißer | 1 |
| Selten | Slide | Momentum | Treffer im Slide bringt den nächsten Slide 1 s näher | 1 |
| Selten | Held | Leech | Jeder Kill heilt 4 | 2 |
| Episch | Gewehr | Shatter Rounds | Jeder Abpraller wirft zwei Splitter auf Gegner in der Nähe | 1 |
| Episch | Hitze | Backdraft | Nach dem Ablassen bleiben zwei Hitzestufen | 1 |
| Episch | Flasche | Cluster Tank | Drei kleinere Explosionen rundherum | 1 |
| Episch | Flasche | Rocket Valve | Abgeschlagene Flasche trifft unterwegs doppelt | 1 |
| Episch | Slide | Kinetic Energy | Nach einem Slide 3 s lang 35 % schneller feuern | 1 |
| Legendär | Gewehr | Bullet Storm | Präzisionstreffer schießen zwei weitere Kugeln auf andere Gegner | 1 |
| Legendär | Hitze | Burning Heart | Kills in White Heat verlängern sie um 0,6 s, höchstens 6 s | 1 |
| Göttlich | Gewehr | Infinite Angle | Drei weitere Abpraller mit weniger Verlust | 1 |

**Geprüft.** Regeltests in `tests/infinity.test.mjs`. `node tests/infinity_spiel.mjs [Seed] [Ebenen]` spielt das echte Spiel im Browser ohne Bild mit einem Automaten durch. Die Seeds 3 und 7 liefen je 31 Ebenen ohne Fehler und ohne Hänger. Der Automat wird dabei geheilt und zielt perfekt, das prüft den Ablauf und nicht die Schwierigkeit.

**Offen.** Alle Zahlen sind Startwerte ohne menschlichen Spieltest. Die Bildrate auf einem echten Rechner ist nicht gemessen. Parallelwelten brauchen neue Karten und kommen später, ebenso Brooklyn als Ort, der Gegner-Direktor aus `quelle/direktor.js` und Koop.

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

## HUD im Comic-Stil · 30.12.2026

Grundlage ist Justins Konzept in [hud.md](hud.md). Die Spielregeln sind unverändert, neu ist die Anzeige.

| Teil | Stand |
|---|---|
| Porträt | Auf Justins Wunsch (30.12.) entfernt, für alle Helden |
| Ultimate | Das Symbol ist auf Justins Wunsch entfernt. Die Ladung steht als schmale Linie unter dem Leben (Funke 6 Teile, Ballast 3, Patch 3); bereit = sie leuchtet, daneben Taste und Name |
| Ballast | Tempo in km/h mit Marke fürs Rammen, Bremsschild als türkiser Teil des Lebens, eigene Zeichen |
| Patch | Zwei Geräteplätze: gebaut mit Gesicht, Leben und Restzeit, leer als technische Zeichnung; Bau-Auswahl und Mech-Panzerung im selben Stil |
| Boss | Eine Platte je Phase, sie zerbricht am Phasenende. Zeichen für Schild, Antrieb und Kühlung. Banner beim Auftritt mit dem Goliath-Modell, beim zweiten Mal kürzer |
| Waffe | Munition und Hitze in einer Gruppe, die Hitze steigt im Gewehr auf |
| Ausblenden | Nach fünf Sekunden ohne Gegner und Schüsse. In den Einstellungen abschaltbar |

**Eigene Entscheidungen.** V bleibt die Axt, 2 die Axthaltung. V und 2 stehen klein neben den drei Fähigkeiten. Hinter der Gruppe unten rechts und hinter der Mission liegt ein weicher dunkler Grund, sonst war beides über Gewehr und hellen Ziegeln schlecht zu lesen.

**Geprüft.** Regeln in `tests/hud.test.mjs`. `tests/schnell.mjs` lief mit Automaten fehlerfrei: Goliath bis zum Sieg, Wellen, Infinity und Lockdown je drei Minuten. Bilder bei 1920 × 1080, 2560 × 1080, 1280 × 720 und auf Handygröße.

**Offen.** Von keinem Menschen gespielt, die neuen Töne hat niemand gehört, Bildrate auf echter Grafikkarte ungemessen.

## Ballast (Report.md, Abschnitt 3)

**Umgesetzter Stand · 30.12.2026.** Regeln in `quelle/ballast.js` (alle Zahlen in `BALLAST`, Tests in `tests/ballast.test.mjs`), Einbau `ballastspiel.js`, Bild `ballastbild.js`, Anzug `ballastfigur.js` (kein Eintrag in `modelle.paket`).

- Gehen 5,5 m/s, Anlauf ohne Seil bis 17, Entgleisung bis 28. So lässt sich der Antrieb auch auf Karten ohne Hakenpunkte laden.
- Fäuste 55/55/90, Schienenbrecher 80 bis 150, Ramme ab 10 m/s 60 bis 220, Seil 24 m, Bremse alle 6 s mit 90 Schild aus dem Stand und 16 mehr je m/s.
- Schwungräder: Antrieb nach 45 m über 10 m/s, Einschlag nach einer Ramme oder einem geladenen Schlag aus dem Lauf, Trägheit nach 45 abgefangenem Schaden hinter einer Bremsung ab 8 m/s.
- Das Seil greift Hakenösen (`haken` aus `brooklynplan.js`) zuerst, sonst jede feste Fläche über Augenhöhe unter dem Fadenkreuz.
- **Neugestaltung 30.12.2026** (Justin, 04:30): Figur aus einem Skelett mit höchstens drei Zeichenaufrufen, alles im Code. `ballastbau.js` Werkzeugkasten (Panzerplatten, Kolben, Schläuche) und Lackstoff mit Abplatzern, `ballastfigur.js` Anzug und Arme, `ballastkopf.js` Gesicht mit Fahrermütze, `ballastkleber.js` Kinderzeichnung und Aufkleber, `ballastleben.js` Körpersprache (Lauf, Bremsung, Landung, sieben Gesten). Rund 144.000 Dreiecke im Menü, unter 80.000 als Mitspieler, unter 20.000 je Ego-Arm; Tests in `tests/ballastfigur.test.mjs`.
- **Zweiter Schliff** (Justins Stil-Urteil, 30.12. 04:57): kantige Platten (`eck` in `ballastbau.js`), Ersatzteile aus der U-Bahn (Riffelblech, rote und grüne Bleche, Haltegriff), größere Zeichnung, eingebackene Kuhlenschatten, Bart aus Strähnen. Menüauftritt als Geste `auftritt` in `ballastleben.js`.
- **Gesicht und Feinschliff** (Justin, 30.12. 05:07 und 05:08): `gesicht.js` ist der gemeinsame Gesichtsbaukasten (Parameter je Mensch, bemalte Haut, Strähnen für Bart, Brauen und Haare, Mimik lächeln/ernst/Schmerz als Morphs; fertig: `GABE`, erster Entwurf: `JONAS`). `werkzeuge/gesicht_ply.mjs` gibt einen Kopf für Blender aus. Mias Zeichnung sitzt klein auf der Innenseite des linken Unterarms: F oder längere Ruhe hebt den Arm, nach einem Boss schaut Ballast von selbst darauf, unter 30 % Leben deckt die rechte Hand sie kurz ab, das Glas reißt bei 70/45/22 % Leben. Auf der Brust: eingelassene Platte mit Transit-Zeichen, 09 und Herzaufkleber. Schultern, Unterarme, Hände und Stiefel größer; Schweißnähte, Schlauchanschlüsse, Ölfilm; Bauch und Beine mit weniger Kleinteilen. Von außen: Lüftungsklappen bei Sprint und Bremsung, Kolben an den Waden je Schritt, längeres Nachfedern, Rotoren verschieden schnell.
- **Pausiert** seit 30.12. 06:12 (Justin). Offen: Schutzgeste und Risse nur im Test geprüft, nicht im Kampf angesehen; Druckluft beim Bremsen von außen; neue Zeichnung und Rückseite „Come home, Dad“ (Bild `papa` liegt bereit) erst mit der Geschichte.
- `depotszene.js`: Kulisse Bahndepot, `baueDepot()` liefert `{ gruppe, licht, schritt(dt) }`; die Menübühne (`menuebuehne.js`, PR 11) setzt sie ein. In diesem Zweig noch nirgends eingebunden.
- Ausholzeit der Fäuste von 0,11/0,11/0,20 auf 0,07/0,07/0,16 s gekürzt, damit der Schlag sofort auf den Klick folgt.
- Offen: Der Schild schützt bisher nur Ballast selbst (Verbündete erst mit Koop). Halten oder Umschalten des Seils ist nicht einstellbar. Startwerte, noch nicht von Menschen ausbalanciert.

## Patch (Report.md, Abschnitt 3)

**Umgesetzter Stand · 30.12.2026.** Allein spielbar, in Brooklyn und Lichthafen. Regeln in `quelle/patch.js` (alle Zahlen in `PATCH`), Magnetstiefel in `quelle/patchhaft.js`, Tests in `tests/patch.test.mjs`. Einbau `patchspiel.js`, Bild `patchbild.js`, Display-Gesicht `patchgesicht.js`, Modelle `modelle/patch.glb` (neu bauen: `werkzeuge/blender/held_patch.py`). Browserprobe: `node tests/patch_browser.mjs ["modus=frei"]`, mit `BILDER=1` samt Bildern.

- Nach Vorgabe: 225 Leben, 40 Nägel, 12 Schaden, 15 Reparatur, 8 Schuss/s, 1,3 s Nachladen, 6 und 8,5 m/s, 1,6 m Sprung, 150 ms Coyote Time, höchstens zwei Geräte. Volles Leben bringt keine Reparaturpunkte.
- Magnetisch ist jeder feste Kasten aus Stahl (Hochbahn, Stützen, Container). `magnet: true` oder `false` am Kasten geht vor. Die Kamera bleibt waagerecht.
- Zurückgeholte Geräte behalten Restleben und Restzeit. Erst nach der Abklingzeit sind sie wieder voll.
- Eigene Startwerte, noch nicht von Menschen ausbalanciert: Medi 20 s mit 11 Leben/s, Buddy 22 s, Bumper 40 s, Dome 9 s (mit Nägeln bis 13 s) und 260 Schild, Mech 12 s mit 400 Panzerung.
- Für Infinity liegen die Werte der Karten P1 bis P10 als `boni` bereit (`keineBoni()` in `patch.js`). Die Karten selbst gibt es noch nicht, Infinity und Lockdown starten weiter mit Funke.
- Neu gestaltet nach Justins Stil-Urteil: Figur mit großem Werkzeugrucksack, Stickern und mattem, bemaltem Lack (54.000 Dreiecke), 15 Gesichter, Buddy (13.000), Medi (9.000), Schrott-Mech mit Taxianzeige und sichtbaren Modulen (69.000), Cockpit mit Monitor und drei Akkus als Restzeit (21.000), Kuppel innen fast durchsichtig.
- Schwarzes Kuppelbild: Der alte Shader konnte eine negative Basis potenzieren, ein ungültiger Bildpunkt macht über das Leuchten das ganze Bild schwarz. Beides ist abgesichert. Das Bild selbst ließ sich im Software-Renderer nicht nachstellen, also auf echter Grafikkarte prüfen.
- **Pausiert seit 30.12.2026** (Justin, zuerst Ori und Chalk). Nach dem Umbau liefen alle Tests und die Browserprobe in Brooklyn, noch nicht Lichthafen und das automatische Spiel.
- Offen: Verbündete heilen und Geräte auf Ballast (erst mit Koop), wählbare leichte Kameraneigung an der Wand, wachsende Bauteile auf dem Rucksack im Bild anderer Spieler, eigene Stimme (bisher zwei Textzeilen zum Mech), Bildrate auf echter Grafikkarte.


## Gegner: Figuren (30.12.)

**Vorgabe:** [figurendesign.md](figurendesign.md).

**Umgesetzt.** Alle AEGIS-Einheiten, die Hollow und Goliath sind neu modelliert. Der Baukasten liegt in `werkzeuge/figuren/` (Python): Er rechnet Formen, Farbverläufe und Umgebungsverdeckung in Scheitelpunktfarben und schreibt `modelle/figuren.fig` mit drei Detailstufen je Figur. Neu bauen: `python3 werkzeuge/figuren/bauen.py`, danach `npm run bauen`. Haltungen und Bewegungen stehen in `quelle/aegisfigur.js`, das Material in `quelle/figuren.js`.

- **Goliath:** Schulter und Flanke fehlen ab 65 % Leben. Ab 30 % liegt der Reaktor frei, Kabel hängen heraus, die Kolben glühen.
- **Trooper:** drei Seriennummern, dazu Antenne, Lampe oder Tasche.
- **Hollow:** Das Material `riss` ist ein Fenster in die andere Dimension: drei Ebenen aus einer gemeinsamen Textur, die sich mit der Kamera gegeneinander verschieben. Jede Art hat ihre Energiefarbe. Splitter steigen auf, lose Teile folgen Drehungen verspätet. Beim Tod zerfallen die Hollow.
- **Crawler:** läuft seitlich an Wänden und kopfüber an Decken, bevor er springt.
- **Screamer:** Der Schrei verzerrt das Bild ringförmig.

**Abweichung und Offenes.** Die Nahstufe der AEGIS-Einheiten hat 17.000 bis 20.000 Dreiecke und liegt über dem Testbudget (8.000 und 14.000). Sie gilt nur unter 12 m. `modelle.paket` ist auf rund 8 MB gewachsen. Warden misst in den Regeln 2,55 m statt 2,70 m, Engineer 1,75 m statt 1,70 m, Goliath 5,40 m, Screamer 2,05 m. Es fehlen Normal Maps, ausfahrende Halterungen beim Marksman und Energielinien des Commanders. Bildrate auf echten Geräten ist nicht gemessen.

## Zwischensequenzen (doku/zwischensequenzen.md)

**Umgesetzter Stand · 30.12.2026.** Regie `quelle/szenenregie.js` (Kamera, Untertitel, Musik, Überspringen, Wiederherstellen), Zeit und Prüfregeln `quelle/szene.js`, Comicseite `szenencomic.js`, Figuren mit Mimik `szenenfigur.js`, Teile `szenenteile.js`; Tests `tests/szene.test.mjs`.

- The City That Broke (91 s): nur beim allerersten Start, folgt der Musik. Danach wie bisher das kurze Intro.
- Der verweigerte Befehl (38 s): ersetzt in Lockdown die drei Funksprüche vor der Bodega. Das Gebäude ist im ersten Stock aufgerissen und brennt.
- Goliath (17 s): startet in Lockdown, sobald der Spieler die Arena betritt; die ersten 4,6 s behält er die Kontrolle. Nach einer Niederlage nur die letzten 4 s.
- Der gezeichnete Look (`bild.wirkung.zeichnung`) braucht die Nachbearbeitung. Auf der niedrigsten Stufe bleiben Comicrahmen und Schrift, die Konturen und Raster fehlen.
- Offen: Stimmen für die Sätze der neuen Szenen, der letzte Bossangriff auf der persönlichen Comicseite, Szenen 03 bis 05, 07, 08 und die Infinity-Kurzszenen. Bildrate auf echten Geräten nicht gemessen, noch von keinem Menschen angesehen.
