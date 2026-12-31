# World Bible: Brooklyn

Neueste Vorgabe zuerst: [Reihenfolge der Viertel](../vorgaben/reihenfolge-stadtviertel.md) (15:54), [Eisenbahnnetz](../vorgaben/eisenbahnnetz.md) (15:51), [Spielersicht](../vorgaben/spielersicht.md) (14:55, Boden und Uferpark), [Stadtplanung V3](../vorgaben/stadtplanung-v3.md) (14:50), [Umgebung](../vorgaben/umgebung-review.md) (14:29), [Brooklyn Alive](../vorgaben/brooklyn-alive.md) (13:46), [Grand Avenue](../vorgaben/grand-avenue.md) (13:44), [Map Redesign 2.0](../vorgaben/map-redesign-2.md) (13:38). Stand und Technik der Karte: [brooklyn8.md](../brooklyn8.md). Älter und nur noch als Hintergrund: [stadtlayout.md](../stadtlayout.md), [weltplan.md](../weltplan.md), [brooklyn-rueckmeldung.md](../brooklyn-rueckmeldung.md).

## Was gilt
- **Seit 31.12. (Justin: „ok wir machen die kleine karte so“):** Die offene Stadt ist nur noch der Ausschnitt um Station 9, etwa 285 × 250 m: Fulton und Grand Avenue mit Musterblock und Läden, Spielplatz, Käfig, Uferstreifen mit Karussell, Hochbahn mit Halt Station 9. Alle anderen Viertel sind aus dem Spiel (wiederherstellbar: Branch `archiv/grosse-stadt`). Was unten zu 800 × 800 m und Vierteln steht, ist damit überholt.
- Erster Maßstab ist eine Straße vor der Feuerwache, auf der alles funktioniert (Justin, 15:54). Danach Viertel für Viertel: [Roadmap](../core/ROADMAP.md). Der Block an der Grand Avenue bleibt als gebautes Vorbild.
- Zuerst kommt das Grundgerüst der ganzen Karte, darin zuerst das [Eisenbahnnetz](../vorgaben/eisenbahnnetz.md).
- Zuerst bei V3 (P0): Straßenhierarchie und Blöcke (20 bis 30 % des Rasters brechen), Übergänge, Höhen, Kartenränder, Hochbahn verbinden.
- Himmel, Farbgebung und das Türkis bleiben.

## Viertel
| Viertel | Ziel (Justin, 15:35) |
|---|---|
| [Downtown](downtown.md) | Macht und Hochtechnologie |
| [The Heights](the-heights.md) | Heimat und Nachbarschaft |
| [Station 9](station-9.md) | Sicherheit und Gemeinschaft |
| [Riverside](riverside.md) | Erholung und Freizeit |
| [Iron District](iron-district.md) | Schwerindustrie |
| [Ground Zero](ground-zero.md) | Dimensionsanomalien |
| [Kraftwerk](kraftwerk.md) | Energieversorgung |
| [Bahndepot](bahndepot.md) | Transport und Logistik |
| [Hafen](hafen.md) | Handel und Kriminalität |

Je Viertel gibt es eine Akte nach der [Vorlage](../../templates/viertel.md). Wer in einem Viertel etwas baut, zieht dort „Ist“ nach. Höhen und Einzelheiten: [Stadtplanung V3, Abschnitte 5 und 7](../vorgaben/stadtplanung-v3.md).

**Namen:** Das Viertel heißt Ground Zero, die AEGIS-Sperrzone darin Zone Zero. „Fracture Zone“ ist überholt. Marken: [Grand Avenue](../vorgaben/grand-avenue.md), [Stadtleben](../stadtleben.md).

## Für alle Viertel
- **Höhe:** Heute ist außer The Heights (bis rund 15 m) jedes Viertel eben. V3 gibt Höhen über Wasser an. Im Spiel ist die Fulton Avenue die Null.
- **Hochbahn:** fünf Stationen am Ring (Downtown, HELIOS, Riverside, Harbor, Depot) und Station 9. The Heights und Iron District fehlen noch.
- **Untergrund:** Begehbar ist heute nur die U-Bahn unter der Fulton Avenue. Alle Tunnel zwischen Vierteln sind Ziel (V3, 9).
- **Zerstörung:** Zerbrechliche Dinge gibt es bisher nur rund um Station 9 (`bruchplan.js`).
- **Verkehr und Bewohner:** nichts davon ist steuerbar.
- **Budget:** Dreiecke und Aufrufe gelten je Bild, nicht je Viertel ([PERFORMANCE](../technical/PERFORMANCE.md)).
- **Erreichbar ohne Fliegen:** jeder Missionsort, mit der größten (Ballast) und der kleinsten Figur (Patch).

## Eigene Entscheidungen (von Justin nicht beurteilt)
- Fulton Avenue bleibt eben und ist Höhe 0, weil Mission 01 dort spielt.
- Grand Avenue ist die Diagonale vom Bahndepot zum HELIOS Tower. Musterblock zwischen Orange Street und Water Street.
- The Heights reicht heute bis 15 m. V3 nennt 20 bis 32 m, das ist noch zu bauen.

## Stand
Musterblock in main (PR 46), Uferpark, Promenade, neues Karussell und Rasen in main. Brooklyn Bridge: Treppenturm und erstes Stück bei Riverside begehbar, der Rest ist Kulisse. Was mit ihr geschieht, ist eine offene Frage an Justin.

## Bewohner, Verkehr, Züge
Bewohner und Verkehr bewegen sich von selbst. Keine Fahrzeuge zum Einsteigen oder Steuern (Justin). Mitfahren in der Hochbahn ja, Bus und Fähre vorerst nicht (Lesart). In den Autos sitzen Menschen, die auf den Helden, Schüsse und Explosionen reagieren (Justin, 31.12.; Regeln in `quelle/fahrer.js`).

**In `main`:** 14 neue Fahrzeugarten, geparkt (`fahrzeuge.js`, `Parkplatz`, Farben und Arten je Viertel über `wagenFuer`), und das Zugmodell `bemalt/bahn_neu.glb`, noch nicht auf der Strecke. Bewohner sind noch die alten Figuren aus `leute.js`.

**Gebaut, noch nicht in `main`:** Verkehr auf Spuren mit Ampeln und die Linie A mit Halten, Türen und begehbaren Wagen. Wege, Ampeln und Halte kommen aus `verkehrsnetz()` in `stadtplan.js` sowie `RING` und `HALTE` in `stadt_bahn.js`. Wer die Karte ändert, ändert also nur dort. Mit neuer Linienführung müssen die Zugtests neu laufen: enge Kurven lassen Züge aufeinander warten und Wagenenden überlappen.

**Geplant:** `spiel.volk` für Bewohner. Wer sie sind und wie sie sich verhalten, steht in den [Bewohnerprofilen](BEWOHNER.md).

## Für Änderungen an der Karte
- Dateien: `gelaende.js` (Höhen), `stadtplan.js` (Daten, Kollision), `stadtteile.js` (Liste), `stadt_*.js` (Viertel), `stadtbild.js` und `stadthaus.js` (Zeichnen).
- `stadt_*.js` dürfen `brooklynhaus.js` und `brooklynplatz.js` nicht einbinden. Der Kreis bricht erst im fertigen Bündel.
- Höchstens 190 Blöcke und Wahrzeichen (Grenze `uNah`). Tabellen je Grafikstufe immer mit `kartoffel`.
- Nach jeder Änderung `tests/offenwelt.test.mjs` und `node werkzeuge/kartenlauf.mjs` laufen lassen. Bekannte Hänger des Kartenlaufs (x/z): -372/312, -24/-12, -240/324, -384/312.
- Jede sichtbare Änderung auch mit `STUFE=kartoffel` in `werkzeuge/ansichten.mjs` ansehen.
