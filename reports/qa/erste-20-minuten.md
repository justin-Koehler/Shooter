# Erste 20 Minuten am Stück durchgespielt (01.01.2027)

Vorgabe: [erste-20-minuten](../../doku/vorgaben/erste-20-minuten.md). Stand: `main` mit PR 301. Der Kletterweg zum Zug (PR 311) kam danach und ist nicht mit durchgespielt; Punkt 7 kann damit überholt sein.

## Wie geprüft
- Chromium ohne Grafikkarte, Stufe `niedrig`, 800 × 450. Von „New Game“ bis in die freie Stadt mit echten Tasten- und Mausereignissen. Das Skript las den Spielstand, um Wege und Ziele zu kennen.
- Keine Sprünge: nichts versetzt, niemand unverwundbar. Gerendert wurde nur für Bilder, die Spiellogik lief durchgehend.
- Beim Zug brauchte das Skript mehrere Anläufe (das Spiel setzte jedes Mal an den Treppenfuß zurück).
- **Nicht geprüft:** Ton, Spielgefühl, echte Bildrate, Gamepad, Touch, Laden eines Checkpoints nach Neuladen der Seite.

## Ergebnis
Alle Abschnitte sind schaffbar, vom Intro bis zur freien Stadt. Kein JavaScript-Fehler des Spiels.

**Dauer (Schätzung):** grob 12 bis 13 Minuten reine Spielzeit für jemanden, der jeden Weg sofort kennt; verlangt sind 20. Intro 36 s (verlangt: Kontrolle nach 20 bis 25 s), First Response etwa 3 min (verlangt 7 bis 8), Zugkampf etwa 1,5 min (verlangt 2,5).

## Mängel nach Schwere

### Schwer
1. **Oft steht nicht da, was zu tun ist.** Die Auftragstexte sind seit Justins Vorgabe vom 30.12. nur in der Pause sichtbar. Beim Spind hilft nur die Lichtsäule, bei der Autotür ein Hinweis für 4 s ohne Wegmarke, beim Mädchen im Zug nur ein Banner für 3 s. *Vorschlag:* Auftragstext bei jedem neuen Schritt 4 s einblenden. Braucht Justins Ja, weil es seine HUD-Regel ändert.
2. **Deutlich kürzer als verlangt** (siehe oben). Eigene Aufgabe je Abschnitt.

### Mittel
3. Nachgeprüft, **kein Spielfehler:** Die Folge von „Stay on the train!“ kam vom Skript, das die Vorwärtstaste hielt und dabei die Blickrichtung drehte. Ohne Eingabe blieb Jonas nach dem Zurücksetzen rund 40 s auf dem Dach stehen, vor und nach dem Kampf.
4. **Nach jedem Sturz am Zug wieder die Treppe hoch.** *Vorschlag:* Checkpoint oben am Steig.
5. **Intro länger als verlangt** (36 s statt höchstens 25).
6. **Kampfzähler passen nicht zum Ton:** „DOUBLE KILL“ bis „RAMPAGE“ gegen Verwandelte und AEGIS-Leute, „CHAIN FINISHER“ beim Aufbrechen der Autotür.

### Klein
7. An der Treppe zeigt die Säule nur auf den Fuß; die Richtung nach oben kommt erst ab halber Höhe.
8. Beim Griff an den Türrahmen füllt der Kollege das Bild.
9. Im englischen Menü steht „Mission 1: Der schlechteste Feuerwehrmann“ (Station 9).

## In diesem Durchgang behoben
- Die goldene Ziel-Lichtsäule lag aus der Nähe als gelbe Fläche über dem Bild (Spind, Kaffeepause samt Nachrichten, Zaun). Sie blendet jetzt aus; auf allen vier Stufen am Spind angesehen.
- Nach „New Game“ dreht die Maus erst nach einem Klick. Jetzt steht dann „Click to look around“ da (auf `niedrig` angesehen).
- „+500 ₵ · J: phone · I: bag“ erschien mitten im „Get up“. Die Meldung entfällt, wenn direkt die nächste Mission folgt; das Geld kommt weiter an (nur im Code geprüft).

## Zweiter Durchgang (01.01., `main` bis PR 346)
- **Wie:** Chromium ohne Grafikkarte, Stufe `niedrig`. Ein Skript hat von „New Game“ bis in die freie Stadt gespielt; Tasten und Maustaste als Ereignisse, die Blickrichtung hat es direkt gesetzt. Es kennt Ziele, Wege und die Treppe aus dem Spielstand. **Nicht von Hand geprüft:** Spielgefühl, Ton, Bildrate, Gamepad, Touch.
- **Ergebnis:** Der letzte Lauf kam ohne Sprung, Hänger und Fehlermeldung durch. Ein Tod im Zugkampf.
- **Dauer (Spielzeit des Skripts):** 8:21 bis zur freien Stadt, davon Intro und First Response 1:52. Untergrenze: es sucht nichts und liest nichts.
- **Speicherpunkte:** alle 18 mit gesetztem Spielstand geladen, jeder ließ sich fortsetzen. Wiederbeleben nach dem Tod nur am Zug und beim ersten Hollow gesehen. Geladen auf dem Stand vor PR 350 (NEST Home).
- **Behoben:** Laden an CP-Stellen unter der Hochbahn setzte Jonas auf den Laufsteg in 3,3 m Höhe (beim Laden nach dem ersten Hollow-Kampf und vor dem HELIOS-Trupp gesehen; derselbe Weg gilt beim Wiederbeleben). Nach der Korrektur stehen beide auf der Straße.
- **Einmal beobachtet, nicht nachgestellt:** Im Zug stand das Skript beim „Balken heben“ auf dem Dach über dem Mädchen und fand nicht zurück (vermutlich sein eigenes Springen).

