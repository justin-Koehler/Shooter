# Bekannte Fehler

Neue Fehler mit Fundort und Weg zum Nachstellen eintragen. Behobenes löschen, der Verlauf steht in Git.

| Schweregrad | Bedeutung (Justin, 15:35) |
|---|---|
| P0 | Spiel startet nicht oder Fortschritt unmöglich |
| P1 | Zentrale Spielmechanik defekt |
| P2 | Deutliche Einschränkung |
| P3 | Kleiner funktionaler Fehler |
| P4 | Sieht falsch aus |

Der Schweregrad ist nicht der Vorrang in [TASKS](TASKS.md). Ausführliche Berichte: [Vorlage](../templates/fehlerbericht.md).

| Schwere | Fehler | Bereich | Zustand |
|---|---|---|---|
| P3 | Kommt ein Sieg- oder Endbildschirm, während das Menübild noch Heldenmodelle lädt (erste Sekunden nach dem Start), erscheint „Something went wrong“ (`lobby.js`, `_zeichne` ohne `r`). War schon vor dem Entfernen des alten Spiels so | Oberfläche | offen |
| P1 | **Ballast ist unverwundbar, solange sein Bremsschild steht.** `anzeige()` in `ballastspiel.js` schreibt die Schildpunkte in `held.schutz`, `held.schaden()` bricht bei `schutz > 0` vor `held.schirm` ab. Der Schild leert sich nie, das dritte Schwungrad und die Ultimate laden kaum | Gameplay | behoben auf `claude/project-thread-7iuucc` (41e146c, mit Test), wartet auf Upload und Prüfung |
| P2 | Budgets für Dreiecke und Aufrufe weit überschritten ([PERFORMANCE](../doku/technical/PERFORMANCE.md)) | Stadt, Technik | offen |
| P2 | Ruckler im Kampf auf Hoch und Mittel, gemessen auf einem M3 Pro (längstes Bild 135 ms). Teils neue Shader, Ursache sonst offen ([PERFORMANCE](../doku/technical/PERFORMANCE.md)) | Technik, Optik | offen |
| P2 | Zurückgenommene Bildqualität kommt auf dem M3 Pro praktisch nicht wieder: Die Uhr für die Grafikkarte zeigt das Zwei- bis Dreifache der echten Zeit | Technik | offen |
| P3 | Taste F ist dreifach belegt ([GAMEPLAY](../doku/gameplay/GAMEPLAY.md)) | Gameplay, Oberfläche | Vorrang geregelt, Bedienung unklar |
| P4 | Button: Haut an der Achsel bei ganz erhobenen Armen noch leicht gestreckt, schwache Falten auf den Fußkappen (der Flicken sitzt jetzt fest) | Figuren | offen |
| P4 | Button: Fellbüschel werden je Bildpunkt gerechnet, auf Hoch in bis zu 14 Schalen. Bildrate auf echter Grafikkarte ungemessen | Prüfung, Figuren | offen |
| P4 | 3D-Grasbüschel zu dunkel auf dem neuen Rasen | Optik | offen |
| P4 | Gepunktete Linien auf der Fahrbahn der Grand Avenue, vermutlich Netznähte | Stadt, Optik | offen |
| P3 | Ballast hat im Menü 144.000 Dreiecke statt höchstens 120.000 | Figuren | offen |
| P3 | Zwei bis drei Shader laden auf Niedrig erst im Spiel, kurzer Ruckler | Optik | offen |
| P3 | Karussellpferde im Uferpark haben keine Kollision | Stadt | offen |
| P3 | Zerrissener Platz am Ground Zero ist schon am ruhigen Morgen zu sehen | Stadt, Story | offen |
| P3 | Startfilm erzählt noch die alte Uhrzeit 15:47 statt 08:42 | Story | behoben (PR 27) |
| P2 | Ein FRACTURE-Lauf geht verloren, wenn man den Browser schließt | Gameplay | offen |
| P4 | Menüfigur von Funke trägt eine ältere Waffe | Figuren | offen |
| P3 | Kartenlauf bleibt an vier Stellen hängen (x/z -372/312, -24/-12, -240/324, -384/312) | Stadt | offen |
| P4 | Koop: Die Basketbälle werden nicht synchronisiert, jeder sieht seine eigenen | Gameplay | offen |

## Nie geprüft
- Bildrate auf M1, Intel UHD 620 und altem Laptop. Die Korrektur der schwarzen Kuppel von Patch auf echter Grafikkarte.
- Spielen durch einen Menschen: Stadt-Interaktionen, Schwierigkeitsgrade, FRACTURE mit den neuen Helden, HUD, offene Welt.
- Infinity Online zwischen zwei Haushalten (geprüft: zwei Browser auf einem Rechner, auch über echtes WebRTC mit eigenem Vermittler). Service Worker. Wie Töne im Spiel klingen.

## Lücke in den Tests
Die Regeltests merken fehlende Bilder nicht. Bei PR 51 verschwand die nahe Stadt und alle Tests blieben grün. Deshalb nach jeder sichtbaren Änderung alle vier Grafikstufen ansehen.
