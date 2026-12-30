# Aufgaben

Stand 30.12.2026, 16:10 (Berlin). Pflege: jede Rolle ihren Teil, der Architect räumt auf. Fertiges löschen, der Verlauf steht in Git und [CHANGELOG](../doku/core/CHANGELOG.md).

**Zustände:** `läuft` · `nach Upload` (freigegeben, wartet auf den Upload) · `bereit` (kann beginnen) · `geplant` (eingeordnet, später) · `pausiert` (nur Justin gibt frei) · `Justin` (wartet auf ihn)

Vorrang: P0 zuerst, P1 danach, P2 wenn Zeit ist. Fehler haben eigene Schweregrade in [KNOWN_BUGS](KNOWN_BUGS.md). Größere Aufgaben bekommen einen [Auftrag](../templates/auftrag.md) mit PAN-Nummer in `backlog/`, der bei Beginn nach `active/`, zur Prüfung nach `review/` und am Ende nach `completed/` wandert.

## Jetzt bis zum Upload
| Aufgabe | Rolle | Zustand |
|---|---|---|
| Upload-Stände von Ori, Chalk und Funke fertigstellen | bisherige Helden-Threads, dann Character Artist | läuft |
| Webseiten-Fassung 5 bauen, frühestens ab Commit 4b391cc | Story Designer (Sound) | läuft |
| Fassung 5 unabhängig prüfen | QA Engineer | läuft |
| Fassung hochladen | Director | wartet auf die Fassung |

## Reihenfolge nach dem Upload
Nach der [Roadmap](../doku/core/ROADMAP.md) (Justin, 15:54 und 15:58). Die Listen je Rolle unten ordnen sich hier ein, bei Widerspruch gilt diese Tabelle.

| Schritt | Aufgabe | Rollen | Zustand |
|---|---|---|---|
| 1 Absichern | Ballasts Schild, Stadt-Interaktionen, Verkehr und Hochbahn nach main; Tests bei jedem Pull Request | Gameplay, AI, Architect, QA | nach Upload |
| 2 Grundgerüst | [PAN-019 Eisenbahnnetz](backlog/PAN-019-eisenbahnnetz.md): Gleisplan und Entwurf | World Designer, Architect | läuft (nur Planung) |
| 2 Grundgerüst | Danach Straßen, Höhen, Ufer, Brücken, Untergrund, Streaming | World Designer, Architect | geplant |
| 3 parallel zu 2 | [PAN-020 Gameplay Sandbox](backlog/PAN-020-gameplay-sandbox.md), erster Schritt Bewegung und Kamera: Bestand gegen Justins Liste prüfen. Hochziehen und Rutschen gibt es, Schleichen und Schwimmen nicht | Gameplay | nach Upload |
| 3 Sandbox | Darin zuerst die Straße vor der Feuerwache: Bank, Autos, Passanten, [PAN-017 Fahrzeugschild](backlog/PAN-017-ballast-fahrzeugschild.md), Funkes Wasser | alle, Leitung Director | geplant |
| 4 bis 6 | Station 9, The Heights, Riverside, dann First Playable Alpha | alle | geplant |

**Aus dem [Spielgefühl](../doku/vorgaben/spielgefuehl.md) (16:02), je Rolle, alles nach dem Upload:**

| Rolle | Neu dazu | Abschnitt |
|---|---|---|
| Gameplay Engineer | Bewegung je Held, Trefferreaktion, Dinge benutzen, Kombinationen und Begleiter, Freischaltungen (P2) | 1 bis 5, 9, 15 |
| AI Engineer | Gedächtnis der Bewohner, Reaktion je Held, Begleiter als Figur, Gegner mit eigener Aufgabe | 6, 7, 9, 16 |
| Story Designer | 25 bis 40 feste Figuren, Ereignisse mit Regie und Ruhephasen, Leben in der Feuerwache, Texte für Daily Pulse, Geräusche | 6, 8, 10, 12, 17 |
| World Designer | Sandbox füllen, Feuerwache als Zuhause, kleine Entdeckungen | 8, 14, 20 |
| UI/UX Designer | Daily Pulse, Comicseite, wenige Marker, Ruf anzeigen | 11 bis 13, 18 |
| Art Director | Comic-Momente je Held, abschaltbar | 13 |
| Character Artist | Hände an Gegenständen, Waffe vor Wänden senken, Trefferhaltungen | 2, 17 |
| Architect | Liste bemerkenswerter Ereignisse, Schäden speichern | 6, 11, 12 |
| QA Engineer | Die neun Tests der Sandbox, der Zehn-Minuten-Test mit neuen Spielern | 20 |

## Akten und Vorlagen (Dokumentation, darf vor dem Upload beginnen)
| Aufgabe | Rolle | Zustand |
|---|---|---|
| Heldenakten für Chalk, Ori, Funke, Ballast, Button, Patch, GL!TCH ([Akten](../doku/characters/CHARACTER_BIBLE.md#heldenakten)); Bildtafeln folgen nach dem Upload | Character Artist | geschrieben, Prüfung offen |
| Viertelakten für neun Viertel ([WORLD_BIBLE](../doku/world/WORLD_BIBLE.md)) | World Designer | geschrieben, Prüfung offen |
| Fähigkeitenblätter, zuerst Ballast und Funke ([Vorlage](../templates/faehigkeit.md)) | Gameplay Engineer | läuft |
| [Bewohnerprofile](../doku/world/BEWOHNER.md) | AI Engineer | geschrieben, Prüfung offen |
| Gegnerprofile ([Vorlage](../templates/npc.md)) | AI Engineer | bereit |
| Missionsblätter ([Vorlage](../templates/mission.md)): [04](../doku/missions/04-the-last-job.md) als Entwurf, danach 05 | Story Designer | läuft |
| Fehlende Referenzbilder ergänzen ([Referenzen](../references/README.md)) | Art Director | fertig |

## Architect
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | Builds und Versionen übernehmen | nach Upload |
| P1 | Granit (nicht wählbar) und Volta (nur Koop-Gast) liegen mit rund 1,5 MB im ersten Download (Meldung des Character Artists, ungeprüft) | nach Upload |
| P0 | [Gleisnetz](../doku/technical/GLEISNETZ.md): Entwurf und Prüfliste geschrieben, Abgleich mit dem Gleisplan | läuft (nur Planung) |
| P0 | Netz und automatische Gleisprüfung bauen | nach Upload |
| P0 | Streaming der Stadt entwerfen, zusammen mit Straßen- und Gleisplan | geplant |
| P1 | [Mitlaufende Technik](../doku/technical/ARCHITECTURE.md#mitlaufende-technik): Ruckler im Kampf, Fehlerprotokoll, Sicherungskopie des Spielstands | nach Upload |
| P0 | Zustand und Besitz von Weltobjekten festlegen, für [PAN-017](backlog/PAN-017-ballast-fahrzeugschild.md) | nach Upload |
| P1 | Automatische Prüfung (Tests und Build) bei jedem Pull Request | nach Upload |
| P1 | Kreise beim Einbinden auflösen, zuerst `brooklynarena/hof/oben/plan` | nach Upload |
| P2 | `main.js` in Einheiten aufteilen | geplant |
| P2 | Vier nicht erreichbare Module klären | geplant |
| P2 | Alte Branches und überholte Doku aufräumen | geplant |

## Character Artist
**Geändert (Justin, 16:18):** Modellier- und Designaufgaben dieser und der anderen Listen sind jetzt **Anweisungen an Justin** plus Einbau seines Ergebnisses.

**Neu (Justin, 16:16):** [Character Art Direction 3.0](../doku/vorgaben/character-art-direction-3.md), mit dem Art Director: Figurenshader und Proportionen zuerst an Funke. Nach dem Upload.

Die Zahlen sind unsere ältere Reihenfolge. **Neuer (Justin, 15:58):** Funke und Ballast zuerst, danach Patch, Chalk, Ori, Button, GL!TCH. Der Character Artist ordnet die Liste danach um.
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
| P0 | Character Master Shader: vier Lichtstufen, Schattenfarben, Lichtkante, Rauheit je Material ([Festlegung](../doku/art/charaktershader.md)) | nach Upload |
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
| P0 | [PAN-019](backlog/PAN-019-eisenbahnnetz.md): reiner Gleisplan, Westtrasse und Süden, vor allem anderen an der Karte. Entwurf 1 liegt in PR 70 (zusammenführen erst nach dem Upload) | Prüfung offen, Justins Urteil offen |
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
| P1 | Menüs, Karte und Blätter mit Controller bedienbar machen ([Bildschirme](../doku/ui/BILDSCHIRME.md)), Vorrang ist unser Vorschlag | geplant |
| P1 | Heldenauswahl für mehr als drei Helden | nach Upload |
| P1 | Minikarte: Höhenpfeile, Gefahrenbereiche, Haltestellen, Bewohnerzeichen | nach Upload |
| P2 | Fähigkeitszeichen mit einheitlichem Umriss | geplant |
| P2 | Tastenhilfe berichtigen (nennt noch Volta), Einstellungen gruppieren | geplant |
| P2 | Übrige Lücken aus [Bildschirme](../doku/ui/BILDSCHIRME.md), Abschnitt Reihenfolge | geplant |
| P2 | Fadenkreuz je Waffentyp | geplant |
| P2 | `klein()` und `kompass()` aus `offenkarte.js` herauslösen | geplant |
| P2 | Temporäres Leben in Gold, sobald es das im Spiel gibt | geplant |
| P2 | Helden- und Modusbilder erneuern, sobald neue Figuren in main sind | geplant |
| | Urteil zum HUD | Justin |

## Gameplay Engineer
Die Reihenfolge ist unser Vorschlag.
| Nr. | Aufgabe | Zustand |
|---|---|---|
| 1 | Ballasts Schildfehler: behoben auf `claude/project-thread-7iuucc`, nach QA in main, dann neu abstimmen ([KNOWN_BUGS](KNOWN_BUGS.md)) | nach Upload |
| 2 | Stadt-Interaktionen von Ori und Chalk nach main (`claude/project-thread-7iuucc`) | nach Upload |
| 3 | Funkes Waffenhaltung nach Lage (P0 von Justin) | nach Upload |
| 4 | Prototyp Weltinteraktion mit Ballast und Funke, erster Auftrag [PAN-017](backlog/PAN-017-ballast-fahrzeugschild.md) | nach Upload |
| 5 | Zerstörung: Aktionen für Ballast und Patch, Speichern beim Verlassen des Viertels | geplant |
| 6 | Schwierigkeit: Spieltest je Stufe | geplant |
| 7 | Training und F10: Heldenwechsel, Missionssprung, Regler für alle Helden | geplant |
| 8 | SYNERGY: Dialoge, Feuerwache, Kombinationen, Wiederbelebungen, gemeinsame Ultimates | geplant |
| | FRACTURE: Helden-Echos, Instabilität 0 bis 10 | **pausiert** |

## AI Engineer
Die Reihenfolge ist unser Vorschlag.
| Nr. | Vorrang | Aufgabe | Zustand |
|---|---|---|---|
| 1 | P1 | Verkehr mit Ampeln und Hochbahn zum Mitfahren nach `main`: gebaut auf einem eigenen Branch (Grundlage vor PR 55), aktuelles `main` einarbeiten, alle Stufen neu ansehen | nach Upload |
| 2 | P1 | Neue Bewohner nach [Bewohnerprofilen](../doku/world/BEWOHNER.md): erst Baukasten, Captain Ruiz und fünf bis sechs Menschen am Block Grand Avenue. Noch kein Modell und kein Code | nach Upload |
| 3 | P1 | `spiel.volk`: gehen, reden, sitzen, auf Helden reagieren, fliehen, zurückkehren; füllt `leuteNah` in `offenspiel.js` | nach Upload |
| 4 | P1 | Besucher, Familien und Verkäufer am Karussell | nach Upload |
| 5 | P1 | Fahrer in Autos, Fahrgäste in Zügen (Plätze liefert der Verkehr schon) | nach Upload |
| 6 | P1 | Verkehr nach Straßentyp, sobald die Karte die Typen liefert (V3, 3.1) | geplant |
| 7 | P1 | Weitere Bewohnertypen, insgesamt etwa 20 | geplant |
| 8 | P2 | Gegnerverhalten je Schwierigkeitsgrad im Spieltest prüfen | geplant |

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
| P0 | [Gleisverbindungen und Fahrwege](../doku/technical/GLEISNETZ.md#automatische-prüfung) abnehmen | geplant |
| P1 | Bildrate auf M1, Intel UHD 620 und altem Laptop. M3 Pro ist gemessen ([PERFORMANCE](../doku/technical/PERFORMANCE.md)) | nach Upload |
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
