# Leistung

## Ziele von Justin
| Rechner | Ziel |
|---|---|
| Intel UHD 620 | 60 Bilder je Sekunde bei 720p |
| MacBook M1 | 60 bei 1080p |
| Alter Laptop | 30 bei 540p |

Zusätzlich vorgeschlagen (Justins Handbuch, 15:35): bei 60er-Zielen sollen die langsamsten 1 % der Bilder mindestens 45 je Sekunde erreichen, kein dauerhaft wachsender Speicher, kein Stocken durch späte Shader.

**Nichts davon wurde je auf einer echten Grafikkarte gemessen.** Alle Werte stammen aus einem Software-Renderer. F4 im Spiel startet den Stresstest auf dem eigenen Rechner.

## Budgets und letzter Stresstest
Budgets stehen in `quelle/stufen.js`. Die Messwerte sind aus [leistung-technik.md](../leistung-technik.md) und älter als die große Karte.

| Stufe | Budget: Aufrufe / Dreiecke | Gemessen |
|---|---|---|
| Kartoffel | 80 / 100.000 | 295 / 1,87 Mio. |
| Niedrig | 150 / 250.000 | 427 / 3,29 Mio. |
| Mittel | 275 / 600.000 | 454 / 3,29 Mio. |
| Hoch | 400 / 1 Mio. | 448 / 3,45 Mio. |

Auf der großen Karte gemessen: Blick vom Teich zur Stadt 1,3 Mio. Dreiecke auf Hoch, auf Kartoffel 0,3 bis 0,7 Mio.

Die Budgets sind weit überschritten. Nötig sind Detailstufen und Sektoren in der Stadt. Die neuen Schatten kosteten auf Hoch ohne Grafikkarte rund 15 % mehr.

## Regeln
- Der erste Download bleibt unter 15 MB (`tests/stufen.test.mjs`). Figuren gehören in `helden.paket` oder `bemalt/`.
- Auflösung wird zuletzt gesenkt, das HUD bleibt scharf.
- Jede Tabelle je Grafikstufe enthält auch `kartoffel`.
- Nach größeren Änderungen `node tests/stress.mjs <Stufe>` laufen lassen und mit `doku/messung/stress.json` vergleichen.
- Neue Materialien aufwärmen, sonst stockt das Bild beim ersten Auftauchen.
