# Bekannte Fehler

Pflege: QA Engineer. Neue Fehler mit Fundort und Weg zum Nachstellen eintragen. Behobenes löschen, der Verlauf steht in Git.

| Schweregrad | Bedeutung (Justin, 15:35) |
|---|---|
| P0 | Spiel startet nicht oder Fortschritt unmöglich |
| P1 | Zentrale Spielmechanik defekt |
| P2 | Deutliche Einschränkung |
| P3 | Kleiner funktionaler Fehler |
| P4 | Sieht falsch aus |

Der Schweregrad ist nicht der Vorrang in [TASKS](TASKS.md). Ausführliche Berichte: [Vorlage](../templates/fehlerbericht.md).

| Schwere | Fehler | Wer | Zustand |
|---|---|---|---|
| P1 | **Ballast ist unverwundbar, solange sein Bremsschild steht.** `anzeige()` in `ballastspiel.js` schreibt die Schildpunkte in `held.schutz`, `held.schaden()` bricht bei `schutz > 0` vor `held.schirm` ab. Der Schild leert sich nie, das dritte Schwungrad und die Ultimate laden kaum | Gameplay Engineer | behoben auf `claude/project-thread-7iuucc` (41e146c, mit Test), wartet auf Upload und QA |
| P2 | Budgets für Dreiecke und Aufrufe weit überschritten ([PERFORMANCE](../doku/technical/PERFORMANCE.md)) | World Designer, Architect | offen |
| P2 | Ruckler im Kampf auf Hoch und Mittel, gemessen auf einem M3 Pro (längstes Bild 135 ms). Teils neue Shader, Ursache sonst offen ([PERFORMANCE](../doku/technical/PERFORMANCE.md)) | Architect, Art Director | offen |
| P2 | Zurückgenommene Bildqualität kommt auf dem M3 Pro praktisch nicht wieder: Die Uhr für die Grafikkarte zeigt das Zwei- bis Dreifache der echten Zeit | Architect | offen |
| P3 | Taste F ist dreifach belegt ([GAMEPLAY](../doku/gameplay/GAMEPLAY.md)) | Gameplay Engineer, UI/UX | Vorrang geregelt, Bedienung unklar |
| P4 | Button: Haut an der Achsel bei ganz erhobenen Armen noch leicht gestreckt, schwache Falten auf den Fußkappen (der Flicken sitzt jetzt fest) | Character Artist | offen |
| P4 | Button: Fellbüschel werden je Bildpunkt gerechnet, auf Hoch in bis zu 14 Schalen. Bildrate auf echter Grafikkarte ungemessen | QA, Character Artist | offen |
| P4 | 3D-Grasbüschel zu dunkel auf dem neuen Rasen | Art Director | offen |
| P4 | Gepunktete Linien auf der Fahrbahn der Grand Avenue, vermutlich Netznähte | World Designer, Art Director | offen |
| P3 | Ballast hat im Menü 144.000 Dreiecke statt höchstens 120.000 | Character Artist | offen |
| P3 | Zwei bis drei Shader laden auf Niedrig erst im Spiel, kurzer Ruckler | Art Director | offen |
| P3 | Karussellpferde im Uferpark haben keine Kollision | World Designer | offen |
| P3 | Zerrissener Platz am Ground Zero ist schon am ruhigen Morgen zu sehen | World Designer, Story Designer | offen |
| P3 | Startfilm erzählt noch die alte Uhrzeit 15:47 statt 08:42 | Story Designer | behoben (PR 27) |
| P2 | Ein FRACTURE-Lauf geht verloren, wenn man den Browser schließt | Gameplay Engineer | offen |
| P4 | Menüfigur von Funke trägt eine ältere Waffe | Character Artist | offen |
| P3 | Kartenlauf bleibt an vier Stellen hängen (x/z -372/312, -24/-12, -240/324, -384/312) | World Designer | offen |
| P2 | Große Karte: Häuserreihen fallen bei jedem Start etwas anders aus (323 bis 327 Häuser; auch auf main). Folge: Orte auf Dächern verschieben sich, im Koop sieht jeder vermutlich andere Häuser. Ursache offen | World Designer | offen, pausiert |
| P4 | Koop: Die Basketbälle werden nicht synchronisiert, jeder sieht seine eigenen | Gameplay Engineer | offen |

## Nie geprüft
- Bildrate auf M1, Intel UHD 620 und altem Laptop. Die Korrektur der schwarzen Kuppel von Patch auf echter Grafikkarte.
- Spielen durch einen Menschen: Stadt-Interaktionen, Schwierigkeitsgrade, FRACTURE mit den neuen Helden, HUD, offene Welt.
- Infinity Online zwischen zwei Haushalten (geprüft: zwei Browser auf einem Rechner, auch über echtes WebRTC mit eigenem Vermittler). Service Worker. Wie Töne im Spiel klingen.

## Lücke in den Tests
Die Regeltests merken fehlende Bilder nicht. Bei PR 51 verschwand die nahe Stadt und alle Tests blieben grün. Deshalb nach jeder sichtbaren Änderung alle vier Grafikstufen ansehen.
