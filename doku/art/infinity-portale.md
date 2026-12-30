# Infinity-Portale „Reality Fractures“: Plan für Aussehen und Shader

**Stand 30.12.2026:** Planung, noch kein Code. Grundlage ist Justins Konzept vom 30.12., 16:32. Es ist neuer als die Portaltabelle in [infinity-fracture.md](../infinity-fracture.md). Was nicht von ihm stammt, ist **Vorschlag des Art Directors**. Ablauf und Regeln: Gameplay Engineer. Anzeige: UI/UX Designer.

## Heute im Code
- `infinitybild.js`: drei Ringe mit Kreisfläche, 16 schwarze Steine, Texttafel in 4,75 m Höhe. Die Steine und Tafeln entfallen.
- `infinity_portalbild.js`: vier gemalte Bilder je Raum, im Shader mit etwas Tiefe. Dieses Verfahren bleibt die Grundlage der Vorschau.
- `papierriss.js` (Referenzszene): gezackte Kante aus geraden Stücken, Papierrand, versetzte Farbplatten, Splitter. Das ist schon fast der gewünschte Rand und wird wiederverwendet.

## Form
Justins Beispielformel ergibt eine Ellipse mit welligem Rand. Alle neun Portale hätten damit dieselbe Form, und sein eigener Punkt „gleichartige Portalformen“ bliebe offen. Vorschlag: Jede Art bekommt eine gezeichnete Kontur. Alle neun Konturen liegen als Abstandsfeld in einem kleinen Bild (384 × 384, ein Kanal). Seine Verzerrung, Kante und sein Glühen rechnen auf diesem Abstand weiter.

| Art | Farbe (Justin) | Kontur (Vorschlag) | Dahinter (Justin) |
|---|---|---|---|
| Fight | Korallenrot | schräg aufgerissen, breite Zacken | brennende Straße, Gegner, Rauch |
| Elite | Dunkelrot | schmal und hoch, schwarze Risse laufen in die Umgebung | Augen im Dunkeln |
| Survival | Violett | wabernder Rand, umlaufende Wellen | Sturm, viele Gegner |
| Salvage | Türkis | Kristall mit wenigen geraden Kanten | Industriehalle, schwebende Beute |
| Collector | Gold | ruhiger Torbogen mit Schwelle | Händler im goldenen Raum, winkt |
| Recovery | Mintgrün | glatter Tropfen | friedliches Brooklyn, Blüten |
| Mystery | Magenta | drei versetzte Bruchstücke | wechselnde Silhouetten |
| Boss | Schwarz und Rot | doppelt so breit, Risse ringsum | riesige Gestalt, nur Teile sichtbar |
| Upgrade | Orange | technische Form mit Einschnitten | schwebende Ausrüstung |

Fight, Elite und Boss sind alle rot. Sie unterscheiden sich deshalb zuerst über Umriss und Breite, dann über das Zeichen. Das hilft auch bei Rot-Grün-Schwäche. Entwurf: Bild „entwurf-neun-portale“, untere Reihe in kleiner Darstellung zur Prüfung der Fernwirkung.

## Aufbau
| Schicht (Justin) | Umsetzung |
|---|---|
| 01 Verzerrung | nur Hoch, im letzten Bildschritt (`bild.js`), höchstens drei Portale. Sonst entfällt sie |
| 02 Blick hinein | drei bis vier gemalte Ebenen mit Tiefe, siehe unten |
| 03 Bewegung | gemalte Rauschtextur, für alle Portale dieselbe |
| 04 Leuchtkante | aus dem Abstandsfeld. Leuchten (Bloom) nur hier |
| 05 Tuschekontur | aus dem Abstandsfeld, dunkelviolett, mit 12 Bildern je Sekunde leicht springend |
| 06 Fragmente | ein gemeinsames InstancedMesh, 25 bis 45 je Portal, Ziegel- und Asphaltfarben der Umgebung |
| 07 Boden | eine additive Fläche je Portal in Portalfarbe. Kein neues Licht, keine Schatten |

01 kostet einen Eingriff ins ganze Bild. 02 bis 05 sind **ein** Shader auf **einer** Fläche. Ein Portal braucht damit zwei Zeichenaufrufe, die Fragmente aller drei zusammen einen weiteren.
Farbversatz nur an der Bruchkante, Raster nur im dunklen Teil des Bilds hinter dem Riss. Beide haften am Portal, nicht am Bildschirm.

## Der Blick in die nächste Welt
**Empfehlung: gemalte Ebenen statt Echtzeitbild, auf allen Stufen.**
- Die nächste Arena liegt meistens wieder in Brooklyn und wird erst beim Betreten gebaut. Ein echtes Bild davon gibt es zum Zeitpunkt der Wahl nicht, es müsste eine eigene Kulisse gebaut und mitgerechnet werden.
- Infinity läuft auf Hoch schon heute mit 43 Bildern je Sekunde (gemessen auf einem Mac mit M3 Pro, 1080p). Für ein zweites gerechnetes Bild ist dort kein Platz.
- Die Ebenen entstehen einmal aus den echten Spielmodellen (`werkzeuge/kartenbilder.mjs`) und werden danach übermalt. Sie zeigen also Trooper, Händler und Goliath, wie man sie im Spiel sieht. Je Art: Himmel, Stadt oder Raum, Figuren in acht Bildern, Vordergrund.
- Größe rund 1 bis 1,5 MB für alle Arten zusammen (Schätzung). Sie laden erst mit Infinity, nicht beim Start.

| Unsere Stufe | Vorschau |
|---|---|
| Kartoffel | eine Ebene, stehend, leichte Verzerrung, kein Raster |
| Niedrig | zwei Ebenen |
| Mittel | alle Ebenen, Figuren bewegt |
| Hoch | dazu Verzerrung der Umgebung |

Justins Stufe Ultra gibt es bei uns nicht. Ein Echtzeitbild für das anvisierte Portal bleibt ein Versuch für später, erst nach einer Messung.

## Zustände
| Zustand | Bild |
|---|---|
| Entsteht | dünner Strich, dann Riss, dann Entfaltung über die Kontur (0 bis 1) |
| Bereit | ruhige Bewegung |
| Angeschaut | etwa 20 % heller, die anderen etwa 35 % dunkler und farbärmer |
| Nah (2,5 m) | 12 % weiter offen, Fragmente schneller, Vorschau klarer, Portalfarbe auf der Waffe |
| Betreten | Riss wächst über das Bild, Welt zerfällt in Comicflächen, neue Arena setzt sich zusammen |

Die Spielregeln setzen dafür vier Werte, siehe unten. Der Shader entscheidet nichts.

## Einfluss auf die Umgebung (Justin, Abschnitt 10)
Reihenfolge nach Wirkung und Aufwand: Bodenfarbe und Laternen in Portalfarbe, Brandspuren (Fight), Pflanzen (Recovery), Münzen (Collector), örtliches Wetter (Survival), Spiegelung in Fenstern, ziehende Autos (Boss, braucht Physik), andere Fassungen des Helden (Mystery). Zuerst nur die ersten beiden, der Rest nach der ersten Fassung.

## Mit Gameplay und UI abgestimmt (Vorschlag, von Justin nicht bestätigt)
Regeln: PAN-019 des Gameplay Engineers. Zeichen und Anzeige: UI/UX Designer.
- **Arten:** Es bleibt bei neun. Danger ist die obere Stufe von Elite, Cursed ein Elite mit Fluch (gleiche Kontur, zusätzlich violette Adern in den schwarzen Rissen). Treasure geht in Salvage auf. Secret steckt in Mystery und darf am Portal nicht zu erkennen sein. Vor jeder Bossebene steht ein Bossportal.
- **Ablauf:** Risse bis 1,5 s, Halt für die Kartenwahl, dann Entfaltung. Die Risse müssen bei angehaltener Uhr ruhig stehen können. Nach ruhigen Räumen ohne Halt.
- **Betreten:** E beim angeschauten Portal bis 2,5 m. Hindurchlaufen betritt nichts mehr.
- **Werte:** `art`, `auf`, `blick`, `naehe`, je 0 bis 1. `naehe` ist 0 ab 6 m und 1 ab 2,5 m, die 12 % rechnet der Shader daraus. Die Zeit führt das Bild selbst.
- **Platz:** 6 bis 8 m Abstand, in Engen 4 m mit kleineren Portalen. Die Fläche ist stufenlos skalierbar, Kantenbreite, Kontur und Raster bleiben dabei gleich stark.

## Kosten
Ziel von Justin: höchstens 1,5 bis 2 ms zusätzliche GPU-Zeit. Ungemessen. Kritisch ist nicht die Zahl der Portale, sondern wie viel Bild sie füllen: Steht man davor, rechnet der Shader fast jeden Bildpunkt. Gemessen wird deshalb aus 12 m und aus 1,5 m, auf Hoch und Mittel.

## Reihenfolge nach dem Upload
1. Ein Portal (Fight) mit Kontur, Rand, Boden und zwei Ebenen in der Referenzszene. Bild und Video an Justin.
2. Kosten messen, dann alle neun Konturen und Zeichen.
3. Ebenen aus den Spielmodellen, übermalt.
4. Einbau mit Ablauf (Gameplay) und Anzeige (UI/UX), danach Umgebung und Übergang.

## Fertig, wenn
1. fremde Betrachter alle neun Arten aus 30 m unterscheiden, auch in Graustufen,
2. über den Portalen nur noch ein Zeichen steht,
3. Bilder aus 12 m, 2,5 m und beim Betreten auf allen vier Stufen vorliegen,
4. die Zusatzzeit gemessen ist und unter 2 ms liegt.
