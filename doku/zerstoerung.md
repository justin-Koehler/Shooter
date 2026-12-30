# Zerstörbare Umgebung

Stand 30.12.2026. Nur auf der Karte Brooklyn (`?stadt=brooklyn`), abschaltbar mit `&bruch=0`. Alle Zahlen sind Startwerte ohne menschlichen Spieltest.

## Was kaputtgeht

Jedes Ding hat drei Zustände, die beiden Türen fünf (intakt, angeschlagen, beschädigt, kritisch, zerstört). Die Bruchstücke sind vorbereitet und fliegen beim Übergang los. Jeder Treffer hinterlässt eine Spur: Sternriss im Glas, Loch im Holz, Delle im Metall.

| Ding | Wirkung |
|---|---|
| Hydrant | Pulsierender Strahl, nach 7 s lässt der Druck nach, Ende nach 25 s. Hebt Funke hoch, wirft kleine Roboter weg, löscht Brennendes. Hitze wird zu Dampf. Die Pfütze wächst auf 3,6 m und leitet Strom. |
| Schaufenster | Schüsse, Axt, Powerslide oder ein Sprung mit Anlauf. Weggeschleuderte Roboter fliegen hindurch. |
| Holztür | Die Axt wirkt dreifach. Roboter brechen sie auch auf. Brennt. |
| Metalltür (Lagercontainer) | Nur Hitze hilft. Schloss glüht, Bolzen und Scharniere reißen, die Platte kracht als schwerer Körper zu Boden. Dahinter Herz und Glutzelle. |
| Marktstand | Obst rollt weg. Roboter rutschen darauf aus, Funke isst es im Vorbeilaufen (4 Leben). Brennt. |
| Getränkeautomat FIZZY! | Dosen zum Aufheben: Original +25 Leben, Lime 10 % schneller für 8 s, Berry +30 Schild, Zero 15 % schnellere Abklingzeiten für 10 s, Gold alles zusammen. Ein Axtschlag an der richtigen Stelle bringt eine Gratisdose. |
| Feuerlöscher | Fliegt 1,5 s umher und legt eine Pulverspur. Löscht Feuer, nimmt Robotern die Sicht, unterbricht ihre Angriffe, schiebt Funke an. |
| Laterne | Flackert, fällt in Schlagrichtung und bleibt verbogen liegen. 90 Schaden, große Roboter 3,2 s eingeklemmt, kleine weggeworfen. |
| Stromkasten | Versorgt 24 m: Laternen und Automat sind 20 s aus. Offene Kabel setzen Pfützen 15 s unter Strom. |
| Mülltonnen, Kisten | Lose Körper. Tonnen öffnen sich beim Umkippen: Deckel, Sack, Dosen, Zeitung, Papier zieht zum Riss. Je 4 % Katze, Pizza (60 Leben) oder Glutzelle. |

## Kettenreaktionen

Es gibt keine einzeln programmierten Kombinationen. Jede Art trägt Eigenschaften (`brennbar`, `strom`, `druck`, Material), und die Regeln wirken zwischen allem in Reichweite: Feuer springt auf Brennbares, Wasser und Pulver löschen, Kabel laden Wasser auf, Hitze im Wasser gibt Dampf, fallende Masten und geworfene Körper zerschlagen Dinge.

Kunststücke geben eine Glutzelle (höchstens alle paar Sekunden je Art) und im Wellenmodus 300 Punkte: TRASH DAY, WINDOW SHOPPING, HIGH PRESSURE, LIGHTS OUT, SHORT CIRCUIT, REFRESHING, CHAIN REACTION (drei Dinge in 6 s).

## Dateien

- `quelle/bruch.js`: Regeln ohne Grafik. Alle Zahlen stehen in `ARTEN` und `BRUCH`.
- `quelle/bruchplan.js`: Aufstellung, abgeleitet aus den Daten der Karte.
- `quelle/bruchformen.js`: Modelle mit ihren Teilen.
- `quelle/bruchstoffe.js`: Materialprofile (`STOFFE`), Obergrenzen je Grafikstufe (`GRENZEN`), Splitter, Flecken, Comicwörter.
- `quelle/bruchbild.js`: Zeichnen, Bruchstücke, Wolken, Flammen, Lichtbögen, Wasser.
- `quelle/bruchspiel.js`: Verbindung zu Spiel, Ton, Belohnung und Schatten.
- `tests/bruch.test.mjs`: Regeltests. `node werkzeuge/bruchschau.mjs <ordner> [szenen]` macht Bilder und misst die Kosten, mit `FILM=4` Einzelbilder für einen Film.

## Kosten

Obergrenzen niedrig / hoch: Körper mit Physik 20 / 100, Bruchstücke 50 / 250, Scherben je Fenster 8 / 30, Holzsplitter je Tür 6 / 20, Wolken 4 / 12, Obst je Stand 5 / 20, Splitter 150 / 1500. Was aufs Spiel wirkt (Wasser, Strom, Feuer, Sichtschutz, Masten, Dosen), gilt auf jeder Stufe gleich. Gemessen vor Station 9 in Software-Grafik: bis zu 8 zusätzliche Zeichenaufrufe und im Mittel unter 1 ms Rechenzeit je Bild, im Moment des Zerbrechens Spitzen von 5 bis 18 ms. Die Bildrate auf einem echten Rechner ist nicht gemessen.

## Offen

- Im Koop wird nichts davon abgeglichen. Jeder sieht seinen eigenen Zustand.
- Der Zustand wird nicht gespeichert, wenn man das Viertel verlässt. Es gibt bisher nur eines.
- Hängende Werbeschilder, Reparaturroboter und AEGIS-Sensor in der Tonne, eigene Sprachzeilen, FIZZY-Durchsagen fehlen.
- Aktionen von Patch (reparieren, hacken) und Ballast (rammen, werfen) fehlen.
- Zerbrochenes wird nicht repariert.
- Die Kugelleuchten am Subway-Eingang gehören zur Karte und bleiben an, wenn der Stromkasten ausfällt.
- Später, auf Justins Liste: Kanaldeckel, Briefkasten, Parkuhr, Telefonzelle, Ampel, Zeitungsautomat, Klimaanlage, Baugerüst, Baukran, Rolltor, Fahrrad, Einkaufswagen, Basketball und Korb, Billardtisch, Arcade-Automat, Musikanlage, Wasserspeicher, Solarpanels, Polizeiauto, Feuerwehrfahrzeug, Feuerleiter, Markise, Müllcontainer, Schaukel, Werbetafel, Straßenpiano, Drehkreuz. Erst wenn die zehn vorhandenen stimmen.
