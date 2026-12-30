# Stadtdesign PANTHEON: Was noch modelliert und berechnet werden muss

Stand 30.12.2026. Grundlage sind die drei bestätigten Pläne für Gleise, Straßen und Gebäude. Die Maße der Klötze sind grobe Richtwerte, du darfst sie ändern. Zeilen mit „Vorschlag“ stammen von uns und hast du noch nicht bestätigt.

## 1. Zuerst wissen
- **Die große Stadt wird heute aus Programmcode gezeichnet.** Fertige 3D-Modelle für Gebäude kann sie noch nicht laden. Den Lader bauen wir, sobald du das erste Modell hast.
- Du musst nicht 212 Gebäude einzeln bauen. Rund 179 davon sind gewöhnliche Häuser: dafür reicht ein Baukasten mit wenigen Typen je Viertel, die wiederholt und gestreckt werden.
- Gleise, Fahrbahnen und Gelände erzeugt das Programm aus den Plänen. Die modellierst du nicht.
- Schon gebaut und nicht neu zu machen: Station 9 mit Fulton Avenue und Feuerwache, Uferpark mit Karussell, Block an der Grand Avenue.

## 2. Vorgaben für jedes Modell
| Punkt | Vorgabe |
|---|---|
| Format | GLB (glTF 2.0 binär), eine Datei je Modell oder je Baukasten |
| Maßstab | 1 Einheit = 1 Meter. Stockwerk 3,4 m, Erdgeschoss 4,3 m |
| Ausrichtung | Straßenseite zeigt in Blender nach -Y (im Spiel +Z), oben ist oben |
| Nullpunkt | Unten in der Mitte der Grundfläche, auf Bodenhöhe |
| Texturen | Keine Bilder. Das Spiel malt Backstein, Verläufe und Farbflecken selbst. Nur UV-Koordinaten mitexportieren |
| Materialnamen | Art und Farbe, zum Beispiel ziegel_b8523a. Arten: ziegel, putz, stein, dach, metall, lack, gold, matt, glas, licht (Fenster, leuchtet nachts), leucht (Lampen, Schilder), laub |
| Weiche Kanten | Ecken leicht anfasen, ruhige große Flächen, keine winzigen Teile |
| Sparen | Nur die Straßenseite braucht volle Fenster. Rückseiten schlicht |
| Dreiecke (Vorschlag) | Gewöhnliches Haus höchstens 2.000 bis 3.000, Wahrzeichen höchstens 15.000, Straßenobjekt höchstens 800. Fernversion etwa ein Zehntel |
| Vergleich | Unsere vorhandenen Modelle: Polizeipräsidium 15.000, Bahnhof 19.000, Straßenobjekte meist 600 bis 800 Dreiecke |
| Dateigröße (Vorschlag) | Je Modell unter 800 KB, je Viertel zusammen unter 2 MB. Der erste Download des Spiels muss unter 15 MB bleiben, deshalb laden Stadtmodelle nach |
| Begehbar | Wände mindestens 0,3 m dick, Türen mindestens 1,6 m breit und 2,8 m hoch, Treppenstufen höchstens 0,25 m (Vorschlag, Ballast ist 2,45 m groß) |

Die Stadt liegt heute schon deutlich über den Grenzen für schwache Rechner. Weniger Dreiecke sind deshalb wichtiger als Details.

## 3. Besondere Gebäude (je 1 Stück)
| Gebäude | Viertel | Breite × Tiefe × Höhe (m) |
|---|---|---|
| Central Station, Halle (über den Gleisen) | Bahndepot und Central Station | 72 × 36 × 16 |
| Bahnhofsvorplatz | Plätze | 50 × 28 × 0 |
| Krankenhaus mit Notaufnahme | Station 9 | 56 × 34 × 22 |
| Polizeipräsidium (Ruiz) | Station 9 | 44 × 30 × 18 |
| Rettungswache | Station 9 | 26 × 20 × 9 |
| Busbahnhof | Station 9 | 40 × 24 × 5 |
| Parkhaus | Station 9 | 34 × 28 × 16 |
| The Lamplight | The Heights | 16 × 14 × 11 |
| Blue Note | The Heights | 16 × 14 × 11 |
| Paragon Kino | The Heights | 24 × 20 × 13 |
| Supermarkt | The Heights | 28 × 20 × 8 |
| Kirche | The Heights | 18 × 30 × 24 |
| Basketballplatz | Plätze | 28 × 16 × 0 |
| Spielerwohnung | The Heights | 14 × 12 × 13 |
| Bank | Downtown | 34 × 28 × 32 |
| Rathaus | Downtown | 44 × 30 × 26 |
| Luxushotel | Downtown | 30 × 26 × 70 |
| Daily Pulse | Downtown | 30 × 24 × 45 |
| Autowerkstatt | Iron District | 26 × 18 × 7 |
| Tankstelle | Iron District | 24 × 18 × 5 |
| Lagerhallen | Iron District | 50 × 30 × 11 |
| Untergrundarena | Iron District | 36 × 28 × 10 |
| Verlassene Fabrik | Iron District | 48 × 30 × 14 |
| Turbinenhalle | Kraftwerk | 70 × 30 × 22 |
| Kühlturm | Kraftwerk | 30 × 30 × 48 |
| Kühlturm | Kraftwerk | 30 × 30 × 48 |
| Umspannwerk | Kraftwerk | 44 × 22 × 6 |
| Güterschuppen | Bahndepot und Central Station | 60 × 12 × 9 |
| Wartungshalle | Bahndepot und Central Station | 72 × 16 × 10 |
| Ringlokschuppen | Bahndepot und Central Station | 64 × 22 × 8 |
| Bootswerft | Hafen | 30 × 30 × 10 |
| Zollstation | Hafen | 22 × 18 × 8 |
| Fischmarkt | Hafen | 30 × 40 × 7 |

Dazu fehlt noch ein Platz für das Einkaufszentrum (Wunsch etwa 44 × 32 × 20 m). Metro 9, HELIOS Tower, AEGIS, Schule, Garten und Spielplatz sind schon grob gebaut und könnten später ersetzt werden.

## 4. Gewöhnliche Häuser je Viertel
| Viertel | Anzahl | Breite (m) | Tiefe (m) | Höhe (m) | Baukasten (Vorschlag) |
|---|---|---|---|---|---|
| Station 9 | 14 | 14 bis 22 | 14 bis 22 | 10 bis 18 | 4 Stadthäuser mit Läden, 1 Verwaltungsbau |
| The Heights | 79 | 8 bis 14 | 8 bis 14 | 10 bis 16 | 5 Reihenhäuser aus Backstein mit Treppe und Feuerleiter, 2 Eckläden |
| Iron District | 34 | 18 bis 40 | 18 bis 40 | 8 bis 14 | 3 Fabrikhallen mit Sägedach, 2 Lagerhallen, 1 Schornstein |
| Bahndepot und Central Station | 22 | 14 bis 28 | 14 bis 26 | 8 bis 12 | 2 Güterschuppen, 2 Werkstätten, 1 Stellwerk |
| Hafen | 4 | 16 bis 26 | 14 bis 22 | 8 bis 10 | 3 Speicher, 1 Lagerhalle |
| Kraftwerk | 9 | 16 bis 24 | 12 bis 18 | 8 bis 12 | 3 Technikbauten, 1 Kontrollhaus |
| Downtown | 17 | 18 bis 30 | 18 bis 30 | 24 bis 60 | 4 Hochhäuser mit Glasfront, 2 Sockelbauten |

## 5. Bahn
| Teil | Menge | Maße |
|---|---|---|
| Gleise (erzeugt das Programm) | 8,3 km: Güter 4,9, Regional 2,8, Werk 0,6 | Spur 1,435 m, Schwellen alle 0,60 m, Gleisabstand 4,5 m |
| Bahnsteige | 2 | 114 m lang, 7,1 m breit, 6 m unter der Straße |
| Drehscheibe | 1 | 22 m Durchmesser, 7 Lokstände |
| Ringlokschuppen, Wartungshalle | je 1 | siehe Abschnitt 3 |
| Regionalwagen (vorhanden) | 1 Modell | 15 × 2,8 × 3,3 m |
| Güterwagen (Vorschlag) | 4 Modelle: Container, flach, offen, Kessel | 14 × 2,8 × 3,3 m |
| Loks (Vorschlag) | 2 Modelle: Rangier, Strecke | 10 und 16 m lang |
| Kleinteile (Vorschlag) | je 1 Modell: Prellbock, Signal, Weichenhebel, Schranke, Signalbrücke | maßstäblich |

## 6. Straßen, Höhen, Brücken
Fahrbahnen insgesamt 8,0 km, mit Gassen und Wegen 8,6 km. Boulevard 26 m breit, Hauptstraßen 20 bis 24 m, Sammelstraßen 14 bis 18 m, Wohnstraßen 10 bis 14 m, jeweils mit Gehweg.

| Bauwerk | Menge | Maße |
|---|---|---|
| Brücke Station Street | 1 | etwa 250 m mit Rampen, 14 m breit, 6,6 m hoch |
| Brücke Orange Street über den Einschnitt | 1 | etwa 33 m, 14 m breit, 11 m über der Güterbahn-Ebene |
| Übrige Brücken über die Regionalbahn | Heights Avenue, Willow Street, Harbor Road, Pier Street | je so breit wie die Straße |
| Unterführung Fulton Avenue | 1 | 20 m breit, 5,3 m tief |
| Fußgängersteg über den Güterbahnhof | 1 | etwa 96 m, 3 m breit, 6,6 m hoch |
| Stützmauern am Einschnitt | beidseitig der Regionalbahn | etwa 1,1 km lang, 6 bis 17 m hoch, am Hang mit Absatz |
| Treppenstraße und Serpentinen The Heights | je 1 | 8 m und 10 m breit |
| Hochbahn (vorhanden) | 2 neue Stationen | The Heights und Iron District |

**Höhen über der Fulton Avenue:** The Heights bis 14,5 m, Downtown 4 bis 8 m, Iron District 0 bis 3 m, alles andere 0 m.

## 7. Straßenobjekte (Vorschlag, Stückzahlen geschätzt)
| Objekt | Modelle | Stück in der Stadt |
|---|---|---|
| Straßenlaterne | 3 (Wohnstraße, Boulevard, Industrie) | etwa 530 |
| Baum | 4 | etwa 250 |
| Bank, Mülleimer, Hydrant, Poller | je 1 bis 2 | je etwa 60 |
| Ampel und Schilder | 3 | etwa 40 |
| Geparkte Autos | 6 | etwa 150 |
| Container, Kisten, Fässer | 4 | etwa 200, vor allem Hafen und Iron District |
| Kräne | 2 (Hafen, Stahlwerk) | 6 |

## 8. Untergrund
Nur der Verlauf steht fest: U-Bahn nach Downtown, alte Station unter The Heights, Tunnel zum Betriebswerk, Schmugglertunnel zum Kai, Wartungstunnel vom Kraftwerk ins Iron District, Gang vom AEGIS zum Labor in Ground Zero. Gebraucht werden: Tunnelstück gerade und gebogen (etwa 4 m breit, 3 m hoch), Treppenabgang, Stationsraum, Laborraum.

## 9. Was noch gerechnet oder geprüft werden muss
| Aufgabe | Frage |
|---|---|
| Tunneltiefen | Wo Tunnel den Einschnitt oder die Unterführung kreuzen, müssen sie tiefer (etwa 12 m). Wie kommt man dort hinunter? |
| Grundstücke | Höfe, Eingänge, schräge Gebäude an schrägen Straßen |
| Einkaufszentrum | Platz finden. Krankenhaus, Parkhaus und Bank näher an den Wunschort |
| Hanghäuser | Sockel und Treppen für jedes Haus in The Heights |
| Laufwege | Kommt jeder Held ohne Fliegen überall hin? |
| Dachrouten | Abstände und Höhen zum Springen und Klettern |
| Sichtachsen | Sieht man HELIOS Tower, Kühltürme und Ground Zero von wichtigen Punkten? |
| Züge | Schwenken die Wagen in engen Kurven an nichts an? Passen die Züge auf die Gleise? (macht der Architect) |
| Verkehr und Bewohner | Wege für Autos und Fußgänger, Haltelinien, Zebrastreifen |
| Leistung | Detailstufen und Abschnitte, damit nur Sichtbares gezeichnet wird |
| Spielgrenze | Heute fasst die Stadt 190 Blöcke und Wahrzeichen, der Plan hat 212 Gebäude. Die Grenze muss angehoben oder Häuser zu Blöcken gefasst werden |
| Licht und Tageszeit | Laternen, Fenster, Schatten |

## 10. So fängst du an (Vorschlag)
Die eine Straße vor der Feuerwache ist dein erster Maßstab. Baue zuerst **ein** Reihenhaus und **eine** Laterne, lege die GLB-Dateien in [`modellierung/output/`](../output/README.md), und wir zeigen sie dir im Spiel. Die genaue Anleitung dazu: [Anleitung 1](01-reihenhaus-laterne.md). Erst wenn das gut aussieht, lohnt sich der Rest.
