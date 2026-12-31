# Aufgaben

Stand 30.12.2026, 17:00 (Berlin). Fassung 5 ist online, die Sperre ist aufgehoben. Pflege: wer eine Aufgabe bearbeitet. Fertiges löschen, der Verlauf steht in Git und [CHANGELOG](../doku/core/CHANGELOG.md).

**Zustände:** `läuft` · `bereit` (kann beginnen) · `geplant` (eingeordnet, später) · `pausiert` (nur Justin gibt frei) · `Justin` (wartet auf ihn)

Vorrang: P0 zuerst, P1 danach, P2 wenn Zeit ist. Fehler haben eigene Schweregrade in [KNOWN_BUGS](KNOWN_BUGS.md). Größere Aufgaben bekommen einen [Auftrag](../templates/auftrag.md) mit PAN-Nummer in `backlog/`, der bei Beginn nach `active/`, zur Prüfung nach `review/` und am Ende nach `completed/` wandert.

31.12.: Verstärkung bei Fahndung fährt oder fliegt an, niemand erscheint mehr aus dem Nichts (Justin; `claude/project-thread-nngjzl`; `quelle/anfahrt.js`, `_trupp` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Kanone, Zerstörbarkeit und angreifende Streifen-Transporter dazu (`quelle/anfahrtbild.js`); Werte in `ANFAHRT` sind Vorschlag. Offen: Fahrzeuge in Missionen und Arenen.
31.12.: Geldsystem mit Kaufen und Verkaufen (Justin; `claude/project-thread-1b3qgg`; `quelle/geld.js`, `handel.js`, Anschlüsse in `offenspiel.js`, `station9spiel.js`, `npc/nora.js`): fertig. Offen: Spielprobe und Justins Details; Kleidung und Figuren haben noch keine sichtbare Wirkung.
31.12.: AEGIS laufen statt zu schweben, fünf Trupps auf Streife oder Posten (Justin; `claude/project-thread-9lww5u`; `quelle/streifen.js`, `_ruhen` in `gegner.js`, `_streifen` in `offenspiel.js`): fertig. **Justin prüft von Hand.** Offen: Ankunft per Transporter und Carrier, Fahndung (eigener Thread).
31.12.: Missionszeichen und Rennabschluss (Justin; `claude/project-thread-jxzb4d`; `quelle/offenzeichen.js`, `offenbild.js`, `offenspiel.js`, `offenwelt.js`): Zeichen mit Art, Name und Taste in der Welt, Tafel im Ziel mit Zeit, Bestzeit, Medaille. Offen: Spielprobe von Hand; Medaillengrenzen (`medaille`, Vorschlag).
31.12.: Menschen in den Autos und Reaktionen wie in GTA (Justin; `claude/project-thread-0ie6ix`; `quelle/fahrer.js`, `insassen.js`, `stadtverkehr.js`): fertig. Offen: Spielprobe von Hand; die Zurufe der Fahrer sind unser Vorschlag; Bewohner zu Fuß nutzen `Leben.flucht` (`volk.js`).
31.12.: Marken und Sortimente der Läden (Justin; `claude/project-thread-mhd7mz`; `quelle/waren.js`, `doku/world/marken-und-waren.md`): fertig als Vorschlag. **Justin prüft von Hand.** Offen: Kauf und Inventar (Geldsystem), Verpackungen als Modelle in den Regalen.
31.12.: Funke: Temperaturnadel und Flammenwerfer (Justin; `claude/project-thread-ucml57`; `quelle/funkeanzeige.js`, Flammen-Teil in `main.js`, `funke.js` Reichweite): fertig. Offen: Spielprobe von Hand.
31.12.: Infinity nur noch Überleben, keine Zusatzaufgaben (Justin; `claude/project-thread-dzwcv4`; `quelle/infinity*.js`): fertig. Offen: Spielprobe von Hand; Gegnerwerte deckeln bei Leben ×1,6 und Schaden ×1,3, falls es länger härter werden soll.
31.12.: Treffer und Fähigkeiten haben Gewicht (Justin; `claude/project-thread-845wfc`; `wuchtWerte` in `quelle/gefuehl.js`): fertig. Offen: Spielprobe und Justins Urteil zum Gefühl und Ton.
31.12.: Ungenutzte Verkehrs- und Stadtreste entfernt (`gleisnetz`, `gleisplan.json`, `stadtleben_*`; Stand davor `bbee5db`). PAN-019 müsste sie von dort holen.
31.12.: Häuserblock Noras Kiosk, Phase 3 Chalks Hinterhof (Justin; `claude/project-thread-inwkr7`; `quelle/stadt_hof*.js`, `stadt_regung.js` nur `hof()`): fertig. Offen: Spielprobe von Hand; Sonnenflecken (Phase 4); Katze, Tauben, Jugendliche, Klang (Phasen 5 und 6). Lose Dinge für die Zerstörung stehen einzeln in `HOF_DINGE`. Nächste: Phase 4 Material und Licht.
31.12.: Häuserblock Noras Kiosk, Phase 2 Werkstatt, Kreuzung, RESTWERT (Justin; `claude/project-thread-7rfe8m`; `quelle/stadt_werkstatt.js`, `stadt_restwert.js`, `stadt_heightsgarage.js`): fertig. Offen: Spielprobe von Hand; bewegter Mechaniker, Lieferwagen, wehende Blätter, flackerndes Schild, Klang (Phasen 5 und 6); warmes Licht bei Nacht (Phase 4). Nächste: Phase 3 Hinterhof.
31.12.: Häuserblock Noras Kiosk, Phase 1 Kiosk und Fassaden (Justin; `claude/project-thread-plub5k`; `quelle/stadt_kiosk.js`, `stadt_laeden*.js`, `stadt_ga_bild.js`, `npc/nora.js`): fertig. Offen: Spielprobe von Hand; Kauf mit Geld (Wirtschaft). Nächste: Phase 2 Werkstatt und Kreuzung mit Restwert.
31.12.: Patch und Button archiviert (`archiv/patch-button`; Justin), Ballast bleibt ausgeblendet (`ARCHIV` in `quelle/heldenkonfig.js`). Offen: Menübilder `zeichen/karten/modus-*`, `sg-*` zeigen Patch noch.

31.12.: Realistische Zahl an Vögeln (Justin; `ANZAHL` in `quelle/stadttauben.js`, Schwärme in `himmelsleben.js`, `brooklynriss.js`, `stadt_regung.js`): fertig.
31.12.: Freie Stadt mit offenem Himmel aufgeräumt (Justin; `claude/project-thread-epc0wt`; `W.ruhig` in `quelle/brooklyn.js`, gesetzt in `main.js`): keine Wracks, Trümmer oder Anomalien ohne laufende Mission: fertig. Auch der Kristallwuchs am Ufer ist nur noch in der Story da.
31.12.: Fahndungsdrohne (Justin abgenommen; `claude/project-thread-tmonbb`; `quelle/drohne.js`, `modelle/drohne.glb`): Modell im Spiel, ersetzt den Klotz der Fahndung. Offen: abschießbar machen und rot beim Angriff (Fahndungs-Thread), geparkte Drohnen am Revier.
31.12.: 9th Precinct, das Polizeirevier an Fulton / Water Street (Justin; `claude/project-thread-r3uf4m`; `quelle/stadt_revier*.js`): Haus, Hof, Dach und die Übernahme durch AEGIS stehen. Offen: Fahndung (eigener Thread, Startpunkte in `REVIER`), Mission „Freund und Helfer“, Bürger betreten bzw. meiden das Haus.
31.12.: 9th Precinct ausgebaut (Ladestationen, geparkte Drohnen, Carrier auf dem Dach; `claude/project-thread-r3uf4m`). Offen: Ankunft der Verstärkung beim Fahndungs-Thread.
31.12.: Stadt vor dem Riss friedlich (Justin; `claude/project-thread-wln8k2`; `quelle/brooklynriss.js`, `brooklynkulisse.js`, `friede` in `offenspiel.js`, `ruht` in `gegner.js`): fertig. Offen: Spielprobe von Hand; ob auch Zerstörung die Roboter reizt (Fahndung).

31.12.: Kartenrand (Justin; `claude/project-thread-0gn22f`; `quelle/stadt_rand.js`, Randklemme in `kollision.js`, `mitfahrt.js`): Bauzaun und Baustellen an allen offenen Stellen, über die kein Held kommt: fertig. Offen: Spielprobe von Hand. Phase 3 (Umland) baut hinter dem Zaun weiter.

31.12.: Teststrecke 1 bis 3 (Justin): Unfallstelle und Noras Kiosk (`quelle/stadt_laeden*.js`, `station9bild.js`): fertig. Hinterhof mit drei Wegen (`quelle/stadt_hof*.js`): fertig. Offen: Spielprobe von Hand; schließbares Hoftor, Hinterausgänge weiterer Läden.
Nächste Schritte aus Justins Reihenfolge: Hochbahn mit Kampfbereich, Dachroute, Feuerwache 9, Aydins Wohnung, Daily Pulse (je ein Thread).
31.12.: Ikonische Stadt, Phase 1 und 2 (Justin; `claude/project-thread-kikcoj`; `quelle/stadt_form.js`, Haushöhen in `stadtdaten.js`): fertig. [Bestand und Dateien je Phase](../doku/world/ikonische-stadt-bestand.md). Phase 3 kann beginnen.

31.12.: Läden Spätschicht, Restwert, Pixel & Pappe begehbar, ohne Verkauf (Justin): in main (PR 132). Verkauf, Währung, Automat: später.
31.12.: Bewohner im gemalten Stil (`werkzeuge/blender/person_*.py`): Köpfe von Levin, Ruiz, Nora, Frau Aydin, Mara, Ben und Oskar von Justin mit „Ok“ angenommen (31.12.), Köpfe nach Justins Liste von 14:07 überarbeitet und angenommen. Größe und Breite nach seiner Tabelle. Eigene Kleidung in `leute_story.py`. Offen: Körperhaltung, Charakteranimationen (`leute*.py`, `quelle/koepfe.js`); dieser Thread.
31.12.: Station 9, Bewegungen der Figuren, Mission 1 bis 5 (`claude/project-thread-pa0zk4`; `quelle/station9regung.js`); offen: Spielprobe von Hand.
31.12.: Station 9 – Die Kapsel, fünf Missionen spielbar (`claude/project-thread-5z2j6v`; `quelle/station9*.js`): [Stand und Lücken](../doku/missions/station9.md). Offen: Prüfung von Hand, Bewegungen, neue Figuren.
31.12.: Stadt auf den kleinen Ausschnitt verkleinert (Justin), großer Stand auf `archiv/grosse-stadt`. Station-9-Story kann darauf aufsetzen.
31.12.: Altes HUD samt Code entfernt, nach den Löschungen von altem Spiel und Zwischensequenzen eingearbeitet (PR 128).
31.12.: Stadt lebt mit Station 9 auf (Justin): in main, `quelle/stadt_erwacht*.js`, [Stand](../doku/missions/station9.md). Offen: Sätze und Zuordnung bestätigen, von Hand spielen.

31.12.: Station-9-Fehler vor Fassung 11 behoben (Missionsfeld, Karte, Übergabe, Hinweis über Untertitel; `claude/project-thread-xd5d1t`).

31.12.: Infinity ohne Karten und Sonderräume (Justin; `claude/project-thread-wv2nbc`; `quelle/infinity*.js`, Kartenreste in den Heldendateien, `platzlauf.js`): fertig. Dabei HUD-Absturz von Infinity behoben. Offen: von Hand spielen, Schwierigkeit bestätigen.

31.12.: Absturz am Endbildschirm behoben (PR 149); erster Download bis zum Menü etwa 12 MB.

31.12.: Bewohner mit KI-API, erster Schritt (Justin; `claude/project-thread-op0lnb`; `ki/`, `quelle/npc/`): Dienst, Regeln, Testperson Nora. `quelle/volk.js` unberührt. Offen: Levin, Ruiz, Aydin, Mara, Ben, Oskar; Gespräche und Gerüchte; City Director; F10-Ansicht; Probe mit echtem Ollama und Claude.

## Reihenfolge
Nach der [Roadmap](../doku/core/ROADMAP.md) (Justin, 15:54 und 15:58). Die Listen je Bereich unten ordnen sich hier ein, bei Widerspruch gilt diese Tabelle.

| Schritt | Aufgabe | Zustand |
|---|---|---|
| 1 Absichern | Ballasts Schild, Stadt-Interaktionen, Verkehr und Hochbahn nach main; Tests bei jedem Pull Request | bereit |
| 2 Grundgerüst | [PAN-019 Eisenbahnnetz](backlog/PAN-019-eisenbahnnetz.md): Gleisplan und Entwurf | läuft (nur Planung) |
| 2 Grundgerüst | Danach Straßen, Höhen, Ufer, Brücken, Untergrund, Streaming | geplant |
| 3 parallel zu 2 | [PAN-020 Gameplay Sandbox](backlog/PAN-020-gameplay-sandbox.md), erster Schritt Bewegung und Kamera: Bestand gegen Justins Liste prüfen. Hochziehen und Rutschen gibt es, Schleichen und Schwimmen nicht | bereit |
| 3 Sandbox | Darin zuerst die Straße vor der Feuerwache: Bank, Autos, Passanten, [PAN-017 Fahrzeugschild](backlog/PAN-017-ballast-fahrzeugschild.md), Funkes Wasser | geplant |
| 4 bis 6 | Station 9, The Heights, Riverside, dann First Playable Alpha | geplant |

**Aus dem [Spielgefühl](../doku/vorgaben/spielgefuehl.md) (16:02), je Bereich, alles freigegeben:**

| Bereich | Neu dazu | Abschnitt |
|---|---|---|
| Gameplay | Bewegung je Held, Trefferreaktion, Dinge benutzen, Kombinationen und Begleiter, Freischaltungen (P2) | 1 bis 5, 9, 15 |
| KI | Gedächtnis der Bewohner, Reaktion je Held, Begleiter als Figur, Gegner mit eigener Aufgabe | 6, 7, 9, 16 |
| Story | 25 bis 40 feste Figuren, Ereignisse mit Regie und Ruhephasen, Leben in der Feuerwache, Texte für Daily Pulse, Geräusche | 6, 8, 10, 12, 17 |
| Stadt | Sandbox füllen, Feuerwache als Zuhause, kleine Entdeckungen | 8, 14, 20 |
| Oberfläche | Daily Pulse, Comicseite, wenige Marker, Ruf anzeigen | 11 bis 13, 18 |
| Optik | Comic-Momente je Held, abschaltbar | 13 |
| Figuren | Hände an Gegenständen, Waffe vor Wänden senken, Trefferhaltungen | 2, 17 |
| Technik | Liste bemerkenswerter Ereignisse, Schäden speichern | 6, 11, 12 |
| Prüfung | Die neun Tests der Sandbox, der Zehn-Minuten-Test mit neuen Spielern | 20 |

## Akten und Vorlagen (Dokumentation)
| Aufgabe | Bereich | Zustand |
|---|---|---|
| Heldenakten für Chalk, Ori, Funke, Ballast, Button, Patch, GL!TCH ([Akten](../doku/characters/CHARACTER_BIBLE.md#heldenakten)); Bildtafeln fehlen noch | Figuren | geschrieben, Prüfung offen |
| Viertelakten für neun Viertel ([WORLD_BIBLE](../doku/world/WORLD_BIBLE.md)) | Stadt | geschrieben, Prüfung offen |
| Fähigkeitenblätter, zuerst Ballast und Funke ([Vorlage](../templates/faehigkeit.md)) | Gameplay | läuft |
| [Bewohnerprofile](../doku/world/BEWOHNER.md) | KI | geschrieben, Prüfung offen |
| Gegnerprofile ([Vorlage](../templates/npc.md)) | KI | bereit |
| Missionsblätter ([Vorlage](../templates/mission.md)): [04](../doku/missions/04-the-last-job.md) als Entwurf, danach 05 | Story | läuft |
| Fehlende Referenzbilder ergänzen ([Referenzen](../references/README.md)) | Optik | fertig |

## Technik
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | Unfallauto für „First Response“ (`werkzeuge/fahrzeuge/wrack.py`, `quelle/unfallauto.js`): sechs Zustände, Ansatzpunkte `u.ansatz` für Feuer und Rauch; 792 Tests grün nach Merge, vier Stufen ohne echte Grafikkarte angesehen | fertig |
| P0 | PR 100, 102, 105, 106, 109, 111, 112, 113 und 119 nach main zusammengeführt (#118, #120, #121): 1015 Tests und Rauchtest grün, ohne Sichtprüfung auf echter Grafikkarte; offen: 101, 107, 108, 110 | fertig |
| P0 | Altes Spiel entfernt (Kampagne, alte Stadt, alte Helden, Wellen, Comic-Regal): 790 Tests grün, im Browser auf allen vier Stufen, ohne echte Grafikkarte | fertig |
| P0 | Webseiten-Fassungen bauen ([Ablauf](../doku/technical/ARCHITECTURE.md#builds-und-versionen)), ab Fassung 6 | bereit |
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

## Figuren
**Neu (Justin, 16:16):** [Character Art Direction 3.0](../doku/vorgaben/character-art-direction-3.md), zusammen mit der Optik: Figurenshader und Proportionen zuerst an Funke.
Reihenfolge der Helden: Justin, 30.12., 15:58. Die Schritte 1 bis 3 davor sind ein Vorschlag.
| Nr. | Vorrang | Aufgabe | Zustand |
|---|---|---|---|
| 1 | P2, vorgezogen | Heldenvergleich als feste Szene, darin alle Größen messen | bereit |
| 2 | P0 | Gemeinsamer Figurenshader zuerst an Funke (Shader: Optik) | bereit |
| 3 | P0 | Gemeinsames Skelett mit Griffpunkten und Bodenkontakt (mit Gameplay) | bereit |
| 4 | P0 | Funke vollständig: Finger, Ellenbogen, Knie, Ich-Sicht, Bewegungen; heutiges Gewehr behalten, Manometer, Kupferleitungen, türkise Zellen ergänzen | läuft (Formtest liegt Justin vor, Skelett im Bau) |
| 5 | P0 | Ballast vollständig: Hände, Kopf, Kragen, Füße, Heben, Werfen, Supersprung, Bodenschlag | bereit |
| 6 | P1 | Patch: Gehäuse, Gelenke, Ausrüstung, Schwebedüsen | geplant |
| 7 | P1 | Chalk: Abgleich mit Abschnitt 4, Hände in der Ich-Sicht, Ausdrücke, durchsichtige Dose | in Prüfung (Optik, Prüfung) |
| 8 | P1 | Ori: Blatt aus dem Ärmel, Falten und Werfen, Sen, Falten zeigen das Leben der Gegner (Justin, 30.12., 19:06 bis 19:13) | gebaut, Prüfung und Justins Urteil offen |
| 8a | P1 | Oris Drache mit Video | gebaut, Prüfung offen |
| 9 | P1 | Button: PR 31 mit main zusammengeführt, ohne Rollen (Justin, 18:39), gemaltes Fell | gebaut, Prüfung offen |
| 10 | P1 | GL!TCH | zuletzt, bis dahin **pausiert** (Lesart) |
| | | Wick | **pausiert** |

## Optik
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | Character Master Shader: vier Lichtstufen, Schattenfarben, Lichtkante, Rauheit je Material ([Festlegung](../doku/art/charaktershader.md)) | Funke gebaut (PR 80), Prüfung offen |
| P0 | Haut- und Gesichtsstil (Form: Figuren) | bereit |
| P0 | Shader in Referenzszene und Heldenvergleich zeigen | bereit |
| P1 | Häuser, Möbel und Fahrzeuge auf das Niveau von Funkes Waffe (Form: Stadt) | bereit |
| P1 | Karusselllicht: Fassungen, Lichtkegel, warme Flächen | bereit |
| P1 | Konturen und Lichtkanten aller Figuren gleich | bereit |
| P1 | 3D-Grasbüschel heller | bereit |
| P2 | Gemeinsames Windfeld für Bäume, Gras und Laub | geplant |
| P1 | Gemaltes Feuer mit Rauch, Funken und Licht (`quelle/feuer.js`, brennt am Unfallauto, Probe `?feuer=0.7`; offen: Justins Urteil, Löschszene mit Dampf, Bildrate) | Justin |
| | Urteil zu Referenzszene, Licht und Rasen | Justin |

## Stadt

31.12.: Straßen mit kleinen Details beleben (Justin), 5 Etappen; alle 5 Etappen in main (offen: wandernde Laubschatten, Abschnitt 10 mit den Missionen), Dateien `quelle/stadt_spuren*.js`, `stadt_regung.js`, `stadt_geschichten.js`, `stadt_wunder.js`, `stadt_klang.js`, `stadtdaten.js`.
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P1 | Living Resonance: die Stadt reagiert auf Chalk, Ori und Funke (PR 129) (Justin, 30.12., 21:13 und 31.12.); Dateien `quelle/resonanz*.js` | fertig (PR 129) |
| P0 | [PAN-019](backlog/PAN-019-eisenbahnnetz.md): reiner Gleisplan, Westtrasse und Süden, vor allem anderen an der Karte. Entwurf 1 liegt in PR 70 (noch nicht zusammengeführt) | Prüfung offen, Justins Urteil offen |
| P0 | V3: Straßenhierarchie, 20 bis 30 % des Rasters brechen | bereit |
| P0 | V3: Übergänge, Höhen, Kartenränder | bereit |
| P0 | V3: Hochbahn mit The Heights und Iron District verbinden (Zugbetrieb: KI) | bereit |
| P1 | Skyline, Ground Zero, Höfe, Dächer, Station 9 | geplant |
| P1 | Detailstufen und Sektoren gegen die Überschreitung der Budgets | bereit |
| P2 | Fehlende Orte aus V3, Abschnitt 14 | geplant |
| P2 | Industrieviertel aus der Umgebungsvorgabe | geplant |
| P2 | Netznähte Grand Avenue, Kollision der Pferde | bereit |
| | Brooklyn Bridge ganz begehbar | Justin |

## Oberfläche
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

## Gameplay
Die Reihenfolge ist unser Vorschlag.
| Nr. | Aufgabe | Zustand |
|---|---|---|
| P0 | [Infinity Online](../doku/gameplay/GAMEPLAY.md#infinity-online-koop-für-zwei) und Portale weg (Justin, 16:48 und 17:13) | in Prüfung |
| P0 | Chalk umbauen ([Justin, 18:43 bis 19:05](../doku/vorgaben/helden-umbau.md)), freies Zeichnen bleibt | in Prüfung |
| P0 | Chalk: Ball härter mit Schubsen, Hand hält und wirft den Stern (Justin, 31.12.); Radierer nur saubere Löcher | in Prüfung |
| P1 | Chalk als Frau und Chalks Ich-Sicht: Dose, Hand, Ruhe- und Laufanimationen, Sprühen, Nachladen (Justin, 31.12.); Dateien `quelle/chalkego.js`, `chalkregung.js`, `chalkdose.js`, `werkzeuge/blender/chalk_ego.py`, `chalk_frau*.py`; offen: Wortlaut beider Vorgaben in `doku/vorgaben/` | fertig, Justins Urteil offen |
| P0 | Chalk: Ball härter mit Schubsen, Hand hält und wirft den Stern (Justin, 31.12.); Radierer nur saubere Löcher (ersetzt durch die Zeile darunter) | in Prüfung |
| P0 | Chalk: Radierer geht überall bis zur anderen Seite, bei höherem Ausgang hinauf (Justin, 31.12.); Dateien `quelle/chalkloch.js`, `chalklochbild.js`, `kollision.js` | fertig (PR 168) |
| P0 | Chalk: Graffitis dezenter, T-Menü mit freischaltbaren Motiven, erstes eine Krone (Justin, 31.12.); Dateien `quelle/chalkmotive.js`, `chalkfarbe.js` | gebaut, Justins Urteil offen |
| P0 | Chalk: Gesichtsform, Wechsel zu ihr (Kamera, Hände), Dose, Farbe an Wänden, Smiley (Justin, 31.12.) | gebaut, Justins Urteil offen |
| P0 | Funke umbauen (Justin, 17:18) | Prüfung offen |
| P0 | Funke: restliche Fähigkeiten und neuer Breach (Justin, 31.12.): Backblast, Abpraller, Nachladen, Flasche, Flamme | Prüfung offen (Spielgefühl, echter Rechner) |
| P1 | Patch: Kuppel weg, Geschütz und Medi je eine Taste, haftet und läuft überall (Justin, 16:55) | gebaut, bei der QA |
| 1 | Ballasts Schildfehler: behoben auf `claude/project-thread-7iuucc`, nach Prüfung in main, dann neu abstimmen ([KNOWN_BUGS](KNOWN_BUGS.md)) | bereit |
| P0 | Ori umbauen ([Justin, 18:32 und 19:13](../doku/vorgaben/helden-umbau.md)) | in Prüfung |
| P0 | Ori-Kopf im gemalten Stil (Justin, 31.12.); Datei `werkzeuge/blender/ori_stil.py`, Branch `claude/project-thread-glqb60` | Entwurf bei Justin, nicht im Spiel |
| P1 | Oris Ich-Sicht: Anzeige an der Kleidung, Magazin im Ärmel, Handhaltung, Sen ([Justin, 31.12.](../doku/vorgaben/ori-ich-sicht.md)); Dateien `quelle/orianzeige.js`, `orihand.js`, `orisen.js`, `werkzeuge/blender/held_ori_hand.py` | fertig, Justins Urteil offen |
| P1 | Ori: Ultimate lädt langsamer, Falten der Gegner dauert länger (Justin, 31.12.); `quelle/ori.js` | fertig, Justins Urteil offen |
| P2 | Oris loses Papier in der Stadt: liegt am Weg, wird im Vorbeilaufen zu Kranichen (Justin, 31.12.); `quelle/resonanzspiel.js`, `resonanz.js` | fertig, Justins Urteil offen |
| P1 | Ori: E faltet alle markierten Gegner in Reichweite (Justin, 31.12.); `quelle/ori.js`, `orispiel.js` | fertig, Justins Urteil offen |
| P1 | Ori: Kombi aus Papierflieger und Falten, Flieger abschießbar (Justin, 31.12.); `quelle/ori.js`, `orispiel.js` | fertig, Justins Urteil offen |
| 2 | Stadt-Interaktionen von Ori und Chalk nach main (`claude/project-thread-7iuucc`) | bereit |
| 3 | Funkes Waffenhaltung nach Lage (P0 von Justin) | bereit |
| 4 | Prototyp Weltinteraktion mit Ballast und Funke, erster Auftrag [PAN-017](backlog/PAN-017-ballast-fahrzeugschild.md) | bereit |
| 5 | Zerstörung: Aktionen für Ballast und Patch, Speichern beim Verlassen des Viertels | geplant |
| 6 | Schwierigkeit: Spieltest je Stufe | geplant |
| 7 | Training und F10: Heldenwechsel, Missionssprung, Regler für alle Helden | geplant |
| 8 | SYNERGY: Dialoge, Feuerwache, Kombinationen, Wiederbelebungen, gemeinsame Ultimates | geplant |
| | FRACTURE: Helden-Echos, Instabilität 0 bis 10 | **pausiert** |

## KI
Die Reihenfolge ist unser Vorschlag.
| Nr. | Vorrang | Aufgabe | Zustand |
|---|---|---|---|
| 1 | P1 | Verkehr mit Ampeln und Hochbahn zum Mitfahren nach `main` | fertig (PR 81) |
| 1b | P1 | Lebendiges Brooklyn: Tauben, Bewohner zum Ansprechen, Gegner als Team, Fahndung in der Welt. Basis und Hound liegen außerhalb der kleinen Karte, gesichert auf Branch `claude/project-thread-juu3xu`. Dateien: `quelle/volk.js`, `stadttauben.js`, `unterwegs.js`, `fahndungswelt.js` | fertig (PR 133) |
| 1a | P1 | [PAN-021 Zivilisten und Rettung](backlog/PAN-021-rettungssystem.md): Verhalten zuerst, Rest mit Figuren, Gameplay, Stadt | läuft |
| 2 | P1 | Neue Bewohner nach [Bewohnerprofilen](../doku/world/BEWOHNER.md): erst Baukasten, Captain Ruiz und fünf bis sechs Menschen am Block Grand Avenue. Noch kein Modell und kein Code | bereit |
| 2 | P1 | Neue Bewohner nach [Bewohnerprofilen](../doku/world/BEWOHNER.md): erst Baukasten, Captain Ruiz und fünf bis sechs Menschen am Block Grand Avenue. Captain Ruiz ist fertig ([Station 9](../doku/characters/feuerwehr.md)), für die übrigen noch kein Modell | bereit |
| 3 | P1 | `spiel.volk`: gehen, reden, sitzen, auf Helden reagieren, fliehen, zurückkehren; füllt `leuteNah` in `offenspiel.js` | bereit |
| 4 | P1 | Besucher, Familien und Verkäufer am Karussell | bereit |
| 5 | P1 | Fahrer in Autos, Fahrgäste in Zügen (Plätze liefert der Verkehr schon) | bereit |
| 6 | P1 | Verkehr nach Straßentyp, sobald die Karte die Typen liefert (V3, 3.1) | geplant |
| 7 | P1 | Weitere Bewohnertypen, insgesamt etwa 20 | geplant |
| 8 | P2 | Gegnerverhalten je Schwierigkeitsgrad im Spieltest prüfen | geplant |

## Story und Ton
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | [Erste 20 Minuten](../doku/missions/erste-20-minuten.md): AEGIS zuerst als Helfer, Kampf auf der fahrenden Hochbahn (Justin, 30.12.) | läuft |
| P1 | Zwischensequenzen komplett entfernen (Justin, 31.12., PR 123) | fertig |
| P1 | Missionen 04 bis 12, danach 13 bis 20 | geplant |
| P2 | Missionen, die Helden freischalten | geplant |
| P2 | Fehlende Ereignisse: Verfolgungsjagd, entgleister Zug, Brückeneinsturz, Angriff auf das AEGIS-HQ, Stromausfall ganzer Viertel | geplant |
| P2 | Stadtkarte unter der Erde und in Schrägansicht | geplant |
| P2 | Bossmusik, Musik für Ballast und Patch, Steigerung in FRACTURE | geplant |
| P2 | Geräusche für Händler, Portale und Fusion, Richtungshinweise | geplant |
| | Voss und Sophie | Justin |

## Prüfung
| Vorrang | Aufgabe | Zustand |
|---|---|---|
| P0 | [Gleisverbindungen und Fahrwege](../doku/technical/GLEISNETZ.md#automatische-prüfung) abnehmen | geplant |
| P1 | Bildrate auf M1, Intel UHD 620 und altem Laptop. M3 Pro ist gemessen ([PERFORMANCE](../doku/technical/PERFORMANCE.md)) | bereit |
| P1 | Stresstest auf der großen Karte, neuer Vergleichsstand | bereit |
| P1 | Prüfen, ob ein Bildvergleich je Grafikstufe fehlende Stadtteile findet | bereit |
| P2 | Koop und Service Worker testen | geplant |
| | Fünf Leute spielen 15 Minuten ohne Erklärung | geplant |

Straße vor Station 9 aufgeräumt (31.12., `claude/project-thread-x44rvu`; `brooklynplan.js`, `brooklynhof.js`, `brooklyn*.js`).

## Offene Branches
| Branch | Inhalt |
|---|---|
| `claude/project-thread-kt2akh` | Funke |
| `claude/project-thread-6irvs8` | Chalk V3 |
| `claude/project-thread-7iuucc` | Stadt-Interaktionen |
| `claude/project-thread-xqi9ec` | Button, PR 31 |
| `claude/project-thread-4862i5` | Zwischensequenzen, PR 27 |

Gemalter Figurenstil, Funke-Kopf (31.12.): Aussehen von Justin bestätigt, Ablauf in `doku/art/gemalter-stil.md`, Werkzeuge `werkzeuge/blender/stil_figur.py` und `funke_grau_*.py`. Funkes Kopf ist auf `claude/project-thread-aie3bp` im Spiel (Menü, Endbildschirme, Station), PR 136. Offen: Plakat der Heldenauswahl, Mimik, Fernstufe.
31.12.: Station 9: Frau Aydins Wohnung mit Balkon und die Redaktion Daily Pulse begehbar, Szenen 3.4, 4.1, 4.2 dorthin verlegt (`claude/project-thread-qfa73y`; `quelle/stadt_s9raeume*.js`).
