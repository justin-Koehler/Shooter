# UI Design System

Quellen: [HUD-Konzept](../hud.md), [Spielersicht, Abschnitte 8 und 9](../vorgaben/spielersicht.md), [Stilregeln](../stil.md), [Stand](../umsetzung.md). Farben stehen in `quelle/stil.js`, Maße in `hud.css` und `stil.css`.

## Entscheidungen von Justin
- Kein Heldenporträt und kein Ultimate-Symbol im HUD, für alle Helden (05:13 und 14:56). Das geht vor jeder Liste, die eine Ultimate-Anzeige nennt.
- PANTHEON und PLAY dürfen nicht durchgestrichen wirken: keine Linie durch oder unter Schriftzügen (10:46).
- Lebensfarben: Leben elfenbein, Rüstung orange, Schild türkis, Heilung grün, kritisch rot, temporäres Leben gold (14:55).
- Menü: kein Sockel, eigene Szene je Held, Heldenauswahl mit Comicpanels und Detailseite, eigene Modusbilder, kleine Modi unter „Arcade“ (04:57).

## Unsere Regeln (von Justin nicht beurteilt)
- Maße gelten für 1920 × 1080 und wachsen über `zoom: var(--hz)`.
- Das HUD folgt `spiel.lage`. `body[data-hud]` ist `kampf`, `ruhig` oder `gespraech`. Beim Erkunden bleiben nur Karte, Kompass, Ziel und Punkt.
- Bedeutung nie nur über Farbe: Rüstung ist schraffiert, Abklingzeit zeigt auch die Zahl.
- Die Ladung der Ultimate ist nur eine schmale Linie unter dem Leben. Auch kein Emblem.
- Schriften nur mit passender Lizenz und lokal in `schrift/`.
- „Screen shake & flashes: off“ muss jeden neuen Bildeffekt abschalten.

## Zustände je Komponente (Justin, 15:35)
Normal, Maus darüber, per Tastatur oder Controller gewählt, gedrückt, gesperrt, ausgewählt, lädt, Fehler, erfolgreich, Abklingzeit. Eine neue Komponente ist erst fertig, wenn alle zutreffenden Zustände gestaltet sind.

## Eigene Anzeige je Held
Alle Helden nutzen dieselbe Grundstruktur. Dazu kommt je Held eine Anzeige:
| Held | Anzeige |
|---|---|
| Funke | Hitze |
| Chalk | Farbvorrat |
| Ballast | Schildintegrität und getragenes Objekt |
| Patch | Medizinische Energie |
| Ori | Zustand seiner Papierklingen und Formen. Justins Handbuch nennt hier „Kristallstatus“, siehe [DECISIONS](../core/DECISIONS.md) |
| Button | Füllung (PR 31) |
| GL!TCH | Arbeitsspeicher (pausiert) |

## Bildschirme
Hauptmenü, Spielstand, Schwierigkeit, Heldenauswahl, Charakterprofil, Fähigkeiten, HUD, Stadtkarte, Missionsjournal, Dialog, Einstellungen, Pause, Game Over, Missionsabschluss, Laden, Tutorial, Fotomodus. Was davon fehlt, steht in [BILDSCHIRME](BILDSCHIRME.md).

## Prüfen
Jede Änderung ansehen: alle fünf Helden, 16:9, 3440 × 1440, 2560 × 1080, Handygröße, niedrige Grafikstufe, heller und dunkler Hintergrund, lange Texte, geänderte Tastenbelegung.

## Neuer Held
- Anzeige: an Figur oder Waffe (eigene Datei je Held, z. B. `ballastanzeige.js`); Zeichen der Fähigkeiten für die Menüs in `hudzeichen.js`.
- Menü: Eintrag in `SZENEN` (`menuebuehne.js`), `WAPPEN` (`menue.js`), Angaben in `heldenkonfig.js`, Panelbild über `werkzeuge/kartenbilder.mjs` und `.py`.

Stand: Das klassische HUD ist samt Code entfernt (Justin, 31.12.). Auf dem Bildschirm bleiben Fadenkreuz, Treffer, Funk, Hinweise, ein schmaler Lebensbalken bei Verletzung und in der Pause Aufgabe und Punkte.

## Anzeige in der Welt (Justin, 30.12.)
- Kein zweites, volles HUD zum Umschalten (Justin, 30.12.: „nein kein normales hud“): keine Minikarte, kein Kompass, die Aufgabe erscheint nur kurz (Taste N holt sie zurück), goldener Lichtstrahl über dem Ziel und goldene Spur am Boden.
- Missionen, Rennen und Rettungen tragen ihr Zeichen in der Welt (Form und Wort je Art, `zeichneSchild`); Name und Starttaste stehen dort, nicht in einer Bildschirmkarte (nur am Handy und bei sicheren Orten). Nach einem Rennen schwebt kurz die Ergebnistafel vor dem Helden.
- Jeder Held zeigt seine Werte an Figur oder Waffe. Leben ist ein schmaler Balken nur bei Verletzung.
- Funksprüche behalten ihren Kasten. Schaden sieht man am Gegner selbst; es gibt keine Balken über Gegnern und keine Bossleiste.
