# Gemeinsamer Charaktershader: Festlegung vor dem Bau

**Stand 30.12.2026, 17:20:** gebaut, zuerst für Funke (`COMIC_MEISTER` in `quelle/comic.js`, wer ihn nutzt: `MEISTER` in `quelle/modelle.js`, Werte je Material: `STOFFE`). Die Prüfung durch die QA steht aus. Neuere Werte von Justin stehen unten im Abgleich mit Character Art Direction 3.0 und gehen vor. Grundlage: [Character Design Bible](../vorgaben/character-design-bible.md), Abschnitte 11 bis 13. Alles, was dort nicht steht, ist **Vorschlag des Art Directors**.

## Ziel
Alle Helden stehen im selben Licht: vier Helligkeitsstufen, gleiche Schattenfarben, gleiche Lichtkanten. Gesichter treffen die weiche, gemalte Schattierung von Oris Gesicht. Eine Figur, die sich dreht, behält ihr Licht aus der Szene.

## Heutiger Stand (im Code nachgesehen)
- Jedes beleuchtete Material läuft schon durch `quelle/comic.js`: drei Stufen plus Schatten, blauvioletter Schatten, Lichtkante, Risslicht.
- `COMIC_FIGUR` schaltet Raster und Schraffur des Shaders ab und den dunkelvioletten Umriss ein. `COMIC_HAUT` gibt es, bisher nutzt es nur Ballasts Kopf.
- Funke (`werkzeuge/blender/funke_malen.py`) und Ori (`werkzeuge/blender/ori_malen.py`) malen Lichtstufen, Kantenlicht und violette Schatten zusätzlich in die Farbtextur, Funke auch Raster und Schraffur. Das Licht wirkt dadurch doppelt und dreht sich mit der Figur mit.

## Aufteilung
| Übernimmt der Shader | Bleibt in der Textur |
|---|---|
| Vier Lichtstufen, Härte je Material | Grundfarbe mit ruhigen Farbflächen und Pinselstrichen |
| Schattenfarben, tief und normal | Farbunterschiede der Haut (Wangen, Nase, Schläfen), Bart, Brauen, Lippen |
| Schlagschatten und Schatten der Stadt | Schatten in Falten und Fugen, schwach und leicht violett |
| Warme Lichtkante zur Sonne, kühles Gegenlicht | Abrieb und hellere Kanten als Gebrauchsspur |
| Glanz aus Rauheit und Metall | Ruß, Nähte, Schrift, Aufkleber |
| Raster im Schatten, falls gewünscht, für alle gleich | Rauheit, Metall, Verdeckung (eigene Textur), feine Struktur (Normalen) |

**Aus der Farbtextur nehmen, aber erst nach dem Umbau des Shaders:** gemaltes Licht mit fester Richtung, gemalte Lichtkanten, Raster und Schraffur. Bis dahin bleiben die Texturen, wie sie sind, sonst wirken die Figuren im Spiel flach.

## Anschluss
- **Datei:** `quelle/comic.js`, Zweig `COMIC_FIGUR`. Kein zweiter Shader, dadurch gilt er auch für Gegner, Bewohner und das Menü.
- **Aufruf für Figuren:** wie heute, `material.defines.COMIC_FIGUR = 1`. Haut bekommt zusätzlich `COMIC_HAUT = 1` und muss deshalb ein eigenes Material sein. Sie darf dieselbe Textur benutzen und kostet einen Zeichenaufruf mehr.
- **Weitere Schalter** (Fell, Papier) kommen nur, wenn Rauheit und Metall allein nicht reichen.
- **Texturen:** Farbe als `map`. Verdeckung, Rauheit und Metall in einem Bild (Rot, Grün, Blau). Normalen als `normalMap`.
- **Zahlen** (Schattenfarben, Stufen, Kanten) stehen nach dem Bau nur in `quelle/comic.js` oder `quelle/stil.js`.

## Reihenfolge nach dem Upload
1. Art Director: Shader bauen und an Funke einstellen, Ori als Vergleich für das Gesicht. Funkes Texturen in einer Fassung ohne gemaltes Licht gegenüberstellen.
2. Bilder an Justin: Funke vorher und nachher in Sonne, Schatten und Risslicht, gleiche Kamera.
3. Den Commit melden. Erst dann nehmen Funke, Ori und Chalk das gemalte Licht aus ihren Texturen (Character Artist).
4. Ballast, Patch und Button, danach Gegner prüfen.

## Fertig ist er, wenn
1. alle sechs Helden in der Referenzszene nebeneinander gleiche Schattenfarben und Lichtkanten zeigen,
2. ein Gesicht im Schatten, in der Sonne und beim Drehen lesbar bleibt,
3. alle vier Grafikstufen angesehen wurden und der Rauchtest ohne Meldung läuft,
4. die Gegner erkennbar bleiben und Himmel, Sonne und Stadt unverändert aussehen,
5. die QA die Bildzeit vorher und nachher gemessen hat.

# So ist er gebaut
- **Nur für Figuren in `MEISTER`.** Gegner, Bewohner und die übrigen Helden behalten ihren Shader, bis ihre Texturen ohne gemaltes Licht da sind. Neu für alle Figuren sind nur Breite und Farbe der Konturen (`bild.js`).
- **Schatten:** Im Schatten der Stadt bleibt die Form lesbar, höchstens die zweite Stufe. Darüber liegt Violett, von oben kühles Himmelslicht. Haut und Augen bekommen etwas Gesichtslicht. Ohne Sonne (Regen, Nacht, Innenraum) gilt alles als Schatten.
- **Raster:** haftet an der Figur, erst ab Mittel, bis 14 m, im Gefecht kräftiger.
- **Menü:** Hauptlicht von links, violettes Gegenlicht halb so stark wie bisher.
- **Noch offen:** Funkes Texturen enthalten weiter gemaltes Licht (Character Artist). Bildzeit auf echter Grafikkarte ungemessen. Raster in Bewegung ungeprüft. Die Waffe in der Ich-Sicht ist unverändert.

# Abgleich mit Character Art Direction 3.0
Justin, 30.12., 16:16. Seine Werte gelten, wo sie neuer sind. Begonnen wird nach dem Upload, zuerst an Funke. Formen, Skelett und Texturen baut der Character Artist, Shader, Licht und Einbau der Art Director.

## Ändert die Festlegung oben
| Thema | Festlegung bisher | Jetzt |
|---|---|---|
| Gewichtung | 45 / 35 / 20 | 50 Arcane, 35 Spider-Verse, 15 PANTHEON |
| Lichtstufen | vier, ohne Werte | Grenzen 0,18 / 0,45 / 0,78, Helligkeit 0,32 / 0,52 / 0,79 / 1,00 |
| Schatten normal | `#40365E` | `#49335F` |
| Schatten tief | `#211B37` | `#211B38` |
| Raster an Figuren | nur falls gewünscht | ja, 8 bis 15 % im Schatten, höchstens 3 % im Licht, 20 bis 35 % bei der Ultimate |
| Umriss | 1,5 bis 2,5 px | 2,2 px, innen 0,5 bis 1,8 px, an der Schattenseite stärker, im Licht unterbrochen |
| Dreiecke Funke | 55.000 bis 80.000 | 69.000 |

Licht und Glanz: Die drei Lampen aus Abschnitt 15 gelten für Menü und Präsentation. Im Spiel bleibt die Sonne, wo sie ist (**Lesart**, weil Justin dort „für die Präsentation“ schreibt).

## Nachgerechnet
Die Summen stimmen: Lichtstufen ergeben 1,00, Dreiecke 69.000, Texturen 113,3 MiB und mit Kompression 28,3 MiB, Umriss 2,93 px bei 1440 Zeilen. Die Rasterpunkte aus dem Beispiel sind mit 3,1 px knapp über seiner Spanne von 1 bis 3 px.

## Technische Abweichungen (Vorschläge des Art Directors)
1. **Grundhelligkeit nicht doppelt.** Die Stufe 0,32 ist schon das Umgebungslicht. Das Spiel addiert Himmelslicht und Spiegelung zusätzlich. Bei Figuren ersetzt die Stufe diesen Anteil, sonst werden Schatten milchig.
2. **Schlagschatten zählen mit.** Im Beispiel fehlt der Schatten der Stadt. Für die Stufe gilt der kleinere Wert aus Winkel und Schlagschatten, Glanz und Lichtkante werden damit multipliziert. Sonst glänzt Funke unter der Hochbahn.
3. **Pinselstriche kommen aus der Farbtextur, nicht aus dem Shader.** Funkes Texturblatt ist automatisch zerlegt, jede Fläche liegt anders gedreht. Eine Kachel über diese Koordinaten liefe quer zu Falten und zeigte Nähte. Beim Backen ist die Lage am Körper bekannt, dort folgen die Striche der Form wie in Abschnitt 9 verlangt. Justins Stärken (8, 5 und 2 %) gelten beim Backen. Das spart drei Texturzugriffe je Bildpunkt.
4. **Raster haftet an der Figur.** Das Beispiel nutzt Bildschirmkoordinaten. Damit gleitet das Muster beim Gehen über die Figur, was Justin am 30.12. um 04:27 für die Umgebung ausgeschlossen hat. Vorschlag: das vorhandene Raster aus `comic.js`, das an der Oberfläche haftet und seine Weite an die Entfernung anpasst, eingestellt auf 6 bis 9 px. Justin bekommt beide Fassungen als kurzes Video.
5. **Umriss aus dem Tiefenbild statt zweiter Hülle.** `bild.js` zeichnet Figurenumrisse schon mit rund 2 px. Eine zweite Hülle würde die Dreiecke je Figur verdoppeln. Zuerst wird das vorhandene Verfahren auf Justins Werte gebracht. Die Hülle kommt nur in Frage, wenn der Vergleich sichtbar schlechter ist, und dann nur für Menü und Hoch.
6. **Konturfarbe aus der Fläche.** Farbe des Materials abgedunkelt Richtung Violett. Das trifft seine Tabelle ungefähr, ohne eine Farbe je Material zu speichern.
7. **Lichtkante nur an runden Formen.** Die Formel allein ließe ebene Flächen des Gewehrs im flachen Winkel ganz aufleuchten. Die vorhandene Rundungsmaske bleibt davor. Die Stärke folgt aus der Rauheit (Stoff 0,20, Helm 0,32), Metall und Haut bekommen eigene Werte.
8. **Glanz hängt an der Rauheit.** Mit einem festen Exponenten von 32 hätte auch Stoff harte Glanzflecken. Er ersetzt den bisherigen Glanz, er kommt nicht dazu.

## Bilder je Figur
| Bild | Inhalt |
|---|---|
| Farbe | Grundfarbe mit Pinselstrichen, ohne Licht, Lichtkante und Raster |
| Zusatzbild | Rot: Verdeckung. Grün: Rauheit. Blau: Tusche (weiß = Linie) |
| Normalen | nur mittlere Formen. Stärke nach Justins Tabelle schon im Bild |

Tusche liegt im Zusatzbild, damit der Shader sie im Schatten kräftiger und im Licht schwächer zeichnen kann. Das Material je Fläche kommt wie heute aus dem Materialnamen (`stoff`, `leder`, `haut`, `metall`), dafür braucht es kein Bild. Eine Pinselmaske entfällt.

## Risiken
| Risiko | Wo | Gegenmaßnahme |
|---|---|---|
| Raster flimmert und bildet Moiré | Niedrig und Kartoffel rechnen mit 50 bis 80 % der Auflösung, aus 7 px Abstand werden dort 3,5 bis 5,6 px, die Punkte sind kaum größer als ein Bildpunkt | dort kein Raster, auf Mittel nur bei der Ultimate. Prüfung bei laufender Kamera, nicht am Standbild |
| Harte Stufen an groben Modellen | Gegner und Bewohner teilen den Shader | Übergangsbreite je Stufe an die Bildpunktgröße binden, alle Figuren vor main ansehen |
| Gegner werden schlechter erkennbar | dunklere Schatten (0,32) | Helligkeit gegen heute messen, Gegner notfalls mit hellerer unterster Stufe |
| Doppeltes Licht | alte Texturen von Funke, Ori und Chalk | je Figur umschaltbar, bis ihre neue Textur da ist |
| Bildzeit auf schwachen Rechnern | Shader läuft auf jedem Figurenpixel | Raster, Tusche und Gegenlicht erst ab Mittel, QA misst auf echtem Rechner |
| Speicher | bis 113 MiB je Held ohne Kompression | halbe Bilder auf Mittel, viertel auf Niedrig, KTX2 prüft der Architect |

## Vorher und nachher
`node werkzeuge/vergleich.mjs <ordner> funke sonne` nimmt fünf Bilder auf: vorn, Seite, Dreiviertel, Gesicht und in der Stadt. Kameras, Sekunde und Licht sind fest, die übrigen Helden ausgeblendet. Dazu `schatten` und `riss`, alle vier Stufen über `STUFE`.
- **Reihe:** heute, nach Licht und Shader, nach neuen Texturen, nach neuen Formen. Jeweils dieselben fünf Bilder nebeneinander.
- **Kosten:** Das Werkzeug nennt Zeichenaufrufe und Dreiecke. Die Bildzeit misst die QA im Spiel auf echter Grafikkarte, im Container ist sie nicht aussagekräftig.
- **Bewegung:** kurzes Video einer Drehung, weil Raster und Umriss nur dort flimmern.
