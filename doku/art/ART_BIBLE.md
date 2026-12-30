# Art Bible: was heute gilt

Der Stil heißt „Painted Fracture“: eine gemalt wirkende 3D-Comicwelt. Diese Datei ist die Kurzfassung mit den geklärten Widersprüchen. Ausführlich: [Art Bible](../artbible.md) (13:35), [Umgebung](../vorgaben/umgebung-review.md) (14:29), [Spielersicht](../vorgaben/spielersicht.md) (14:55), [Character Design Bible](../vorgaben/character-design-bible.md) (15:07). Technik: [stil.md](../stil.md). Geplant: [gemeinsamer Charaktershader](charaktershader.md).

## Maßstab
| Bereich | Referenz |
|---|---|
| Menschen | Funke |
| Mechanik | Ballast |
| Gegner | Goliath, Trooper, Drifter |
| Umgebung und Material | Funkes Waffe in der Ich-Sicht (9/10) |

Bilder dazu: [Referenzordner](../../references/README.md).

## Regeln
1. Keine durchgehenden und keine schwarzen Konturen. Ihre Farbe kommt aus dem Material, Richtung Dunkelblau oder Dunkelviolett. An Architektur unter 0,75 px.
2. Schatten sind farbig (blauviolett), nie grau. Farben im Licht wählen, Schatten nicht selbst einmalen.
3. Himmel, Sonnenstand (el 25, az 122) und Riss (az 172, el 33) werden nicht verschoben oder umgebaut.
4. 70/20/10: große Flächen, mittlere Details, kleine Details. Jede Figur ist als schwarzer Schatten erkennbar.
5. Oberflächen sind gemalt: ruhige Flächen, Abnutzung an Kanten, Rost nur, wo Wasser läuft. Kein Fotorauschen, kein Plastikglanz.
6. Rauheit je Material nach der [Character Design Bible, Abschnitt 12](../vorgaben/character-design-bible.md).
7. Comic-Effekte gezielt, nie dauernd. Raster und Schraffur haften an der Oberfläche.
8. Keine Linie durch Schriftzüge. Der goldene Riss bleibt nur im A des Logos.
9. Gold steht für Aether, Rot für Gefahr, Mint für Heilung, Violett für Riss und Hollow.

## Geklärte Widersprüche
| Thema | Älter | Es gilt |
|---|---|---|
| Referenzfigur | Ori setzt den Standard (13:58) | Funke und Ballast (15:07) |
| Oris Mantel | schwerer Stoff (15:07) | gefaltetes Papier (Justin, 15:09) |
| Oris schwebende Formen | Kristalle (15:07) | Papier. **Lesart** |
| Funkes Maske | in 15:07 nicht erwähnt | bleibt. **Lesart**, nach „richtige Entscheidung“ (13:31) |
| Porträt und Ultimate-Symbol im HUD | vorgesehen (13:35) | beides nicht (Justin, 14:56) |
| Kopfhöhen Mensch | 7 bis 7,5 | 6,5 bis 7,5 (15:07) |
| Dreiecke je Held | 45.000 bis 75.000 | Tabelle je Held in [CHARACTER_BIBLE](../characters/CHARACTER_BIBLE.md) (15:07) |
| Konturen Figur | Gesicht 0,5 bis 1, Kleidung 0,5 bis 1,5 px | Gesicht 0,4 bis 0,8, Kleidung 0,7 bis 1,2, Umriss 1,5 bis 2,5, Mechanik 0,5 bis 1 px (15:07) |
| Lichtstufen Figur | drei plus Schatten | vier: tiefer Schatten, Schatten, Mittelton, Glanz (15:07) |
| Schatten Figur | `#49345F` | `#211B37` tief, `#40365E` normal (15:07) |
| Schatten Umgebung | verschiedene Werte | heutiges Licht nicht ändern. **Vorschlag** |
| Türkis | `quelle/stil.js` und Art Bible weichen ab | `#42DCCB` als Sollwert. **Vorschlag** |
| Gold | `quelle/stil.js`, Menü und Art Bible weichen ab | `#FFBC48` als Sollwert. **Vorschlag** |
| Rasen | Laubfarben | `#425A36 #718A45 #A4B85A #B7A065 #826347 #536F45` (14:55), im Shader heller aufgetragen |

## Stadt nach Viertel (Justin, 30.12., 20:53; gebaut)
| Thema | Regel | Datei |
|---|---|---|
| Ferne | Vordergrund behält seine Farbe, Mittelgrund wird rosa, Skyline kühl blau und dunkler als der Himmel. Nie weißer Schleier in der Mitte | `brooklynferndaecher.js`, `bild.js` |
| Dampf | Eine gemalte Form in den Stufen der Himmelswolken, nie einzelne Kugeln. Unten dicht, oben löst er sich auf, folgt dem Wind | `wolkendampf.js` |
| Fassaden | Jede Wand hat eigenen Farbton, Ruß am Fuß, Regenspuren, Moos nur auf der Schattenseite | `viertelton.js`, `gebraucht` |
| Iron District | Halb entsättigt, Stahl blaugrau, Rost dunkel | `viertelton.js`, `eisenton` |
| Ground Zero | Entsättigt, violette Schatten, Goldadern laufen vom Kern nach außen, wandernde Flächen aus drei Druckfarben, ein Haus halb Bleistift | `viertelton.js`, `nullstaub.js` |
| Das zweite Brooklyn | Dieselbe Straße, aber Nacht in kaltem Türkis, Regen, zerbrochener Mond, abgerissene Dächer, Efeu. Warmes Gold tragen nur Laternen und Menschen. Nie Violett, das gehört dem Riss | `echo.js` |
| Risskante | Von innen nach außen: weißgoldener Kern, dunkle Fuge, weiße Papierfasern, umgebogene Fetzen, violette Rasterpunkte. Im Boden stehen Asphaltplatten hoch, die gelbe Linie ist versetzt | `dimensionsriss.js` |
| Reality Pulse | Hinter der Front kaltes Türkis und Nachtblau mit hellen gezeichneten Kanten, Front aus Gold und violettem Raster, Menschen der anderen Seite als blasse, warme Schemen | `weltpuls.js`, `bild.js` |
| Stille Wunder in Ground Zero | Regentropfen bleiben in der Luft stehen und sinken alle paar Sekunden ein Stück; Wasser steigt; ein Schatten wandert wie ein Uhrzeiger, einer gehört einem Menschen, der nicht da ist | `nullszenen.js` |
| Wetter und Tageszeit | Nur zwischen den Missionen. Nachts blauviolett mit goldenem Laternenlicht, Regen macht die Straße dunkel und spiegelnd | `tageszeit.js`, `himmel.js` |

## Zehn Prüffragen für jedes Bild (Justin, 15:35)
| Kategorie | Frage |
|---|---|
| Silhouette | Ist das Objekt sofort erkennbar? |
| Formsprache | Passt es zu PANTHEON? |
| Material | Sind Materialien unterscheidbar? |
| Helligkeit | Funktioniert die Verteilung von Hell und Dunkel? |
| Farbe | Passt die Farbgebung zur Szene? |
| Blickführung | Erkennt man den wichtigsten Bildbereich? |
| Details | Sind Details sinnvoll verteilt? |
| Licht | Wirkt das Objekt räumlich eingebunden? |
| Einheit | Passt es zu den vorhandenen Modellen? |
| Lesbarkeit | Bleibt das Spielgeschehen verständlich? |

Jede Korrektur nennt, woran man die Verbesserung erkennt.

## Sichtprüfung vor main (Vorschlag des Art Directors)
1. Referenzszene `?stadt=brooklyn&modus=referenz` in Sonne, Schatten und Riss, dazu als Silhouette.
2. Gleiche Kamera, vorher und nachher nebeneinander, dazu 5, 15 und 30 m Abstand.
3. Alle vier Grafikstufen. PR 51 machte die nahe Stadt auf Niedrig und Kartoffel unsichtbar, alle Tests blieben grün (behoben in PR 55).
4. `node tests/rauch.mjs` ohne Meldung der Grafikkarte.

Justins Urteil zu Referenzszene, neuem Licht und Rasen steht aus.
