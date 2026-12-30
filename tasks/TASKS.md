# Aufgaben

Stand 30.12.2026, 17:00 (Berlin). Fassung 5 ist online, die Sperre ist aufgehoben. Pflege: jede Rolle ihren Teil, der Architect räumt auf. Fertiges löschen, der Verlauf steht in Git und [CHANGELOG](../doku/core/CHANGELOG.md).

**Zustände:** `läuft` · `bereit` (kann beginnen) · `geplant` (eingeordnet, später) · `pausiert` (nur Justin gibt frei) · `Justin` (wartet auf ihn)

Vorrang: P0 zuerst, P1 danach, P2 wenn Zeit ist. Fehler haben eigene Schweregrade in [KNOWN_BUGS](KNOWN_BUGS.md). Größere Aufgaben bekommen einen [Auftrag](../templates/auftrag.md) mit PAN-Nummer in `backlog/`, der bei Beginn nach `active/`, zur Prüfung nach `review/` und am Ende nach `completed/` wandert.

## Reihenfolge
Nach der [Roadmap](../doku/core/ROADMAP.md) (Justin, 15:54 und 15:58). Die Listen je Rolle unten ordnen sich hier ein, bei Widerspruch gilt diese Tabelle.

| Schritt | Aufgabe | Rollen | Zustand |
|---|---|---|---|
| 1 Absichern | Ballasts Schild, Stadt-Interaktionen, Verkehr und Hochbahn nach main; Tests bei jedem Pull Request | Gameplay, AI, Architect, QA | bereit |
| 2 Grundgerüst | [PAN-019 Eisenbahnnetz](backlog/PAN-019-eisenbahnnetz.md): Gleisplan und Entwurf | World Designer, Architect | läuft (nur Planung) |
| 2 Grundgerüst | Danach Straßen, Höhen, Ufer, Brücken, Untergrund, Streaming | World Designer, Architect | geplant |
| 3 parallel zu 2 | [PAN-020 Gameplay Sandbox](backlog/PAN-020-gameplay-sandbox.md), erster Schritt Bewegung und Kamera: Bestand gegen Justins Liste prüfen. Hochziehen und Rutschen gibt es, Schleichen und Schwimmen nicht | Gameplay | bereit |
| 3 Sandbox | Darin zuerst die Straße vor der Feuerwache: Bank, Autos, Passanten, [PAN-017 Fahrzeugschild](backlog/PAN-017-ballast-fahrzeugschild.md), Funkes Wasser | alle, Leitung Director | geplant |
| 4 bis 6 | Station 9, The Heights, Riverside, dann First Playable Alpha | alle | geplant |

**Aus dem [Spielgefühl](../doku/vorgaben/spielgefuehl.md) (16:02), je Rolle, alles freigegeben:**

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

## Akten und Vorlagen (Dokumentation)
| Aufgabe | Rolle | Zustand |
|---|---|---|
| Heldenakten für Chalk, Ori, Funke, Ballast, Button, Patch, GL!TCH ([Akten](../doku/characters/CHARACTER_BIBLE.md#heldenakten)); Bildtafeln fehlen noch | Character Artist | geschrieben, Prüfung offen |
| Viertelakten für neun Viertel ([WORLD_BIBLE](../doku/world/WORLD_BIBLE.md)) | World Designer | geschrieben, Prüfung offen |
| Fähigkeitenblätter, zuerst Ballast und Funke ([Vorlage](../templates/faehigkeit.md)) | Gameplay Engineer | läuft |
| [Bewohnerprofile](../doku/world/BEWOHNER.md) | AI Engineer | geschrieben, Prüfung offen |
| Gegnerprofile ([Vorlage](../templates/npc.md)) | AI Engineer | bereit |
| Missionsblätter ([Vorlage](../templates/mission.md)): [04](../doku/missions/04-the-last-job.md) als Entwurf, danach 05 | Story Designer | läuft |
| Fehlende Referenzbilder ergänzen ([Referenzen](../references/README.md)) | Art Director | fertig |

## Architect
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | Webseiten-Fassungen bauen ([Ablauf](../doku/technical/ARCHITECTURE.md#builds-und-versionen)), ab Fassung 6 | bereit |
| P1 | Granit (nicht wählbar) und Volta (nur Koop-Gast) liegen mit rund 1,5 MB im ersten Download (Meldung des Character Artists, ungeprüft) | bereit |
| P0 | [Gleisnetz](../doku/technical/GLEISNETZ.md): Entwurf und Prüfliste geschrieben, Abgleich mit dem Gleisplan | läuft (nur Planung) |
| P0 | [Netz und automatische Gleisprüfung](../doku/technical/GLEISNETZ.md): Kurven und Prüfungen 1, 2, A, D stehen; Wege, Stellwerk und die übrigen Prüfungen fehlen | läuft |
| P0 | Streaming der Stadt entwerfen, zusammen mit Straßen- und Gleisplan | geplant |
| P1 | [Mitlaufende Technik](../doku/technical/ARCHITECTURE.md#mitlaufende-technik): Ruckler im Kampf, Fehlerprotokoll, Sicherungskopie des Spielstands | bereit |
| P0 | Zustand und Besitz von Weltobjekten festlegen, für [PAN-017](backlog/PAN-017-ballast-fahrzeugschild.md) | bereit |
| P1 | Automatische Prüfung (Tests und Build) bei jedem Pull Request | bereit |
| P1 | Kreise beim Einbinden auflösen, zuerst `brooklynarena/hof/oben/plan` | bereit |
| P2 | `main.js` in Einheiten aufteilen | geplant |
| P2 | Vier nicht erreichbare Module klären | geplant |
| P2 | Alte Branches und überholte Doku aufräumen | geplant |

## Character Artist
**Neu (Justin, 16:16):** [Character Art Direction 3.0](../doku/vorgaben/character-art-direction-3.md), mit dem Art Director: Figurenshader und Proportionen zuerst an Funke.

Die Zahlen sind unsere ältere Reihenfolge. **Neuer (Justin, 15:58):** Funke und Ballast zuerst, danach Patch, Chalk, Ori, Button, GL!TCH. Der Character Artist ordnet die Liste danach um.
| Nr. | Vorrang | Aufgabe | Zustand |
|---|---|---|---|
| 1 | P2, vorgezogen | Heldenvergleich als feste Szene, darin alle Größen messen | bereit |
| 2 | P0 | Gemeinsamer Figurenshader zuerst an Funke (Shader: Art Director) | bereit |
| 3 | P0 | Gesichter von Funke, Chalk und Ori angleichen | bereit |
| 4 | P0 | Chalk gegen Abschnitt 4 prüfen, Lücken schließen | bereit |
| 5 | P1 | Funke: heutiges Gewehr behalten (Justin, 16:05), BREAKER-9 ist nur Vorlage für Details | bereit |
| 6 | P1 | Ori: Größe, Schultern, Unterarme, Gesicht, dickeres Papier | bereit |
| 7 | P0 | Button: Fell, Pfoten, Schal, dann PR 31 mit aktuellem main zusammenführen | bereit |
| 8 | P1 | Ballast: Kopf, Kragen, Hände, Gelenke, Füße | bereit |
| 9 | P1 | Patch: Gehäuse, Gelenke, Ausrüstung | bereit |
| 10 | | Oris Drache mit Video der ganzen Ultimate | geplant |
| 11 | P2 | Eigene Haltung und Bewegung je Held, Chalks 12 weitere Ausdrücke | geplant |
| 12 | P2 | Detailstufen und Budgets | geplant |
| 13 | | Wick, danach GL!TCH | **pausiert** |

## Art Director
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | Brooklyn Alive (Justin, 20:53 und 20:59), erstes Paket: Kraftwerksdampf, Dunst in der Ferne, Gebrauchsspuren an Fassaden, Ground Zero | gebaut, bei QA |
| P1 | Brooklyn Alive, zweites Paket: Wetter und Tageszeiten | gebaut, bei QA |
| P0 | Großer Riss in Ground Zero, Reality Pulse, Dampf in vier Ebenen (Justin, 21:37) | gebaut, bei QA; offen: Zug fährt aus unserer Welt hinüber, Heldenreaktionen (`W.beiPuls`), Sicht von Station 9 und Downtown |
| P0 | Ein perfekter Dimensionsriss mit zweitem Brooklyn (Justin, 21:37) | gebaut, bei QA; offen: Ton, Urteil von Justin |
| P1 | Dampf in vier Ebenen mit schärferen Formen, großer Riss in Ground Zero, Reality Pulse (Justin, 21:37) | offen |
| P0 | Character Master Shader: vier Lichtstufen, Schattenfarben, Lichtkante, Rauheit je Material ([Festlegung](../doku/art/charaktershader.md)) | Funke fertig (PR 80), übrige Helden offen |
| P0 | Haut- und Gesichtsstil (Form: Character Artist) | bereit |
| P0 | Shader in Referenzszene und Heldenvergleich zeigen | bereit |
| P1 | Häuser, Möbel und Fahrzeuge auf das Niveau von Funkes Waffe (Form: World Designer) | bereit |
| P1 | Karusselllicht: Fassungen, Lichtkegel, warme Flächen | bereit |
| P1 | Konturen und Lichtkanten aller Figuren gleich | bereit |
| P1 | 3D-Grasbüschel heller | bereit |
| P2 | Gemeinsames Windfeld für Bäume, Gras und Laub | geplant |
| | Urteil zu Referenzszene, Licht und Rasen | Justin |

## World Designer
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | [PAN-019](backlog/PAN-019-eisenbahnnetz.md): reiner Gleisplan, Westtrasse und Süden, vor allem anderen an der Karte. Entwurf 1 liegt in PR 70 (noch nicht zusammengeführt) | Prüfung offen, Justins Urteil offen |
| P0 | V3: Straßenhierarchie, 20 bis 30 % des Rasters brechen | bereit |
| P0 | V3: Übergänge, Höhen, Kartenränder | bereit |
| P0 | V3: Hochbahn mit The Heights und Iron District verbinden (Zugbetrieb: AI Engineer) | bereit |
| P1 | Skyline, Ground Zero, Höfe, Dächer, Station 9 | geplant |
| P1 | Detailstufen und Sektoren gegen die Überschreitung der Budgets | bereit |
| P2 | Fehlende Orte aus V3, Abschnitt 14 | geplant |
| P2 | Industrieviertel aus der Umgebungsvorgabe | geplant |
| P2 | Netznähte Grand Avenue, Kollision der Pferde | bereit |
| | Brooklyn Bridge ganz begehbar | Justin |

## UI/UX Designer
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P1 | Menüs, Karte und Blätter mit Controller bedienbar machen ([Bildschirme](../doku/ui/BILDSCHIRME.md)), Vorrang ist unser Vorschlag | geplant |
| P1 | Heldenauswahl für mehr als drei Helden | bereit |
| P1 | Minikarte: Höhenpfeile, Gefahrenbereiche, Haltestellen, Bewohnerzeichen | bereit |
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
| P0 | [Infinity Online](../doku/gameplay/GAMEPLAY.md#infinity-online-koop-für-zwei) und Portale weg (Justin, 16:48 und 17:13) | bei der QA |
| P0 | Chalk umbauen (Justin, 17:18 bis 17:21), freies Zeichnen bleibt | bereit |
| P0 | Funke umbauen (Justin, 17:18) | bereit |
| P1 | Patch: Kuppel weg, Geschütz und Medi je eine Taste, haftet und läuft überall (Justin, 16:55) | bereit |
| 1 | Ballasts Schildfehler: behoben auf `claude/project-thread-7iuucc`, nach QA in main, dann neu abstimmen ([KNOWN_BUGS](KNOWN_BUGS.md)) | bereit |
| 2 | Stadt-Interaktionen von Ori und Chalk nach main (`claude/project-thread-7iuucc`) | bereit |
| 3 | Funkes Waffenhaltung nach Lage (P0 von Justin) | bereit |
| 4 | Prototyp Weltinteraktion mit Ballast und Funke, erster Auftrag [PAN-017](backlog/PAN-017-ballast-fahrzeugschild.md) | bereit |
| 5 | Zerstörung: Aktionen für Ballast und Patch, Speichern beim Verlassen des Viertels | geplant |
| 6 | Schwierigkeit: Spieltest je Stufe | geplant |
| 7 | Training und F10: Heldenwechsel, Missionssprung, Regler für alle Helden | geplant |
| 8 | SYNERGY: Dialoge, Feuerwache, Kombinationen, Wiederbelebungen, gemeinsame Ultimates | geplant |
| | FRACTURE: Helden-Echos, Instabilität 0 bis 10 | **pausiert** |

## AI Engineer
Die Reihenfolge ist unser Vorschlag.
| Nr. | Vorrang | Aufgabe | Zustand |
|---|---|---|---|
| 1 | P1 | Verkehr mit Ampeln und Hochbahn zum Mitfahren nach `main`: gebaut auf einem eigenen Branch (Grundlage vor PR 55), aktuelles `main` einarbeiten, alle Stufen neu ansehen | bereit |
| 2 | P1 | Neue Bewohner nach [Bewohnerprofilen](../doku/world/BEWOHNER.md): erst Baukasten, Captain Ruiz und fünf bis sechs Menschen am Block Grand Avenue. Noch kein Modell und kein Code | bereit |
| 3 | P1 | `spiel.volk`: gehen, reden, sitzen, auf Helden reagieren, fliehen, zurückkehren; füllt `leuteNah` in `offenspiel.js` | bereit |
| 4 | P1 | Besucher, Familien und Verkäufer am Karussell | bereit |
| 5 | P1 | Fahrer in Autos, Fahrgäste in Zügen (Plätze liefert der Verkehr schon) | bereit |
| 6 | P1 | Verkehr nach Straßentyp, sobald die Karte die Typen liefert (V3, 3.1) | geplant |
| 7 | P1 | Weitere Bewohnertypen, insgesamt etwa 20 | geplant |
| 8 | P2 | Gegnerverhalten je Schwierigkeitsgrad im Spieltest prüfen | geplant |

## Story Designer
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | [Erste 20 Minuten](../doku/missions/erste-20-minuten.md): AEGIS zuerst als Helfer, Kampf auf der fahrenden Hochbahn (Justin, 30.12.) | läuft |
| P1 | Startfilm und Erzähler auf den Morgen um 08:42 umstellen (PR 27) | fertig, wartet auf Justins Urteil |
| P1 | Missionen 04 bis 12, danach 13 bis 20 | geplant |
| P2 | Missionen, die Helden freischalten | geplant |
| P2 | Fehlende Ereignisse: Verfolgungsjagd, entgleister Zug, Brückeneinsturz, Angriff auf das AEGIS-HQ, Stromausfall ganzer Viertel | geplant |
| P2 | Stadtkarte unter der Erde und in Schrägansicht | geplant |
| P2 | Bossmusik, Musik für Ballast und Patch, Steigerung in FRACTURE | geplant |
| P2 | Geräusche für Händler, Portale und Fusion, Richtungshinweise | geplant |
| | Zwischensequenzen, zweite Fassung (PR 27) | fertig, wartet auf Justins Urteil |
| P1 | Zwischensequenzen der ersten 20 Minuten: `einsatz`, `sekunden`, `druckwelle`, `erwachen` (PR 27) | fertig, QA offen, wartet auf Justins Urteil |
| P1 | Zwischensequenzen: neue Figuren für Captain Ruiz und die Feuerwehr einsetzen (Justin, 30.12., 19:51) | wartet auf die Figuren vom Character Artist |
| | Zwischensequenzen 03 bis 05, 07, 08 | **pausiert** |
| | Voss und Sophie | Justin |

## QA Engineer
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | [Gleisverbindungen und Fahrwege](../doku/technical/GLEISNETZ.md#automatische-prüfung) abnehmen | geplant |
| P1 | Bildrate auf M1, Intel UHD 620 und altem Laptop. M3 Pro ist gemessen ([PERFORMANCE](../doku/technical/PERFORMANCE.md)) | bereit |
| P1 | Stresstest auf der großen Karte, neuer Vergleichsstand | bereit |
| P1 | Prüfen, ob ein Bildvergleich je Grafikstufe fehlende Stadtteile findet | bereit |
| P2 | Koop und Service Worker testen | geplant |
| | Fünf Leute spielen 15 Minuten ohne Erklärung | geplant |

## Offene Branches
| Branch | Inhalt |
|---|---|
| `claude/project-thread-kt2akh` | Funke |
| `claude/project-thread-6irvs8` | Chalk V3 |
| `claude/project-thread-7iuucc` | Stadt-Interaktionen |
| `claude/project-thread-xqi9ec` | Button, PR 31 |
| `claude/project-thread-4862i5` | Zwischensequenzen, PR 27 |
