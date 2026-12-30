# Straßen, Höhen und Brücken, Entwurf 1

Pflege: World Designer. Stand 30.12.2026. **Reine Planung, nichts davon ist gebaut.** Setzt auf dem von Justin bestätigten [Gleisplan](gleisplan.md) auf und folgt der [Stadtplanung V3](../vorgaben/stadtplanung-v3.md). **Justin hat den Entwurf am 30.12., 16:10 Uhr, bestätigt** („ok“).

Zahlen: [`strassenplan.json`](strassenplan.json). Quelle und Prüfung: `werkzeuge/stadtplanung/strassen.mjs`, Bilder: `strassenbild.mjs <ordner>`.

![Straßen und Höhen](../bilder/gleisplan/4-strassen-hoehen.jpg)
![Schnitte](../bilder/gleisplan/5-schnitte.jpg)

## Straßen
- **Rangfolge** (Breite mit Gehwegen): HELIOS Boulevard 26 m; Grand Avenue, Fulton Avenue, Water Street, Harbor Road 20 bis 24 m; Sammelstraßen 14 bis 18 m; Wohnstraßen 10 bis 14 m.
- **Raster gebrochen:** Myrtle Avenue im Westen geschwungen, Cranberry Hill als Serpentinen, neue Treppenstraße, Foundry Loop im Iron District, Marktgasse zwischen Station 9 und Downtown, fünf Hofgassen, Kurve der Harbor Road zum Kai. Den Anteil von 20 bis 30 % haben wir nicht nachgemessen.
- **Unverändert:** Fulton Avenue und Water Street im Kern, Grand Avenue am Musterblock.

## Höhen (über der Fulton Avenue)
| Gebiet | Plan | Wunsch V3 |
|---|---|---|
| The Heights | bis 14,5 m, am Einschnitt 11 m | 20 bis 32 m |
| Downtown, Norden | 4 bis 8 m | 10 bis 18 m |
| Iron District | 0 bis 3 m | 10 bis 16 m |
| Station 9, Süden, Hafen | 0 m | 2 bis 12 m |

Der Plan bleibt flacher als gewünscht: Die Fulton Avenue bleibt Höhe 0 (Mission 01), und Straßen sollen befahrbar bleiben. Die Wunschhöhen sind über Wasser gemessen, die Vergleichswerte also nur ungefähr.

## Querungen
- **Einschnitt:** Stützmauern, am Hang ein Absatz auf 3 m. Brücke Orange Street auf 11 m.
- **Station Street:** eine Brücke (6,6 m) über Bahnhofskopf, Harbor Road und Güterbahnhof.
- **Fulton Avenue:** Unterführung unter der Hafenbahn.
- **Güterbahnhof:** Fußgängersteg von der Willow Street zur Werkstatt.
- **Zwei Schranken:** Gleis zum Eisenwerk (Heights Avenue) und Hafengleise (Harbor Road am Kai).

## Hochbahn
Strecke bleibt. Zwei neue Stationen an der Heights Avenue (The Heights, Iron District). Über den hohen Teilen der Stadt steigt das Deck bis 13,7 m.

## Kartenränder
| Rand | Abschluss |
|---|---|
| Norden | Straßen steigen leicht an und laufen in eine Kulisse aus Hochhäusern |
| Westen | Stützmauer des Einschnitts, dahinter Wohnblöcke und Industrie als Kulisse; Orange Street führt hinaus |
| Süden | Gleise verlassen die Karte, Werften und Wasser als Kulisse |
| Osten | Wasser, Brooklyn Bridge, Skyline von Manhattan |

## Untergrund
U-Bahn nach Downtown, alte Station unter The Heights, Tunnel zum Betriebswerk, Schmugglertunnel zum Kai, Wartungstunnel Kraftwerk bis Iron District, AEGIS zum Labor in Ground Zero. Nur Verlauf, **noch nicht geprüft**: Wo ein Tunnel den Einschnitt oder die Unterführung kreuzt, muss er tiefer liegen (etwa 12 m).

## Geprüft (Rechnung)
| Prüfung | Ergebnis |
|---|---|
| Steigung je Straße | alle im gesetzten Rahmen. Steil bleiben Heights Avenue 14,5 %, Cranberry Street 12,5 %, Unterführung 10,6 %, Serpentinen 10,4 %; Gassen und Treppenstraße sind Stufen |
| Straße über oder unter Gleis | überall mindestens 5,3 m Abstand, außer an den zwei Schranken |
| Hochbahn | mindestens 5,9 m Durchfahrt, höchstens 3,9 % Steigung |
| Nicht geprüft | Gebäude und Grundstücke an den neuen Breiten, Laufwege, Untergrund, Fahrverhalten |

## Offen
- Höhenwunsch V3: höher ginge nur mit steileren Straßen oder mehr Treppen.
- Nächster Schritt: Grundstücke und Gebäude als einfache Klötze.
