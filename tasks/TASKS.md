# Aufgaben

Stand 30.12.2026, 15:50 (Berlin). Pflege: jede Rolle ihren Teil, der Architect räumt auf. Fertiges löschen, der Verlauf steht in Git und [CHANGELOG](../doku/core/CHANGELOG.md).

**Zustände:** `läuft` · `nach Upload` (freigegeben, wartet auf den Upload) · `bereit` (kann beginnen) · `geplant` (eingeordnet, später) · `pausiert` (nur Justin gibt frei) · `Justin` (wartet auf ihn)

Vorrang: P0 zuerst, P1 danach, P2 wenn Zeit ist. Fehler haben eigene Schweregrade in [KNOWN_BUGS](KNOWN_BUGS.md). Größere Aufgaben bekommen einen [Auftrag](../templates/auftrag.md) mit PAN-Nummer in `backlog/`, der bei Beginn nach `active/`, zur Prüfung nach `review/` und am Ende nach `completed/` wandert.

## Jetzt bis zum Upload
| Aufgabe | Rolle | Zustand |
|---|---|---|
| Upload-Stände von Ori, Chalk und Funke fertigstellen | bisherige Helden-Threads, dann Character Artist | läuft |
| Webseiten-Fassung 5 bauen, frühestens ab Commit 4b391cc | Story Designer (Sound) | läuft |
| Fassung 5 unabhängig prüfen | QA Engineer | läuft |
| Fassung hochladen | Director | wartet auf die Fassung |

## Akten und Vorlagen (Dokumentation, darf vor dem Upload beginnen)
| Aufgabe | Rolle | Zustand |
|---|---|---|
| Heldenakten für Chalk, Ori, Funke, Ballast, Button, Patch, GL!TCH ([Vorlage](../templates/heldenakte.md)) | Character Artist | bereit |
| Viertelakten für neun Viertel, zuerst Riverside und Station 9 ([Vorlage](../templates/viertel.md)) | World Designer | bereit |
| Fähigkeitenblätter für Patch, Ori und Chalk ([Vorlage](../templates/faehigkeit.md), fertig: [Ballast und Funke](../doku/gameplay/faehigkeiten/)) | Gameplay Engineer | bereit |
| Fehlende Bildschirme und Zustände der Oberfläche auflisten | UI/UX Designer | bereit |
| Profile für Bewohner und Gegner ([Vorlage](../templates/npc.md)) | AI Engineer | bereit |
| Missionsblätter, zuerst 04 ([Vorlage](../templates/mission.md)) | Story Designer | bereit |
| Fehlende Referenzbilder ergänzen ([Referenzen](../references/README.md)) | Art Director | bereit |

## Architect
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | Builds und Versionen übernehmen | nach Upload |
| P0 | Zustand und Besitz von Weltobjekten festlegen, für [PAN-017](backlog/PAN-017-ballast-fahrzeugschild.md) | nach Upload |
| P1 | Automatische Prüfung (Tests und Build) bei jedem Pull Request | nach Upload |
| P1 | Kreise beim Einbinden auflösen, zuerst `brooklynarena/hof/oben/plan` | nach Upload |
| P2 | `main.js` in Einheiten aufteilen | geplant |
| P2 | Vier nicht erreichbare Module klären | geplant |
| P2 | Alte Branches und überholte Doku aufräumen | geplant |

## Character Artist
Die Zahlen sind die vorgeschlagene Reihenfolge.
| Nr. | Vorrang | Aufgabe | Zustand |
|---|---|---|---|
| 1 | P2, vorgezogen | Heldenvergleich als feste Szene, darin alle Größen messen | nach Upload |
| 2 | P0 | Gemeinsamer Figurenshader zuerst an Funke (Shader: Art Director) | nach Upload |
| 3 | P0 | Gesichter von Funke, Chalk und Ori angleichen | nach Upload |
| 4 | P0 | Chalk gegen Abschnitt 4 prüfen, Lücken schließen | nach Upload |
| 5 | P1 | Funke: BREAKER-9 ins Spiel, Figur und Ich-Sicht angleichen | nach Upload |
| 6 | P1 | Ori: Größe, Schultern, Unterarme, Gesicht, dickeres Papier | nach Upload |
| 7 | P0 | Button: Fell, Pfoten, Schal, dann PR 31 mit aktuellem main zusammenführen | nach Upload |
| 8 | P1 | Ballast: Kopf, Kragen, Hände, Gelenke, Füße | nach Upload |
| 9 | P1 | Patch: Gehäuse, Gelenke, Ausrüstung | nach Upload |
| 10 | | Oris Drache mit Video der ganzen Ultimate | geplant |
| 11 | P2 | Eigene Haltung und Bewegung je Held, Chalks 12 weitere Ausdrücke | geplant |
| 12 | P2 | Detailstufen und Budgets | geplant |
| 13 | | Wick, danach GL!TCH | **pausiert** |

## Art Director
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | Character Master Shader: vier Lichtstufen, Schattenfarben, Lichtkante, Rauheit je Material | nach Upload |
| P0 | Haut- und Gesichtsstil (Form: Character Artist) | nach Upload |
| P0 | Shader in Referenzszene und Heldenvergleich zeigen | nach Upload |
| P1 | Häuser, Möbel und Fahrzeuge auf das Niveau von Funkes Waffe (Form: World Designer) | nach Upload |
| P1 | Karusselllicht: Fassungen, Lichtkegel, warme Flächen | nach Upload |
| P1 | Konturen und Lichtkanten aller Figuren gleich | nach Upload |
| P1 | 3D-Grasbüschel heller | nach Upload |
| P2 | Gemeinsames Windfeld für Bäume, Gras und Laub | geplant |
| | Urteil zu Referenzszene, Licht und Rasen | Justin |

## World Designer
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | V3: Straßenhierarchie, 20 bis 30 % des Rasters brechen | nach Upload |
| P0 | V3: Übergänge, Höhen, Kartenränder | nach Upload |
| P0 | V3: Hochbahn mit The Heights und Iron District verbinden (Zugbetrieb: AI Engineer) | nach Upload |
| P1 | Skyline, Ground Zero, Höfe, Dächer, Station 9 | geplant |
| P1 | Detailstufen und Sektoren gegen die Überschreitung der Budgets | nach Upload |
| P2 | Fehlende Orte aus V3, Abschnitt 14 | geplant |
| P2 | Industrieviertel aus der Umgebungsvorgabe | geplant |
| P2 | Netznähte Grand Avenue, Kollision der Pferde | nach Upload |
| | Brooklyn Bridge ganz begehbar | Justin |

## UI/UX Designer
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P1 | Heldenauswahl für mehr als drei Helden | nach Upload |
| P1 | Minikarte: Höhenpfeile, Gefahrenbereiche, Haltestellen, Bewohnerzeichen | nach Upload |
| P2 | Fähigkeitszeichen mit einheitlichem Umriss | geplant |
| P2 | Fadenkreuz je Waffentyp | geplant |
| P2 | `klein()` und `kompass()` aus `offenkarte.js` herauslösen | geplant |
| P2 | Temporäres Leben in Gold, sobald es das im Spiel gibt | geplant |
| P2 | Helden- und Modusbilder erneuern, sobald neue Figuren in main sind | geplant |
| | Urteil zum HUD | Justin |

## Gameplay Engineer
Die Reihenfolge ist unser Vorschlag.
| Nr. | Aufgabe | Zustand |
|---|---|---|
| 1 | Ballasts Schildfehler beheben, dann neu abstimmen ([KNOWN_BUGS](KNOWN_BUGS.md)) | nach Upload, behoben auf `claude/project-thread-7iuucc` |
| 2 | Infinity nur mit den neuen Gegnern (Justin, 15:43), [PAN-018](backlog/PAN-018-infinity-neue-gegner.md) | nach Upload |
| 2b | Infinity-Portale „Reality Fractures“, Ablauf und Regeln (Justin, 16:32), [PAN-019](backlog/PAN-019-infinity-portale.md) | nach Upload, nach PAN-018 |
| 3 | Stadt-Interaktionen von Chalk nach main (`claude/project-thread-7iuucc`). Oris bleiben draußen, seine Fähigkeiten werden nicht geändert (Justin, 16:03) | nach Upload |
| | Schwerpunkt Spielgefühl (Justin, 15:58 und 16:02): Bewegung, Interaktion, Kampf, Funke und Ballast vollständig. Elf Schritte bis zum Zehn-Minuten-Test und danach in [SPIELGEFUEHL](../doku/gameplay/SPIELGEFUEHL.md), die Punkte 4 bis 6 gehen darin auf | nach Upload |
| 4 | Funkes Waffenhaltung nach Lage (P0 von Justin) | nach Upload |
| 5 | Prototyp Weltinteraktion mit Ballast und Funke, erster Auftrag [PAN-017](backlog/PAN-017-ballast-fahrzeugschild.md) | nach Upload |
| 6 | Zerstörung: Aktionen für Ballast und Patch, Speichern beim Verlassen des Viertels | geplant |
| 7 | Schwierigkeit: Spieltest je Stufe | geplant |
| 8 | Training und F10: Heldenwechsel, Missionssprung, Regler für alle Helden | geplant |
| 9 | SYNERGY: Dialoge, Feuerwache, Kombinationen, Wiederbelebungen, gemeinsame Ultimates | geplant |
| | FRACTURE übriges: Helden-Echos, Instabilität 0 bis 10 | **pausiert** |

## AI Engineer
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P1 | Fahrende Autos und Züge auf der großen Karte | nach Upload |
| P1 | Weitere Bewohnertypen | nach Upload |
| P2 | Gegnerverhalten je Schwierigkeitsgrad im Spieltest prüfen | geplant |

## Story Designer
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P1 | Startfilm und Erzähler auf den Morgen um 08:42 umstellen | geplant |
| P1 | Missionen 04 bis 12, danach 13 bis 20 | geplant |
| P2 | Missionen, die Helden freischalten | geplant |
| P2 | Fehlende Ereignisse: Verfolgungsjagd, entgleister Zug, Brückeneinsturz, Angriff auf das AEGIS-HQ, Stromausfall ganzer Viertel | geplant |
| P2 | Stadtkarte unter der Erde und in Schrägansicht | geplant |
| P2 | Bossmusik, Musik für Ballast und Patch, Steigerung in FRACTURE | geplant |
| P2 | Geräusche für Händler, Portale und Fusion, Richtungshinweise | geplant |
| | Zwischensequenzen, zweite Fassung (PR 27), und die Szenen 03 bis 05, 07, 08 | **pausiert** |
| | Voss und Sophie | Justin |

## QA Engineer
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | Bildrate auf echter Grafikkarte, mit F4 (braucht einen echten Rechner) | nach Upload |
| P1 | Stresstest auf der großen Karte, neuer Vergleichsstand | nach Upload |
| P1 | Prüfen, ob ein Bildvergleich je Grafikstufe fehlende Stadtteile findet | nach Upload |
| P2 | Koop und Service Worker testen | geplant |
| | Fünf Leute spielen 15 Minuten ohne Erklärung | geplant |

## Offene Branches
| Branch | Inhalt | Abstand zu main (2812332) |
|---|---|---|
| `claude/project-thread-kt2akh` | Funke | 24 dahinter |
| `claude/project-thread-6irvs8` | Chalk V3 | 76 dahinter |
| `claude/project-thread-7iuucc` | Stadt-Interaktionen | 20 dahinter |
| `claude/project-thread-xqi9ec` | Button, PR 31 | 142 dahinter, Konflikte |
| `claude/project-thread-4862i5` | Zwischensequenzen, PR 27 | 147 dahinter, pausiert |
