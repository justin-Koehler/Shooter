# IRON PANTHEON – Fahrplan

Wie wir die Bibel Schritt für Schritt umsetzen. Regel aus der Bibel: erst mit grauen Klötzen spielbar, dann schön.
Nach jedem Schritt: Tests grün, spielbarer Stand, Push, Seite neu veröffentlichen.

## Erledigt
- Phase 0: Bibel und Grundlagen
- Phase 1: Stadtplan Lighthaven
- Phase 2: begehbare Graubox, Kampagne läuft in Lighthaven, neue Oberfläche

## Phase 3 – Graubox testen (läuft)
Werkzeug: `node werkzeuge/spieltest.mjs`, Bericht in `doku/phase3-spieltest.md`
- [x] Roboter kommen überall hin (160 von 160), Ring um das Denkmal
- [x] Wahrzeichen von 91 % der Straßen zu sehen (höherer Turm, Mast, Schirme, Leuchtturm)
- [x] Deckung am Bordstein, Rampen mit Hochpunkt an Kampfplätzen (12 von 22 gut)
- [ ] 3.1 Restliche 10 Kampfplätze: Deckung und Hochpunkt
- [ ] 3.2 Lange Blicke: 18 von 38 Straßenenden sehen nichts Großes (Kräne, Leuchtfeuer)
- [ ] 3.3 Drei Ebenen: Hochbahn begehbar (Treppen), ein Dach, ein Tunnelstück
- [ ] 3.4 Im Browser prüfen, veröffentlichen

## Phase 4 – Mission 1 komplett spielbar (Vertical Slice)
- [ ] 4.1 **Gegner im Hero-Shooter-Maß** (Wunsch): Leben, Rüstung, Schild als Balken über Gegnern.
      Richtwerte: Späher 75, Läufer 200, Krabbler 40, Brecher 400 + 200 Rüstung, Koloss 3000 + 1500 Schild.
      Heldenschaden passend neu skalieren. Kern = Schwachstelle mit doppeltem Schaden.
- [ ] 4.2 Gegner klüger: jeder Typ eine Aufgabe (Läufer drängen, Späher stören von oben,
      Brecher zwingt zum Ausweichen, Verwahrer nimmt Bürger mit). Starke Angriffe 0,5 s vorher angekündigt.
      Gegner kommen sichtbar an. Gleichschritt der Legion. Zwei Schwierigkeiten: schwer = klüger und schneller.
- [ ] 4.3 Treffergefühl: Trefferzeichen, Volltreffer heller, kurzer Bildstopp, roter Rand zur Schussrichtung,
      Roboter zerfallen je Typ anders, Sprung kurz nach der Kante, gemerkte Eingabe, Nachladen an der Waffe.
- [ ] 4.4 Partnerheld: folgt, nie in der Schusslinie, macht 1/3 Schaden, sagt an, was er tut,
      aufhelfen, Pfeil am Rand, Tipp nach drei Toden.
- [ ] 4.5 Bürger und Verbündete: ducken, fliehen, zeigen, danken. Zurufe höchstens alle 20 s.
- [ ] 4.6 Mission 1 als Einführung: zeigen, üben, prüfen. Ziel in einem Satz oben und als Marke.
      Funk mit Untertitel und Protokoll. Speicherpunkt vor jedem Kampf. In 5 s wieder im Spiel. Ruhige Minute nach Kampf.
- [ ] 4.7 Ton: eigener Klang je Robotertyp, Ton aus der richtigen Richtung, Warnungen lauter als Musik, drei Regler.
- [ ] 4.8 Test durch jemand Fremdes, drei Prüffragen.

## Phase 5 – Produktion
- [ ] 5.1 Alle Missionen fest in Lighthaven bauen (eigene Orte statt Umrechnung), jede mit einer eigenen Sache.
- [ ] 5.2 Innenräume: Wache 9, Klinikkeller, Stockwerk 30, Gewölbe.
- [ ] 5.3 Helden nach Bibel abgleichen und abstimmen.
- [ ] 5.4 Musik nach Tab „Musik“.
- [ ] 5.5 Geschichte: Reden beim Laufen, Zwischenszenen höchstens 1 Minute und überspringbar.
- [ ] 5.6 Stadt verändert sich ab Kapitel 4 (KERN macht alles gerade und still).
- [ ] 5.7 Speichern nach jedem Auftrag, alte Spielstände laden weiter.
- [ ] 5.8 Zugänglichkeit: Untertitelgröße, Form zur Farbe, Wackeln und Blitze aus, Tasten umlegen, Touch.
- [ ] 5.9 Kampagne Teil 2 „Das Echo“.

## Phase 6 – Kunst
- [ ] 6.1 Baukasten aus etwa 10 Hausbausteinen, eigene Höhe je Viertel, Fenster als Lichtmuster, Kopien zeichnen.
- [ ] 6.2 Kulisse in 2–3 Reihen mit Dunst, Ränder mit Grund aus der Geschichte.
- [ ] 6.3 Leben: Schiffe, Züge, Kräne, Scheinwerfer, Dampf, Tauben, Wäsche. Wetter und Stimmung je Auftrag.
- [ ] 6.4 Figuren mit klarem Umriss, atmen, Gesten. Zehn Bürger mit fünf Bewegungen.
- [ ] 6.5 Leistung: 60 Bilder/s Laptop, 30 Handy. Einfacher in der Ferne. Ladebalken.

## Offen (deine Entscheidung)
- Auf welchen Geräten muss das Spiel laufen?
- Wer testet neue Aufträge als Erster?
- Skill „ponytail“: woher?
