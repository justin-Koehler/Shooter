# Leistung: was gebaut ist, wie man misst

Grundlage ist Justins [Leistungskonzept](leistung.md). Stand 30.12.2026.

## Bedienung

- **F3** zeigt Bildrate, Framezeiten, Engpass, Zeichenaufrufe, Dreiecke, Gegner, Partikel, Texturspeicher. `!` heißt: über dem Budget der Stufe. Auch `?leistung=1`.
- **F4** startet den Stresstest (eine Minute, zehn Abschnitte) mit Bericht zum Kopieren. Auch `?stress=1`. Die Hochbahn fährt nur im Lichthafen, in Brooklyn steht sie.
- Einstellungen, Graphics: Auto, Potato, Low, Medium, High. `?stufe=kartoffel|niedrig|mittel|hoch` legt fest, `?skala=fest` schaltet die Regelung ab.
- `node tests/stress.mjs <stufe>` spielt den Stresstest ohne Bildschirm und vergleicht mit `doku/messung/stress.json`; `MERKEN=1` speichert einen neuen Stand. Nach jedem größeren Update laufen lassen.

## Bausteine

| Datei | Aufgabe |
|---|---|
| `quelle/stufen.js` | Stufen, Budgets, Startprofil, Pixeldichte (höchstens 3,7 Mio. Pixel, mindestens 540 Zeilen) |
| `quelle/leistung.js` | Messung und Performance Director, reine Regeln ohne Grafik |
| `quelle/leistungsbild.js` | verbindet beides mit dem Spiel, Anzeige F3; `spiel.leistung.daten()` liefert alle Zahlen für das Entwicklermenü |
| `quelle/stresstest.js` | Stresstest F4 |
| `quelle/leistungstest.js` | kurzer Test beim ersten Start |
| `quelle/sparshader.js` | einfacher Renderpfad für Kartoffel und Niedrig |
| `quelle/gliederstapel.js` | gleiche Körperteile vieler Gegner in einem Zeichenaufruf |
| `quelle/lichtvorrat.js` | feste Zahl echter Punktlichter (0, 1, 2, 4); die stärksten Wünsche gewinnen |
| `quelle/partikel.js` | gemeinsames Partikelbudget und Prioritäten |
| `quelle/kontaktschatten.js` | weiche Flecken unter Gegnern ohne Schattenkarte |
| `quelle/stoffzwilling.js` | trennt Materialien, die three.js sonst in jedem Bild neu prüft |
| `sw.js` | hält `modelle.paket` im Browser, nur über https |

## Regeln des Performance Directors

Einmal je Sekunde, Mittel ohne die langsamsten 5 %.

- Hinunter über 108 % der Ziel-Framezeit, in dieser Reihenfolge: Hintergrund seltener, weniger Partikel, Schatten seltener, Nachbearbeitung, Auflösung in 5-%-Schritten, Ferne, Sichtweite. Bei einem JavaScript-Engpass bleiben Nachbearbeitung und Auflösung.
- Hinauf erst nach fünf guten Sekunden unter 103 % und mit 35 % Luft. Hält der Schritt nicht, verdoppelt sich die Wartezeit.
- Reicht alles nicht, folgt die nächste Stufe, aber nur bei Auto.
- Bremst der Browser selbst (Stromsparen, 30-Hz-Bildschirm), bleibt die Qualität.
- Eingabe, Zielen, Waffe, Gegner, Angriffswarnungen und Palette sind nicht im Zugriff der Regelung. HUD und Fadenkreuz sind HTML und immer nativ.

## Für die anderen Bausteine

- Partikel werfen: `erlaubt(anzahl, PRIO.explosion)` fragen und nur so viele erzeugen; eigene Töpfe mit `partikelTopf(() => zahl)` anmelden.
- Neue Lichter als `THREE.PointLight` in die Welt hängen genügt, der Vorrat findet sie.
- `spiel.leistung.w` nennt die geltenden Werte: `fern` und `sicht` (Anteil 0 bis 1) sind für Detailstufen und Sichtweite der Karte gedacht. In Brooklyn hängt daran noch nichts außer dem Dunst.

## Messwerte

Alle Zeiten stammen vom Software-Renderer der Cloud. **Auf einer echten Grafikkarte ist nichts gemessen**, auch nicht die Schwellen des Starttests und die Zuordnung der Grafikkarten.

Gleiche Ansicht, Brooklyn, 1920 × 1080:

| Stand | Intern | ms je Bild |
|---|---|---|
| vorher Niedrig | 1920 × 1080 | 1905 |
| vorher Hoch | 1920 × 1080 | 6021 |
| Kartoffel | 1056 × 594 | 574 |
| Niedrig | 1286 × 723 | 936 |
| Mittel | 1632 × 918 | 3138 |
| Hoch | 1920 × 1080 | 5724 |

Die Verhältnisse zeigen den Aufwand je Bildpunkt; Zeichenaufrufe und Dreiecke wiegen auf echter Hardware anders.

Stresstest (Zählwerte, gelten auf jedem Rechner; 1280 × 720, Höchstwerte über alle Abschnitte, bis 41 Gegner):

| Stufe | Zeichenaufrufe / Budget | Dreiecke / Budget | Partikel / Budget | Texturen etwa |
|---|---|---|---|---|
| Kartoffel | 294 / 80 | 1,84 Mio. / 0,1 Mio. | 124 / 100 | 13 MB |
| Niedrig | 399 / 150 | 3,21 Mio. / 0,25 Mio. | 302 / 300 | 17 MB |
| Mittel | 456 / 275 | 3,42 Mio. / 0,6 Mio. | 594 / 750 | 80 MB |
| Hoch | 437 / 400 | 3,30 Mio. / 1 Mio. | 616 / 1500 | 135 MB |

Vor dem Zusammenfassen der Gegnerteile lag Hoch bei 922 Aufrufen. Partikel dürfen das Budget für Treffer und Warnungen knapp überschreiten.

## Offen

- **Dreiecke**: Brooklyn zeichnet auf jeder Stufe dieselbe Geometrie. Dafür braucht es Detailstufen und Sektoren der Karte.
- **Vorberechnetes Licht** der Stadt fehlt; Kartoffel hat deshalb keine Gebäudeschatten.
- KI in drei Stufen und Wolkenebenen, Vegetation, Fenster je Stufe gehören zu den Bausteinen Gegner, Himmel und Karte.
- Ein Wechsel zwischen Niedrig und Mittel im Spiel wirkt sofort, Shader und Texturen folgen erst nach dem Neuladen.
- Modulares Laden: Zum Spielstart werden rund 7 MB geladen, Ziel für Kartoffel sind unter 15 MB. Das Aufteilen in Pakete lohnt erst mit mehr Inhalt.
- Foveated Rendering ist nicht ausprobiert.
