# Erste 20 Minuten: Bestand und Aufteilung (Phase 1)

Stand 31.12.2026, durchgespielt auf `main` ce6d53f. Danach kamen PR 216, 220 und 223 (Fahndung mit Suchdrohnen) dazu; die sind nicht neu durchgespielt. Auftrag: [vorgaben/erste-20-minuten.md](../vorgaben/erste-20-minuten.md). Den allgemeinen Bestand der offenen Welt nennt [OPEN_WORLD_2_BESTAND](OPEN_WORLD_2_BESTAND.md).

## Wie geprüft wurde

- Automatischer Durchlauf in Chromium ohne Grafikkarte, Stufe `niedrig`. `first` und `sekunden` liefen bis zur freien Stadt, keine Seitenfehler.
- **Abgekürzt:** Held an die Zielorte gesetzt, Gegner per Code besiegt, Held unverwundbar, die Kapsel im Zug per Code geöffnet, in Abschnitten über gesetzte Sicherungspunkte.
- 24 Missionsorte angesprungen: keiner schiebt den Helden weg oder hebt ihn an.
- Regeltests `offenwelt`, `kampagne`, `weltbus`, `lockdown`, `mission01`: 47 grün.
- **Nicht geprüft:** Laufwege zu Fuß, echte Spielzeit, Kampfgefühl, Bildrate, andere Grafikstufen, Ton, Menüweg „New Game“ (nur im Code gelesen).

## Ablauf heute

1. **New Game** stellt Jonas in die Wache `[43, 55]` und beginnt `first` sofort (seit P2.0).
2. **`first`:** zum Auto an der Fulton Avenue, zwei Feuer löschen, Tür aufbrechen, Fahrer holen (je eine gehaltene Taste), zurücklaufen, weißer Blitz.
3. **`sekunden`:** Platz räumen, Haltestelle, Funkes Feuer erwacht, Crawler mit der Axt, Gewehr, Vorplatz halten, HELIOS-Zelt, Zaun, AEGIS schießt, Zugkampf mit Kapsel, Rückblende zu Mia, freie Stadt.
4. Danach wartet `ausnahme` (Lockdown). Der Spieler startet sie selbst.

Seit P2.0 liegt jeder Teil in einer eigenen Datei (alle in `quelle/`):

| Datei | Inhalt | Nächster Auftrag |
|---|---|---|
| `erste_first.js` | Daten und Ereignisse von `first` | P2.1 |
| `rettung.js`, `rettungbild.js` | am Auto: Flammen, Tür, Lastübergabe, Stützen; die drei letzten sind `szene`-Schritte für jede Mission (`Lastuebergabe`) | P2.2 fertig |
| `risssequenz.js` | Ereignis `sekunden` | P2.3 |
| `erste_sekunden.js` | Daten und Ereignisse von `sekunden` | später |

Ein Teil hat `ereignisse` (nach Namen) und bei Bedarf `takt(S, dt)`; `offenspiel.js` führt sie in `TEILE`. Neue Ereignisse und Abläufe brauchen dort keine Änderung. Die Schrittmaschine bleibt `kampagne.js`.

## Soll und Ist je Abschnitt

| Abschnitt | Heute vorhanden | Fehlt |
|---|---|---|
| 05 Intro | fünf Einstellungen in der Wache, Übergang in die Ich-Sicht, überspringbar (`intro.js` Zeitleiste, `introbild.js` Bild und Ton) | Stimmen für die Zeilen; Jonas greift nicht sichtbar nach Ausrüstung |
| 06 Wache und Weg | begehbare Wache mit Kaffee, Karte, Spind, Ermittlungswand; Stadtleben | Stadtleben am Weg steht (`erste_strasse.js`). Ausrüstungsschritt, Zurufe, Becher, FIZZ!-Mango (nur andere Sorten), Foto, Rauchsäule als Ziel |
| 06 Rettung | Unfallauto mit Zuständen, Feuer, Handgriffe | gestufte Tür mit Axtschlägen, Lastübergabe mit zweimal Klopfen, Tragen, Daniel als gespeicherte Person |
| 07 Sieben Sekunden | P2.3: Zeitleiste (`risssequenz.js`), eingefrorene Welt, Echo-Häuser und Geister, Mia, Risslinien, Kranich, Riss mit Jonas gegenüber; Zug steht und entgleist (echte Linie A), Spiegelung im Schaufenster, Blick auf die Hand, fünf Stimmen; Musik je Szene (`erste_musik.js`) | Mundbewegung des Spiegelbilds, andere Innenräume in Fenstern |
| 08 Nach dem Riss (fertig) | Trümmer, vier Rettungen in freier Reihenfolge | Aufstehen, Wiedererkennen der Menschen, optionale Rettungen mit Folgen |
| 09 Erstes Hollow | Ben hinter der Werbetafel, eigener Gegner `erster`, Zögern beim Namen, fünf Hinweise, Ausweis (`erstes_hollow.js`); danach Crawler aus der U-Bahn | Stimmen, eigenes Geräusch und Atmung, sichtbare Spuren der Verwandlung |
| 10 HELIOS (fertig) | Transporter, Zelt, Sanitäter, Drohnen, Absperrungen, mitkämpfender Trupp, Voss (`helios_kommt.js`); Bildschirme an zwei Häusern (Texte sind Vorschlag), ein Roboter räumt drei Brocken an den Rand, Verletzter auf der Trage zu zweit (Aufnehmen mit F) | Aussteigen aus den Wagen, zerstörbare Dinge am Kampfplatz |
| 11 Grenze | Zaun, Frau, Umschwung | Mutter und Tochter als Weg-Aufgabe, Voss' Gründe, gewaltfreie erste Stufe |
| 12 Zug | Zugkampf aus FRACTURE, Kapsel | Kletterweg (heute Sprung aufs Dach), Mädchen im Waggon, Gespräch, Lastübergabe, Drohne |
| 13 Schluss | Funkzeilen, Banner `BROOKLYN` | Kamerafahrt, Elias' Stimme, Titel |
| 14 Weltzustände | drei Phasen (`ruhe`, `katastrophe`, `besatzung`) | fünf Zustände |
| 25 Checkpoints | Schritte `sicher` und nach Kämpfen, Speicherstand `v: 1` | Zuordnung CP01 bis CP11, Zustand von Personen und Gebäuden |

Vorhanden und nutzbar: Klettern an Kanten (`kante.js`), Rutschen, Hitze, Druckflasche, Abpraller, Ereignisbus, Trupps auf Streife, Fahndung in Grundform.

## Risiken und Abhängigkeiten

- `offenspiel.js` und `offenmissionen.js` sind die Nadelöhre: Ohne vorherige Aufteilung stoßen parallele Threads dort zusammen.
- `offenwelt.js` enthält Speicherstand **und** Fahndung. Checkpoints erst nach dem Fahndungs-Thread anfassen.
- Eingefrorene Bewohner und Autos brauchen einen Zeitfaktor in `unterwegs.js`, `volk.js`, `stadtverkehr.js` (Bewohner-Thread).
- Die Budgets für Dreiecke und Aufrufe sind schon überschritten (KNOWN_BUGS). Die zweite Stadt darf nichts doppelt zeichnen.
- Alte Spielstände müssen ladbar bleiben (`liesStand`).

## Widersprüche zu Früherem (neueste Aussage gilt: der Masterprompt)

| Punkt | Früher | Umgang (Vorschlag, wo offen) |
|---|---|---|
| Sprache | Spiel, Stimmen und Menü sind englisch | **Justin entscheidet** |
| Zwischensequenzen | 30.12., 11:31 angehalten, später entfernt | wieder freigegeben für Intro, Sieben Sekunden, Schluss |
| Name | FRACTURE ist der Infinity-Modus | Titel „PANTHEON – FRACTURE“ wie verlangt, Modus vorerst unverändert |
| HUD | 30.12.: alles an Figur und Waffe, kein Ultimate-Symbol | Anzeigen nach Abschnitt 23 an der Waffe lassen, kein Symbol |
| Mia | Jonas erinnert sich am Ende von `sekunden` an ihren Namen | Rückblende streichen: Der Name fällt erst durch Elias |
| Funkes Erwachen | Feuer geht an der Haltestelle in ihn | behalten, im Masterprompt nicht erwähnt |
| AEGIS | schießt gleich auf Menschen, keine Stimme von Voss | Warnungen zuerst, Voss spricht |
| Ballast | LORE-Tabelle: Gabe Moreno | Elias Bennett |
| Zerstörung | 31.12., 16:42: keine kaputten Autos und Anomalien außer aus der Story | die Schäden hier sind Story, nur an diesen Orten |
| Anfang | daneben `Day One` (`mission01`) und `Station 9 – Die Kapsel` | New Game ist dieser Ablauf, die anderen bleiben im Menü |

## Phase 2: kleine Aufträge

P2.0 bis P2.4 sind fertig. CP01 bis CP05 tragen `cp:` an ihrem `sicher`-Schritt (`erste_first.js`, `erste_sekunden.js`); CP06 (vor dem ersten Hollow), CP07 (Ankunft von HELIOS) und CP08 bis CP10 sind gesetzt; die fünf Weltzustände fehlen noch.

| Auftrag | Ziel | Eigene Dateien |
|---|---|---|
| P2.0 Gerüst und Start | New Game beginnt `first` in der Wache; Missionsdaten und Ereignisse in eigene Module, damit die nächsten sich nicht treffen | `offenmissionen.js`, `offenspiel.js`, neu `erste_first.js`, `erste_sekunden.js` |
| P2.1 First Response | Wache einsatzbereit, Zurufe, Weg, Abschluss mit Ruhe, Übergang | `erste_first.js`, neu `erste_wache.js` |
| P2.2 Rettung | Tür in Stufen, Lastübergabe mit zweimal Klopfen, Stützen; als wiederverwendbare Schritte | neu `rettung.js`, `rettungbild.js`, `kampagne.js`, `unfallauto.js` |
| P2.3 Sieben Sekunden | Zeitleiste mit Riss, zuerst spielbar mit einfachen Mitteln | neu `risssequenz.js`, `risssequenzbild.js`; Zeitfaktor mit dem Bewohner-Thread |
| P2.4 Checkpoints und Weltzustände | CP01 bis CP05, Daniel gespeichert, Laden stellt alles her | `offenwelt.js`, Tests; erst nach Fahndung |

Alle Module liegen in `quelle/`. Die Abschnitte 09 bis 13 (zweite Hälfte) gehören in die Phasen 4 und 5.

## Zweite Hälfte: offene Aufträge

Abschnitt 09 ist gebaut. Jede Zeile ist ein eigener Thread; die Reihenfolge ist ein Vorschlag. Alle außer dem ersten ändern `erste_sekunden.js`, darum nacheinander.

| Auftrag | Ziel | Checkpoint | Eigene Dateien |
|---|---|---|---|
| 08 Nach dem Riss | Aufstehen von Asphalt-Höhe, Steuerung stufenweise, Menschen von vorher wiedererkennen, optionale Rettungen (Hund, Feuerlöscher, Ladentür, Familie) mit späteren Folgen | keiner neu | `erste_sekunden.js`, neu `nach_dem_riss.js` |
| 11 Die erste Grenze | Fertig (`erste_grenze.js`): erst die Trennung (Walter wird gescannt, Ruths Sauerstoffflasche mit zweimal Klopfen, Scan an Jonas), dann Zaun, Mutter, Voss mit Gründen, „Reach the girl“ über Wrack, lose Platte (Axt) oder ums Ende; erst zwei Warnungen, dann ein Stoß ohne Schaden | CP08 | |
| 12 Der Zug | Fertig (`erster_zug.js`, `offenzug.js`): Aufstieg über die Stationstreppe, Dachkampf, Gespräch im Waggon (abgerutschtes Dach), Last mit zweimal Klopfen, zwei Wellen (Flammenwerfer), Weg zur Mutter mit Drohnenscan. Dazu ein Kletterweg südlich der Station: Wrack, Mauer, Wartungssteg, Wartungstreppe (`KLETTER` in `brooklynoben.js`). | CP09, CP10 | |
| 13 Das neue Brooklyn | Fertig (`neues_brooklyn.js`, `neues_brooklynbild.js`): 34 s Abschlussszene, Elias am Funk, Titel, freie Stadt; danach die veränderte Wache (`wache_danach.js`, `wache_danachbild.js`, Abschnitt 18), freiwillig | über das Missionsende, kein eigener `cp:` | |

