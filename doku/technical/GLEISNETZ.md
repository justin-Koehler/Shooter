# Gleisnetz: technischer Entwurf

> `gleisnetz.js`, `gleisplan.json` und ihr Test: Seit 31.12. aus dem Code entfernt (Justin: „verkehr alles was man nicht braucht weg“), Stand davor: Commit `bbee5db`.

Grundlage: [Justins Vorgabe](../vorgaben/eisenbahnnetz.md), Abschnitte 12 und 13. Gebaut sind die Kurven samt Abtastung (`netz(plan)`) und die Prüfungen 1, 2, A und D (`pruefe(netz)`) in `quelle/gleisnetz.js`. Alles andere hier ist ein **Vorschlag**. Auftrag und Reihenfolge: [PAN-019](../../tasks/backlog/PAN-019-eisenbahnnetz.md).

## Idee in vier Sätzen
Der Plan ist eine reine Datendatei: Knoten und Gleise. Daraus entstehen Fahrweg, Bild, Kollision, Karte im Spiel und Prüfung, nichts davon wird ein zweites Mal von Hand gesetzt. Belegung, Weichen und Signale gehören dem Stellwerk, die Züge fragen dort an. Was die Prüfung nicht besteht, wird nicht gebaut.

| Teil | Datei (Vorschlag) | Zuständig |
|---|---|---|
| Plan | `quelle/gleisplan.json` | Stadt |
| Netz: Kurven, Längen, Wege, Stellwerk; ohne Grafik | `quelle/gleisnetz.js` | Technik |
| Prüfung | `tests/gleisnetz.test.mjs` | Technik baut, unabhängige Prüfung nimmt ab |
| Gleise, Schwellen, Schotter, Weichen, Signale im Bild | `quelle/gleisbild.js` | Stadt, Material: Optik |
| Züge, Fahrplan, Rangieren | `quelle/zuege.js` | KI |

## Was es schon gibt
| Vorhanden | Verwendung |
|---|---|
| Hochbahn: Ring in `stadt_bahn.js`, Zugbetrieb in `hochbahn.js` (Branch des AI Engineers, nicht in main) | Bleibt ein eigenes System. Tempo aus dem Kurvenradius, Halte, Türen und Fahrgastplätze werden für die anderen Züge übernommen |
| `mitfahrt.js` (gleicher Branch): stehen und gehen auf fahrenden Zügen | Unverändert für alle Züge |
| Wagen in `bahnplan.js`: 15 m lang, 2,8 m breit, 3,3 m hoch | Erster Regionalzug. Güterwagen und Loks fehlen |
| `stadt_depot.js` und `stadt_iron.js`: lose gerade Gleise, Drehscheibe, Ringlokschuppen | Gleise werden durch den Plan ersetzt. Drehscheibe und Schuppen bleiben (Vorgabe 8.1), ihre Lage liefert der Plan |

## Datenformat
Koordinaten wie in `stadtplan.js`: x nach Osten, z nach Süden, y nach oben, Meter. `w` ist die Richtung in Grad: 0 = Osten, 90 = Süden, 180 = Westen, 270 = Norden.

```json
{
  "knoten": {
    "NW1": { "x": -398, "z": -420, "y": 0, "w": 90, "art": "rand" },
    "W1":  { "x": -398, "z": -330, "y": 0, "w": 90, "art": "weiche" },
    "W2":  { "x": -398, "z": -240, "y": 0, "w": 90 },
    "ST1": { "x": -300, "z": -232, "y": 0, "w": 0 },
    "ST2": { "x": -230, "z": -232, "y": 0, "w": 0, "art": "prellbock" }
  },
  "gleise": [
    { "id": "G-001", "von": ["NW1", "+"], "nach": ["W1", "-"], "system": "gueter", "art": "haupt" },
    { "id": "G-002", "von": ["W1", "+"],  "nach": ["W2", "-"], "system": "gueter", "art": "haupt" },
    { "id": "G-003", "von": ["W1", "+"],  "nach": ["ST1", "-"], "system": "gueter", "art": "anschluss" },
    { "id": "G-004", "von": ["ST1", "+"], "nach": ["ST2", "-"], "system": "gueter", "art": "lade", "ziel": "stahlwerk" }
  ],
  "drehscheiben": [ { "id": "DS", "x": 0, "z": 0, "y": 0, "r": 11, "zufahrt": ["D1"], "staende": ["L1", "L2"] } ],
  "querungen": [ { "gleis": "G-002", "strasse": "HELIOS Boulevard", "art": "bruecke" } ],
  "fahrten": [ { "id": "stahlzug", "laenge": 80, "halte": ["gueterbahnhof", "stahlwerk", "gueterbahnhof"] } ]
}
```
Die Zahlen sind ein Beispiel für die Schreibweise, kein Gleisplan.

**Knoten.** `art` ist `stoss` (Standard), `weiche`, `kreuzung`, `prellbock`, `rand` (Fortsetzung hinter der Karte) oder `drehscheibe`. `steigung` in Prozent ist freiwillig, Standard 0.

**Seiten.** Ein Gleis setzt auf der Seite `+` (in Richtung `w`) oder `-` (entgegen) an. Fahren darf man an einem Knoten nur von der einen Seite auf die andere. Damit sind alle Übergänge tangential, und ein Zug kann nie spitz abbiegen. Zwei Gleise auf einer Seite sind eine Weiche, mehr als zwei sind verboten. Eine doppelte Kreuzungsweiche gibt es nicht, zwei einfache Weichen ersetzen sie.

**Kreuzung.** Zwei Gleise auf gleicher Höhe, die sich ohne Verbindung schneiden, teilen sich einen Eintrag `kreuzt: ["G-010", "G-021"]` in der Liste `kreuzungen`. Das Stellwerk lässt dort immer nur einen Zug zu.

**Gleise.** `system`: `regional`, `gueter`, `werk`, `hoch`. `art`: `haupt`, `bahnsteig`, `rangier`, `lade`, `abstell`, `anschluss`, `werkstatt`, `stand`. Freiwillig: `tempo` (m/s, sonst aus dem Radius), `ziel` (Name eines Betriebsziels), `bau` (`boden`, `einschnitt`, `bruecke`, `tunnel`), `griff: [a, b]` für die Form der Kurve.

### Felder aus Abschnitt 13
| Vorgabe | Bei uns | Woher |
|---|---|---|
| Track ID, Start Node, End Node, Track Type | `id`, `von`, `nach`, `art` | Plan |
| Spline, Length, Speed Limit | Kurve, `laenge`, `tempo` | berechnet, Tempo im Plan senkbar |
| Connections | Gleise auf der Gegenseite des Knotens | berechnet |
| Occupancy, Reserved By | `belegt`, `fuer` je Gleis und Kreuzung | Stellwerk, zur Laufzeit |
| Switch State | `lage` je Weiche | Stellwerk |
| Signal State | folgt aus Belegung und Reservierung | berechnet, nie einzeln gesetzt |

## Kurven
- Ein Gleis ist eine kubische Bézierkurve. Die Griffe liegen auf der Richtung der Knoten, Länge `d / (3 · cos²(θ/4))` (d: Abstand der Knoten, θ: Richtungsänderung). Das ergibt fast genau einen Kreisbogen. Ein Gleis dreht höchstens 90 Grad, längere Bögen bekommen einen Zwischenknoten.
- Die Höhe läuft weich von Knoten zu Knoten, passend zu deren `steigung`.
- Beim Laden wird jede Kurve alle 0,5 m abgetastet: Ort, Richtung, Krümmung. Züge fahren nur auf dieser Tabelle, wie die Hochbahn heute.
- Parallele Gleise sind eigene Gleise mit eigenen Knoten. Ein Werkzeug darf sie aus einem Leitgleis mit Abstand erzeugen.
- Wagen stehen auf zwei Drehgestellen. Beide werden auf der Kurve gesucht, der Wagen liegt dazwischen. So schwenkt er richtig aus.

| Wert | Vorschlag | Vorgabe |
|---|---|---|
| Spurweite, Schwellen | 1,435 m, 0,60 m | gleich |
| Abstand paralleler Gleise | 4,5 m, am Bahnsteig nach dessen Breite | 4 bis 5 m |
| Radius Hauptstrecke | 150 m, wo Platz ist; **mindestens 85 m** mit Langsamfahrt | möglichst 150 bis 250 m |
| Radius Rangieren und Anschluss | mindestens 80 m | möglichst 80 bis 150 m |
| Steigung | höchstens 3 %, an Bahnsteig, Lade- und Abstellgleis 0 % | am Bahnhof nahe 0 % |
| Tempo in Kurven | √(1,6 · Radius), das sind 11,7 m/s bei 85 m | – |

Einzelne Gleise dürfen die Grenzen verletzen, wenn sie ein Feld `ausnahme` mit Begründung tragen. Die Prüfung meldet sie dann nur als Hinweis. Entwurf 1 des Gleisplans braucht das für Radien von 50 bis 80 m an Umfahrungen, Kai, Drehscheibenzufahrt und Bahnsteigweichen und für 4,3 % auf der Lok-Verbindung zur Güterbahn.

Diese Zahlen stehen später nur im Code.

## Drei Befunde zum Plan
Gemessen an Justins zwei Karten, die selbst „Entwurfsplan, Gleisabstände schematisch“ heißen, umgerechnet auf 800 m Kartenbreite. Genauigkeit wenige Meter.

1. **150 m Radius passen im Süden nicht.** Zwischen der Westtrasse (x etwa −380) und der Ausfahrt nach Süden (x etwa −20) liegen 360 m. Bahnsteige (110 m) und zwei Bahnhofsköpfe (je etwa 40 m) brauchen davon 190 m. Für beide Bögen bleiben zusammen 170 m, also je 85 m. Auf der Karte selbst sind es 75 bis 95 m.
2. **Die Güterbrücke über die Regionalbahn hat keinen Platz für Rampen.** Sie braucht etwa 6 m Höhe, bei 3 % also 200 m Rampe auf jeder Seite. Vorhanden sind etwa 90 m im Westen und 70 m im Osten. **Vorschlag:** Die Güterbahn bleibt auf Höhe 0, die Regionalbahn senkt sich entlang The Heights auf −6 m. Für die 6 m reichen 300 m Strecke bei 2 %. Dann liegt die Güterbrücke zu ebener Erde, Central Station bekommt tiefe Bahnsteige unter einer Halle auf Straßenhöhe, und Straßen queren ohne Schranken. Das passt zum offenen Einschnitt aus Abschnitt 5. Zu prüfen: Lage von U-Bahn und Wasser.
3. **Die Anschlüsse im Iron District kreuzen die Regionalbahn.** Die Güterbahn liegt westlich, die Werke östlich. Nahe am Stahlwerk ist kein Platz für vier Brücken. Vorschlag: Kreuzungen auf gleicher Höhe, vom Stellwerk gesichert, und möglichst alle Anschlüsse über **eine** gemeinsame Kreuzung mit anschließender Verteilung.

Dazu kommt: Auf der Karte ist die Hochbahn eine Linie mit zwei Enden (Westrand und Hafen). Gebaut ist ein geschlossener Ring mit drei Zügen je Richtung. Vorschlag: Der Ring bleibt, bis Justin etwas anderes sagt.

## Stellwerk
Ein Zug fährt nur auf einem Weg, der ihm gehört.

1. **Anfrage:** Zug nennt Ziel und Länge. Das Netz sucht den kürzesten Weg über erlaubte Seiten; Richtungswechsel sind möglich, wenn der ganze Zug hinter die Weiche passt.
2. **Zusage:** Der Weg wird bis zum nächsten Haltepunkt vergeben, an dem der Zug ganz stehen kann, ohne Weiche oder Kreuzung zu blockieren. Er wird nur vergeben, wenn alle Gleise und Kreuzungen darauf frei sind. Alles oder nichts.
3. **Stellen:** Weichen laufen um und sind dann verriegelt, das Signal zeigt Fahrt.
4. **Auflösen:** Hinter dem letzten Wagen wird jedes Gleis sofort frei.

Regeln dazu:
- Warten mehrere Züge auf dasselbe Gleis, gilt die Reihenfolge der Anfragen. Der Regionalzug darf vor.
- Ein Zug ohne Zusage bremst rechtzeitig vor dem Signal. Er fährt nie auf Verdacht.
- Die Drehscheibe ist eine Weiche mit vielen Lagen, belegt sind Brücke und Stand zugleich.
- Abgestellte Wagen belegen ihr Gleis. Kuppeln heißt: Die Lok bekommt die Zusage für ein Gleis, das genau diese Wagen belegen, und fährt im Schritttempo an.
- Schranken folgen dem Stellwerk: zu, sobald ein Weg über den Übergang vergeben ist und der Zug weniger als acht Sekunden entfernt ist.
- Zerstörung, Missionen und Entgleisung sperren ein Gleis über denselben Weg (`fuer: "sperre"`). Züge warten dann oder fahren außen herum.

Ereignisse für andere Module (Vorschlag): `zug:ankunft`, `zug:abfahrt`, `weiche:lage`, `signal:bild`, `schranke:zu`, `gleis:gesperrt`. Anzeigen, Geräusche und Bewohner hören zu, sie ändern nichts am Netz.

## Leistung
- Wenige Züge zugleich, zum Start höchstens acht außer der Hochbahn. Die Rechnung läuft für alle, Türen, Fahrgäste und Kollision nur nahe am Spieler.
- Gleisbild in Stücken von 60 m wie die Hochbahn. Nah einzelne Schwellen als Instanzen, ab mittlerer Entfernung eine Fläche mit gemalten Schwellen. Grenzen je Grafikstufe legt der Bau fest und misst sie.
- Gleise außerhalb des sichtbaren Bereichs kosten keinen Zeichenaufruf.
- Budgets: [PERFORMANCE](PERFORMANCE.md).

## Automatische Prüfung
Läuft mit `npm test` und nennt bei jedem Fehler Gleis, Knoten und Ort. Nr. 1 bis 13 sind Justins Liste, A bis E kommen von uns.

| Nr. | Vorgabe | So prüft der Test |
|---|---|---|
| 1 | Jedes aktive Gleis ist gültig verbunden | Beide Enden zeigen auf vorhandene Knoten, das Netz je System ist zusammenhängend, jede Id gibt es einmal |
| 2 | Sackgassen enden sinnvoll | Ein Knoten mit nur einer benutzten Seite ist `prellbock`, `rand` oder gehört zu einer Drehscheibe |
| 3 | Wartungshallen erreichbar | Weg vom Güterbahnhof zu jedem Gleis `werkstatt` **und zurück**, mit Zuglänge |
| 4 | Lokstände über die Drehscheibe erreichbar | Weg Lok von der Depotzufahrt über die Drehscheibe zu jedem `stand` und zurück; der Stand hat keine andere Zufahrt |
| 5 | Hafen und Güterbahnhof verbunden | Containerzug fährt hin, setzt um, fährt zurück |
| 6 | Kraftwerk erreichbar | Versorgungszug hin und zurück |
| 7 | Iron District erreichbar | Hin und zurück zu Stahlwerk, Eisenwerk und Schrottplatz |
| 8 | Hauptstrecke geht nachvollziehbar weiter | Regional- und Güterstrecke haben Knoten `rand` außerhalb des begehbaren Bereichs, verdeckt durch Tunnel, Brücke oder Einschnitt. Ob es glaubhaft aussieht, zeigt erst die Prüfung im Bild |
| 9 | Keine Gleise durch Gebäude | Lichtraum (4,0 m breit, 5,0 m hoch) entlang der Kurve gegen alle Gebäudegrundrisse auf gleicher Höhe. Ausnahme: Hallentore, die der Plan nennt |
| 10 | Keine unkontrollierte Straßenquerung | Jeder Schnitt mit Fahrbahn oder Gehweg steht unter `querungen` als Brücke, Unterführung oder Schranke. Bei Brücken und Unterführungen reicht der Höhenabstand |
| 11 | Wagen stoßen in Kurven nicht an | Umriss jedes Wagentyps wird über jedes Gleis geschoben: mindestens 0,4 m zu festen Dingen und zu Zügen auf dem Nachbargleis |
| 12 | Rangierfahrten vollständig möglich | Jede Fahrt aus `fahrten` läuft im Stellwerk ohne Bild von Anfang bis Ende, einzeln und danach alle gleichzeitig über einen Spieltag. Kein Zug wartet länger als fünf Minuten, keine zwei Züge auf einem Gleis außer beim Kuppeln |
| 13 | Hochbahn getrennt vom Güterverkehr | Kein Weg zwischen `hoch` und den anderen Systemen, an Schnittpunkten genug Höhe |
| A | Kurven glatt | Kein Knick über 0,1 Grad an Knoten, Radius und Steigung in den Grenzen der Tabelle |
| B | Nutzlänge | Bahnsteig, Lade- und Abstellgleise fassen den längsten vorgesehenen Zug, ohne eine Weiche zu belegen |
| C | Umfahren möglich | An Hafen, Kraftwerk, Güterbahnhof und Stahlwerk kommt die Lok an abgestellten Wagen vorbei auf die andere Seite |
| D | Höhen verträglich | Schnittpunkte ohne gemeinsame Kreuzung haben mindestens 6 m Höhenabstand |
| E | Spieler kommt durch | Wichtige Wege zwischen den Vierteln bleiben zu Fuß offen, auch bei geschlossener Schranke |

Schritt eins, der reine Gleisplan, muss 1 bis 8, 12, 13 und A bis D bestehen. 9 bis 11 und E folgen mit Gebäuden und Straßen.

## Reihenfolge beim Bau
1. Netz und Prüfung gegen den Plan, noch ohne Bild. Eine einfache Draufsicht zeigt Plan und Fehler.
2. Stellwerk mit Zügen als Punkten in der Draufsicht, bis Prüfung 12 besteht.
3. Gleisbild in der Stadt, dann Züge, Mitfahren, Schranken, Drehscheibe.
4. Gebäude, Straßen und Brücken darum herum, danach Fahrplan, Bewohner und Missionen.

## Offen
- Radius, tiefe Regionalbahn und Kreuzungen im Iron District (Befunde 1 bis 3): zusammen mit der Stadtplanung, das Ergebnis geht an Justin.
- Speicherstand: Vorschlag, Züge nicht zu speichern. Beim Laden stellt der Fahrplan sie auf.
- Gemeinsames Spielen: Das Stellwerk läuft später auf einem Rechner und schickt Zuglagen. Jetzt nicht bauen.
