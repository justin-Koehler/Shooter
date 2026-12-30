# PAN-020 · Gameplay Sandbox um Station 9 · Konzept, Umsetzung nach dem Upload

**Priorität:** P0. **Leitung:** Director, Spielgefühl Gameplay Engineer. **Quelle:** [Justin, 30.12.2026, 16:02](../../doku/vorgaben/spielgefuehl.md), Abschnitt 20.

**Ziel:** Ein neuer Spieler bekommt Ballast, eine belebte Straße und zehn Minuten ohne Auftrag und will danach freiwillig weiterspielen.

**Ort (Lesart):** das vorhandene Gebiet um Station 9 auf der großen Karte, etwa 150 × 150 m. Keine zweite Testkarte. Die eine Straße vor der Feuerwache liegt darin und wird zuerst fertig.

**Verhältnis zum Eisenbahnumbau:** Beides kann nebeneinander laufen. Nach Justins Bahnkarte beginnt der Umbau erst südlich der Depot Road (z über 115), die Sandbox reicht rund bis z = 75. Hochbahn und U-Bahn unter der Fulton Avenue bleiben, wo sie sind. Zu prüfen, sobald der Gleisplan steht. Berührungspunkt wäre nur ein Umbau der Hochbahn an Station 9.

## Inhalt
| Vorgabe | Heute dort | Wer |
|---|---|---|
| Vollständig begehbare Feuerwache | begehbar, noch nicht alle Räume | World Designer |
| Restaurant | The Lamplight steht an der Grand Avenue, außerhalb. Braucht einen Laden in der Sandbox | World Designer |
| Wohngebäude, Baustelle, Hochbahnstation, kleiner Park | Station und Uferpark ja, Wohngebäude und Baustelle prüfen | World Designer |
| Straße mit Verkehr, zehn Fahrzeuge | auf dem Branch des AI Engineers | AI Engineer |
| 30 Bewohner | Profile, keine Modelle | AI Engineer |
| Fünf Gegnertypen | 12 vorhanden, Auswahl treffen | AI Engineer, Gameplay |
| Zerstörbare Wände, mindestens 100 interaktive Gegenstände | zerstörbare Dinge rund um Station 9, Anzahl zählen | Gameplay Engineer |
| Ballast und Funke vollständig | spielbar, Lücken in der [Roadmap](../../doku/core/ROADMAP.md#first-playable-alpha) | Gameplay Engineer, Character Artist |

## Reihenfolge (Vorschlag)
1. **Bestand messen:** Bewegung, Trefferzeiten, Zahl der beweglichen und zerstörbaren Dinge, Bildrate. Vieles gibt es schon: Absprung nach der Kante und gemerkter Sprung (beide 120 ms, Vorgabe 100 und 120), Hochziehen, Rutschen, kurzes Anhalten bei schweren Treffern. Das Anhalten betrifft heute das ganze Bild, die Vorgabe will nur die Beteiligten.
2. **Ballasts Bewegung:** Schwung, Supersprung, Durchbrechen, Schulterstoß. Dazu der Schildfehler.
3. **Dinge benutzen:** aufheben, werfen, schieben, Autotür und Fahrzeug, zuerst [PAN-017](PAN-017-ballast-fahrzeugschild.md). Wirkungen folgen aus Eigenschaften der Dinge (Masse, Material, Größe), nicht aus Einzelfällen.
4. **Treffer:** Reaktion nach Richtung, Wand und Kante, Hitstop nach der Tabelle in Abschnitt 2.2.
5. **Funkes Bewegung und Druck:** Dash, Rückstoß, Druckluftlandung, Hydrant, Löschen.
6. **Leben:** Verkehr, Bewohner, die staunen, filmen, fliehen und zurückkehren.
7. **Spieltest** mit Justin, dann mit neuen Spielern.

## Abnahme
Justins neun Tests aus Abschnitt 20: Bewegung, Kampf, Physik, Freiheit (mindestens drei Lösungswege je Situation), Helden, Bevölkerung, Zerstörung, Wiederspielwert, Leistung. Bewegung, Kampf und Wiederspielwert kann nur ein Mensch beurteilen. Automatisch prüfbar sind Leistung, Zahl der Gegenstände und Reproduzierbarkeit der Physik.

## Nicht in diesem Auftrag
Begleiter, Ruf, Daily Pulse, NPC-Gedächtnis, Comicseiten, Stufen. Sie stehen einzeln in der Roadmap.
