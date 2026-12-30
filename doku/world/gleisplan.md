# Gleisplan Brooklyn, Entwurf 1

Pflege: World Designer. Stand 30.12.2026. **Reine Planung, nichts davon ist gebaut.** Auftrag: Justins Vorgabe zur Eisenbahn vom 30.12., 15:51 Uhr. Alles hier ist ein **Vorschlag**, bis Justin ihn bestätigt. **Die Aufteilung hat Justin am 30.12., 16:05 Uhr, bestätigt.** Darauf aufbauend: [Straßenplan](strassenplan.md).

| Datei | Inhalt |
|---|---|
| [`gleisplan.json`](gleisplan.json) | Knoten, Gleise, Drehscheibe, Querungen im Format des Gleisnetzes (Architect) |
| `werkzeuge/stadtplanung/` | Quelle des Plans und Prüfung. `ausgabe.mjs` schreibt die JSON-Datei, `matrix.mjs` fährt alle Verbindungen durch, `bild.mjs <ordner>` zeichnet die Bilder |

![Gesamtplan](../bilder/gleisplan/1-gesamtplan.jpg)
![Süden](../bilder/gleisplan/2-sueden.jpg)

## Aufbau
- **Westtrasse:** zwei Gütergleise (x −424 und −419,5) und zwei Regionalgleise (x −410,5 und −406) am Westrand.
- **Regionalbahn** liegt überall 6 m unter Straßenhöhe, die **Güterbahn** auf Straßenhöhe. Dadurch kreuzen sich die beiden Systeme nirgends auf gleicher Höhe, und keine Güterbrücke braucht Rampen.
- **Iron District:** ein Anschluss, über den Einschnitt hinweg. Zwei Ladegleise mit Umfahrung am Stahlwerk, ein Gleis zum Schrottplatz, ein Gleis in die Halle des Eisenwerks.
- **Central Station:** vier Gleise, zwei Mittelbahnsteige (114 m lang, 7,1 m breit), Halle auf Straßenhöhe darüber. Die Grand Avenue endet am Vorplatz.
- **Güterbahnhof:** sechs Gleise, je 123 m gerade, Weichenstraße an beiden Enden. Ein- und Ausfahrt teilen sich die Gleise. Das nördlichste Gleis eignet sich für Güterschuppen und Rampen an der Harbor Road. Zum Ausziehen dienen im Osten die Hafenstrecke, im Westen eines der beiden Gütergleise.
- **Betriebswerk:** Drehscheibe mit sieben Ständen, zwei durchgehende Werkstattgleise.
- **Kraftwerk:** zwei Entladegleise mit Umfahrung. **Hafen:** drei Ladegleise mit Umfahrung, ein Kaigleis neben der HOPE.

## Geprüft (Rechnung, noch keine fahrenden Züge)
| Prüfung | Ergebnis |
|---|---|
| Fahrten zwischen allen Zielen, hin und zurück, 60 m Zug beziehungsweise 18 m Lok | 132 von 132 möglich, höchstens drei Richtungswechsel |
| Knicke an Knoten, mehr als zwei Gleise auf einer Seite | keine |
| Kreuzungen fremder Gleise auf gleicher Höhe | keine |
| Straßen, die ein Gleis kreuzen | acht: sechs Brücken, eine Unterführung, eine Schranke (Eisenwerk, Heights Avenue) |
| Nicht geprüft | Ausschwenken der Wagen, Nutzlängen mit echten Zügen, Betrieb mit mehreren Zügen, U-Bahn unter der Fulton Avenue |

## Wo die Wunschmaße nicht passen
| Vorgabe | Im Plan | Grund |
|---|---|---|
| Radius Hauptstrecke 150 bis 250 m | Regional 80,5 bis 89,5 m, Güter 110 m | Zwischen Westrand und Südausfahrt müssen auch 114 m Bahnsteig und zwei Weichenköpfe liegen. Züge fahren dort langsam |
| Rangieren 80 bis 150 m | 80 m; Kai und Umfahrungen 50 bis 70 m, Zufahrt Drehscheibe 50 m | Nur Rangierfahrten |
| Steigung nahe 0 % | überall 0 %, nur die Verbindung Regionalbahn zu Güterbahn hat 4,3 % | 141 m Platz für 6 m Höhe. Nur für einzelne Loks auf dem Weg zur Werkstatt. Mehr als die 3 % des Architects |
| Bahnhof 250 × 80 m | 250 m mit Vorplatz und Gleisen etwa 68 m tief, Vorplatz 50 × 25 m statt 45 × 45 m | Zwischen Depot Road und Harbor Road sind 75 m |

## Was sich dafür ändert
**Weicht oder zieht um**
- Oberer Güterbahnhof, Umspannwerk, Turbinenhalle, Kühltürme: Das Kraftwerk rückt kompakter in die Südwestecke.
- Zwei Wohnflächen und ein Ladenblock zwischen Depot Road und Harbor Road: Platz für Central Station.
- Drehscheibe und Ringlokschuppen: 82 m nach Süden. Wartungshalle: an die neuen Werkstattgleise. Ballasts Werkstatt und Mias Zeichnungen ziehen mit.
- Abstellhof und Gleisfeld gehen im Güterbahnhof auf. Containerfläche wird neu gestellt, der Fischmarkt endet bei z 245.
- Der Schrottplatz verliert seinen Westrand (etwa 30 m).

**Straßen**
| Straße | Vorschlag |
|---|---|
| Depot Road | bleibt, Zufahrt zum Vorplatz |
| Harbor Road | bleibt, Brücke über die Regionalbahn, endet im Westen vor der Güterbahn |
| Pier Street | an den Südrand verlegt (z 371), Zufahrt zu Kraftwerk und Kai |
| Station Street | große Straßenbrücke über den Güterbahnhof, führt auch über die Harbor Road. Rampen 6 bis 8 % |
| Fulton Avenue | Unterführung unter der Hafenstrecke, Rampe etwa 10 % |
| Willow Street | bis Harbor Road, danach Fußgängersteg bis zur Werkstatt |
| Heights Avenue | bis Harbor Road, Schranke am Gleis zum Eisenwerk |
| Water Street, Myrtle Avenue, HELIOS Boulevard | enden im Westen vor dem Einschnitt |
| Orange Street | Brücke über alle vier Gleise, führt als Kulisse aus der Karte |

**Höhen:** The Heights ist am Westrand heute bis 15 m hoch, der Einschnitt wäre dort 21 m tief. Vorschlag für die Höhenplanung: Der Hügel fällt zum Einschnitt in Stufen auf etwa 6 m ab.

**Hochbahn:** Strecke und Stationen bleiben. Pfeiler bei x 13,5 und x 130 zwischen z 255 und 270 müssen neben die Gleise rücken. Übergang zwischen DEPOT und Central Station: noch offen, rund 170 m auseinander.

**Unberührt:** Station 9 mit Mission 01, Uferpark, Musterblock an der Grand Avenue, Downtown, Ground Zero.

**Missionsorte aus der Planung:** 06 (The Last Train) liegt mitten im neuen Güterbahnhof und passt. 05 (Heavy Metal) liegt im östlichen Weichenfeld, 10 (Power Failure) auf der Harbor Road. Beide müssen mit dem Story Designer verlegt werden.

## Nächste Schritte
1. Architect: Gleisnetz gegen `gleisplan.json` prüfen.
2. Nach dem Upload: Straßen, Höhen und Brücken aus der [Stadtplanung V3](../vorgaben/stadtplanung-v3.md) auf diesen Plan setzen, danach Gebäude als einfache Klötze.
