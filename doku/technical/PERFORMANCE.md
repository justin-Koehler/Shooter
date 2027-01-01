# Leistung

## Ziele von Justin
| Rechner | Ziel |
|---|---|
| Intel UHD 620 | 60 Bilder je Sekunde bei 720p |
| MacBook M1 | 60 bei 1080p |
| Alter Laptop | 30 bei 540p |

Zusätzlich vorgeschlagen (Justins Handbuch, 15:35): bei 60er-Zielen sollen die langsamsten 1 % der Bilder mindestens 45 je Sekunde erreichen, kein dauerhaft wachsender Speicher, kein Stocken durch späte Shader.

**Keiner dieser drei Rechner wurde bisher gemessen.** F4 im Spiel startet den Stresstest auf dem eigenen Rechner.

## Erste Messung auf echter Grafikkarte (30.12.2026, main 2812332)
Apple M3 Pro, Chrome, 1920 × 1080, feste Qualität, Akkubetrieb, je 10 bis 12 Sekunden. In Klammern die langsamsten 1 %.

| Stufe | Uferpark | Grand Avenue | Mission 01 | FRACTURE, etwa 40 Gegner |
|---|---|---|---|---|
| Hoch | 53 (28) | 56 (30) | 44 (14) | 43 (12) |
| Mittel | 105 (43) | 114 (52) | 84 (37) | 87 (25) |
| Niedrig | 120 (106) | 120 (84) | 120 (100) | 120 (100) |
| Kartoffel | 119 (75) | 121 (79) | 120 (100) | 120 (100) |

Mehr als 120 zeigt der Bildschirm nicht. Folge: Macs starten auf Mittel statt Hoch (`quelle/stufen.js`). Ein M1 ist nicht gemessen, geschätzt sind auf Mittel 30 bis 55, sein Ziel von 60 ist also offen. Die Funde stehen in [KNOWN_BUGS](../../tasks/KNOWN_BUGS.md).

## Stand 31.12.2026: 60 feste Blicke (kleine Stadt)
Vor dem Grafik-Umbau (main b09e56b), `node werkzeuge/grafikpruefung.mjs <ordner>`, Software-Grafik: Zeichenaufrufe und Dreiecke aller Durchläufe sind gültig, Zeiten und Bildraten nicht. Werte je Blick: [grafikblicke.json](../messung/grafikblicke.json).

| Stufe | Aufrufe Median / max (Budget) | Dreiecke Median / max (Budget) | Blicke über Budget |
|---|---|---|---|
| Hoch vorher | 182 / 395 (400) | 974.000 / 1.645.000 (1.000.000) | 28 von 60 |
| Hoch nachher | 201 / 422 (400) | 764.000 / 1.321.000 (1.000.000) | 15 von 60 |
| Mittel vorher | 166 / 380 (275) | 718.000 / 1.243.000 (600.000) | 49 von 60 |
| Mittel nachher | 176 / 419 (275) | 648.000 / 958.000 (600.000) | 34 von 60 |
| Niedrig vorher | 127 / 344 (150) | 595.000 / 1.008.000 (250.000) | 58 von 60 |
| Niedrig nachher | 139 / 364 (150) | 480.000 / 704.000 (250.000) | 56 von 60 |
| Kartoffel vorher | 116 / 338 (80) | 499.000 / 866.000 (100.000) | 60 von 60 |
| Kartoffel nachher | 123 / 334 (80) | 406.000 / 580.000 (100.000) | 60 von 60 |

„Nachher“: Große Netze sind in Felder geteilt (`zerlege`, `quelle/brooklynferne.js`), damit Sichtfeld und Entfernung je Feld wirken, und das Karussell zeichnet nur eine Fassung seiner Pferde. Das kostet im Median 7 bis 19 Zeichenaufrufe je Bild, auf Kartoffel liegen dadurch 51 statt 44 Blicke über den 80 Aufrufen. Weiter über dem Budget sind vor allem Niedrig und Kartoffel: dafür braucht es eigene, gröbere Fassungen der Häuser.

## Schwache Stufen, zweiter Schritt (31.12.2026)
Gleiche 60 Blicke, gegen main mit der neuen Skyline, Median je Bild. Software-Grafik: die Bildrate ist nicht gemessen.

| Stufe | Dreiecke vorher → nachher (Budget) | Zeichenaufrufe vorher → nachher (Budget) |
|---|---|---|
| Hoch | 787.000 → 782.000 (1.000.000) | 238 → 234 (400) |
| Mittel | 670.000 → 577.000 (600.000) | 204 → 207 (275) |
| Niedrig | 494.000 → 425.000 (250.000) | 153 → 150 (150) |
| Kartoffel | 418.000 → 324.000 (100.000) | 151 → 145 (80) |

Was wegfällt, je schwächer die Stufe desto mehr: Kleinteile an den fernen Häusern (`FERN` in `quelle/stadtbild.js`; Wassertürme und Schüsseln bleiben, `halte` in `brooklynferndaecher.js`), dünne Teile in der Ferne (`FEIN`, `BODEN` in `quelle/brooklynferne.js`), ein Teil der Laubsorten, ferne Möwen, auf Kartoffel die kleinen Kronen der fernen Bäume. Geländer in der Nähe bleiben: die Mindesthöhe `BODEN` auf Niedrig und Kartoffel nicht anheben.

## Ferne Bewohner (31.12.2026)
Auf Niedrig und Kartoffel ist eine ferne Person ein einziges grobes Netz (`quelle/fernfigur.js`, Entfernungen in `FERNFIGUR`), Arme und Beine schwingen weiter. Nah, auf Mittel und auf Hoch bleiben die Teile. Gleiche 60 Blicke:

| Stufe | Aufrufe Median / max (Budget) | Dreiecke Median / max (Budget) |
|---|---|---|
| Niedrig vorher | 152 / 434 (150) | 454.000 / 696.000 (250.000) |
| Niedrig nachher | 143 / 294 (150) | 422.000 / 670.000 (250.000) |
| Kartoffel vorher | 145 / 408 (80) | 324.000 / 555.000 (100.000) |
| Kartoffel nachher | 137 / 262 (80) | 319.000 / 525.000 (100.000) |

Noch offen: je Häuserfeld ein Aufruf (`b_bau`) und grobe Häuser für die Nähe; die Fahrer in den Autos sind noch in voller Fassung.

## Gröbere Häuser (01.01.2027)
Auf Niedrig und Kartoffel fallen dünne Teile der Häuser früher weg (`GROB`, `DICK`, `grenzeBei` in `quelle/brooklynferne.js`, `FERN` in `quelle/stadtbild.js`). Was dicker als `DICK` ist, bleibt wie zuvor, sonst verschwindet die ferne Hochbahn. Gleiche 60 Blicke:

| Stufe | Dreiecke Median / max vorher → nachher (Budget) | Zeichenaufrufe Median (Budget) |
|---|---|---|
| Niedrig | 422.000 / 670.000 → 372.000 / 659.000 (250.000) | 146 (150) |
| Kartoffel | 325.000 / 526.000 → 308.000 / 523.000 (100.000) | 137 (80) |

Mehr ist an den Häusern so nicht zu holen. Der Rest sind vor allem Laubbäume, zerstörbare Dinge (`bruch_fest`), die Rissbewegung (`b_bewegt`), Menschen und Karussell.

## Bäume, Büsche und zerstörbare Dinge (01.01.2027)
Auf Niedrig und Kartoffel zeichnen Bäume und Büsche eine grobe zweite Fassung: Laubkern mit weniger Ecken, halb so viele, größere Blattkarten (`pflanzeFuer` in `quelle/brooklyngruen.js`). Ferne Baumplatzhalter haben auch auf Niedrig nur die große Krone. Zerstörbare Dinge, die weiter weg stehen, verlieren Fasen, Schrauben und dünne Leisten (`GROB_AB`, `DUENN` in `quelle/bruchbild.js`). Gleiche 60 Blicke:

| Stufe | Dreiecke Median / max vorher → nachher (Budget) | Zeichenaufrufe Median (Budget) |
|---|---|---|
| Niedrig | 372.000 / 660.000 → 339.000 / 621.000 (250.000) | 147 (150) |
| Kartoffel | 308.000 / 524.000 → 271.000 / 487.000 (100.000) | 138 (80) |

In den Straßenblicken sind es je 50.000 bis 74.000 Dreiecke weniger. Der Rest liegt vor allem an Häusern, Grand Avenue, Rissbewegung (`b_bewegt`), Menschen und Karussell.

## Ohne Fasen, gröbere Menschen (01.01.2027)
Auf Niedrig und Kartoffel wird schon beim Bauen gespart (`Form.grob`, `quelle/brooklynform.js`, gesetzt beim Start in `main.js`): keine Fasen, Zylinder und Kugeln mit weniger Ecken. Das wirkt vor allem auf Grand Avenue und Rissbewegung. Nahe Bewohner sind gröber, der Kopf nicht (`NAHRASTER`, `KOPFRASTER` in `leute.js`), ferne und Fahrer gröber als zuvor (`FERNFIGUR`, `insassen.js`). Gleiche 60 Blicke und 2 Innenblicke, Software-Grafik:

| Stufe | Dreiecke Median / max vorher → nachher (Budget) | Zeichenaufrufe Median (Budget) |
|---|---|---|
| Niedrig | 348.000 / 629.000 → 301.000 / 555.000 (250.000) | 147 (150) |
| Kartoffel | 271.000 / 487.000 → 238.000 / 433.000 (100.000) | 140 (80) |

Kartoffel ist so nicht erreichbar: Häuser allein liegen im Mittel bei rund 107.000 Dreiecken, dazu Stadtdinge, Riss, Karussell, Fahrzeuge. Nötig wären eigene flache Häuserfassungen auch für die Nähe, einfachere Fahrzeuge, weniger Stadtdinge und zusammengelegte Netze (Zeichenaufrufe). Das sähe sichtbar anders aus.

## Ladeneinrichtungen und Kronen auf Niedrig (01.01.2027)
Nachgemessen nach den neuen Innenräumen (62 Blicke, Software-Grafik): Niedrig im Median 305.000 Dreiecke. Ein gutes Drittel des Netzes der Grand Avenue (volle Fassung) sind Ladeneinrichtungen. Sie sind jetzt ein eigenes Netz, in dem jeder Raum nach seinem eigenen Abstand ausdünnt (`zimmer`, `quelle/brooklynferne.js`); im Raum selbst fehlt nichts. Ferne Baumkronen und andere kleine Rundungen werden nicht mehr feiner gezeichnet als auf Mittel (`Form.nieMehr`).

| Niedrig | vorher → nachher (Budget 250.000) |
|---|---|
| Dreiecke Mittelwert | 329.000 → 323.000 |
| Blicke in und an den Läden, Grand Avenue, Dach West | je 26.000 bis 39.000 weniger |
| Dreiecke Median | 305.000 → 306.000 (Schwankung durch Verkehr und Bewohner) |
| Zeichenaufrufe Median (Budget 150) | 150 → 150 |

Offen: der Rest liegt an fernen Häusern (`st_fern`), Rissbewegung (`b_bewegt`), Menschen, Fahrern und Fahrzeugen. Weiter herunter geht es nur sichtbar.

## Budgets und letzter Stresstest
Budgets stehen in `quelle/stufen.js`. Die Messwerte stammen aus einem Software-Renderer, aus [leistung-technik.md](../leistung-technik.md) und älter als die große Karte.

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
