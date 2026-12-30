# Zerstörbare Umgebung

Stand 30.12.2026. Nur auf der Karte Brooklyn (`?stadt=brooklyn`), abschaltbar mit `&bruch=0`. Alle Zahlen sind Startwerte ohne menschlichen Spieltest.

## Was kaputtgeht

Jedes Ding hat drei Zustände: heil, beschädigt, zerbrochen. Die Bruchstücke sind vorbereitet und fliegen beim Übergang los.

| Ding | Wirkung |
|---|---|
| Hydrant | 25 s Fontäne. Sie hebt Funke hoch und kühlt Gewehr und Axt. Wird dabei Hitze gelöscht, entsteht Dampf. |
| Schaufenster (Bodega, Café) | Zerbricht durch Schüsse, Axt oder Powerslide und öffnet einen neuen Durchgang. Hält vorher Kugeln und Blicke auf. |
| Holztür | Die Axt wirkt dreifach. Roboter brechen sie auch auf. |
| Metalltür (Lagercontainer) | Nur Hitze hilft: heiße Axt, heißes Gewehr oder Entlüften. Kühlt ohne Nachschub wieder ab. Dahinter Herz und Glutzelle. |
| Marktstand, Getränkeautomat | Zerfallen. Der Automat gibt ein Herz. |
| Feuerlöscher | 9 s Pulverwolke. Roboter sehen nicht hindurch. |
| Laterne | Fällt in Schlagrichtung und trifft Roboter mit 90 Schaden. |
| Stromkasten | Im Umkreis von 24 m sind die Laternen 10 s dunkel. Nahe Roboter sind 1,2 s betäubt, im Wasser 3,5 s. |
| Mülltonnen, Kisten | Lose Körper. Die Druckflasche schleudert sie, schnelle Teile verletzen Roboter. |

## Dateien

- `quelle/bruch.js`: Regeln ohne Grafik. Alle Zahlen stehen in `ARTEN` und `BRUCH`.
- `quelle/bruchplan.js`: Aufstellung, abgeleitet aus den Daten der Karte.
- `quelle/bruchformen.js`: Modelle mit ihren Teilen.
- `quelle/bruchbild.js`: Zeichnen, Bruchstücke, Wolken, Wasser. Die Obergrenzen stehen in `GRENZEN`.
- `quelle/bruchspiel.js`: Verbindung zu Spiel, Ton, Belohnung und Schatten.
- `tests/bruch.test.mjs`: Regeltests. `node werkzeuge/bruchschau.mjs <ordner> [szenen]` macht Bilder und misst die Kosten.

## Kosten

Feste Obergrenzen: 150 feste Bruchstücke, 110 Scherben, 14 simulierte Körper je Ding und nur im Umkreis von 35 m, 300 Wolkenteile, 4 Fontänen. Alles Feste ist ein Zeichenaufruf, alles Glas ein zweiter. Gemessen vor Station 9 (Stufe hoch, Software-Grafik ohne echte Karte): etwa 4 zusätzliche Zeichenaufrufe und im Mittel unter 0,7 ms Rechenzeit je Bild, Spitzen im Moment des Zerbrechens. Der einmal gezeichnete Stadtschatten wird nach einem Bruch einmal neu gezeichnet. Die Bildrate auf einem echten Rechner ist nicht gemessen.

## Offen

- Im Koop wird nichts davon abgeglichen. Jeder sieht seinen eigenen Zustand.
- Das Baugerüst und der große Umbau von Station 9 fehlen.
- In dünnem Dampf sind noch einzelne Konturlinien der Gegenstände dahinter sichtbar.
