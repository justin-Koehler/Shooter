# Ikonische Stadt: Bestand und Aufteilung (31.12.)

Grundlage: Justins Masterprompt „Die ikonische Stadt“ (31.12., 13:39 Berlin; im Projekt-Chat, noch nicht nach `doku/vorgaben/` kopiert) und seine Nachträge 13:40 (Archiv nutzen und aufwerten), 13:43 (Schauplätze), 13:44 (Gebäude der ganzen Geschichte).
Stand vor dem Umbau: `main` bded67b. Ausschnitt: `quelle/stadtplan.js` (GRENZE_S), etwa 312 x 250 m.

## Phase 1: was da ist
- Gitter aus 7 Straßen und der Grand Avenue, 15 Blöcke (`stadtdaten.js`), Hügel im Westen bis 4 m (`gelaende.js`).
- Handgebauter Kern um die Feuerwache (`brooklyn*.js`), auf Höhe 0; die Missionen rechnen damit.
- Schon vorhanden: Skyline und Brücke (`brooklynkulisse.js`), Kulissenhäuser hinter dem Rand (`umland()` in `stadtbild.js`), Hochbahn mit Station, Verkehr, Uferpark, Spielplatz, Tageszeit-Licht.
- Ansichten: `LISTE=werkzeuge/stadtblicke.json PAR="stadt=brooklyn&karte=gross" node werkzeuge/ansichten.mjs <ordner> gold`.
- Leistung (Software-Renderer, Stufe hoch): 80 bis 340 Zeichenaufrufe, 0,3 bis 1,5 Mio. Dreiecke je Ansicht. Bildrate auf echtem Rechner nicht gemessen.

## Phase 2: was jetzt steht (`quelle/stadt_form.js`, `stadtdaten.js`)
- Ungleiche Haushöhen (Art `z3_6` = z3 mit sechs Stockwerken) in den Blöcken 0, 5, 6, 10 bis 13. Blöcke 2, 8, 9, 14 unverändert (Dachverfolgung, Blick nach Norden zum HELIOS Tower).
- Stege über Myrtle (2), Station, Willow und Depot Road; Trägerbrücken an beiden Enden der Station Street.
- Höfe A1 und B1: Mauern mit Toren, Terrassen mit Stufen, Schuppen, Lauben.

Offen aus Phase 2, mit Grund:
- Straßenverläufe bleiben gerade: Verkehrsnetz und Missionsorte hängen an den Koordinaten. Fulton und Water Street unterbricht die Hochbahn bzw. der Kern.
- Gelände: nur Terrassen in den Höfen. 6 bis 12 m Höhenunterschied hieße den Kern, die Missionsorte und die fest gespeicherten Höhen in `DINGE` neu setzen.
- Westenden von Depot Road und Myrtle: offen (dort liegt die Willow Street quer).
- Höfe B2 (Kern, `brooklynhof*.js`), B3, A3: unverändert. Die kahlen Hausrückseiten sind Phase 5.
- Dachrouten und Durchgänge durch Häuser: Phase 6.

## Kartenrand (`quelle/stadt_rand.js`)
Wo kein Haus den Rand schließt, steht ein Bauzaun; an den Straßenmündungen Sperren, Gitter, Schild und dahinter die Baustelle (drei Kräne). Die offenen Stellen stehen in `OFFEN`; wer Häuser am Rand versetzt, passt sie an (`tests/stadtrand.test.mjs` findet Löcher).

## Freizuhaltende Plätze (Justin 13:43/13:44)
Noras Kiosk und Hinterhof (Orange Street, eigener Thread: x -159..-99, z -29..27 und Kreuzung x -105..-70, z -5..55), Daily Pulse (dreieckiges Haus, Grand Avenue), Wohnung Aydin (A1), Ballasts Wohnung (A1), HELIOS-Ausstellung (C1), AEGIS-Außenposten (B2), Schule (A3), Werkstatt und Umspannwerk (B3), Transit-Depot (C3). HELIOS Tower, AEGIS-Hauptquartier und Metro 9 außerhalb; Labor unterirdisch.

## 9th Precinct (31.12.)
Was die Räume erzählen (`quelle/stadt_revier_erzaehlt.js`, Vorschlag): Zelle mit Zeichnung des Risses, Verhör zu den sieben Sekunden, Schreibtische der Beamten, HELIOS-Kasten und Namensliste im Serverraum, der Chef schläft im Büro. Von Justin: AEGIS führte Listen schon vor der Fracture.
Ausbau 31.12.: Carrier (`REVIER.carrier`), Drohnen-Ladeplattformen vorn auf dem Dach (`plattformen`), Ladestationen (`ladeplaetze`). Die Drohnen kommen aus `quelle/drohne.js`.
Haus x 11..33, z -67..-51, Hof x 11..45, z -81..-67, Garagentrakt x 45..55, Ausfahrt zur Water Street x 33..41. Dafür weichen in der großen Karte die Kulissenhäuser o1, o2 und k4. Startpunkte für die Fahndung (Garagentore, Rolltor, Drohnenplattformen, Funkmast): `REVIER` in `quelle/stadt_revier.js`. Polizei oder AEGIS folgt dem Riss (`rissDa`).
Leben im Haus (01.01.): Runden und Gesten in `GAENGE` (`stadt_revier.js`), Figuren `stadt_revier_leben.js`; Einsatztisch `stadt_revier_tisch.js`. Ab Fahndungsstufe 2 treten die Roboter aus den Ladestationen an die Ausfahrt (reine Darstellung, die Verstärkung selbst bleibt `anfahrt.js`).
Fassade und Dach im Detail (01.01., `quelle/stadt_revier_fassade.js`): nichts davon ist fest; nur auf Mittel und Hoch (`aus(stufe)` in `stadt_revier_bild.js`). Aushang, Schild und Dach wechseln mit Polizei / AEGIS.

## Meridian Bank (31.12.)
Haus x -26,8..-11, z -81..-57, Haupteingang zur Water Street, Hintertür zum Hof. In der großen Karte weichen dafür die Kulissenhäuser n1 und k1. Daten, Personen, Sätze, `tresorZu` und `alarm`: `BANK` in `quelle/stadt_bank.js`; Bild `stadt_bank_bild.js`, Einrichtung `stadt_bank_innen.js`, eigenes Licht `raumlicht_bank.js`, Leute `stadt_bank_leute.js`. Konto: `quelle/handel.js`.

## Wahrzeichen je Viertel (01.01.)
| Viertel | Wahrzeichen | Wo |
|---|---|---|
| A1 | historischer Wasserturm auf einem Dach (Justins Text) | `stadt_wahrzeichen.js` |
| A2 | Kino | `stadt_ga_bild.js` |
| A3 | Kletterrakete am Spielplatz (Vorschlag) | `stadt_wahrzeichen.js` |
| B1 | alter Baum im Hof (Justins Text) | `stadt_wahrzeichen.js` |
| B2 | Backsteinschlot (Vorschlag) | `stadt_wahrzeichen.js` |
| B3 | Kran (Justins Text) | `stadt_wahrzeichen.js` |
| C1 | Funkmast des 9th Precinct | `stadt_revier_bild.js` |
| C2 | Hochbahnhalt Station 9 | `stadt_bahn.js` |
| C3 | Feuerwache 9, Karussell | `brooklynwache.js`, `stadt_ufer_karussell.js` |

## Archiv `archiv/grosse-stadt`
| Datei dort | Inhalt | Für | Aufwerten |
|---|---|---|---|
| `stadt_downtown.js` | HELIOS Tower (`helios`) | 3, 4 | Ring um die Spitze, Lichtadern, als Fernbild nach Norden stellen |
| `stadt_zentrum.js` | AEGIS-Hauptquartier, Metro 9 | 3, 4 | Fernfassung; AEGIS mit roter Sicherheitsbeleuchtung |
| `stadt_zero.js` | Ground Zero | 3 | nur Fernbild |
| `stadt_iron.js` | Schrottplatz, Güterbahnhof, Werk, AEGIS-Depot | 3 (Süden/Westen), 5 (B3) | Kräne, Schlote als Umland |
| `stadt_kraft.js` | Kraftwerk; Baukasten `Satz` | 3 | Kühltürme als Ferne |
| `stadt_depot.js` | Bahndepot, Drehscheibe, Züge | 5 (C3, B3) | auf den Ausschnitt zuschneiden |
| `stadt_hafen.js` | Kräne, Frachter, Fischmarkt, Leuchtturm | 3 (Fluss), 4 | Schiffe und Kräne am anderen Ufer |
| `stadt_riverside.js` | Park mit Brückenkopf der Brooklyn Bridge | 3, 4 | Brücke mit `brooklynkulisse.js` abgleichen |
| `stadt_heights.js` | Kirche, Grundschule | 4, 5 (A3) | Kirchturm als Fernzeichen, Schule auf A3 |

`modellierung/output/` (Heights R02, E01, Laterne) sind gelieferte Modelle; die große Stadt lädt keine GLB-Häuser, ein Lader fehlt.

## Dateien je Phase (nicht gleichzeitig teilen)
| Phase | Dateien | Kann beginnen |
|---|---|---|
| 3 Großstadtillusion | `brooklynkulisse.js`, `umland()` und Fernboden in `stadtbild.js`, neu `stadt_ferne*.js` | sofort |
| 4 Wahrzeichen | `brooklynwache*.js`, `hochbahn.js`, `stadt_bahn.js`, `brooklynstation.js`, neu `stadt_kino/-turm*.js` | nach 3 für Brücke und Tower |
| 5 Viertel | `stadtplan.js` (ARTEN), `stadthaus.js`, `stadtdaten.js`, `stadt_form.js`, neu je Viertel | nach dem Schauplatz-Thread |
