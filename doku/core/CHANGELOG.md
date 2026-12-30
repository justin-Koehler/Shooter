# Changelog

Webseiten-Fassungen mit Commit. Darunter die größeren Änderungen in main, die noch nicht online sind. Einzelheiten: [umsetzung.md](../umsetzung.md) und die Pull Requests.

## In main, noch nicht online

- **Großer Riss in Ground Zero** (Justin, 21:37): hinter dem Kristall, darin die Ruinenstadt, eine zweite Hochbahn und ein verwüsteter Zug mit einem Kind am Fenster (`GROSS` in `dimensionsriss.js`, `EchoStadt` in `echo.js`)
- **Reality Pulse** (Justin, 21:37): Eine Welle läuft durch die Stadt und zeigt für Sekunden das andere Brooklyn mit seinen Menschen (`weltpuls.js`)
- Kraftwerksdampf in vier Ebenen, violett am beschädigten Turm, auch außerhalb der goldenen Stunde
- **Der Dimensionsriss** in der Fulton Avenue (Justin, 21:37): Die Straße reißt auf wie eine Comicseite, dahinter das zweite Brooklyn bei Nacht und Regen, die Sicht folgt dem Spieler. Ein Mädchen schreibt mit Kreide „CAN YOU SEE ME?“. Erscheint in der freien Stadt nach Mission 02 (`dimensionsriss.js`, `echo.js`)
- **Brooklyn Alive, zweites Paket**: Wetter und Tageszeiten auf der großen Karte zwischen den Missionen (`tageszeit.js`), Nacht mit Laternen und Fenstern, Nebel, Pfützen, Herbstlaub
- **Brooklyn Alive, erstes Paket**: gemalter, windabhängiger Dampf am Kraftwerk statt Kugeln (`wolkendampf.js`), Dunst mit klarem Vordergrund und kühler Skyline, Ruß, Regenspuren und Moos an allen Fassaden, Ground Zero mit Goldadern, leuchtenden Fenstern und gezeichneten Flächen (`viertelton.js`, `nullstaub.js`)
- Ton: Ori hat für jede Faltung ein eigenes Papiergeräusch, der Drache raschelt wie tausend Blätter.
- Mission 02: die Feuerwehrleute kämpfen mit Äxten mit, Gerettete gehen in die Wache; erster Start mit kurzem Vorspann, der lange Film läuft über „Intro film“ im Menü
- **Infinity nur mit neuen Gegnern** (Justin, 15:43): AEGIS und Hollow statt der alten Roboter (`neueGegner` in `infinity.js`), Scrap King mit dem Körper des Breachers. Arcade-Wellen behalten die alten
- Ballast stärker (Justin, 18:36): Fäuste, Schienenbrecher, Ramme, Bremse, Landung, schneller auf Tempo, steckt mehr ein (`ballast.js`, `heldenkonfig.js`)
- Startfilm neu: gewöhnlicher Morgen um 08:42, sieben Sekunden Schwarz, Druckwelle, entgleiste Hochbahn; Zwischensequenzen in zweiter Fassung, Funkes Gesicht bewegt sich (PR 27)
- Missionen 01 und 02 mit eigenen Zwischensequenzen: Einsatz (Anfang 01), Stillstand um 08:42 mit sieben Sekunden Schwarz (Ende 01), Druckwelle (Anfang 02), Jonas nimmt das Feuer auf (Mitte 02)

## Fassung 7 · 30.12.2026 · Commit 1d84122 (Build 33c93ac)
Online. Auf Justins Wunsch ohne QA-Prüfung.

- Chalk: Shift ist jetzt Paint Surf, ohne Ladungen und Abklingzeit, kostet Farbe; Wandfahrt und Absprung, Brett im Bild (`chalksurf.js`)
- Doodle viel stärker, landet mit einem Stampfer (`doodle.js`)
- Infinity: Scrap King schwächer (`SCHROTT` in `infinity_bosse.js`)

## Fassung 6 · 30.12.2026 · Commit 0da66ad (Build e1dd3ea)
Online. Auf Justins Wunsch ohne QA-Prüfung.

- **Infinity Online:** zwei Spieler in einem Lauf, jeder mit freiem Helden und eigenen Karten. Einladung per Link oder Code, ohne Konto
- Infinity ohne Portale (Justin, 17:13): nach der Karte kommt der nächste Raum von selbst
- Schüsse deutlich wuchtiger (Funke, Ballast, Patch, Chalk, Ori): gemeinsame Schicht `klang.wumms` mit Sättigung
- Charaktershader zuerst an Funke (PR 80)
- Platz vor Station 9 ausgedünnt (PR 79)

## Fassung 5 · 30.12.2026 · Commit 7478076 (Build c95675a)
Online.

- Macs starten auf Grafikstufe Mittel (PR 71)
- Chalk: neue Figur (PR 62), Ori: Figur überarbeitet (PR 68)
- Funkes Axt: V schlägt und lädt den Melt Strike auch dann auf, wenn er nur die Axt hat (erster Kampf in Mission 02) oder sie mit Taste 2 in der Hand hält (PR 73)
- HUD überarbeitet, ruhig beim Erkunden, vollständig im Kampf (PR 56)
- Nahe Stadt auf Niedrig und Kartoffel wieder sichtbar (PR 55)
- Stadtkarte mit Zoom, Filter und Route, Captain Ruiz, drei Gesuchte, vier Ereignisse (PR 54)
- Rasen, Holz, Messing (PR 52), Licht, Schatten, Stahl, Konturen (PR 51)
- Anomalie und Nebenmission „Weightless“ (PR 49)
- Offene Welt mit Missionen 01 bis 03, AEGIS ALERT, Vertrauen, Heldenwechsel (PR 47)
- Musterblock Grand Avenue (PR 46), Wasser (PR 45), Referenzszene (PR 44)
- Ori: neue Figur (PR 43), Formen wechseln langsamer mit dem Mausrad (PR 40)
- Gemeinsame Doku für das Agentensystem
- Heights-Häuser und Laterne liegen als Modelldateien in `modellierung/output/`, noch nicht im Spiel

## Fassung 4 · 30.12.2026, 13:32 · Commit 5881c49
Große Karte, Chalk mit Farbe.
