# Station 9 – Die Kapsel

Eigene Geschichte in der offenen Stadt, fünf Missionen (Justin, 31.12., Masterprompt). Start im Hauptmenü **Station 9** oder `?stadt=brooklyn&karte=gross&modus=station9` (`&neu=1` beginnt von vorn). Eigener Spielstand (`station9`), die Kampagne bleibt unberührt.

Code: `quelle/station9.js` (Daten, Orte, Dialoge, Jagd, Wahrnehmung), `station9spiel.js` (Szenen), `station9bild.js` (Figuren und Gegenstände). Tests: `tests/station9.test.mjs`.

Steuerung: **F** handeln (bei verbindlichen Aktionen 0,6 s halten oder zweimal drücken), **TAB** Held wechseln in Mission 3 und 4. Am Seitentor der Wache: halten ist leise, kurz drücken knarrt laut.

| Mission | Szenen |
|---|---|
| 1 Der schlechteste Feuerwehrmann | schwarze Wand, Einsatzrekorder, Unfall, Rettung, Tragen, Übergabe |
| 2 Das war meiner! | Kiosk, Diebstahl, Verfolgung, Abfangen, schwarze Wagen, Deckung |
| 3 Zwei Idioten, eine Kapsel | Treppe, Wechsel, Sprungfeld, gemalte Tür, Schuhe aus, Tee und Nachrichten |
| 4 Schlechte Presse | Zeitung, Video, Kamera, Verfolgung, Ben |
| 5 Hausverbot | Suspendierung, Schlüssel, Nacht, Einbruch, Aufnahme, Stuhl, Wand |

## Die Stadt erinnert sich und erwacht
Regeln: `quelle/stadt_erwacht.js` (was bei welchem Stand zu sehen ist), Bild und Sätze: `quelle/stadt_erwacht_bild.js`. Alles folgt aus den abgeschlossenen Missionen im Spielstand `station9`; außerhalb von Station 9 ändert sich nichts. Welche Mission was weckt und die Sätze sind **Vorschlag**.

| Nach | Zu sehen |
|---|---|
| 1 | Brief und Zeichnung klein an der Wache, Feuerwehrfrau am Wrack (bis Mission 2), Nora erkennt Funke, erste Nachbarin auf der Vortreppe |
| 2 | Oskar spricht den Diebstahl an, ein Händler baut Obst auf, Chalks Farbe (bis Mission 4) |
| 3 | Lichterkette und Gast im Café, zwei Kinder auf dem Basketballplatz |
| 4 | Zwei Leute vor dem Kiosk zweifeln oder halten zu Funke |
| 5 | Picknick im Park, Karussell dreht sich, Ruiz und die Wache antworten auf deine Entscheidungen |
| Mara | Gegendarstellung vor der Redaktion, zwei Briefe mehr |

Nicht gebaut: Reparatur der Hochbahn (im Spiel ist sie nicht beschädigt), ein Hund auf dem Gehweg.

## Abweichungen und Platzhalter
- Verfolgung (Mission 2): Chalk nimmt Noras Hintertür, den Hof (`quelle/stadt_hof.js`, drei Wege) und den Durchgang zur Grand Avenue.
- Figuren außer Funke, Ruiz und Feuerwehr sind vorhandene Bewohnermodelle; Chalk hat noch die heutige Figur (die neue kommt aus eigenem Thread).
- Frau Aydins Wohnung (Willow Street, Nordwestblock, mit Balkon und Außentreppe) und die Redaktion des Daily Pulse sind begehbare Räume: `quelle/stadt_s9raeume.js` (Kollision), `stadt_s9raeume_innen.js` (Bild). Von der Dachjagd zum Balkon führt ein Schnitt, keine durchgehende Dachstrecke.
- Keine Sprachaufnahmen, nur Untertitel. Dialoge deutsch, übrige Oberfläche englisch.
- Bewegungen: `quelle/station9regung.js` (Schritte nach zurückgelegtem Weg, weiches Drehen, Atmen, Blicke, Sprechen, Gesten, Haltungen; gilt für jede Figur mit `teil`, also auch für neue Modelle). Nach Justins Zeitplan ausgearbeitet ist Mission 1 (Abschnitte 4.3 und 7): Ruiz an der Wand, gestaffelte Reaktionen beim Unfall, Funkes Hände an Lappen, Tür und Kapsel. Die Figuren haben keine Ellbogen und Finger und außer der Feuerwehr keinen eigenen Kopf, deshalb bleiben Arme steif. Mission 2 (Abschnitt 9) ebenso: Diebstahl, Sprünge, Umschauen, Abbremsen, Zeigen auf die Deckung. Die Wagen haben keine beweglichen Türen. Missionen 3 bis 5 folgen. Mission 3: Mustern an der Treppe, Anlauf beim Dachsprung, Balkonlandung nach Zeitablauf, Sitzen am Tisch (`d.sitzt`). Mission 4: Zeitung, Kamera, Tür aufhalten, Abzeichen; Ben ist auf dem Friseurdach im Fenster weiter kaum zu sehen. Mission 5: Abgabe am Schreibtisch, Spraydose, Wahrnehmen der Kollegen, zweiter Stuhl.

## Stand der Prüfung (31.12.)
Alle fünf Missionen liefen im Browser ohne Grafikkarte bis zum Ende, gesteuert von einem Testskript, das an die Punkte springt. Verfolgung (Mission 2) und der leise Weg durchs Seitentor liefen auch mit echten Tasten. **Nicht geprüft:** Mensch an Maus und Tastatur, die übrigen Schleichwege, flüssige Bewegungen, einen Teil der 25 Bildsituationen, Bildrate, Klang.
