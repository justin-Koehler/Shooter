# Mission 1 „First Response“: Abnahme nach Abschnitt 19 (01.01.2027)

Vorgabe: [mission-1-first-response](../../doku/vorgaben/mission-1-first-response.md). **Nicht abgenommen:** Abschnitt 19 verlangt mehr als eine Selbsteinschätzung. Darum stehen hier Belege und Befunde, aber keine Punkte. Die Punkte vergibt Justin.

## Wie geprüft
- `node werkzeuge/abnahme_first.mjs`: Chromium ohne Grafikkarte, 1280 × 720, elf Momente je Stufe. Das Skript **springt** in die Missionsschritte und stellt Jonas an feste Orte. Darum brennen in späteren Bildern noch Feuer, alte Hinweise und Funksprüche hängen nach, und das Tragen ist nicht zu sehen. Das sind Folgen des Sprungs, nicht am Stück gespielt.
- Bilder (Reihenfolge: Intro, Spind, Wache, Weg, Unfall, Brand, Tür, Last, nach dem Tragen, Ruhe, letzter Moment): [Kartoffel](../screenshots/mission1/tafel-kartoffel.jpg), [Niedrig](../screenshots/mission1/tafel-niedrig.jpg), [Mittel](../screenshots/mission1/tafel-mittel.jpg), [Hoch](../screenshots/mission1/tafel-hoch.jpg).
- `npm test`: 1018 Tests grün. Keine Fehler in der Browserkonsole auf allen vier Stufen.
- Stimmen: acht neue Zeilen, jede mit Whisper gegen den Text geprüft. **Niemand hat sie gehört.**

## Nach Kategorien
| Bereich (Punkte) | Beleg | Befund |
|---|---|---|
| Charakterdesign und Gesichter (12) | Bilder Brand, Tür, Last, Ruhe | Offen: Paket G (Daniel, Sanitäterin, Chen, Jonas im Shirt) |
| Körperanimationen und IK (12) | nur Standbilder | Nicht prüfbar ohne Handspiel |
| Architektur und Geometrie (10) | Wache, Weg, Unfall | Auf allen Stufen vollständig |
| Materialien und Texturen (10) | alle Bilder | Im Shader gemalt, keine Texturkarten je Objekt (Lesart aus dem Bestand) |
| Licht und Farbgestaltung (10) | Wache | Die Neun geht auf Hoch und Mittel in der Sonne fast unter |
| Stadtleben und NPC-Verhalten (10) | Weg, Ruhe, letzter Moment | Arbeiter, Passanten, Hund, Junge mit Kranich zu sehen; Verhalten nur im Handspiel zu beurteilen |
| Feuer und Partikel (8) | Unfall, Brand | Feuer und Rauch auf allen Stufen |
| Sounddesign (8) | Tests, Dateien | Ungehört |
| Kamera und Inszenierung (8) | Intro, letzter Moment | Der Stadtbildschirm hängt hoch unter der Hochbahn, man muss hochsehen |
| Emotionales Storytelling (7) | – | Urteil von Justin |
| Performance und Stabilität (5) | Zählwerte unten | Budgets überschritten; Bildrate auf dem Mac nicht gemessen |

## Zeichenaufrufe und Dreiecke an den elf Blicken
| Stufe | Aufrufe | Budget | Dreiecke | Budget |
|---|---|---|---|---|
| Kartoffel | 200 bis 380 | 80 | 0,30 bis 0,52 Mio. | 0,1 Mio. |
| Niedrig | 220 bis 400 | 150 | 0,34 bis 0,63 Mio. | 0,25 Mio. |
| Mittel | 270 bis 610 | 275 | 0,57 bis 1,12 Mio. | 0,6 Mio. |
| Hoch | 280 bis 640 | 400 | 0,77 bis 1,52 Mio. | 1,0 Mio. |

## Dauer (`node werkzeuge/dauer.mjs`, gerechnet, nicht gestoppt)
| Abschnitt | Vorgabe | Gerechnet |
|---|---|---|
| Intro | 0:25 | 0:25 |
| Station 9 | 1:20 | 0:13 |
| Weg zum Einsatz | 1:15 | 0:13 |
| Unfall bis Übergabe | 4:30 | 2:42 |
| Ruhe und letzter Moment | 0:45 | 0:35 |
| **Gesamt** | **8:15** | **4:08** |
