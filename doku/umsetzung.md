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

## HUD im Comic-Stil · 30.12.2026

Grundlage ist Justins Konzept in [hud.md](hud.md). Die Spielregeln sind unverändert, neu ist die Anzeige.

| Teil | Stand |
|---|---|
| Porträt | Funke gezeichnet, Zustände ruhig, unter 50 %, unter 25 %, geheilt, Ultimate bereit, Weißglut |
| Ultimate | Glutreaktor mit sechs Kammern. Die Turbinen für Ballast und die Mech-Teile für Patch sind gezeichnet, aber noch nicht mit ihren Helden verbunden |
| Boss | Eine Platte je Phase, sie zerbricht am Phasenende. Zeichen für Schild, Antrieb und Kühlung. Banner beim Auftritt mit dem Goliath-Modell, beim zweiten Mal kürzer |
| Waffe | Munition und Hitze in einer Gruppe, die Hitze steigt im Gewehr auf |
| Ausblenden | Nach fünf Sekunden ohne Gegner und Schüsse. In den Einstellungen abschaltbar |

**Eigene Entscheidungen.** V bleibt die Axt, 2 die Axthaltung. V und 2 stehen klein neben den drei Fähigkeiten. Hinter der Gruppe unten rechts und hinter der Mission liegt ein weicher dunkler Grund, sonst war beides über Gewehr und hellen Ziegeln schlecht zu lesen.

**Geprüft.** Regeln in `tests/hud.test.mjs`. `tests/schnell.mjs` lief mit Automaten fehlerfrei: Goliath bis zum Sieg, Wellen, Infinity und Lockdown je drei Minuten. Bilder bei 1920 × 1080, 2560 × 1080, 1280 × 720 und auf Handygröße.

**Offen.** Von keinem Menschen gespielt, die neuen Töne hat niemand gehört, Bildrate auf echter Grafikkarte ungemessen. Ballast und Patch brauchen noch eigene Porträts.
