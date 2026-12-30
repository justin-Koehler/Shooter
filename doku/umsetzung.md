# Stand der Umsetzung

Was zu Gegnern, Goliath und Infinity schon gebaut ist. Die Vorgaben stehen in [Report.md](../Report.md).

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
